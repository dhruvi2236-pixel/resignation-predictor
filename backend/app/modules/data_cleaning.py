# ==========================================================
# Human Resource Analytics
# Module: Data Cleaning
# ==========================================================

import pandas as pd


def clean_dataset(data):
    """
    Cleans the dataset by checking missing values,
    removing duplicates, and converting data types.
    """

    print("\n" + "=" * 60)
    print("               DATA CLEANING")
    print("=" * 60)

    # -----------------------------------------
    # Missing Values
    # -----------------------------------------
    print("\nChecking Missing Values...")

    missing_values = data.isnull().sum().sum()

    if missing_values == 0:
        print("✅ No missing values found.")
    else:
        print(f"Total Missing Values : {missing_values}")

    # -----------------------------------------
    # Duplicate Records
    # -----------------------------------------
    print("\nChecking Duplicate Records...")

    duplicate_records = data.duplicated().sum()

    if duplicate_records == 0:
        print("✅ No duplicate records found.")
    else:
        data = data.drop_duplicates()
        print(f"{duplicate_records} duplicate records removed.")

    # -----------------------------------------
    # Convert Hire_Date to Datetime
    # -----------------------------------------
    print("\nConverting Hire_Date column...")

    try:
        data["Hire_Date"] = pd.to_datetime(data["Hire_Date"])

        print("✅ Hire_Date converted successfully.")

    except Exception as error:

        print("Error while converting Hire_Date.")
        print(error)

    # -----------------------------------------
    # Updated Data Types
    # -----------------------------------------
    print("\nUpdated Data Types\n")

    print(data.dtypes)

    print("\nDataset cleaning completed successfully.")

    return data