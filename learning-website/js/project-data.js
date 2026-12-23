// Auto-generated from verified project CSVs and executed notebook outputs
window.VERIFIED_PROJECT_DATA = {
  "meta": {
    "raw_rows": 41188,
    "dedup_rows": 41176,
    "duplicates_removed": 12,
    "positive_yes": 4639,
    "negative_no": 36537,
    "positive_rate_pct": 11.27,
    "negative_rate_pct": 88.73,
    "imbalance_ratio": 7.88,
    "age_mean": 40.024,
    "age_std": 10.421,
    "nr_employed_mean": 5167.036,
    "nr_employed_std": 72.252,
    "track1_frequent_itemsets_total": 4321,
    "track2_frequent_itemsets_total": 1518
  },
  "classification_models": [
    {
      "model": "Decision Tree (Balanced)",
      "params": "entropy, max_depth=6, min_leaf=30, balanced",
      "accuracy": 0.8752,
      "precision": 0.4592,
      "recall": 0.6056,
      "f1": 0.5223,
      "roc_auc": 0.8003,
      "pr_auc": 0.4576,
      "tn": 6646,
      "fp": 662,
      "fn": 366,
      "tp": 562
    },
    {
      "model": "MLP (CV-Tuned t=0.22)",
      "params": "(64,32), relu, lr=0.01, bs=256, OOF t=0.22",
      "accuracy": 0.8774,
      "precision": 0.4582,
      "recall": 0.4838,
      "f1": 0.4706,
      "roc_auc": 0.781,
      "pr_auc": 0.4301,
      "tn": 6777,
      "fp": 531,
      "fn": 479,
      "tp": 449
    },
    {
      "model": "Decision Tree (Unweighted)",
      "params": "gini, max_depth=None, min_leaf=10",
      "accuracy": 0.8915,
      "precision": 0.5344,
      "recall": 0.2845,
      "f1": 0.3713,
      "roc_auc": 0.7505,
      "pr_auc": 0.3713,
      "tn": 7078,
      "fp": 230,
      "fn": 664,
      "tp": 264
    },
    {
      "model": "MLP (Default t=0.50)",
      "params": "(64,32), relu, lr=0.01, bs=256, t=0.50",
      "accuracy": 0.8969,
      "precision": 0.6125,
      "recall": 0.2317,
      "f1": 0.3362,
      "roc_auc": 0.781,
      "pr_auc": 0.4301,
      "tn": 7172,
      "fp": 136,
      "fn": 713,
      "tp": 215
    },
    {
      "model": "Dummy (most_frequent)",
      "params": "strategy=most_frequent baseline",
      "accuracy": 0.8873,
      "precision": 0.0,
      "recall": 0.0,
      "f1": 0.0,
      "roc_auc": 0.5,
      "pr_auc": 0.1127,
      "tn": 7308,
      "fp": 0,
      "fn": 928,
      "tp": 0
    }
  ],
  "clustering_metrics": [
    {
      "K": 2,
      "Inertia": 386273.13,
      "Silhouette_Score_Sample5000": 0.5577,
      "Min_Cluster_Size": 1518,
      "Min_Cluster_%": 3.69,
      "Max_Cluster_%": 96.31,
      "Iterations": 3,
      "Inertia_Drop_%": NaN
    },
    {
      "K": 3,
      "Inertia": 346622.37,
      "Silhouette_Score_Sample5000": 0.1387,
      "Min_Cluster_Size": 1516,
      "Min_Cluster_%": 3.68,
      "Max_Cluster_%": 65.6,
      "Iterations": 51,
      "Inertia_Drop_%": 10.26
    },
    {
      "K": 4,
      "Inertia": 326525.36,
      "Silhouette_Score_Sample5000": 0.1243,
      "Min_Cluster_Size": 1515,
      "Min_Cluster_%": 3.68,
      "Max_Cluster_%": 65.46,
      "Iterations": 7,
      "Inertia_Drop_%": 5.8
    },
    {
      "K": 5,
      "Inertia": 305333.98,
      "Silhouette_Score_Sample5000": 0.1121,
      "Min_Cluster_Size": 1515,
      "Min_Cluster_%": 3.68,
      "Max_Cluster_%": 47.74,
      "Iterations": 16,
      "Inertia_Drop_%": 6.49
    },
    {
      "K": 6,
      "Inertia": 286103.35,
      "Silhouette_Score_Sample5000": 0.1203,
      "Min_Cluster_Size": 1515,
      "Min_Cluster_%": 3.68,
      "Max_Cluster_%": 31.29,
      "Iterations": 11,
      "Inertia_Drop_%": 6.3
    },
    {
      "K": 7,
      "Inertia": 274382.13,
      "Silhouette_Score_Sample5000": 0.1099,
      "Min_Cluster_Size": 1418,
      "Min_Cluster_%": 3.44,
      "Max_Cluster_%": 25.06,
      "Iterations": 22,
      "Inertia_Drop_%": 4.1
    },
    {
      "K": 8,
      "Inertia": 265732.62,
      "Silhouette_Score_Sample5000": 0.1096,
      "Min_Cluster_Size": 320,
      "Min_Cluster_%": 0.78,
      "Max_Cluster_%": 25.07,
      "Iterations": 18,
      "Inertia_Drop_%": 3.15
    },
    {
      "K": 9,
      "Inertia": 258360.16,
      "Silhouette_Score_Sample5000": 0.1101,
      "Min_Cluster_Size": 320,
      "Min_Cluster_%": 0.78,
      "Max_Cluster_%": 23.75,
      "Iterations": 23,
      "Inertia_Drop_%": 2.77
    },
    {
      "K": 10,
      "Inertia": 251811.21,
      "Silhouette_Score_Sample5000": 0.1041,
      "Min_Cluster_Size": 320,
      "Min_Cluster_%": 0.78,
      "Max_Cluster_%": 17.98,
      "Iterations": 17,
      "Inertia_Drop_%": 2.53
    }
  ],
  "clusters": [
    {
      "cluster": 0,
      "customers": 12570,
      "yes": 745,
      "share_pct": 30.53,
      "sub_rate_pct": 5.93
    },
    {
      "cluster": 1,
      "customers": 8451,
      "yes": 1817,
      "share_pct": 20.52,
      "sub_rate_pct": 21.5
    },
    {
      "cluster": 2,
      "customers": 12883,
      "yes": 511,
      "share_pct": 31.29,
      "sub_rate_pct": 3.97
    },
    {
      "cluster": 3,
      "customers": 1655,
      "yes": 67,
      "share_pct": 4.02,
      "sub_rate_pct": 4.05
    },
    {
      "cluster": 4,
      "customers": 1515,
      "yes": 967,
      "share_pct": 3.68,
      "sub_rate_pct": 63.83
    },
    {
      "cluster": 5,
      "customers": 4102,
      "yes": 532,
      "share_pct": 9.96,
      "sub_rate_pct": 12.97
    }
  ],
  "subscription_rules": [
    {
      "antecedents_str": "macro_emp=Low_lt5100, poutcome=success",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0216,
      "confidence": 0.6659,
      "lift": 5.9107,
      "leverage": 0.018,
      "conviction": 2.6561
    },
    {
      "antecedents_str": "default=no, poutcome=success",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.021,
      "confidence": 0.6591,
      "lift": 5.8498,
      "leverage": 0.0174,
      "conviction": 2.6026
    },
    {
      "antecedents_str": "macro_emp=Low_lt5100, pdays_status=Recent_0_27d",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0234,
      "confidence": 0.6514,
      "lift": 5.7814,
      "leverage": 0.0194,
      "conviction": 2.5451
    },
    {
      "antecedents_str": "poutcome=success",
      "consequents_str": "y=yes",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0217,
      "confidence": 0.6511,
      "lift": 5.7795,
      "leverage": 0.018,
      "conviction": 2.5435
    },
    {
      "antecedents_str": "default=no, pdays_status=Recent_0_27d",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0228,
      "confidence": 0.6458,
      "lift": 5.7318,
      "leverage": 0.0188,
      "conviction": 2.5049
    },
    {
      "antecedents_str": "pdays_status=Recent_0_27d",
      "consequents_str": "y=yes",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0235,
      "confidence": 0.6383,
      "lift": 5.6654,
      "leverage": 0.0193,
      "conviction": 2.4531
    },
    {
      "antecedents_str": "age_group=Senior_56_plus, macro_emp=Low_lt5100",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0155,
      "confidence": 0.3988,
      "lift": 3.5394,
      "leverage": 0.0112,
      "conviction": 1.4758
    },
    {
      "antecedents_str": "education=university.degree, macro_emp=Low_lt5100",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0304,
      "confidence": 0.2989,
      "lift": 2.6531,
      "leverage": 0.0189,
      "conviction": 1.2656
    },
    {
      "antecedents_str": "job=admin., macro_emp=Low_lt5100",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0247,
      "confidence": 0.2826,
      "lift": 2.5081,
      "leverage": 0.0148,
      "conviction": 1.2368
    },
    {
      "antecedents_str": "campaign_group=1_call, macro_emp=Low_lt5100",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0427,
      "confidence": 0.2672,
      "lift": 2.3714,
      "leverage": 0.0247,
      "conviction": 1.2108
    },
    {
      "antecedents_str": "age_group=Senior_56_plus, contact=cellular",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0159,
      "confidence": 0.2663,
      "lift": 2.3636,
      "leverage": 0.0092,
      "conviction": 1.2094
    },
    {
      "antecedents_str": "macro_emp=Low_lt5100, marital=single",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0306,
      "confidence": 0.2652,
      "lift": 2.354,
      "leverage": 0.0176,
      "conviction": 1.2076
    },
    {
      "antecedents_str": "default=no, macro_emp=Low_lt5100",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0768,
      "confidence": 0.262,
      "lift": 2.3256,
      "leverage": 0.0438,
      "conviction": 1.2024
    },
    {
      "antecedents_str": "age_group=Senior_56_plus, default=no",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0161,
      "confidence": 0.2564,
      "lift": 2.2756,
      "leverage": 0.009,
      "conviction": 1.1933
    },
    {
      "antecedents_str": "contact=cellular, macro_emp=Low_lt5100",
      "consequents_str": "y=yes",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0741,
      "confidence": 0.2509,
      "lift": 2.2269,
      "leverage": 0.0408,
      "conviction": 1.1845
    },
    {
      "antecedents_str": "macro_emp=Mid_5100_5200",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.2667,
      "confidence": 0.9587,
      "lift": 1.0804,
      "leverage": 0.0199,
      "conviction": 2.7282
    },
    {
      "antecedents_str": "default=unknown",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.198,
      "confidence": 0.9485,
      "lift": 1.0689,
      "leverage": 0.0128,
      "conviction": 2.1861
    },
    {
      "antecedents_str": "contact=telephone",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.3462,
      "confidence": 0.9477,
      "lift": 1.068,
      "leverage": 0.022,
      "conviction": 2.1532
    },
    {
      "antecedents_str": "macro_emp=High_ge5200",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.3731,
      "confidence": 0.9466,
      "lift": 1.0668,
      "leverage": 0.0234,
      "conviction": 2.1112
    },
    {
      "antecedents_str": "campaign_group=6_plus_calls",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0777,
      "confidence": 0.9451,
      "lift": 1.065,
      "leverage": 0.0047,
      "conviction": 2.0503
    },
    {
      "antecedents_str": "job=blue-collar",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.2092,
      "confidence": 0.931,
      "lift": 1.0493,
      "leverage": 0.0098,
      "conviction": 1.634
    },
    {
      "antecedents_str": "education=basic.9y",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.1353,
      "confidence": 0.9218,
      "lift": 1.0388,
      "leverage": 0.0051,
      "conviction": 1.4398
    },
    {
      "antecedents_str": "job=services",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0885,
      "confidence": 0.9186,
      "lift": 1.0352,
      "leverage": 0.003,
      "conviction": 1.3837
    },
    {
      "antecedents_str": "education=basic.6y",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0511,
      "confidence": 0.9179,
      "lift": 1.0345,
      "leverage": 0.0017,
      "conviction": 1.3729
    },
    {
      "antecedents_str": "job=technician, marital=divorced",
      "consequents_str": "y=no",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0172,
      "confidence": 0.9159,
      "lift": 1.0322,
      "leverage": 0.0005,
      "conviction": 1.3398
    },
    {
      "antecedents_str": "job=entrepreneur",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0323,
      "confidence": 0.9148,
      "lift": 1.031,
      "leverage": 0.001,
      "conviction": 1.3229
    },
    {
      "antecedents_str": "age_group=YoungAdult_26_35, marital=divorced",
      "consequents_str": "y=no",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0205,
      "confidence": 0.9146,
      "lift": 1.0307,
      "leverage": 0.0006,
      "conviction": 1.3192
    },
    {
      "antecedents_str": "age_group=MidCareer_36_55",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.4682,
      "confidence": 0.9142,
      "lift": 1.0303,
      "leverage": 0.0138,
      "conviction": 1.3132
    },
    {
      "antecedents_str": "campaign_group=4_5_calls",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0942,
      "confidence": 0.9132,
      "lift": 1.0291,
      "leverage": 0.0027,
      "conviction": 1.2973
    },
    {
      "antecedents_str": "poutcome=nonexistent",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.7871,
      "confidence": 0.9117,
      "lift": 1.0274,
      "leverage": 0.021,
      "conviction": 1.2756
    },
    {
      "antecedents_str": "education=high.school, marital=divorced",
      "consequents_str": "y=no",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0264,
      "confidence": 0.9102,
      "lift": 1.0258,
      "leverage": 0.0007,
      "conviction": 1.2551
    },
    {
      "antecedents_str": "job=self-employed, marital=married",
      "consequents_str": "y=no",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.02,
      "confidence": 0.9093,
      "lift": 1.0247,
      "leverage": 0.0005,
      "conviction": 1.242
    },
    {
      "antecedents_str": "education=high.school, marital=married",
      "consequents_str": "y=no",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.1137,
      "confidence": 0.9079,
      "lift": 1.0232,
      "leverage": 0.0026,
      "conviction": 1.2232
    },
    {
      "antecedents_str": "pdays_status=Never_999",
      "consequents_str": "y=no",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.874,
      "confidence": 0.9074,
      "lift": 1.0226,
      "leverage": 0.0193,
      "conviction": 1.2169
    }
  ],
  "profile_rules": [
    {
      "antecedents_str": "contact=cellular, education=professional.course",
      "consequents_str": "job=technician",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0553,
      "confidence": 0.6547,
      "lift": 4.0001,
      "leverage": 0.0414,
      "conviction": 2.4219
    },
    {
      "antecedents_str": "education=professional.course, poutcome=nonexistent",
      "consequents_str": "job=technician",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0712,
      "confidence": 0.6436,
      "lift": 3.9325,
      "leverage": 0.0531,
      "conviction": 2.3467
    },
    {
      "antecedents_str": "education=professional.course",
      "consequents_str": "job=technician",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0806,
      "confidence": 0.633,
      "lift": 3.8678,
      "leverage": 0.0597,
      "conviction": 2.2789
    },
    {
      "antecedents_str": "job=services",
      "consequents_str": "education=high.school",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0651,
      "confidence": 0.6756,
      "lift": 2.9245,
      "leverage": 0.0428,
      "conviction": 2.3703
    },
    {
      "antecedents_str": "education=basic.9y, marital=married",
      "consequents_str": "job=blue-collar",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0627,
      "confidence": 0.6213,
      "lift": 2.7647,
      "leverage": 0.04,
      "conviction": 2.0471
    },
    {
      "antecedents_str": "education=basic.9y, poutcome=nonexistent",
      "consequents_str": "job=blue-collar",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0777,
      "confidence": 0.6035,
      "lift": 2.6856,
      "leverage": 0.0488,
      "conviction": 1.9553
    },
    {
      "antecedents_str": "education=basic.9y, pdays_status=Never_999",
      "consequents_str": "job=blue-collar",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0866,
      "confidence": 0.6021,
      "lift": 2.6795,
      "leverage": 0.0543,
      "conviction": 1.9486
    },
    {
      "antecedents_str": "education=basic.9y, loan=no",
      "consequents_str": "job=blue-collar",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0731,
      "confidence": 0.6005,
      "lift": 2.6721,
      "leverage": 0.0457,
      "conviction": 1.9405
    },
    {
      "antecedents_str": "poutcome=failure",
      "consequents_str": "macro_emp=Low_lt5100",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0863,
      "confidence": 0.8356,
      "lift": 2.5498,
      "leverage": 0.0524,
      "conviction": 4.0895
    },
    {
      "antecedents_str": "job=management",
      "consequents_str": "education=university.degree",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0501,
      "confidence": 0.7055,
      "lift": 2.3883,
      "leverage": 0.0291,
      "conviction": 2.3928
    },
    {
      "antecedents_str": "default=unknown, macro_emp=Mid_5100_5200",
      "consequents_str": "contact=telephone",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0603,
      "confidence": 0.8643,
      "lift": 2.3661,
      "leverage": 0.0348,
      "conviction": 4.6774
    },
    {
      "antecedents_str": "job=blue-collar, macro_emp=Mid_5100_5200",
      "consequents_str": "contact=telephone",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0573,
      "confidence": 0.8217,
      "lift": 2.2495,
      "leverage": 0.0318,
      "conviction": 3.5604
    },
    {
      "antecedents_str": "age_group=YoungAdult_26_35, job=admin.",
      "consequents_str": "education=university.degree",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0691,
      "confidence": 0.6192,
      "lift": 2.096,
      "leverage": 0.0362,
      "conviction": 1.8502
    },
    {
      "antecedents_str": "macro_emp=Mid_5100_5200, poutcome=nonexistent",
      "consequents_str": "contact=telephone",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.198,
      "confidence": 0.7605,
      "lift": 2.082,
      "leverage": 0.1029,
      "conviction": 2.6506
    },
    {
      "antecedents_str": "housing=no, macro_emp=Mid_5100_5200",
      "consequents_str": "contact=telephone",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.1003,
      "confidence": 0.756,
      "lift": 2.0697,
      "leverage": 0.0519,
      "conviction": 2.6017
    },
    {
      "antecedents_str": "job=admin., marital=single",
      "consequents_str": "education=university.degree",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0569,
      "confidence": 0.6046,
      "lift": 2.0468,
      "leverage": 0.0291,
      "conviction": 1.7822
    },
    {
      "antecedents_str": "macro_emp=Mid_5100_5200",
      "consequents_str": "contact=telephone",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.1992,
      "confidence": 0.7162,
      "lift": 1.9606,
      "leverage": 0.0976,
      "conviction": 2.2362
    },
    {
      "antecedents_str": "education=university.degree, marital=single",
      "consequents_str": "age_group=YoungAdult_26_35",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0718,
      "confidence": 0.6711,
      "lift": 1.8615,
      "leverage": 0.0332,
      "conviction": 1.9441
    },
    {
      "antecedents_str": "job=admin., marital=single",
      "consequents_str": "age_group=YoungAdult_26_35",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0597,
      "confidence": 0.6346,
      "lift": 1.7603,
      "leverage": 0.0258,
      "conviction": 1.75
    },
    {
      "antecedents_str": "macro_emp=High_ge5200, marital=single",
      "consequents_str": "age_group=YoungAdult_26_35",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.063,
      "confidence": 0.6095,
      "lift": 1.6908,
      "leverage": 0.0257,
      "conviction": 1.6378
    },
    {
      "antecedents_str": "default=no, marital=single",
      "consequents_str": "age_group=YoungAdult_26_35",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.1484,
      "confidence": 0.6064,
      "lift": 1.6821,
      "leverage": 0.0602,
      "conviction": 1.6248
    },
    {
      "antecedents_str": "contact=cellular, marital=single",
      "consequents_str": "age_group=YoungAdult_26_35",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.1174,
      "confidence": 0.6063,
      "lift": 1.682,
      "leverage": 0.0476,
      "conviction": 1.6245
    },
    {
      "antecedents_str": "campaign_group=6_plus_calls, poutcome=nonexistent",
      "consequents_str": "macro_emp=High_ge5200",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0502,
      "confidence": 0.6511,
      "lift": 1.6521,
      "leverage": 0.0198,
      "conviction": 1.7367
    },
    {
      "antecedents_str": "campaign_group=6_plus_calls",
      "consequents_str": "macro_emp=High_ge5200",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0502,
      "confidence": 0.6103,
      "lift": 1.5486,
      "leverage": 0.0178,
      "conviction": 1.5549
    },
    {
      "antecedents_str": "contact=cellular, default=unknown",
      "consequents_str": "macro_emp=High_ge5200",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0645,
      "confidence": 0.6083,
      "lift": 1.5435,
      "leverage": 0.0227,
      "conviction": 1.5468
    },
    {
      "antecedents_str": "poutcome=failure",
      "consequents_str": "contact=cellular",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.096,
      "confidence": 0.9294,
      "lift": 1.4644,
      "leverage": 0.0304,
      "conviction": 5.1773
    },
    {
      "antecedents_str": "macro_emp=Low_lt5100",
      "consequents_str": "contact=cellular",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.2954,
      "confidence": 0.9015,
      "lift": 1.4203,
      "leverage": 0.0874,
      "conviction": 3.7089
    },
    {
      "antecedents_str": "default=unknown, marital=married",
      "consequents_str": "age_group=MidCareer_36_55",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.1056,
      "confidence": 0.6939,
      "lift": 1.355,
      "leverage": 0.0277,
      "conviction": 1.5939
    },
    {
      "antecedents_str": "default=unknown, job=blue-collar",
      "consequents_str": "age_group=MidCareer_36_55",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0527,
      "confidence": 0.6854,
      "lift": 1.3384,
      "leverage": 0.0133,
      "conviction": 1.5509
    },
    {
      "antecedents_str": "default=unknown, job=blue-collar",
      "consequents_str": "marital=married",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0607,
      "confidence": 0.7896,
      "lift": 1.3047,
      "leverage": 0.0142,
      "conviction": 1.8766
    },
    {
      "antecedents_str": "age_group=MidCareer_36_55, job=blue-collar",
      "consequents_str": "marital=married",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.103,
      "confidence": 0.7873,
      "lift": 1.3008,
      "leverage": 0.0238,
      "conviction": 1.8557
    },
    {
      "antecedents_str": "default=unknown",
      "consequents_str": "age_group=MidCareer_36_55",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.1372,
      "confidence": 0.6574,
      "lift": 1.2837,
      "leverage": 0.0303,
      "conviction": 1.4241
    },
    {
      "antecedents_str": "education=basic.4y",
      "consequents_str": "marital=married",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0784,
      "confidence": 0.773,
      "lift": 1.2772,
      "leverage": 0.017,
      "conviction": 1.739
    },
    {
      "antecedents_str": "marital=divorced",
      "consequents_str": "age_group=MidCareer_36_55",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.073,
      "confidence": 0.6517,
      "lift": 1.2726,
      "leverage": 0.0156,
      "conviction": 1.4008
    },
    {
      "antecedents_str": "age_group=MidCareer_36_55, default=unknown",
      "consequents_str": "marital=married",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.1056,
      "confidence": 0.7698,
      "lift": 1.2719,
      "leverage": 0.0226,
      "conviction": 1.7147
    },
    {
      "antecedents_str": "age_group=Senior_56_plus",
      "consequents_str": "marital=married",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.0666,
      "confidence": 0.7657,
      "lift": 1.2651,
      "leverage": 0.014,
      "conviction": 1.6849
    },
    {
      "antecedents_str": "age_group=MidCareer_36_55, education=basic.9y",
      "consequents_str": "marital=married",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0603,
      "confidence": 0.765,
      "lift": 1.264,
      "leverage": 0.0126,
      "conviction": 1.68
    },
    {
      "antecedents_str": "macro_emp=Mid_5100_5200, marital=married",
      "consequents_str": "age_group=MidCareer_36_55",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.117,
      "confidence": 0.6434,
      "lift": 1.2564,
      "leverage": 0.0239,
      "conviction": 1.3682
    },
    {
      "antecedents_str": "job=blue-collar, marital=married",
      "consequents_str": "age_group=MidCareer_36_55",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.103,
      "confidence": 0.6343,
      "lift": 1.2387,
      "leverage": 0.0198,
      "conviction": 1.3342
    },
    {
      "antecedents_str": "job=blue-collar, macro_emp=Mid_5100_5200",
      "consequents_str": "marital=married",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0516,
      "confidence": 0.7399,
      "lift": 1.2225,
      "leverage": 0.0094,
      "conviction": 1.5178
    },
    {
      "antecedents_str": "contact=telephone, job=blue-collar",
      "consequents_str": "marital=married",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0748,
      "confidence": 0.7399,
      "lift": 1.2224,
      "leverage": 0.0136,
      "conviction": 1.5175
    },
    {
      "antecedents_str": "education=basic.4y, poutcome=nonexistent",
      "consequents_str": "age_group=MidCareer_36_55",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0559,
      "confidence": 0.6226,
      "lift": 1.2157,
      "leverage": 0.0099,
      "conviction": 1.2927
    },
    {
      "antecedents_str": "contact=telephone, marital=married",
      "consequents_str": "age_group=MidCareer_36_55",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.1466,
      "confidence": 0.621,
      "lift": 1.2126,
      "leverage": 0.0257,
      "conviction": 1.2873
    },
    {
      "antecedents_str": "education=university.degree, macro_emp=Low_lt5100",
      "consequents_str": "default=no",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0973,
      "confidence": 0.9579,
      "lift": 1.2108,
      "leverage": 0.0169,
      "conviction": 4.9622
    },
    {
      "antecedents_str": "default=unknown",
      "consequents_str": "marital=married",
      "antecedent_len": 1,
      "consequent_len": 1,
      "support": 0.1522,
      "confidence": 0.7293,
      "lift": 1.205,
      "leverage": 0.0259,
      "conviction": 1.4583
    },
    {
      "antecedents_str": "job=blue-collar, macro_emp=High_ge5200",
      "consequents_str": "marital=married",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0637,
      "confidence": 0.7283,
      "lift": 1.2033,
      "leverage": 0.0108,
      "conviction": 1.4527
    },
    {
      "antecedents_str": "job=blue-collar, poutcome=nonexistent",
      "consequents_str": "marital=married",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.1458,
      "confidence": 0.7279,
      "lift": 1.2027,
      "leverage": 0.0246,
      "conviction": 1.451
    },
    {
      "antecedents_str": "job=admin., macro_emp=Low_lt5100",
      "consequents_str": "default=no",
      "antecedent_len": 2,
      "consequent_len": 1,
      "support": 0.0829,
      "confidence": 0.9504,
      "lift": 1.2013,
      "leverage": 0.0139,
      "conviction": 4.2142
    }
  ],
  "top_itemsets": [
    {
      "itemsets_str": "pdays_status=Never_999",
      "length": 1,
      "support": 0.9632
    },
    {
      "itemsets_str": "y=no",
      "length": 1,
      "support": 0.8873
    },
    {
      "itemsets_str": "pdays_status=Never_999, y=no",
      "length": 2,
      "support": 0.874
    },
    {
      "itemsets_str": "poutcome=nonexistent",
      "length": 1,
      "support": 0.8634
    },
    {
      "itemsets_str": "pdays_status=Never_999, poutcome=nonexistent",
      "length": 2,
      "support": 0.8634
    },
    {
      "itemsets_str": "loan=no",
      "length": 1,
      "support": 0.8242
    },
    {
      "itemsets_str": "loan=no, pdays_status=Never_999",
      "length": 2,
      "support": 0.7938
    },
    {
      "itemsets_str": "default=no",
      "length": 1,
      "support": 0.7912
    },
    {
      "itemsets_str": "poutcome=nonexistent, y=no",
      "length": 2,
      "support": 0.7871
    },
    {
      "itemsets_str": "pdays_status=Never_999, poutcome=nonexistent, y=no",
      "length": 3,
      "support": 0.7871
    },
    {
      "itemsets_str": "default=no, pdays_status=Never_999",
      "length": 2,
      "support": 0.7559
    },
    {
      "itemsets_str": "loan=no, y=no",
      "length": 2,
      "support": 0.7307
    },
    {
      "itemsets_str": "loan=no, pdays_status=Never_999, y=no",
      "length": 3,
      "support": 0.7195
    },
    {
      "itemsets_str": "loan=no, pdays_status=Never_999, poutcome=nonexistent",
      "length": 3,
      "support": 0.7117
    },
    {
      "itemsets_str": "loan=no, poutcome=nonexistent",
      "length": 2,
      "support": 0.7117
    },
    {
      "itemsets_str": "default=no, y=no",
      "length": 2,
      "support": 0.6893
    },
    {
      "itemsets_str": "default=no, pdays_status=Never_999, y=no",
      "length": 3,
      "support": 0.6768
    },
    {
      "itemsets_str": "default=no, pdays_status=Never_999, poutcome=nonexistent",
      "length": 3,
      "support": 0.6685
    },
    {
      "itemsets_str": "default=no, poutcome=nonexistent",
      "length": 2,
      "support": 0.6685
    },
    {
      "itemsets_str": "default=no, loan=no",
      "length": 2,
      "support": 0.6518
    },
    {
      "itemsets_str": "loan=no, poutcome=nonexistent, y=no",
      "length": 3,
      "support": 0.6483
    },
    {
      "itemsets_str": "contact=cellular",
      "length": 1,
      "support": 0.6347
    },
    {
      "itemsets_str": "default=no, loan=no, pdays_status=Never_999",
      "length": 3,
      "support": 0.6227
    },
    {
      "itemsets_str": "marital=married",
      "length": 1,
      "support": 0.6052
    },
    {
      "itemsets_str": "default=no, poutcome=nonexistent, y=no",
      "length": 3,
      "support": 0.6016
    },
    {
      "itemsets_str": "contact=cellular, pdays_status=Never_999",
      "length": 2,
      "support": 0.6007
    },
    {
      "itemsets_str": "marital=married, pdays_status=Never_999",
      "length": 2,
      "support": 0.5859
    },
    {
      "itemsets_str": "default=no, loan=no, y=no",
      "length": 3,
      "support": 0.5673
    },
    {
      "itemsets_str": "default=no, loan=no, poutcome=nonexistent",
      "length": 3,
      "support": 0.5509
    },
    {
      "itemsets_str": "marital=married, y=no",
      "length": 2,
      "support": 0.5438
    }
  ]
};
