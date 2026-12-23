"""Reusable Matplotlib and Seaborn plotting utilities for Bank Marketing EDA.

Each helper enforces clear titles, labeled axes, readable annotations, and
consistent styling suitable for academic reporting.
"""

from typing import Iterable, Optional, Sequence

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns

from .data_utils import compute_subscription_rate

# Colorblind-friendly palette for consistent visual storytelling
PALETTE = {
    "no": "#4C72B0",
    "yes": "#DD8452",
    "primary": "#2B5B84",
    "accent": "#C44E52",
    "muted": "#8C8C8C",
    "highlight": "#55A868",
}


def set_plot_style() -> None:
    """Configure global Matplotlib and Seaborn styling for readable academic figures."""
    sns.set_theme(style="whitegrid", context="notebook")
    plt.rcParams.update(
        {
            "figure.dpi": 110,
            "axes.titlesize": 12,
            "axes.titleweight": "bold",
            "axes.labelsize": 10.5,
            "xtick.labelsize": 9.5,
            "ytick.labelsize": 9.5,
            "legend.fontsize": 9.5,
            "axes.spines.top": False,
            "axes.spines.right": False,
        }
    )


def plot_category_volume_and_rate(
    df: pd.DataFrame,
    col: str,
    title_prefix: str,
    category_label: str,
    order: Optional[Iterable] = None,
    horizontal: bool = True,
    figsize: tuple[float, float] = (14, 5),
) -> pd.DataFrame:
    """Plot category counts alongside term-deposit subscription rates.

    Parameters
    ----------
    df : pd.DataFrame
        Input dataframe containing `col` and target column `'y'`.
    col : str
        Categorical column to visualize.
    title_prefix : str
        Prefix for subplot titles (e.g., 'Job Category').
    category_label : str
        Axis label for categories.
    order : iterable, optional
        Explicit category ordering. Defaults to descending count order.
    horizontal : bool, default=True
        If True, draws horizontal bars (recommended for long category names).
    figsize : tuple of float
        Figure dimensions in inches.

    Returns
    -------
    pd.DataFrame
        Summary table with customer counts, dataset shares, and subscription rates.
    """
    overall_rate = 100.0 * (df["y"] == "yes").mean()

    if order is None:
        order_list = df[col].value_counts().index.tolist()
    else:
        order_list = list(order)

    summary = compute_subscription_rate(df, col, order=order_list)

    fig, axes = plt.subplots(1, 2, figsize=figsize)

    if horizontal:
        # Left panel: customer volume
        sns.barplot(
            data=summary,
            y=col,
            x="Total_Customers",
            color=PALETTE["primary"],
            ax=axes[0],
        )
        axes[0].set_title(f"{title_prefix}: Customer Count Distribution")
        axes[0].set_xlabel("Number of Customers")
        axes[0].set_ylabel(category_label)
        max_cnt = summary["Total_Customers"].max()
        axes[0].set_xlim(0, max_cnt * 1.22)
        for idx, row in summary.iterrows():
            axes[0].text(
                row["Total_Customers"] + max_cnt * 0.015,
                idx,
                f"{int(row['Total_Customers']):,} ({row['Share_of_Dataset_%']:.1f}%)",
                va="center",
                fontsize=8.5,
            )

        # Right panel: subscription rate (%)
        bar_colors = [
            PALETTE["yes"] if r >= overall_rate else PALETTE["no"]
            for r in summary["Subscription_Rate_%"]
        ]
        sns.barplot(
            data=summary,
            y=col,
            x="Subscription_Rate_%",
            hue=col,
            palette=dict(zip(summary[col], bar_colors)),
            dodge=False,
            legend=False,
            ax=axes[1],
        )
        axes[1].axvline(
            overall_rate,
            color=PALETTE["accent"],
            linestyle="--",
            linewidth=1.5,
            label=f"Overall Baseline ({overall_rate:.2f}%)",
        )
        axes[1].set_title(f"{title_prefix}: Term Deposit Subscription Rate")
        axes[1].set_xlabel("Subscription Rate (%)")
        axes[1].set_ylabel("")
        max_rate = max(summary["Subscription_Rate_%"].max(), overall_rate)
        axes[1].set_xlim(0, max_rate * 1.28)
        for idx, row in summary.iterrows():
            axes[1].text(
                row["Subscription_Rate_%"] + max_rate * 0.015,
                idx,
                f"{row['Subscription_Rate_%']:.1f}% (n={int(row['Subscribed']):,})",
                va="center",
                fontsize=8.5,
            )
        axes[1].legend(loc="lower right")
    else:
        # Vertical bars for compact category lists
        sns.barplot(
            data=summary,
            x=col,
            y="Total_Customers",
            color=PALETTE["primary"],
            ax=axes[0],
        )
        axes[0].set_title(f"{title_prefix}: Customer Count Distribution")
        axes[0].set_xlabel(category_label)
        axes[0].set_ylabel("Number of Customers")
        max_cnt = summary["Total_Customers"].max()
        axes[0].set_ylim(0, max_cnt * 1.18)
        for idx, row in summary.iterrows():
            axes[0].text(
                idx,
                row["Total_Customers"] + max_cnt * 0.02,
                f"{int(row['Total_Customers']):,}\n({row['Share_of_Dataset_%']:.1f}%)",
                ha="center",
                va="bottom",
                fontsize=8.5,
            )

        bar_colors = [
            PALETTE["yes"] if r >= overall_rate else PALETTE["no"]
            for r in summary["Subscription_Rate_%"]
        ]
        sns.barplot(
            data=summary,
            x=col,
            y="Subscription_Rate_%",
            hue=col,
            palette=dict(zip(summary[col], bar_colors)),
            dodge=False,
            legend=False,
            ax=axes[1],
        )
        axes[1].axhline(
            overall_rate,
            color=PALETTE["accent"],
            linestyle="--",
            linewidth=1.5,
            label=f"Overall Baseline ({overall_rate:.2f}%)",
        )
        axes[1].set_title(f"{title_prefix}: Term Deposit Subscription Rate")
        axes[1].set_xlabel(category_label)
        axes[1].set_ylabel("Subscription Rate (%)")
        max_rate = max(summary["Subscription_Rate_%"].max(), overall_rate)
        axes[1].set_ylim(0, max_rate * 1.24)
        for idx, row in summary.iterrows():
            axes[1].text(
                idx,
                row["Subscription_Rate_%"] + max_rate * 0.02,
                f"{row['Subscription_Rate_%']:.1f}%\n(n={int(row['Subscribed']):,})",
                ha="center",
                va="bottom",
                fontsize=8.5,
            )
        axes[1].legend(loc="upper right")

    plt.tight_layout()
    plt.show()
    return summary


