"""Focused unit tests for Part D Apriori utilities and plotting helpers."""

import unittest

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

from src import (
    filter_profile_rules,
    filter_subscription_rules,
    load_bank_dataset,
    plot_profile_rules_heatmap,
    plot_rules_scatter,
    plot_support_sensitivity,
    plot_top_rules_bar,
    prepare_apriori_transactions,
    run_apriori_track,
    run_support_sensitivity,
)


def _make_synthetic_df(n_repeat: int = 20) -> pd.DataFrame:
    """Create a small, deterministic synthetic bank-marketing DataFrame for unit tests."""
    rows = [
        # High-conversion prior-success senior cellular profile
        dict(
            age=68, job="retired", marital="married", education="university.degree",
            default="no", housing="yes", loan="no", contact="cellular",
            month="oct", day_of_week="thu", duration=500, campaign=1,
            pdays=6, previous=2, poutcome="success",
            **{"emp.var.rate": -1.8, "cons.price.idx": 92.8, "cons.conf.idx": -46.2, "euribor3m": 1.2, "nr.employed": 5008.7},
            y="yes",
        ),
        # Low-conversion landline blue-collar profile (unknown default, high campaign)
        dict(
            age=42, job="blue-collar", marital="married", education="basic.9y",
            default="unknown", housing="unknown", loan="unknown", contact="telephone",
            month="may", day_of_week="mon", duration=120, campaign=7,
            pdays=999, previous=0, poutcome="nonexistent",
            **{"emp.var.rate": 1.4, "cons.price.idx": 94.0, "cons.conf.idx": -36.4, "euribor3m": 4.9, "nr.employed": 5228.1},
            y="no",
        ),
        # Mid-career cellular non-subscriber
        dict(
            age=30, job="admin.", marital="single", education="high.school",
            default="no", housing="no", loan="no", contact="cellular",
            month="jul", day_of_week="tue", duration=180, campaign=2,
            pdays=999, previous=0, poutcome="nonexistent",
            **{"emp.var.rate": 1.1, "cons.price.idx": 93.9, "cons.conf.idx": -41.8, "euribor3m": 4.8, "nr.employed": 5191.0},
            y="no",
        ),
        # Young student non-subscriber (for variety in y=no lift)
        dict(
            age=22, job="student", marital="single", education="high.school",
            default="no", housing="no", loan="no", contact="cellular",
            month="aug", day_of_week="wed", duration=200, campaign=4,
            pdays=999, previous=0, poutcome="nonexistent",
            **{"emp.var.rate": 1.4, "cons.price.idx": 93.4, "cons.conf.idx": -36.1, "euribor3m": 4.9, "nr.employed": 5228.1},
            y="no",
        ),
    ]
    base = pd.DataFrame(rows)
    return pd.concat([base] * n_repeat, ignore_index=True)


