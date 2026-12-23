"""Reusable data loading and inspection utilities for the UCI Bank Marketing project.

These helpers keep the exploratory notebook modular, reproducible, and easy to read
without hiding the core Pandas operations.
"""

from pathlib import Path
from typing import Iterable, Optional

import numpy as np
import pandas as pd

# Default project paths relative to repository root
DEFAULT_DATA_PATH = Path("data") / "bank-additional-full.csv"

# Logical attribute groupings based on UCI documentation (Moro et al., 2014)
FEATURE_GROUPS = {
    "Bank Client": [
        "age",
        "job",
        "marital",
        "education",
        "default",
        "housing",
        "loan",
    ],
    "Last Contact (Current Campaign)": [
        "contact",
        "month",
        "day_of_week",
        "duration",
    ],
    "Campaign History": [
        "campaign",
        "pdays",
        "previous",
        "poutcome",
    ],
    "Social & Economic Context": [
        "emp.var.rate",
        "cons.price.idx",
        "cons.conf.idx",
        "euribor3m",
        "nr.employed",
    ],
    "Target": ["y"],
}

FEATURE_METADATA = [
    ("age", "Bank Client", "Numeric", "Input", "Client age in years"),
    ("job", "Bank Client", "Categorical", "Input", "Type of occupation (12 categories including 'unknown')"),
    ("marital", "Bank Client", "Categorical", "Input", "Marital status ('divorced' includes widowed)"),
    ("education", "Bank Client", "Categorical", "Input", "Highest attained education level"),
    ("default", "Bank Client", "Categorical", "Input", "Whether the client has credit in default"),
    ("housing", "Bank Client", "Categorical", "Input", "Whether the client has a housing loan"),
    ("loan", "Bank Client", "Categorical", "Input", "Whether the client has a personal loan"),
    ("contact", "Last Contact (Current Campaign)", "Categorical", "Input", "Contact communication channel ('cellular', 'telephone')"),
    ("month", "Last Contact (Current Campaign)", "Categorical", "Input", "Last contact month of year"),
    ("day_of_week", "Last Contact (Current Campaign)", "Categorical", "Input", "Last contact day of the week"),
    (
        "duration",
        "Last Contact (Current Campaign)",
        "Numeric",
        "Leakage Feature (Exclude in Primary Models)",
        "Last contact duration in seconds; unknown before the call takes place",
    ),
    ("campaign", "Campaign History", "Numeric", "Input", "Number of contacts performed during this campaign for this client"),
    (
        "pdays",
        "Campaign History",
        "Numeric",
        "Input (Special Sentinel 999)",
        "Days since last contact from a previous campaign (999 = never previously contacted)",
    ),
    ("previous", "Campaign History", "Numeric", "Input", "Number of contacts performed before this campaign for this client"),
    ("poutcome", "Campaign History", "Categorical", "Input", "Outcome of the previous marketing campaign"),
    ("emp.var.rate", "Social & Economic Context", "Numeric", "Input", "Employment variation rate (quarterly macroeconomic indicator)"),
    ("cons.price.idx", "Social & Economic Context", "Numeric", "Input", "Consumer price index (monthly indicator)"),
    ("cons.conf.idx", "Social & Economic Context", "Numeric", "Input", "Consumer confidence index (monthly indicator)"),
    ("euribor3m", "Social & Economic Context", "Numeric", "Input", "Euribor 3-month interest rate (daily indicator)"),
    ("nr.employed", "Social & Economic Context", "Numeric", "Input", "Number of employees in the economy (quarterly indicator, in thousands)"),
    ("y", "Target", "Binary Categorical", "Target Variable", "Whether the client subscribed to a term deposit ('yes' / 'no')"),
]