def plot_numeric_grid(
    df: pd.DataFrame,
    cols: Sequence[str],
    ncols: int = 3,
    figsize: tuple[float, float] = (15, 12),
    suptitle: str = "Distributions of Numerical Features",
) -> None:
    """Plot histograms with median and mean markers for a list of numeric features."""
    nrows = int(np.ceil(len(cols) / ncols))
    fig, axes = plt.subplots(nrows, ncols, figsize=figsize)
    axes_flat = np.array(axes).ravel()

    for ax, col in zip(axes_flat, cols):
        series = df[col].dropna()
        sns.histplot(series, bins=30, kde=False, color=PALETTE["primary"], ax=ax)
        mean_val = series.mean()
        median_val = series.median()
        ax.axvline(mean_val, color=PALETTE["accent"], linestyle="--", linewidth=1.3, label=f"Mean: {mean_val:.2f}")
        ax.axvline(median_val, color=PALETTE["highlight"], linestyle="-", linewidth=1.3, label=f"Median: {median_val:.2f}")
        title_suffix = " (LEAKAGE)" if col == "duration" else (" (999=Never)" if col == "pdays" else "")
        ax.set_title(f"{col}{title_suffix}")
        ax.set_xlabel(col)
        ax.set_ylabel("Frequency")
        ax.legend(fontsize=8)

    for ax in axes_flat[len(cols):]:
        ax.set_visible(False)

    fig.suptitle(suptitle, fontsize=14, fontweight="bold", y=1.01)
    plt.tight_layout()
    plt.show()


