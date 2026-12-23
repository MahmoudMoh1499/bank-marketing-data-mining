"""Unsupervised K-Means clustering utilities for Part C (strictly target-free)."""

from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.compose import ColumnTransformer
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

CLUSTERING_NUMERIC_FEATURES = [
    "age",
    "campaign",
    "previous",
    "pdays_contacted",
    "pdays_clean",
    "nr.employed",
]

CLUSTERING_CATEGORICAL_FEATURES = [
    "job",
    "marital",
    "education",
    "default",
    "housing",
    "loan",
    "contact",
    "month",
    "day_of_week",
    "poutcome",
]

EXCLUDED_CLUSTERING_FEATURES = [
    "y",
    "duration",
    "emp.var.rate",
    "cons.price.idx",
    "cons.conf.idx",
    "euribor3m",
]


def prepare_clustering_data(
    raw_df: pd.DataFrame,
    drop_duplicates: bool = True,
) -> tuple[pd.DataFrame, pd.DataFrame, dict[str, Any]]:
    """Prepare target-free clustering features X_cluster and aligned post-hoc reference table.

    Strictly excludes `y`, `duration`, and redundant collinear macroeconomic features
    (`emp.var.rate`, `cons.price.idx`, `cons.conf.idx`, `euribor3m`), retaining
    `nr.employed` as the single representative macroeconomic indicator.

    Returns
    -------
    X_cluster : pd.DataFrame
        Target-free feature matrix for clustering (indexed by deduplicated 0..N-1).
    posthoc_ref : pd.DataFrame
        Aligned metadata containing `orig_row_index` and raw `y` for post-clustering
        analysis ONLY (never passed to preprocessing or K-Means).
    audit : dict
        Summary counts and verification flags.
    """
    df = raw_df.copy()
    df["orig_row_index"] = df.index
    raw_rows = len(df)

    if drop_duplicates:
        # Match Part B exact deduplication across all original 21 columns
        orig_cols = [c for c in raw_df.columns]
        n_dups = int(df.duplicated(subset=orig_cols, keep="first").sum())
        df = df.drop_duplicates(subset=orig_cols, keep="first").reset_index(drop=True)
    else:
        n_dups = 0

    # Engineer pdays features without treating 999 as a real number of days
    df["pdays_contacted"] = (df["pdays"] != 999).astype(int)
    df["pdays_clean"] = np.where(df["pdays"] == 999, 0, df["pdays"]).astype(int)

    # Separate post-hoc reference (original row index + y) BEFORE building X_cluster
    posthoc_ref = df[["orig_row_index", "y"]].copy()

    selected_cols = CLUSTERING_NUMERIC_FEATURES + CLUSTERING_CATEGORICAL_FEATURES
    X_cluster = df[selected_cols].copy()

    # Strict leakage assertions
    assert "y" not in X_cluster.columns, "Target 'y' must NEVER appear in X_cluster!"
    assert "duration" not in X_cluster.columns, "'duration' must be excluded from X_cluster!"
    assert "pdays" not in X_cluster.columns, "Raw 'pdays' with 999 sentinel must be excluded!"

    audit = {
        "raw_rows": raw_rows,
        "duplicates_removed": n_dups,
        "clustered_rows": len(X_cluster),
        "numeric_features": len(CLUSTERING_NUMERIC_FEATURES),
        "categorical_features": len(CLUSTERING_CATEGORICAL_FEATURES),
        "target_in_features": "y" in X_cluster.columns,
        "duration_in_features": "duration" in X_cluster.columns,
    }
    return X_cluster, posthoc_ref, audit


def build_clustering_preprocessor(
    numeric_cols: list[str] | None = None,
    categorical_cols: list[str] | None = None,
) -> ColumnTransformer:
    """Build a ColumnTransformer scaling numeric features and one-hot encoding categoricals."""
    num_cols = numeric_cols or CLUSTERING_NUMERIC_FEATURES
    cat_cols = categorical_cols or CLUSTERING_CATEGORICAL_FEATURES
    assert "y" not in num_cols and "y" not in cat_cols, "Target 'y' cannot enter preprocessor!"

    return ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), num_cols),
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), cat_cols),
        ],
        remainder="drop",
    )


