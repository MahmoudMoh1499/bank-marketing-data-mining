"""Apriori Association Rule Mining utilities for Part D.

Provides independent transaction matrix builders for:
- Track 1: Subscription-focused rules (`y=yes` and `y=no` with separate lift/confidence thresholds).
- Track 2: Customer & campaign profile co-occurrence rules (`y` strictly excluded).

All transformations operate in memory without modifying the raw dataset, strictly
exclude `duration`, retain literal `'unknown'` as a valid category, and track
execution time, frequent itemset counts, and rule retention counts.
"""

from __future__ import annotations

import time
from typing import Any, Iterable

import numpy as np
import pandas as pd
from mlxtend.frequent_patterns import apriori, association_rules

APRIORI_CATEGORICAL_FEATURES = [
    "job",
    "marital",
    "education",
    "default",
    "housing",
    "loan",
    "contact",
    "poutcome",
]

APRIORI_BINNED_FEATURES = [
    "age_group",
    "campaign_group",
    "pdays_status",
    "macro_emp",
]

EXCLUDED_APRIORI_FEATURES = [
    "duration",
    "emp.var.rate",
    "cons.price.idx",
    "cons.conf.idx",
    "euribor3m",
    "previous",
    "month",
    "day_of_week",
]

# Known exact / near-structural pairs in UCI Bank Marketing (for transparent Track 2 pruning)
DEFAULT_STRUCTURAL_PAIRS: list[tuple[str, str]] = [
    ("housing=unknown", "loan=unknown"),
    ("pdays_status=Recent_0_27d", "poutcome=success"),
    ("pdays_status=Never_999", "poutcome=nonexistent"),
]


def _format_itemset(itemset: frozenset[str]) -> str:
    """Format a frozenset of item strings cleanly in sorted order."""
    return ", ".join(sorted(str(x) for x in itemset))


def prepare_apriori_transactions(
    raw_df: pd.DataFrame,
    include_target: bool = True,
    drop_duplicates: bool = True,
) -> tuple[pd.DataFrame, pd.DataFrame, dict[str, Any]]:
    """Build an independent boolean transaction DataFrame for Apriori mining.

    Parameters
    ----------
    raw_df : pd.DataFrame
        Raw UCI Bank Marketing dataframe (not mutated).
    include_target : bool, default=True
        If True (Track 1), includes `y=yes` and `y=no` items.
        If False (Track 2), strictly excludes `y` before one-hot encoding.
    drop_duplicates : bool, default=True
        If True, removes exact duplicate rows across all raw columns (consistent with Parts B & C).

    Returns
    -------
    tx_df : pd.DataFrame
        Boolean transaction matrix (`bool` dtype) with `feature=value` item columns.
    bin_summary : pd.DataFrame
        Verification table of binned numerical feature counts and dataset shares (%).
    audit : dict
        Summary metadata and leakage-verification flags.
    """
    df = raw_df.copy()
    raw_rows = len(df)

    if drop_duplicates:
        n_dups = int(df.duplicated(keep="first").sum())
        df = df.drop_duplicates(keep="first").reset_index(drop=True)
    else:
        n_dups = 0

    # Domain/EDA-backed numerical binning (validated on deduplicated 41,176 rows)
    df["age_group"] = pd.cut(
        df["age"],
        bins=[16, 25, 35, 55, 120],
        labels=["Young_17_25", "YoungAdult_26_35", "MidCareer_36_55", "Senior_56_plus"],
    ).astype(str)

    df["campaign_group"] = pd.cut(
        df["campaign"],
        bins=[0, 1, 3, 5, 1000],
        labels=["1_call", "2_3_calls", "4_5_calls", "6_plus_calls"],
    ).astype(str)

    df["pdays_status"] = np.where(
        df["pdays"] == 999, "Never_999", "Recent_0_27d"
    )

    df["macro_emp"] = pd.cut(
        df["nr.employed"],
        bins=[0, 5100, 5200, 10000],
        labels=["Low_lt5100", "Mid_5100_5200", "High_ge5200"],
        right=False,
    ).astype(str)

    # Build bin audit summary table
    bin_rows = []
    for col in APRIORI_BINNED_FEATURES:
        vc = df[col].value_counts()
        for val, cnt in vc.items():
            bin_rows.append(
                {
                    "Binned_Feature": col,
                    "Bin_Label": str(val),
                    "Count": int(cnt),
                    "Share_%": round(100.0 * int(cnt) / len(df), 2),
                }
            )
    bin_summary = pd.DataFrame(bin_rows)

    selected_cols = APRIORI_BINNED_FEATURES + APRIORI_CATEGORICAL_FEATURES
    if include_target:
        selected_cols = selected_cols + ["y"]

    cat_df = df[selected_cols].copy()

    # Strict leakage assertions before encoding
    assert "duration" not in cat_df.columns, "'duration' must NEVER enter Apriori transactions!"
    if not include_target:
        assert "y" not in cat_df.columns, "Target 'y' must NEVER enter Track 2 transactions!"

    tx_df = pd.get_dummies(cat_df, prefix_sep="=", dtype=bool)

    # Post-encoding verification assertions
    assert not any(c.startswith("duration=") for c in tx_df.columns)
    if not include_target:
        assert not any(c.startswith("y=") for c in tx_df.columns), "Target 'y' leaked into Track 2!"

    audit: dict[str, Any] = {
        "track": "Track 1 (With Target y)" if include_target else "Track 2 (Profile Only, No y)",
        "raw_rows": raw_rows,
        "duplicates_removed": n_dups,
        "transactions": len(tx_df),
        "selected_features": len(selected_cols),
        "encoded_items": tx_df.shape[1],
        "memory_mb": round(float(tx_df.memory_usage(deep=True).sum() / (1024**2)), 2),
        "include_target": include_target,
        "duration_excluded": True,
        "unknown_retained": any("=unknown" in c for c in tx_df.columns),
    }
    return tx_df, bin_summary, audit