def plot_confusion_matrices(
    cms_dict: dict[str, np.ndarray],
    figsize: tuple[float, float] = (16, 4.2),
) -> None:
    """Plot side-by-side annotated confusion matrices with counts and row percentages."""
    n = len(cms_dict)
    fig, axes = plt.subplots(1, n, figsize=figsize)
    if n == 1:
        axes = [axes]

    for ax, (name, cm) in zip(axes, cms_dict.items()):
        row_sums = cm.sum(axis=1, keepdims=True)
        pct = np.divide(100.0 * cm, row_sums, where=row_sums != 0)
        annot = np.array(
            [
                [f"{cm[i, j]:,}\n({pct[i, j]:.1f}%)" for j in range(2)]
                for i in range(2)
            ]
        )
        sns.heatmap(
            cm,
            annot=annot,
            fmt="",
            cmap="Blues",
            cbar=False,
            xticklabels=["Pred: No", "Pred: Yes"],
            yticklabels=["Actual: No", "Actual: Yes"],
            linewidths=0.8,
            ax=ax,
        )
        ax.set_title(name, fontsize=11, fontweight="bold")
        ax.set_xlabel("Predicted Label")
        ax.set_ylabel("True Label")

    plt.tight_layout()
    plt.show()


def plot_roc_and_pr_curves(
    y_true: pd.Series | np.ndarray,
    probs_dict: dict[str, np.ndarray],
    figsize: tuple[float, float] = (14, 5.5),
) -> None:
    """Plot comparative ROC and Precision-Recall curves on the same held-out test set."""
    from sklearn.metrics import (
        average_precision_score,
        precision_recall_curve,
        roc_auc_score,
        roc_curve,
    )

    colors = [PALETTE["muted"], PALETTE["primary"], PALETTE["yes"], PALETTE["highlight"], PALETTE["accent"]]
    fig, axes = plt.subplots(1, 2, figsize=figsize)

    # Left: ROC Curve
    for (name, y_prob), color in zip(probs_dict.items(), colors):
        fpr, tpr, _ = roc_curve(y_true, y_prob)
        auc_val = roc_auc_score(y_true, y_prob)
        ls = "--" if "Dummy" in name else "-"
        axes[0].plot(fpr, tpr, label=f"{name} (AUC = {auc_val:.3f})", color=color, linestyle=ls, linewidth=2.0)

    axes[0].plot([0, 1], [0, 1], color="black", linestyle=":", linewidth=1.2, label="Random Chance (AUC = 0.500)")
    axes[0].set_title("ROC Curves — Held-Out Test Set")
    axes[0].set_xlabel("False Positive Rate (FPR)")
    axes[0].set_ylabel("True Positive Rate (Recall)")
    axes[0].legend(loc="lower right", fontsize=9)

    # Right: Precision-Recall Curve
    pos_rate = float(np.mean(y_true))
    for (name, y_prob), color in zip(probs_dict.items(), colors):
        if "Dummy" in name:
            continue
        prec, rec, _ = precision_recall_curve(y_true, y_prob)
        ap_val = average_precision_score(y_true, y_prob)
        axes[1].plot(rec, prec, label=f"{name} (AP = {ap_val:.3f})", color=color, linestyle="-", linewidth=2.0)

    axes[1].axhline(pos_rate, color=PALETTE["muted"], linestyle="--", linewidth=1.6, label=f"Dummy / No-Skill Baseline (AP = {pos_rate:.3f})")
    axes[1].set_title("Precision-Recall Curves — Minority Class ('yes')")
    axes[1].set_xlabel("Recall (Minority Class 'yes')")
    axes[1].set_ylabel("Precision (Minority Class 'yes')")
    axes[1].set_xlim(0, 1.02)
    axes[1].set_ylim(0, 1.02)
    axes[1].legend(loc="upper right", fontsize=9)

    plt.tight_layout()
    plt.show()