def evaluate_kmeans_range(
    X_transformed: np.ndarray,
    k_values: range | list[int] = range(2, 11),
    n_init: int = 20,
    max_iter: int = 300,
    silhouette_sample_size: int = 5000,
    random_state: int = 42,
) -> pd.DataFrame:
    """Evaluate K-Means across K values using full-data inertia and sampled silhouette score."""
    results = []
    for k in k_values:
        km = KMeans(
            n_clusters=int(k),
            n_init=n_init,
            max_iter=max_iter,
            random_state=random_state,
        )
        labels = km.fit_predict(X_transformed)
        sil = float(
            silhouette_score(
                X_transformed,
                labels,
                sample_size=min(silhouette_sample_size, len(X_transformed)),
                random_state=random_state,
            )
        )
        counts = pd.Series(labels).value_counts()
        min_share = 100.0 * float(counts.min()) / len(labels)
        max_share = 100.0 * float(counts.max()) / len(labels)

        results.append(
            {
                "K": int(k),
                "Inertia": round(float(km.inertia_), 2),
                "Silhouette_Score_Sample5000": round(sil, 4),
                "Min_Cluster_Size": int(counts.min()),
                "Min_Cluster_%": round(min_share, 2),
                "Max_Cluster_%": round(max_share, 2),
                "Iterations": int(km.n_iter_),
            }
        )
    return pd.DataFrame(results)


def fit_final_kmeans_pipeline(
    X_cluster: pd.DataFrame,
    n_clusters: int,
    n_init: int = 20,
    max_iter: int = 300,
    random_state: int = 42,
) -> tuple[Pipeline, np.ndarray, np.ndarray]:
    """Fit the final target-free preprocessing + KMeans pipeline and return labels & matrix."""
    assert "y" not in X_cluster.columns, "Target 'y' must NEVER enter K-Means fitting!"
    assert "duration" not in X_cluster.columns, "'duration' must NEVER enter K-Means fitting!"

    pipe = Pipeline(
        steps=[
            ("preprocessor", build_clustering_preprocessor()),
            (
                "kmeans",
                KMeans(
                    n_clusters=int(n_clusters),
                    n_init=n_init,
                    max_iter=max_iter,
                    random_state=random_state,
                ),
            ),
        ]
    )
    pipe.fit(X_cluster)
    X_transformed = pipe.named_steps["preprocessor"].transform(X_cluster)
    labels = pipe.named_steps["kmeans"].labels_
    return pipe, labels, X_transformed


def compute_pca_projection(
    X_transformed: np.ndarray,
    n_components: int = 2,
    random_state: int = 42,
) -> tuple[np.ndarray, np.ndarray]:
    """Project preprocessed clustering matrix to 2D via PCA strictly for visualization."""
    pca = PCA(n_components=n_components, random_state=random_state)
    coords = pca.fit_transform(X_transformed)
    return coords, pca.explained_variance_ratio_


