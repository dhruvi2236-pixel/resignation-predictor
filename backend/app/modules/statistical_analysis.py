# ==========================================================
# Human Resource Analytics
# Module: Statistical Analysis
# ==========================================================

import numpy as np


def statistical_analysis(data):
    """
    Performs statistical analysis on the HR dataset.
    """

    print("\n" + "=" * 60)
    print("             STATISTICAL ANALYSIS")
    print("=" * 60)

    # -------------------------------------------------------
    # Age Statistics
    # -------------------------------------------------------

    print("\nAge Statistics")
    print("-" * 60)

    print(f"Average Age : {data['Age'].mean():.2f}")
    print(f"Median Age  : {data['Age'].median()}")
    print(f"Minimum Age : {data['Age'].min()}")
    print(f"Maximum Age : {data['Age'].max()}")

    # -------------------------------------------------------
    # Salary Statistics
    # -------------------------------------------------------

    print("\nSalary Statistics")
    print("-" * 60)

    print(f"Average Salary : ₹{data['Monthly_Salary'].mean():.2f}")
    print(f"Median Salary  : ₹{data['Monthly_Salary'].median():.2f}")
    print(f"Minimum Salary : ₹{data['Monthly_Salary'].min():.2f}")
    print(f"Maximum Salary : ₹{data['Monthly_Salary'].max():.2f}")

    # -------------------------------------------------------
    # Performance Statistics
    # -------------------------------------------------------

    print("\nPerformance Statistics")
    print("-" * 60)

    print(f"Average Performance : {data['Performance_Score'].mean():.2f}")

    # -------------------------------------------------------
    # Satisfaction Statistics
    # -------------------------------------------------------

    print("\nEmployee Satisfaction")
    print("-" * 60)

    print(f"Average Satisfaction : {data['Employee_Satisfaction_Score'].mean():.2f}")

    # -------------------------------------------------------
    # Standard Deviation
    # -------------------------------------------------------

    print("\nStandard Deviation")
    print("-" * 60)

    print(f"Salary Std. Deviation : {data['Monthly_Salary'].std():.2f}")

    # -------------------------------------------------------
    # Variance
    # -------------------------------------------------------

    print("\nVariance")
    print("-" * 60)

    print(f"Salary Variance : {data['Monthly_Salary'].var():.2f}")

    # -------------------------------------------------------
    # Correlation
    # -------------------------------------------------------

    print("\nCorrelation Matrix")
    print("-" * 60)

    correlation = data[
        [
            "Age",
            "Years_At_Company",
            "Monthly_Salary",
            "Performance_Score",
            "Employee_Satisfaction_Score",
        ]
    ].corr()

    print(correlation)

    print("\nStatistical Analysis Completed Successfully.")