def plot_elbow_and_silhouette(
    metrics_df: pd.DataFrame,
    selected_k: Optional[int] = None,
    figsize: tuple[float, float] = (14.5, 5.0),
) -> None:
    """Plot K-Means Elbow (Inertia) and Silhouette Score (5,000-sample) curves side by side."""
    fig, axes = plt.subplots(1, 2, figsize=figsize)

    # Left: Elbow Curve (Full-data Inertia)
    axes[0].plot(
        metrics_df["K"],
        metrics_df["Inertia"],
        marker="o",
        linewidth=2.2,
        markersize=7,
        color=PALETTE["primary"],
    )
    if selected_k is not None:
        sel_row = metrics_df[metrics_df["K"] == selected_k].iloc[0]
        axes[0].axvline(selected_k, color=PALETTE["accent"], linestyle="--", linewidth=1.4, label=f"Selected K = {selected_k}")
        axes[0].scatter([selected_k], [sel_row["Inertia"]], color=PALETTE["accent"], s=90, zorder=5)
        axes[0].legend(loc="upper right")
    axes[0].set_title("Elbow Curve: K-Means Inertia (Full Dataset, n = 41,176)")
    axes[0].set_xlabel("Number of Clusters (K)")
    axes[0].set_ylabel("Within-Cluster Sum of Squares (Inertia)")
    axes[0].set_xticks(metrics_df["K"])

    # Right: Silhouette Score (5,000-sample)
    axes[1].plot(
        metrics_df["K"],
        metrics_df["Silhouette_Score_Sample5000"],
        marker="s",
        linewidth=2.2,
        markersize=7,
        color=PALETTE["highlight"],
    )
    if selected_k is not None:
        sel_row = metrics_df[metrics_df["K"] == selected_k].iloc[0]
        axes[1].axvline(selected_k, color=PALETTE["accent"], linestyle="--", linewidth=1.4, label=f"Selected K = {selected_k}")
        axes[1].scatter([selected_k], [sel_row["Silhouette_Score_Sample5000"]], color=PALETTE["accent"], s=90, zorder=5)
        axes[1].legend(loc="upper right")
    for _, row in metrics_df.iterrows():
        axes[1].text(
            row["K"],
            row["Silhouette_Score_Sample5000"] + 0.004,
            f"{row['Silhouette_Score_Sample5000']:.3f}",
            ha="center",
            va="bottom",
            fontsize=8.5,
        )
    axes[1].set_title("Silhouette Score vs. K (Reproducible 5,000-Row Sample)")
    axes[1].set_xlabel("Number of Clusters (K)")
    axes[1].set_ylabel("Silhouette Score")
    axes[1].set_xticks(metrics_df["K"])
    axes[1].set_ylim(0, metrics_df["Silhouette_Score_Sample5000"].max() * 1.18)

    plt.tight_layout()
    plt.show()


def plot_cluster_sizes(
    profile_df: pd.DataFrame,
    figsize: tuple[float, float] = (9.5, 4.6),
) -> None:
    """Plot customer counts and percentage shares across final K-Means clusters."""
    fig, ax = plt.subplots(figsize=figsize)
    cluster_labels = [f"Cluster {int(c)}" for c in profile_df["Cluster"]]
    palette = sns.color_palette("Set2", n_colors=len(profile_df))

    bars = ax.bar(cluster_labels, profile_df["Customers"], color=palette, width=0.58)
    ax.set_title(f"Cluster Size Distribution (Final K = {len(profile_df)}, n = {int(profile_df['Customers'].sum()):,})")
    ax.set_xlabel("Cluster ID (Arbitrary Unsupervised Identifier)")
    ax.set_ylabel("Number of Customers")
    ax.set_ylim(0, profile_df["Customers"].max() * 1.18)

    for bar, (_, row) in zip(bars, profile_df.iterrows()):
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            row["Customers"] + profile_df["Customers"].max() * 0.02,
            f"{int(row['Customers']):,}\n({row['Share_%']:.1f}%)",
            ha="center",
            va="bottom",
            fontsize=9.5,
            fontweight="bold",
        )

    plt.tight_layout()
    plt.show()