def build_cluster_profile_table(
    X_cluster: pd.DataFrame,
    labels: np.ndarray,
) -> pd.DataFrame:
    """Summarize size, numeric statistics, and dominant categories for each cluster (target-free)."""
    prof_df = X_cluster.copy()
    prof_df["Cluster"] = labels
    total_n = len(prof_df)

    rows = []
    for cl in sorted(prof_df["Cluster"].unique()):
        sub = prof_df[prof_df["Cluster"] == cl]
        n_cl = len(sub)
        top_job = sub["job"].value_counts().index[0]
        top_job_pct = 100.0 * sub["job"].value_counts().iloc[0] / n_cl
        top_edu = sub["education"].value_counts().index[0]
        top_edu_pct = 100.0 * sub["education"].value_counts().iloc[0] / n_cl
        top_mar = sub["marital"].value_counts().index[0]
        top_mar_pct = 100.0 * sub["marital"].value_counts().iloc[0] / n_cl
        cell_pct = 100.0 * (sub["contact"] == "cellular").mean()
        pout_succ_pct = 100.0 * (sub["poutcome"] == "success").mean()
        pout_fail_pct = 100.0 * (sub["poutcome"] == "failure").mean()
        pdays_cont_pct = 100.0 * sub["pdays_contacted"].mean()
        def_unk_pct = 100.0 * (sub["default"] == "unknown").mean()

        rows.append(
            {
                "Cluster": int(cl),
                "Customers": int(n_cl),
                "Share_%": round(100.0 * n_cl / total_n, 2),
                "Mean_Age": round(float(sub["age"].mean()), 1),
                "Median_Age": round(float(sub["age"].median()), 1),
                "Mean_Campaign": round(float(sub["campaign"].mean()), 2),
                "Mean_Previous": round(float(sub["previous"].mean()), 2),
                "Prev_Contacted_%": round(float(pdays_cont_pct), 1),
                "Mean_nr.employed": round(float(sub["nr.employed"].mean()), 1),
                "Cellular_%": round(float(cell_pct), 1),
                "Default_Unknown_%": round(float(def_unk_pct), 1),
                "Poutcome_Success_%": round(float(pout_succ_pct), 1),
                "Poutcome_Failure_%": round(float(pout_fail_pct), 1),
                "Top_Job": f"{top_job} ({top_job_pct:.1f}%)",
                "Top_Education": f"{top_edu} ({top_edu_pct:.1f}%)",
                "Top_Marital": f"{top_mar} ({top_mar_pct:.1f}%)",
            }
        )
    return pd.DataFrame(rows)


def compute_posthoc_subscription_table(
    posthoc_ref: pd.DataFrame,
    labels: np.ndarray,
) -> pd.DataFrame:
    """Reattach y strictly AFTER clustering to inspect subscription rates per cluster."""
    df_post = posthoc_ref.copy()
    df_post["Cluster"] = labels
    total_n = len(df_post)
    overall_rate = 100.0 * (df_post["y"] == "yes").mean()

    grouped = (
        df_post.groupby("Cluster")["y"]
        .agg(
            Customers="count",
            Subscribed_Yes=lambda s: int((s == "yes").sum()),
            Not_Subscribed_No=lambda s: int((s == "no").sum()),
        )
        .reset_index()
    )
    grouped["Share_%"] = (100.0 * grouped["Customers"] / total_n).round(2)
    grouped["Subscription_Rate_%"] = (
        100.0 * grouped["Subscribed_Yes"] / grouped["Customers"]
    ).round(2)
    grouped["Lift_vs_Baseline"] = (grouped["Subscription_Rate_%"] / overall_rate).round(2)
    return grouped


def save_clustering_artifacts(
    pipeline: Pipeline,
    metrics_df: pd.DataFrame,
    posthoc_ref: pd.DataFrame,
    labels: np.ndarray,
    model_path: str | Path,
    metrics_path: str | Path,
    assignments_path: str | Path,
) -> dict[str, Path]:
    """Persist fitted target-free K-Means pipeline, K-selection metrics, and cluster assignments."""
    # Verify fitted model contains ZERO target features before saving
    feat_names = list(pipeline.named_steps["preprocessor"].get_feature_names_out())
    assert not any(
        f.endswith("__y") or f == "y" or "duration" in f for f in feat_names
    ), f"Leakage check failed in saved model features: {feat_names}"

    m_path = Path(model_path)
    m_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, m_path)

    met_path = Path(metrics_path)
    met_path.parent.mkdir(parents=True, exist_ok=True)
    metrics_df.to_csv(met_path, index=False)

    assign_df = pd.DataFrame(
        {
            "orig_row_index": posthoc_ref["orig_row_index"].values,
            "cluster": labels.astype(int),
            "y": posthoc_ref["y"].values,
        }
    )
    assert assign_df["cluster"].isna().sum() == 0, "Missing cluster labels detected!"
    assert len(assign_df) == len(posthoc_ref), "Row alignment mismatch in cluster assignments!"

    a_path = Path(assignments_path)
    a_path.parent.mkdir(parents=True, exist_ok=True)
    assign_df.to_csv(a_path, index=False)

    return {"model": m_path, "metrics": met_path, "assignments": a_path}