class TestAssociationUtils(unittest.TestCase):
    def setUp(self) -> None:
        self.synth_df = _make_synthetic_df(n_repeat=15)

    def test_independent_track1_and_track2_matrices(self) -> None:
        tx1, bins1, audit1 = prepare_apriori_transactions(
            self.synth_df, include_target=True, drop_duplicates=False
        )
        tx2, bins2, audit2 = prepare_apriori_transactions(
            self.synth_df, include_target=False, drop_duplicates=False
        )

        # Track 1 has y=yes and y=no; Track 2 has ZERO y= columns
        self.assertIn("y=yes", tx1.columns)
        self.assertIn("y=no", tx1.columns)
        self.assertFalse(any(c.startswith("y=") for c in tx2.columns))

        # Both tracks strictly exclude duration, month, day_of_week, previous, and collinear macros
        for tx in (tx1, tx2):
            for forbidden in ("duration=", "month=", "day_of_week=", "previous=", "euribor3m=", "emp.var.rate="):
                self.assertFalse(any(c.startswith(forbidden) for c in tx.columns), f"Found forbidden prefix {forbidden}")
            # Pure boolean dtype
            self.assertTrue(all(dt == bool for dt in tx.dtypes))
            # Retained 'unknown' categories
            self.assertTrue(any("=unknown" in c for c in tx.columns))

        self.assertEqual(tx1.shape[1] - tx2.shape[1], 2)
        self.assertEqual(len(bins1), len(bins2))
        self.assertTrue(audit1["include_target"])
        self.assertFalse(audit2["include_target"])

    def test_binning_boundaries_exact(self) -> None:
        tx1, _, _ = prepare_apriori_transactions(
            self.synth_df, include_target=True, drop_duplicates=False
        )
        for expected_col in [
            "age_group=Young_17_25",
            "age_group=YoungAdult_26_35",
            "age_group=MidCareer_36_55",
            "age_group=Senior_56_plus",
            "campaign_group=1_call",
            "campaign_group=2_3_calls",
            "campaign_group=4_5_calls",
            "campaign_group=6_plus_calls",
            "pdays_status=Never_999",
            "pdays_status=Recent_0_27d",
            "macro_emp=Low_lt5100",
            "macro_emp=Mid_5100_5200",
            "macro_emp=High_ge5200",
        ]:
            self.assertIn(expected_col, tx1.columns)

    def test_separate_yes_and_no_thresholds_and_pruning(self) -> None:
        tx1, _, _ = prepare_apriori_transactions(
            self.synth_df, include_target=True, drop_duplicates=False
        )
        itemsets, rules, stats = run_apriori_track(tx1, min_support=0.20, max_len=3, min_lift=1.0)
        self.assertGreater(stats["frequent_itemsets"], 0)
        self.assertGreater(stats["generated_rules"], 0)
        self.assertGreaterEqual(stats["total_time_sec"], 0.0)

        # y=yes rules pass min_lift=1.50
        yes_rules, yes_sum = filter_subscription_rules(
            rules, target_value="yes", min_confidence=0.25, min_lift=1.50, prune_redundant=True
        )
        self.assertGreater(yes_sum["retained_rules"], 0)
        self.assertTrue((yes_rules["consequents_str"] == "y=yes").all())

        # y=no rules pass min_lift=1.02 (max lift here = 1/0.75 = 1.333), and fail min_lift=1.50
        no_rules, no_sum = filter_subscription_rules(
            rules, target_value="no", min_confidence=0.90, min_lift=1.02, prune_redundant=True
        )
        self.assertGreater(no_sum["retained_rules"], 0)
        self.assertTrue((no_rules["consequents_str"] == "y=no").all())

        no_impossible, no_imp_sum = filter_subscription_rules(
            rules, target_value="no", min_confidence=0.90, min_lift=1.50, prune_redundant=True
        )
        self.assertEqual(no_imp_sum["retained_rules"], 0)
        self.assertEqual(len(no_impossible), 0)

    def test_track2_leakage_guard_and_structural_pruning(self) -> None:
        # Passing Track 1 rules (which contain y=) into filter_profile_rules MUST raise AssertionError
        tx1, _, _ = prepare_apriori_transactions(self.synth_df, include_target=True, drop_duplicates=False)
        _, rules1, _ = run_apriori_track(tx1, min_support=0.20, max_len=2, min_lift=1.0)
        with self.assertRaises(AssertionError):
            filter_profile_rules(rules1, min_confidence=0.5, min_lift=1.0)

        # Valid Track 2 rules exclude structural pairs like housing=unknown <-> loan=unknown
        tx2, _, _ = prepare_apriori_transactions(self.synth_df, include_target=False, drop_duplicates=False)
        _, rules2, _ = run_apriori_track(tx2, min_support=0.20, max_len=3, min_lift=1.0)
        prof_rules, prof_sum = filter_profile_rules(
            rules2, min_confidence=0.60, min_lift=1.20, exclude_structural_pairs=True, prune_redundant=True
        )
        self.assertGreater(prof_sum["structural_pruned"], 0)
        self.assertGreater(len(prof_rules), 0)

    def test_support_sensitivity_and_plot_helpers_smoke(self) -> None:
        tx2, _, _ = prepare_apriori_transactions(self.synth_df, include_target=False, drop_duplicates=False)
        sens = run_support_sensitivity(tx2, support_values=[0.20, 0.30], max_len=2)
        self.assertEqual(list(sens.columns), ["min_support", "min_transactions", "frequent_itemsets", "raw_rules", "runtime_sec"])
        self.assertEqual(len(sens), 2)

        _, rules2, _ = run_apriori_track(tx2, min_support=0.20, max_len=3, min_lift=1.0)
        prof_rules, _ = filter_profile_rules(rules2, min_confidence=0.60, min_lift=1.20)

        # Smoke-test all 4 Part D plotting helpers under Agg backend
        plot_support_sensitivity(sens, selected_support=0.20)
        plot_rules_scatter(prof_rules)
        plot_top_rules_bar(prof_rules, top_n=5)
        plot_profile_rules_heatmap(prof_rules, top_n=5)
        plt.close("all")

    def test_real_dataset_transaction_dimensions_only(self) -> None:
        """Verify transaction preparation on real deduplicated dataset (41,176 rows) without running full experiments."""
        raw_df = load_bank_dataset(verify_shape=True)
        tx1, _, audit1 = prepare_apriori_transactions(raw_df, include_target=True, drop_duplicates=True)
        tx2, _, audit2 = prepare_apriori_transactions(raw_df, include_target=False, drop_duplicates=True)

        self.assertEqual(len(tx1), 41176)
        self.assertEqual(len(tx2), 41176)
        self.assertEqual(audit1["duplicates_removed"], 12)
        self.assertEqual(audit2["duplicates_removed"], 12)
        self.assertEqual(tx1.shape[1] - tx2.shape[1], 2)
        self.assertFalse(any(c.startswith("y=") for c in tx2.columns))


if __name__ == "__main__":
    unittest.main()