def plot_pca_clusters(
    pca_coords: np.ndarray,
    labels: np.ndarray,
    explained_var_ratio: np.ndarray,
    sample_n: int = 12000,
    random_state: int = 42,
    figsize: tuple[float, float] = (10.5, 6.2),
) -> None:
    """Plot 2D PCA projection of preprocessed features colored by K-Means cluster."""
    rng = np.random.RandomState(random_state)
    n_total = len(labels)
    if n_total > sample_n:
        idx = rng.choice(n_total, size=sample_n, replace=False)
        coords_plot = pca_coords[idx]
        labels_plot = labels[idx]
        sample_note = f"stratified/random display sample of {sample_n:,} of {n_total:,} points"
    else:
        coords_plot = pca_coords
        labels_plot = labels
        sample_note = f"all {n_total:,} points"

    unique_clusters = sorted(np.unique(labels))
    palette = sns.color_palette("Set2", n_colors=len(unique_clusters))

    fig, ax = plt.subplots(figsize=figsize)
    for cl, color in zip(unique_clusters, palette):
        mask = labels_plot == cl
        ax.scatter(
            coords_plot[mask, 0],
            coords_plot[mask, 1],
            s=14,
            alpha=0.45,
            color=color,
            label=f"Cluster {int(cl)} (n={(labels == cl).sum():,})",
            edgecolors="none",
        )
        # Plot full-dataset cluster centroid in 2D PCA space
        full_mask = labels == cl
        cx, cy = pca_coords[full_mask, 0].mean(), pca_coords[full_mask, 1].mean()
        ax.scatter(
            [cx],
            [cy],
            s=180,
            marker="X",
            color=color,
            edgecolors="black",
            linewidths=1.2,
            zorder=6,
        )
        ax.text(
            cx + 0.12,
            cy + 0.12,
            f"C{int(cl)}",
            fontsize=10,
            fontweight="bold",
            color="black",
            bbox=dict(boxstyle="round,pad=0.2", facecolor="white", alpha=0.82, edgecolor="gray"),
            zorder=7,
        )

    pc1_pct = 100.0 * explained_var_ratio[0]
    pc2_pct = 100.0 * explained_var_ratio[1]
    ax.set_title(
        f"2D PCA Visualization of K-Means Clusters ({pc1_pct + pc2_pct:.1f}% Variance Shown; {sample_note})",
        fontsize=11.5,
        fontweight="bold",
    )
    ax.set_xlabel(f"Principal Component 1 ({pc1_pct:.1f}% variance)")
    ax.set_ylabel(f"Principal Component 2 ({pc2_pct:.1f}% variance)")
    ax.legend(title="Cluster", loc="upper right", markerscale=1.8, frameon=True)
    plt.tight_layout()
    plt.show()


def plot_cluster_profile_heatmap(
    X_cluster: pd.DataFrame,
    labels: np.ndarray,
    figsize: tuple[float, float] = (12.0, 4.8),
) -> None:
    """Plot standardized cluster centroids (z-scores vs overall mean) for key numeric & behavioral indicators."""
    df_h = X_cluster.copy()
    df_h["cellular_channel"] = (df_h["contact"] == "cellular").astype(float)
    df_h["default_unknown"] = (df_h["default"] == "unknown").astype(float)
    df_h["poutcome_success"] = (df_h["poutcome"] == "success").astype(float)
    df_h["poutcome_failure"] = (df_h["poutcome"] == "failure").astype(float)

    cols = [
        "age",
        "campaign",
        "previous",
        "pdays_contacted",
        "pdays_clean",
        "nr.employed",
        "cellular_channel",
        "default_unknown",
        "poutcome_success",
        "poutcome_failure",
    ]
    df_h["Cluster"] = labels
    cluster_means = df_h.groupby("Cluster")[cols].mean()
    overall_means = df_h[cols].mean()
    overall_stds = df_h[cols].std().replace(0, 1.0)
    z_scores = (cluster_means - overall_means) / overall_stds
    z_scores.index = [f"Cluster {int(c)}" for c in z_scores.index]

    fig, ax = plt.subplots(figsize=figsize)
    sns.heatmap(
        z_scores,
        annot=True,
        fmt=".2f",
        cmap="RdBu_r",
        center=0,
        vmin=-2.5,
        vmax=2.5,
        linewidths=0.6,
        cbar_kws={"label": "Standardized Difference vs. Overall Mean (z-score)"},
        ax=ax,
    )
    ax.set_title("Cluster Profile Heatmap (Standardized Feature Means Relative to Population)")
    ax.set_xlabel("Customer & Campaign Attributes (Target 'y' Excluded)")
    ax.set_ylabel("Cluster")
    ax.tick_params(axis="x", rotation=32)
    ax.tick_params(axis="y", rotation=0)
    plt.tight_layout()
    plt.show()


