# ==========================================================
# Human Resource Analytics
# Module: Dataset Exploration
# ==========================================================

import pandas as pd


def explore_dataset(data):
    """
    Displays basic information about the dataset.
    """

    print("\n" + "=" * 60)
    print("           DATASET EXPLORATION")
    print("=" * 60)

    # Dataset Shape
    rows, columns = data.shape

    print(f"\nTotal Rows    : {rows}")
    print(f"Total Columns : {columns}")

    # Column Names
    print("\nColumn Names")
    print("-" * 60)

    for column in data.columns:
        print(column)

    # Data Types
    print("\nData Types")
    print("-" * 60)

    print(data.dtypes)

    # Missing Values
    print("\nMissing Values")
    print("-" * 60)

    missing = data.isnull().sum()

    print(missing)

    if missing.sum() == 0:
        print("\nNo missing values found.")
    else:
        print(f"\nTotal Missing Values : {missing.sum()}")

    # Duplicate Records
    print("\nDuplicate Records")
    print("-" * 60)

    duplicates = data.duplicated().sum()

    print(f"Duplicate Records : {duplicates}")

    # Statistical Summary
    print("\nStatistical Summary")
    print("-" * 60)

    print(data.describe())

    print("\nDataset exploration completed successfully.")