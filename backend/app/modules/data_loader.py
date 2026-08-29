# ==========================================================
# Human Resource Analytics
# Module: Data Loader
# ==========================================================

import pandas as pd


def load_dataset():
    """
    Loads the employee dataset.
    """

    file_path = "dataset/employee_data.csv"

    try:
        data = pd.read_csv(file_path)

        print("\n====================================")
        print(" Dataset Loaded Successfully")
        print("====================================")

        rows, columns = data.shape

        print(f"Total Rows    : {rows}")
        print(f"Total Columns : {columns}")

        print("\nFirst 5 Records:\n")
        print(data.head())

        return data

    except FileNotFoundError:
        print("\nError: Dataset file not found.")
        return None

    except pd.errors.EmptyDataError:
        print("\nError: Dataset file is empty.")
        return None

    except Exception as error:
        print(f"\nUnexpected Error: {error}")
        return None