def load_bank_dataset(
    filepath: str | Path = DEFAULT_DATA_PATH,
    verify_shape: bool = True,
) -> pd.DataFrame:
    """Load the UCI bank-additional-full.csv dataset without modifying it.

    Parameters
    ----------
    filepath : str or Path
        Path to bank-additional-full.csv (semicolon-delimited).
    verify_shape : bool, default=True
        If True, asserts the dataset has 41,188 rows and 21 columns.

    Returns
    -------
    pd.DataFrame
        Loaded raw dataset.
    """
    path = Path(filepath)
    if not path.exists():
        raise FileNotFoundError(f"Dataset not found at: {path.resolve()}")

    df = pd.read_csv(path, sep=";")

    if verify_shape:
        expected_shape = (41188, 21)
        if df.shape != expected_shape:
            raise ValueError(
                f"Unexpected dataset shape {df.shape}; expected {expected_shape}."
            )

    return df


def get_feature_dictionary(df: Optional[pd.DataFrame] = None) -> pd.DataFrame:
    """Return a structured data dictionary describing all 21 columns."""
    meta_df = pd.DataFrame(
        FEATURE_METADATA,
        columns=["Feature", "Group", "Conceptual Type", "Modeling Role", "Description"],
    )
    if df is not None:
        meta_df["Pandas Dtype"] = meta_df["Feature"].map(lambda c: str(df[c].dtype))
    return meta_df


def summarize_unknowns(df: pd.DataFrame) -> pd.DataFrame:
    """Count standard NaN values and literal 'unknown' entries per column."""
    records = []
    n_rows = len(df)
    for col in df.columns:
        na_count = int(df[col].isna().sum())
        if pd.api.types.is_object_dtype(df[col]) or pd.api.types.is_string_dtype(df[col]):
            unknown_count = int((df[col] == "unknown").sum())
        else:
            unknown_count = 0
        records.append(
            {
                "Column": col,
                "Dtype": str(df[col].dtype),
                "Standard NaN Count": na_count,
                "'unknown' Count": unknown_count,
                "'unknown' %": round(100.0 * unknown_count / n_rows, 2),
            }
        )
    summary = pd.DataFrame(records)
    return summary.sort_values(by="'unknown' Count", ascending=False).reset_index(drop=True)


def summarize_unique_values(df: pd.DataFrame, max_display: int = 12) -> pd.DataFrame:
    """Summarize unique values or numeric ranges for every column in the dataset."""
    rows = []
    for col in df.columns:
        n_unique = int(df[col].nunique(dropna=False))
        if pd.api.types.is_numeric_dtype(df[col]):
            sample_vals = (
                f"min={df[col].min()}, median={df[col].median()}, max={df[col].max()}"
            )
        else:
            uniques = sorted(df[col].dropna().unique().tolist())
            if len(uniques) <= max_display:
                sample_vals = ", ".join(map(str, uniques))
            else:
                sample_vals = ", ".join(map(str, uniques[:max_display])) + ", ..."
        rows.append(
            {
                "Column": col,
                "Dtype": str(df[col].dtype),
                "Unique Count": n_unique,
                "Values / Range": sample_vals,
            }
        )
    return pd.DataFrame(rows)


def compute_subscription_rate(
    df: pd.DataFrame,
    group_col: str,
    target_col: str = "y",
    positive_label: str = "yes",
    order: Optional[Iterable] = None,
) -> pd.DataFrame:
    """Compute customer counts and term-deposit subscription rates per category."""
    total_rows = len(df)
    grouped = (
        df.groupby(group_col, observed=False)[target_col]
        .agg(
            Total_Customers="count",
            Subscribed=lambda s: int((s == positive_label).sum()),
        )
        .reset_index()
    )
    grouped["Share_of_Dataset_%"] = (100.0 * grouped["Total_Customers"] / total_rows).round(2)
    grouped["Subscription_Rate_%"] = (
        100.0 * grouped["Subscribed"] / grouped["Total_Customers"]
    ).round(2)

    if order is not None:
        order_list = list(order)
        grouped[group_col] = pd.Categorical(grouped[group_col], categories=order_list, ordered=True)
        grouped = grouped.sort_values(group_col).reset_index(drop=True)
    else:
        grouped = grouped.sort_values("Subscription_Rate_%", ascending=False).reset_index(drop=True)

    return grouped