def run_apriori_track(
    tx_df: pd.DataFrame,
    min_support: float,
    max_len: int = 3,
    min_lift: float = 1.0,
    low_memory: bool = True,
) -> tuple[pd.DataFrame, pd.DataFrame, dict[str, Any]]:
    """Run mlxtend Apriori and generate association rules with timing and counts."""
    t0 = time.perf_counter()
    itemsets = apriori(
        tx_df,
        min_support=min_support,
        use_colnames=True,
        max_len=max_len,
        low_memory=low_memory,
    )
    t_apriori = time.perf_counter() - t0

    t1 = time.perf_counter()
    if len(itemsets) > 0:
        rules = association_rules(
            itemsets,
            metric="lift",
            min_threshold=min_lift,
            num_itemsets=len(itemsets),
        )
    else:
        rules = pd.DataFrame(
            columns=[
                "antecedents",
                "consequents",
                "antecedent support",
                "consequent support",
                "support",
                "confidence",
                "lift",
                "leverage",
                "conviction",
            ]
        )
    t_rules = time.perf_counter() - t1

    if len(itemsets) > 0:
        itemsets = itemsets.copy()
        itemsets["length"] = itemsets["itemsets"].apply(len)
        itemsets["itemsets_str"] = itemsets["itemsets"].apply(_format_itemset)
        itemsets = itemsets.sort_values("support", ascending=False).reset_index(drop=True)

    if len(rules) > 0:
        rules = rules.copy()
        rules["antecedents_str"] = rules["antecedents"].apply(_format_itemset)
        rules["consequents_str"] = rules["consequents"].apply(_format_itemset)
        rules["antecedent_len"] = rules["antecedents"].apply(len)
        rules["consequent_len"] = rules["consequents"].apply(len)

    stats = {
        "min_support": float(min_support),
        "max_len": int(max_len),
        "min_lift_initial": float(min_lift),
        "frequent_itemsets": int(len(itemsets)),
        "generated_rules": int(len(rules)),
        "apriori_time_sec": round(t_apriori, 3),
        "rules_time_sec": round(t_rules, 3),
        "total_time_sec": round(t_apriori + t_rules, 3),
    }
    return itemsets, rules, stats