def plot_cluster_subscription_rates(
    posthoc_df: pd.DataFrame,
    overall_rate: float,
    figsize: tuple[float, float] = (10.5, 4.8),
) -> None:
    """Plot post-hoc term deposit subscription rate (%) across clusters vs overall baseline."""
    fig, ax = plt.subplots(figsize=figsize)
    cluster_labels = [f"Cluster {int(c)}" for c in posthoc_df["Cluster"]]
    bar_colors = [
        PALETTE["yes"] if r >= overall_rate else PALETTE["no"]
        for r in posthoc_df["Subscription_Rate_%"]
    ]

    bars = ax.bar(cluster_labels, posthoc_df["Subscription_Rate_%"], color=bar_colors, width=0.56)
    ax.axhline(
        overall_rate,
        color=PALETTE["accent"],
        linestyle="--",
        linewidth=1.6,
        label=f"Overall Baseline ({overall_rate:.2f}%)",
    )
    ax.set_title("Post-Clustering Analysis: Term Deposit Subscription Rate by Cluster (y Excluded from Clustering)")
    ax.set_xlabel("Cluster ID (Arbitrary Identifier)")
    ax.set_ylabel("Subscription Rate (%)")
    ax.set_ylim(0, max(posthoc_df["Subscription_Rate_%"].max(), overall_rate) * 1.24)

    for bar, (_, row) in zip(bars, posthoc_df.iterrows()):
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            row["Subscription_Rate_%"] + 1.2,
            f"{row['Subscription_Rate_%']:.2f}%\n({int(row['Subscribed_Yes']):,}/{int(row['Customers']):,})",
            ha="center",
            va="bottom",
            fontsize=9.2,
            fontweight="bold",
        )

    ax.legend(loc="upper right")
    plt.tight_layout()
    plt.show()


def plot_support_sensitivity(
    sens_df: pd.DataFrame,
    selected_support: Optional[float] = None,
    title_prefix: str = "Apriori Support Threshold Sensitivity",
    figsize: tuple[float, float] = (14.0, 4.8),
) -> None:
    """Plot frequent itemset count, raw rule count, and runtime vs min_support."""
    fig, axes = plt.subplots(1, 2, figsize=figsize)

    axes[0].plot(
        sens_df["min_support"] * 100.0,
        sens_df["frequent_itemsets"],
        marker="o",
        linewidth=2.2,
        color=PALETTE["primary"],
        label="Frequent Itemsets",
    )
    axes[0].plot(
        sens_df["min_support"] * 100.0,
        sens_df["raw_rules"],
        marker="s",
        linewidth=2.2,
        color=PALETTE["yes"],
        label="Raw Rules (lift >= 1.0)",
    )
    if selected_support is not None:
        axes[0].axvline(
            selected_support * 100.0,
            color=PALETTE["accent"],
            linestyle="--",
            linewidth=1.5,
            label=f"Selected min_support = {selected_support:.3f}",
        )
    axes[0].set_title(f"{title_prefix}: Itemsets & Rules")
    axes[0].set_xlabel("Minimum Support (%)")
    axes[0].set_ylabel("Count")
    axes[0].legend(loc="upper right", fontsize=9)

    axes[1].bar(
        [f"{s * 100:.1f}%" for s in sens_df["min_support"]],
        sens_df["runtime_sec"],
        color=PALETTE["highlight"],
        width=0.52,
    )
    axes[1].set_title(f"{title_prefix}: Execution Time")
    axes[1].set_xlabel("Minimum Support (%)")
    axes[1].set_ylabel("Runtime (seconds)")
    max_t = max(float(sens_df["runtime_sec"].max()), 0.01)
    axes[1].set_ylim(0, max_t * 1.22)
    for idx, t_val in enumerate(sens_df["runtime_sec"]):
        axes[1].text(idx, t_val + max_t * 0.03, f"{t_val:.2f}s", ha="center", va="bottom", fontsize=9, fontweight="bold")

    plt.tight_layout()
    plt.show()


