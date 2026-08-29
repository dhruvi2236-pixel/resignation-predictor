# ==========================================================
# Human Resource Analytics
# Module: Hypothesis Testing
# ==========================================================

from typing import Any
from scipy.stats import ttest_ind


def hypothesis_testing(data):

    print("\n" + "=" * 60)
    print("              HYPOTHESIS TESTING")
    print("=" * 60)

    # Employees who resigned
    resigned = data[
        data["Resigned"] == True
    ]["Employee_Satisfaction_Score"]

    # Employees who did not resign
    not_resigned = data[
        data["Resigned"] == False
    ]["Employee_Satisfaction_Score"]

    # Perform independent sample t-test
    test_result: Any = ttest_ind(
        resigned,
        not_resigned,
        equal_var=False
    )

    # Get test results
    t_statistic: float = float(test_result[0])
    p_value: float = float(test_result[1])

    print("\nT-Test Results")
    print("-" * 40)

    print(f"T-Statistic : {t_statistic:.4f}")
    print(f"P-Value     : {p_value:.4f}")

    # Significance level
    alpha: float = 0.05

    print("\nDecision")
    print("-" * 40)

    if p_value < alpha:
        print("Reject the Null Hypothesis (H0).")
        print(
            "There is a significant difference "
            "in employee satisfaction."
        )
    else:
        print("Fail to Reject the Null Hypothesis (H0).")
        print(
            "There is no significant difference "
            "in employee satisfaction."
        )

    print("\nHypothesis Testing Completed Successfully.")