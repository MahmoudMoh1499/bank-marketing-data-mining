"""Leak-free preprocessing and classification evaluation helpers for Part B."""

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def prepare_modeling_data(
    raw_df: pd.DataFrame,
    drop_duplicates: bool = True,
    drop_duration: bool = True,
) -> tuple[pd.DataFrame, pd.Series, dict[str, Any]]:
    """Prepare X and binary y from the raw dataset without mutating raw_df.

    Transformations performed (all row-independent, zero target/test leakage):
    1. Optionally drop exact duplicate rows (keep='first').
    2. Retain literal 'unknown' as an explicit category in categorical columns.
    3. Handle sentinel pdays = 999 by engineering:
       - `pdays_contacted`: binary flag (1 if pdays != 999 else 0)
       - `pdays_clean`: actual days elapsed (0..27) if contacted, else 0
       and dropping the raw `pdays` column containing 999.
    4. Strictly drop `duration` to prevent post-call data leakage.
    5. Encode target `y` as binary integer (yes -> 1, no -> 0).
    """
    df = raw_df.copy()
    audit: dict[str, Any] = {"raw_rows": len(df)}

    if drop_duplicates:
        n_dups = int(df.duplicated(keep="first").sum())
        df = df.drop_duplicates(keep="first").reset_index(drop=True)
        audit["duplicates_removed"] = n_dups
    else:
        audit["duplicates_removed"] = 0

    # Replace sentinel pdays = 999 with explicit binary indicator + clean numeric days
    df["pdays_contacted"] = (df["pdays"] != 999).astype(int)
    df["pdays_clean"] = np.where(df["pdays"] == 999, 0, df["pdays"]).astype(int)
    df = df.drop(columns=["pdays"])

    if drop_duration and "duration" in df.columns:
        df = df.drop(columns=["duration"])
        audit["duration_excluded"] = True
    else:
        audit["duration_excluded"] = False

    y = (df["y"] == "yes").astype(int)
    X = df.drop(columns=["y"])

    audit["final_rows"] = len(X)
    audit["n_features_raw"] = X.shape[1]
    audit["positive_rate_%"] = round(100.0 * float(y.mean()), 2)
    return X, y, audit


def build_preprocessor(
    numeric_cols: list[str],
    categorical_cols: list[str],
    scale_numeric: bool = True,
) -> ColumnTransformer:
    """Build a leak-free ColumnTransformer fitted strictly inside Pipelines."""
    num_transformer: Any = StandardScaler() if scale_numeric else "passthrough"
    cat_transformer = OneHotEncoder(handle_unknown="ignore", sparse_output=False)

    return ColumnTransformer(
        transformers=[
            ("num", num_transformer, numeric_cols),
            ("cat", cat_transformer, categorical_cols),
        ],
        remainder="drop",
    )


def save_split_indices(
    train_idx: np.ndarray | pd.Index,
    test_idx: np.ndarray | pd.Index,
    filepath: str | Path,
    metadata: dict[str, Any] | None = None,
) -> Path:
    """Persist train/test split indices to JSON for exact reuse across models and phases."""
    path = Path(filepath)
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "metadata": metadata or {},
        "train_indices": [int(i) for i in train_idx],
        "test_indices": [int(i) for i in test_idx],
    }
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return path


def evaluate_binary_classifier(
    estimator: Any,
    X_test: pd.DataFrame,
    y_test: pd.Series,
    model_name: str,
) -> tuple[dict[str, Any], np.ndarray, np.ndarray]:
    """Evaluate a fitted classifier on the held-out test set focusing on minority class (y=1)."""
    y_pred = estimator.predict(X_test)
    if hasattr(estimator, "predict_proba"):
        y_prob = estimator.predict_proba(X_test)[:, 1]
    else:
        y_prob = y_pred.astype(float)

    cm = confusion_matrix(y_test, y_pred)
    tn, fp, fn, tp = cm.ravel()

    metrics = {
        "Model": model_name,
        "Accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
        "Precision (yes)": round(float(precision_score(y_test, y_pred, zero_division=0)), 4),
        "Recall (yes)": round(float(recall_score(y_test, y_pred, zero_division=0)), 4),
        "F1-Score (yes)": round(float(f1_score(y_test, y_pred, zero_division=0)), 4),
        "ROC-AUC": round(float(roc_auc_score(y_test, y_prob)), 4),
        "PR-AUC": round(float(average_precision_score(y_test, y_prob)), 4),
        "TN": int(tn),
        "FP": int(fp),
        "FN": int(fn),
        "TP": int(tp),
    }
    return metrics, cm, y_prob