def plot_rules_scatter(
    rules_df: pd.DataFrame,
    title: str = "Association Rules: Support vs. Confidence (Colored by Lift)",
    figsize: tuple[float, float] = (9.5, 5.4),
) -> None:
    """Plot Support vs Confidence scatter colored by Lift for discovered rules."""
    fig, ax = plt.subplots(figsize=figsize)
    if len(rules_df) == 0:
        ax.text(0.5, 0.5, "No rules satisfied the selected thresholds.", ha="center", va="center", fontsize=12)
        ax.set_title(title)
        plt.tight_layout()
        plt.show()
        return

    sc = ax.scatter(
        rules_df["support"] * 100.0,
        rules_df["confidence"] * 100.0,
        c=rules_df["lift"],
        cmap="viridis",
        s=65,
        alpha=0.82,
        edgecolors="white",
        linewidths=0.6,
    )
    cbar = fig.colorbar(sc, ax=ax)
    cbar.set_label("Lift")
    ax.set_title(title)
    ax.set_xlabel("Support (%)")
    ax.set_ylabel("Confidence (%)")
    plt.tight_layout()
    plt.show()


def plot_top_rules_bar(
    rules_df: pd.DataFrame,
    title: str = "Top Association Rules Ranked by Lift",
    top_n: int = 10,
    bar_color: Optional[str] = None,
    figsize: tuple[float, float] = (12.0, 5.4),
) -> None:
    """Plot horizontal bar chart of top N association rules ranked by Lift."""
    top = rules_df.head(top_n).copy()
    fig, ax = plt.subplots(figsize=figsize)
    if len(top) == 0:
        ax.text(0.5, 0.5, "No rules to display.", ha="center", va="center", fontsize=12)
        ax.set_title(title)
        plt.tight_layout()
        plt.show()
        return

    top["Rule"] = top["antecedents_str"] + "  ->  " + top["consequents_str"]
    top = top.iloc[::-1].reset_index(drop=True)
    color = bar_color or PALETTE["yes"]

    ax.barh(top["Rule"], top["lift"], color=color, height=0.62)
    ax.axvline(1.0, color=PALETTE["muted"], linestyle="--", linewidth=1.2, label="Independence (Lift = 1.0)")
    max_lift = float(top["lift"].max())
    ax.set_xlim(0, max_lift * 1.34)
    for idx, row in top.iterrows():
        ax.text(
            row["lift"] + max_lift * 0.015,
            idx,
            f"Lift={row['lift']:.2f} | Conf={row['confidence'] * 100:.1f}% | Sup={row['support'] * 100:.1f}%",
            va="center",
            fontsize=8.5,
            fontweight="bold",
            color="#1E293B",
        )
    ax.set_title(title)
    ax.set_xlabel("Lift")
    ax.set_ylabel("Association Rule (Antecedent -> Consequent)")
    ax.legend(loc="lower right", fontsize=8.5)
    plt.tight_layout()
    plt.show()


def plot_profile_rules_heatmap(
    rules_df: pd.DataFrame,
    title: str = "Customer & Campaign Profile Co-Occurrence Rules (Lift Matrix)",
    top_n: int = 15,
    figsize: tuple[float, float] = (11.0, 5.6),
) -> None:
    """Plot an Antecedent x Consequent Lift heatmap for top Track 2 profile rules."""
    top = rules_df.head(top_n).copy()
    fig, ax = plt.subplots(figsize=figsize)
    if len(top) == 0:
        ax.text(0.5, 0.5, "No profile rules to display.", ha="center", va="center", fontsize=12)
        ax.set_title(title)
        plt.tight_layout()
        plt.show()
        return

    pivot = top.pivot_table(
        index="antecedents_str",
        columns="consequents_str",
        values="lift",
        aggfunc="max",
    )
    sns.heatmap(
        pivot,
        annot=True,
        fmt=".2f",
        cmap="YlOrRd",
        linewidths=0.6,
        cbar_kws={"label": "Lift"},
        ax=ax,
    )
    ax.set_title(title)
    ax.set_xlabel("Consequent Item")
    ax.set_ylabel("Antecedent Item(s)")
    ax.tick_params(axis="x", rotation=30)
    ax.tick_params(axis="y", rotation=0)
    plt.tight_layout()
    plt.show()



