# ==========================================================
# Human Resource Analytics
# Module: Data Visualization
# ==========================================================

import matplotlib.pyplot as plt
import pandas as pd
import os


def add_percentage_labels(ax, values):

    maximum = max(values)

    for index, value in enumerate(values):

        ax.text(
            index,
            value + maximum * 0.015,
            f"{value:.1f}%",
            ha="center",
            va="bottom",
            fontsize=10
        )


def data_visualization(data):

    print("\n" + "=" * 60)
    print("              DATA VISUALIZATION")
    print("=" * 60)

    # Create graphs folder
    os.makedirs("graphs", exist_ok=True)

    # ======================================================
    # GRAPH 1
    # Employee Distribution by Department
    # ======================================================

    department_percentage = (
        data["Department"]
        .value_counts(normalize=True)
        .mul(100)
        .sort_values(ascending=True)
    )

    plt.figure(figsize=(10, 6))

    ax = department_percentage.plot(
        kind="barh"
    )

    plt.title(
        "Employee Distribution by Department",
        fontsize=15,
        fontweight="bold"
    )

    plt.xlabel("Employees (%)")
    plt.ylabel("Department")

    plt.xlim(
        0,
        department_percentage.max() + 3
    )

    for index, value in enumerate(
        department_percentage.values
    ):

        ax.text(
            value + 0.2,
            index,
            f"{value:.1f}%",
            va="center",
            fontsize=10
        )

    plt.tight_layout()

    plt.savefig(
        "graphs/01_employee_distribution_department.png",
        dpi=200,
        bbox_inches="tight"
    )

    plt.show()
    plt.close()

    print(
        "✓ Graph 1: Employee distribution by department"
    )

    # ======================================================
    # GRAPH 2
    # Resignation Rate by Department
    # ======================================================

    resignation_by_department = (
        data.groupby("Department")["Resigned"]
        .mean()
        .mul(100)
        .sort_values(ascending=True)
    )

    overall_resignation = (
        data["Resigned"].mean() * 100
    )

    plt.figure(figsize=(10, 6))

    ax = resignation_by_department.plot(
        kind="barh"
    )

    plt.axvline(
        overall_resignation,
        linestyle="--",
        linewidth=1.5,
        label=f"Overall: {overall_resignation:.1f}%"
    )

    plt.title(
        "Employee Resignation Rate by Department",
        fontsize=15,
        fontweight="bold"
    )

    plt.xlabel("Resignation Rate (%)")
    plt.ylabel("Department")

    plt.xlim(
        0,
        resignation_by_department.max() + 3
    )

    for index, value in enumerate(
        resignation_by_department.values
    ):

        ax.text(
            value + 0.15,
            index,
            f"{value:.1f}%",
            va="center",
            fontsize=10
        )

    plt.legend()

    plt.tight_layout()

    plt.savefig(
        "graphs/02_resignation_rate_department.png",
        dpi=200,
        bbox_inches="tight"
    )

    plt.show()
    plt.close()

    print(
        "✓ Graph 2: Resignation rate by department"
    )

    # ======================================================
    # GRAPH 3
    # Resignation Rate by Satisfaction Level
    # ======================================================

    satisfaction_group = pd.cut(
        data["Employee_Satisfaction_Score"],
        bins=[
            0,
            2.0,
            3.5,
            5
        ],
        labels=[
            "Dissatisfied",
            "Neutral",
            "Satisfied"
        ],
        include_lowest=True
    )

    satisfaction_resignation = (
        data.assign(
            Satisfaction_Group=satisfaction_group
        )
        .groupby(
            "Satisfaction_Group",
            observed=False
        )["Resigned"]
        .mean()
        .mul(100)
    )

    satisfaction_order = [
        "Dissatisfied",
        "Neutral",
        "Satisfied"
    ]

    satisfaction_resignation = (
        satisfaction_resignation
        .reindex(satisfaction_order)
        .fillna(0)
    )

    plt.figure(figsize=(8, 6))

    ax = satisfaction_resignation.plot(
        kind="bar"
    )

    plt.title(
        "Resignation Rate by Satisfaction Level",
        fontsize=15,
        fontweight="bold"
    )

    plt.xlabel("Satisfaction Level")
    plt.ylabel("Resignation Rate (%)")

    plt.ylim(
        0,
        satisfaction_resignation.max() + 4
    )

    plt.xticks(
        rotation=0
    )

    add_percentage_labels(
        ax,
        satisfaction_resignation.values
    )

    plt.tight_layout()

    plt.savefig(
        "graphs/03_satisfaction_vs_resignation.png",
        dpi=200,
        bbox_inches="tight"
    )

    plt.show()
    plt.close()

    print(
        "✓ Graph 3: Satisfaction vs resignation"
    )

    # ======================================================
    # GRAPH 4
    # Resignation Rate by Overtime Level
    # ======================================================

    overtime_group = pd.cut(
        data["Overtime_Hours"],
        bins=[
            -1,
            5,
            15,
            30
        ],
        labels=[
            "Low",
            "Medium",
            "High"
        ],
        include_lowest=True
    )

    overtime_resignation = (
        data.assign(
            Overtime_Group=overtime_group
        )
        .groupby(
            "Overtime_Group",
            observed=False
        )["Resigned"]
        .mean()
        .mul(100)
    )

    overtime_order = [
        "Low",
        "Medium",
        "High"
    ]

    overtime_resignation = (
        overtime_resignation
        .reindex(overtime_order)
        .fillna(0)
    )

    plt.figure(figsize=(8, 6))

    ax = overtime_resignation.plot(
        kind="bar"
    )

    plt.title(
        "Resignation Rate by Overtime Level",
        fontsize=15,
        fontweight="bold"
    )

    plt.xlabel("Overtime Level")
    plt.ylabel("Resignation Rate (%)")

    plt.ylim(
        0,
        overtime_resignation.max() + 4
    )

    plt.xticks(
        rotation=0
    )

    add_percentage_labels(
        ax,
        overtime_resignation.values
    )

    plt.tight_layout()

    plt.savefig(
        "graphs/04_overtime_vs_resignation.png",
        dpi=200,
        bbox_inches="tight"
    )

    plt.show()
    plt.close()

    print(
        "✓ Graph 4: Overtime vs resignation"
    )

    # ======================================================
    # COMPLETION
    # ======================================================

    print(
        "\nData Visualization Completed Successfully."
    )