def _prune_redundant_supersets(
    rules_df: pd.DataFrame,
    min_lift_gain: float = 0.05,
) -> tuple[pd.DataFrame, int]:
    """Remove superset rules `{A, B} -> C` that fail to improve lift by at least `min_lift_gain`
    over a simpler subset rule `{A} -> C` with the exact same consequent.
    """
    if len(rules_df) == 0:
        return rules_df.copy(), 0

    df = rules_df.copy()
    # Index rules by consequent -> list of (antecedent_frozenset, lift)
    by_cons: dict[frozenset, list[tuple[frozenset, float]]] = {}
    for _, row in df.iterrows():
        by_cons.setdefault(row["consequents"], []).append(
            (row["antecedents"], float(row["lift"]))
        )

    keep_mask = []
    for _, row in df.iterrows():
        ant = row["antecedents"]
        cons = row["consequents"]
        lift_val = float(row["lift"])
        is_redundant = False
        if len(ant) > 1:
            for sub_ant, sub_lift in by_cons.get(cons, []):
                if sub_ant < ant and lift_val < sub_lift + min_lift_gain:
                    is_redundant = True
                    break
        keep_mask.append(not is_redundant)

    pruned = df.loc[keep_mask].reset_index(drop=True)
    n_removed = int(len(df) - len(pruned))
    return pruned, n_removed


def filter_subscription_rules(
    rules_df: pd.DataFrame,
    target_value: str,
    min_confidence: float,
    min_lift: float,
    prune_redundant: bool = True,
    min_lift_gain: float = 0.05,
) -> tuple[pd.DataFrame, dict[str, Any]]:
    """Filter Track 1 rules to single-item consequent `y=<target_value>` with separate thresholds.

    Note: Because P(y=no) ≈ 0.8873, the maximum theoretical lift for `y=no` is
    1 / 0.8873 ≈ 1.1270, so `y=yes` and `y=no` require distinct `min_confidence`
    and `min_lift` thresholds.
    """
    target_set = frozenset({f"y={target_value}"})
    if len(rules_df) == 0:
        return rules_df.copy(), {
            "target": f"y={target_value}",
            "after_threshold": 0,
            "redundant_pruned": 0,
            "retained_rules": 0,
        }

    # Keep only rules with exact consequent {y=target_value} and no y= item in antecedent
    mask = (
        (rules_df["consequents"] == target_set)
        & (~rules_df["antecedents"].apply(lambda s: any(str(x).startswith("y=") for x in s)))
        & (rules_df["confidence"] >= min_confidence)
        & (rules_df["lift"] >= min_lift)
    )
    filtered = rules_df.loc[mask].copy()
    after_thresh = int(len(filtered))

    if prune_redundant and len(filtered) > 0:
        filtered, n_pruned = _prune_redundant_supersets(filtered, min_lift_gain=min_lift_gain)
    else:
        n_pruned = 0

    filtered = filtered.sort_values(
        by=["lift", "confidence", "support"], ascending=[False, False, False]
    ).reset_index(drop=True)

    summary = {
        "target": f"y={target_value}",
        "min_confidence": float(min_confidence),
        "min_lift": float(min_lift),
        "after_threshold": after_thresh,
        "redundant_pruned": int(n_pruned),
        "retained_rules": int(len(filtered)),
    }
    return filtered, summary


