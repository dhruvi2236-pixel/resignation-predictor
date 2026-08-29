# ==========================================================
# Human Resource Analytics
# Module: Data Preprocessing
# ==========================================================

import pandas as pd


def preprocess_dataset(data):
    """
    Perform feature engineering on the dataset.
    """

    print("\n" + "=" * 60)
    print("              DATA PREPROCESSING")
    print("=" * 60)

    # -----------------------------------------
    # Age Group
    # -----------------------------------------

    def age_group(age):
        if age <= 30:
            return "Young"
        elif age <= 45:
            return "Middle Age"
        else:
            return "Senior"

    data["Age_Group"] = data["Age"].apply(age_group)

    print("✓ Age_Group created.")

    # -----------------------------------------
    # Experience Level
    # -----------------------------------------

    def experience_level(years):
        if years <= 3:
            return "Junior"
        elif years <= 8:
            return "Mid-Level"
        else:
            return "Senior"

    data["Experience_Level"] = data["Years_At_Company"].apply(experience_level)

    print("✓ Experience_Level created.")

    # -----------------------------------------
    # Salary Category
    # -----------------------------------------

    def salary_category(salary):
        if salary < 5000:
            return "Low"
        elif salary < 8000:
            return "Medium"
        else:
            return "High"

    data["Salary_Category"] = data["Monthly_Salary"].apply(salary_category)

    print("✓ Salary_Category created.")

    # -----------------------------------------
    # Satisfaction Level
    # -----------------------------------------

    def satisfaction_level(score):
        if score < 2:
            return "Low"
        elif score < 4:
            return "Medium"
        else:
            return "High"

    data["Satisfaction_Level"] = data["Employee_Satisfaction_Score"].apply(satisfaction_level)

    print("✓ Satisfaction_Level created.")

    # -----------------------------------------
    # Overtime Category
    # -----------------------------------------

    def overtime_category(hours):
        if hours <= 5:
            return "Low"
        elif hours <= 15:
            return "Moderate"
        else:
            return "High"

    data["Overtime_Category"] = data["Overtime_Hours"].apply(overtime_category)

    print("✓ Overtime_Category created.")

    print("\nFeature Engineering Completed Successfully.")

    print("\nNew Dataset Shape")

    print(data.shape)

    print("\nNew Columns Added")

    print(data.columns[-5:])

    return data