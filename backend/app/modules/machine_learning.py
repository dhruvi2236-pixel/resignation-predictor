# ==========================================================

# Human Resource Analytics
# Module: Machine Learning
# Purpose: Employee Resignation Prediction
# ==========================================================

import os
import math

import pandas as pd
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score
)


def machine_learning(data: pd.DataFrame):
    """
    Predict employee resignation using Logistic Regression.
    """

    print("\n" + "=" * 60)
    print("                 MACHINE LEARNING")
    print("=" * 60)

    # ======================================================
    # 1. Target Column
    # ======================================================

    target_column = "Resigned"

    if target_column not in data.columns:
        print("\nERROR: 'Resigned' column not found.")
        return None

    # ======================================================
    # 2. Prepare Dataset
    # ======================================================

    columns_to_remove = [
        "Resigned",
        "Employee_ID",
        "Hire_Date"
    ]

    existing_columns = []

    for column in columns_to_remove:
        if column in data.columns:
            existing_columns.append(column)

    X = data.drop(
        columns=existing_columns
    )

    y = data[target_column].astype(int)

    # ======================================================
    # 3. Identify Feature Types
    # ======================================================

    categorical_columns = X.select_dtypes(
        include=["object", "category"]
    ).columns.tolist()

    numerical_columns = X.select_dtypes(
        include=[
            "int64",
            "float64",
            "int32",
            "float32"
        ]
    ).columns.tolist()

    print("\nTarget Variable:")
    print("Resigned")

    print("\nCategorical Features:")
    print(categorical_columns)

    print("\nNumerical Features:")
    print(numerical_columns)

    # ======================================================
    # 4. Preprocessing
    # ======================================================

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "numerical",
                StandardScaler(),
                numerical_columns
            ),
            (
                "categorical",
                OneHotEncoder(
                    handle_unknown="ignore"
                ),
                categorical_columns
            )
        ]
    )

    # ======================================================
    # 5. Logistic Regression Model
    # ======================================================

    model = Pipeline(
        steps=[
            (
                "preprocessor",
                preprocessor
            ),
            (
                "classifier",
                LogisticRegression(
                    max_iter=1000,
                    class_weight="balanced",
                    random_state=42
                )
            )
        ]
    )

    # ======================================================
    # 6. Split Dataset
    # ======================================================

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y
    )

    print("\nTraining Records :", len(X_train))
    print("Testing Records  :", len(X_test))

    # ======================================================
    # 7. Train Model
    # ======================================================

    print("\nTraining Logistic Regression Model...")

    model.fit(
        X_train,
        y_train
    )

    print("Model training completed.")

    # ======================================================
    # 8. Generate Predictions
    # ======================================================

    y_pred = model.predict(
        X_test
    )

    # ======================================================
    # 9. Model Performance
    # ======================================================

    accuracy = accuracy_score(
        y_test,
        y_pred
    )

    precision = precision_score(
        y_test,
        y_pred,
        zero_division=0
    )

    recall = recall_score(
        y_test,
        y_pred,
        zero_division=0
    )

    f1 = f1_score(
        y_test,
        y_pred,
        zero_division=0
    )

    print("\n" + "-" * 45)
    print("MODEL PERFORMANCE")
    print("-" * 45)

    print(
        f"Accuracy  : {accuracy * 100:.2f}%"
    )

    print(
        f"Precision : {precision * 100:.2f}%"
    )

    print(
        f"Recall    : {recall * 100:.2f}%"
    )

    print(
        f"F1-Score  : {f1 * 100:.2f}%"
    )

    # ======================================================
    # 10. Count Predictions
    # ======================================================

    resigned_count = 0
    not_resigned_count = 0

    for prediction in y_pred:

        if int(prediction) == 1:
            resigned_count += 1

        else:
            not_resigned_count += 1

    total_predictions = (
        resigned_count +
        not_resigned_count
    )

    if total_predictions == 0:
        print("\nERROR: No predictions available.")
        return None

    # ======================================================
    # 11. Calculate Percentages
    # ======================================================

    not_resigned_percentage = (
        not_resigned_count /
        total_predictions
    ) * 100

    resigned_percentage = (
        resigned_count /
        total_predictions
    ) * 100

    print("\n" + "-" * 45)
    print("EMPLOYEE RESIGNATION STATUS")
    print("-" * 45)

    print(
        f"Not Resigned : "
        f"{not_resigned_percentage:.2f}%"
    )

    print(
        f"Resigned     : "
        f"{resigned_percentage:.2f}%"
    )

    # ======================================================
    # 12. Create Graph Folder
    # ======================================================

    os.makedirs(
        "graphs",
        exist_ok=True
    )

    # ======================================================
    # 13. Prepare Chart Data
    # ======================================================

    labels = [
        "Not Resigned",
        "Resigned"
    ]

    values = [
        not_resigned_count,
        resigned_count
    ]

    percentages = [
        not_resigned_percentage,
        resigned_percentage
    ]

    # ======================================================
    # 14. Create Doughnut Chart
    # ======================================================

    plt.figure(
        figsize=(9, 7)
    )

    # IMPORTANT:
    # Do not unpack plt.pie() into variables.
    # This avoids the Pylance tuple-size error.

    pie_result = plt.pie(
        values,
        startangle=90,
        wedgeprops={
            "width": 0.40,
            "edgecolor": "white"
        }
    )

    # Get only the wedges from the result.
    wedges = pie_result[0]

    # ======================================================
    # 15. Add Percentages
    # ======================================================

    for index in range(len(wedges)):

        wedge = wedges[index]

        angle = (
            wedge.theta1 +
            wedge.theta2
        ) / 2

        angle_radians = math.radians(
            angle
        )

        x_position = (
            0.72 *
            math.cos(angle_radians)
        )

        y_position = (
            0.72 *
            math.sin(angle_radians)
        )

        plt.text(
            x_position,
            y_position,
            f"{percentages[index]:.1f}%",
            ha="center",
            va="center",
            fontsize=14,
            fontweight="bold"
        )

    # ======================================================
    # 16. Chart Title
    # ======================================================

    plt.title(
        "Employee Resignation Status",
        fontsize=18,
        fontweight="bold",
        pad=20
    )

    # ======================================================
    # 17. Legend
    # ======================================================

    plt.legend(
        wedges,
        labels,
        loc="lower center",
        bbox_to_anchor=(0.5, -0.05),
        ncol=2,
        frameon=False
    )

    plt.axis("equal")

    plt.tight_layout()

    # ======================================================
    # 18. Save Chart
    # ======================================================

    graph_path = (
        "graphs/"
        "employee_resignation_status.png"
    )

    plt.savefig(
        graph_path,
        dpi=200,
        bbox_inches="tight"
    )

    plt.show()

    plt.close()

    print(
        f"\nGraph saved to: {graph_path}"
    )

    # ======================================================
    # 19. Completion
    # ======================================================

    print("\n" + "=" * 60)
    print("          MACHINE LEARNING COMPLETED")
    print("=" * 60)

    return model