def filter_profile_rules(
    rules_df: pd.DataFrame,
    min_confidence: float = 0.60,
    min_lift: float = 1.20,
    single_consequent: bool = True,
    exclude_structural_pairs: bool = True,
    structural_pairs: Iterable[tuple[str, str]] | None = None,
    prune_redundant: bool = True,
    min_lift_gain: float = 0.05,
) -> tuple[pd.DataFrame, dict[str, Any]]:
    """Filter Track 2 customer/campaign profile rules (strictly target-free)."""
    if len(rules_df) == 0:
        return rules_df.copy(), {
            "after_threshold": 0,
            "structural_pruned": 0,
            "redundant_pruned": 0,
            "retained_rules": 0,
        }

    # Strict leakage guard: ensure no y= item exists anywhere in Track 2 rules
    has_y = rules_df["antecedents"].apply(lambda s: any(str(x).startswith("y=") for x in s)) | (
        rules_df["consequents"].apply(lambda s: any(str(x).startswith("y=") for x in s))
    )
    assert not has_y.any(), "Target 'y' must NEVER appear in Track 2 profile rules!"

    mask = (rules_df["confidence"] >= min_confidence) & (rules_df["lift"] >= min_lift)
    if single_consequent:
        mask = mask & (rules_df["consequent_len"] == 1)

    filtered = rules_df.loc[mask].copy()
    after_thresh = int(len(filtered))

    # Optionally remove known near-tautological structural pairs
    n_struct_pruned = 0
    if exclude_structural_pairs and len(filtered) > 0:
        pairs = list(structural_pairs) if structural_pairs is not None else DEFAULT_STRUCTURAL_PAIRS

        def _is_structural(row: pd.Series) -> bool:
            items = set(row["antecedents"]) | set(row["consequents"])
            return any(a in items and b in items for a, b in pairs)

        struct_mask = filtered.apply(_is_structural, axis=1)
        n_struct_pruned = int(struct_mask.sum())
        filtered = filtered.loc[~struct_mask].reset_index(drop=True)

    if prune_redundant and len(filtered) > 0:
        filtered, n_red_pruned = _prune_redundant_supersets(filtered, min_lift_gain=min_lift_gain)
    else:
        n_red_pruned = 0

    filtered = filtered.sort_values(
        by=["lift", "confidence", "support"], ascending=[False, False, False]
    ).reset_index(drop=True)

    summary = {
        "min_confidence": float(min_confidence),
        "min_lift": float(min_lift),
        "after_threshold": after_thresh,
        "structural_pruned": n_struct_pruned,
        "redundant_pruned": int(n_red_pruned),
        "retained_rules": int(len(filtered)),
    }
    return filtered, summary


def run_support_sensitivity(
    tx_df: pd.DataFrame,
    support_values: Iterable[float],
    max_len: int = 3,
    min_lift: float = 1.0,
) -> pd.DataFrame:
    """Measure itemset count, raw rule count, and runtime across candidate min_support values."""
    rows = []
    n_tx = len(tx_df)
    for sup in support_values:
        _, _, st = run_apriori_track(
            tx_df, min_support=float(sup), max_len=max_len, min_lift=min_lift
        )
        rows.append(
            {
                "min_support": float(sup),
                "min_transactions": int(np.ceil(float(sup) * n_tx)),
                "frequent_itemsets": st["frequent_itemsets"],
                "raw_rules": st["generated_rules"],
                "runtime_sec": st["total_time_sec"],
            }
        )
    return pd.DataFrame(rows)


def export_rules_csv(rules_df: pd.DataFrame, filepath: str) -> pd.DataFrame:
    """Export association rules to a clean CSV with readable string itemsets."""
    export_cols = [
        "antecedents_str",
        "consequents_str",
        "antecedent_len",
        "consequent_len",
        "support",
        "confidence",
        "lift",
        "leverage",
        "conviction",
    ]
    available = [c for c in export_cols if c in rules_df.columns]
    out_df = rules_df[available].copy()
    for col in ("support", "confidence", "lift", "leverage", "conviction"):
        if col in out_df.columns:
            out_df[col] = out_df[col].round(4)
    out_df.to_csv(filepath, index=False)
    return out_df
