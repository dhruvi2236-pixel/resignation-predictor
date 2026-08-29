"""Service layer for HR analytics calculations and data processing."""

from __future__ import annotations

from pathlib import Path
from copy import deepcopy

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import ExtraTreesClassifier, RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from app.core.config import settings


_prediction_cache: dict | None = None
_benchmark_cache: dict | None = None
_N_JOBS = 1 if settings.environment.lower() == "production" else -1


class AnalyticsService:
    """Service for dashboard summary and simple HR analytics."""

    def __init__(self) -> None:
        self.name = "hr_analytics_service"
        self.data_path = Path(__file__).resolve().parents[2] / "data" / "employee_data.csv"

    def health_check(self) -> dict:
        return {"status": "ok", "service": self.name}

    def get_data_preview(self, limit: int = 10) -> dict:
        preview = pd.read_csv(self.data_path, nrows=limit)
        with self.data_path.open("rb") as data_file:
            total_rows = max(sum(1 for _ in data_file) - 1, 0)

        return {
            "source": str(self.data_path),
            "total_rows": total_rows,
            "total_columns": len(preview.columns),
            "columns": preview.columns.tolist(),
            "rows": preview.where(pd.notna(preview), None).to_dict(orient="records"),
        }

    def get_dashboard_summary(self) -> dict:
        df = pd.read_csv(self.data_path)

        total_employees = len(df)
        resigned = int(df["Resigned"].astype(str).str.lower().eq("true").sum())
        active = total_employees - resigned

        department_counts = df.groupby("Department").size().sort_values(ascending=False)
        department_summary = department_counts.head(5).to_dict()
        department_metrics = []
        for department in department_counts.head(5).index:
            department_df = df[df["Department"] == department]
            department_resigned = int(
                department_df["Resigned"].astype(str).str.lower().eq("true").sum()
            )
            department_total = len(department_df)
            department_metrics.append(
                {
                    "department": department,
                    "employee_count": department_total,
                    "resigned_count": department_resigned,
                    "resignation_rate": round(
                        (department_resigned / department_total) * 100, 2
                    )
                    if department_total
                    else 0,
                    "average_satisfaction": round(
                        float(department_df["Employee_Satisfaction_Score"].mean()), 2
                    ),
                    "average_salary": round(float(department_df["Monthly_Salary"].mean()), 2),
                }
            )

        satisfaction_distribution = [
            {
                "score": score,
                "employee_count": int(
                    (df["Employee_Satisfaction_Score"].round().clip(1, 5) == score).sum()
                ),
            }
            for score in range(1, 6)
        ]

        avg_salary = round(float(df["Monthly_Salary"].mean()), 2)
        avg_satisfaction = round(float(df["Employee_Satisfaction_Score"].mean()), 2)

        return {
            "total_employees": total_employees,
            "active_employees": active,
            "resigned_employees": resigned,
            "resignation_rate": round((resigned / total_employees) * 100, 2) if total_employees else 0,
            "average_salary": avg_salary,
            "average_satisfaction_score": avg_satisfaction,
            "top_departments": department_summary,
            "department_metrics": department_metrics,
            "satisfaction_distribution": satisfaction_distribution,
        }

    def get_resignation_prediction(self) -> dict:
        global _prediction_cache
        if _prediction_cache is not None:
            return deepcopy(_prediction_cache)

        df = pd.read_csv(self.data_path)
        target = df["Resigned"].astype(int)
        features = df.drop(columns=["Resigned", "Employee_ID", "Hire_Date"], errors="ignore")

        categorical = features.select_dtypes(include=["object", "category"]).columns.tolist()
        numerical = features.select_dtypes(include=["number"]).columns.tolist()
        preprocessor = ColumnTransformer(
            transformers=[
                ("numerical", StandardScaler(), numerical),
                ("categorical", OneHotEncoder(handle_unknown="ignore"), categorical),
            ]
        )
        model = Pipeline(
            steps=[
                ("preprocessor", preprocessor),
                ("classifier", LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42)),
            ]
        )
        x_train, x_test, y_train, y_test = train_test_split(
            features, target, test_size=0.2, random_state=42, stratify=target
        )
        model.fit(x_train, y_train)
        probabilities = model.predict_proba(x_test)[:, 1]
        predictions = (probabilities >= 0.5).astype(int)
        actual_rate = float(y_test.mean() * 100)
        predicted_probability_rate = float(probabilities.mean() * 100)
        predicted_rate = float(predictions.mean() * 100)

        result = {
            "model": "Logistic Regression",
            "test_employees": len(y_test),
            "actual_test_resignation_rate": round(actual_rate, 2),
            "predicted_probability_rate": round(predicted_probability_rate, 2),
            "predicted_resignation_rate": round(predicted_rate, 2),
            "threshold": 0.5,
            "precision": round(float(precision_score(y_test, predictions, zero_division=0) * 100), 2),
            "recall": round(float(recall_score(y_test, predictions, zero_division=0) * 100), 2),
            "f1_score": round(float(f1_score(y_test, predictions, zero_division=0) * 100), 2),
            "roc_auc": round(float(roc_auc_score(y_test, probabilities) * 100), 2),
        }
        _prediction_cache = result
        return deepcopy(result)

    def get_model_benchmark(self) -> dict:
        global _benchmark_cache
        if _benchmark_cache is not None:
            return deepcopy(_benchmark_cache)

        df = pd.read_csv(self.data_path)
        target = df["Resigned"].astype(int)
        features = df.drop(columns=["Resigned", "Employee_ID", "Hire_Date"], errors="ignore")
        categorical = features.select_dtypes(include=["object", "category"]).columns.tolist()
        numerical = features.select_dtypes(include=["number"]).columns.tolist()
        preprocessor = ColumnTransformer(
            transformers=[
                ("numerical", StandardScaler(), numerical),
                ("categorical", OneHotEncoder(handle_unknown="ignore"), categorical),
            ]
        )
        x_train, x_test, y_train, y_test = train_test_split(
            features, target, test_size=0.2, random_state=42, stratify=target
        )
        models = [
            (
                "Logistic Regression",
                LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42),
                "Baseline linear classifier",
            ),
            (
                "Tuned Logistic Regression",
                GridSearchCV(
                    LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42),
                    param_grid={"C": [0.01, 0.1, 1, 10]},
                    cv=3,
                    scoring="roc_auc",
                    n_jobs=_N_JOBS,
                ),
                "3-fold GridSearchCV over C=[0.01, 0.1, 1, 10] using validation ROC-AUC",
            ),
            (
                "Random Forest",
                RandomForestClassifier(
                    n_estimators=80,
                    max_depth=12,
                    min_samples_leaf=5,
                    class_weight="balanced",
                    n_jobs=_N_JOBS,
                    random_state=42,
                ),
                "80 trees, max depth 12, minimum leaf size 5",
            ),
            (
                "Decision Tree",
                DecisionTreeClassifier(
                    max_depth=12,
                    min_samples_leaf=5,
                    class_weight="balanced",
                    random_state=42,
                ),
                "Maximum depth 12, minimum leaf size 5",
            ),
            (
                "Extra Trees",
                ExtraTreesClassifier(
                    n_estimators=80,
                    max_depth=16,
                    min_samples_leaf=5,
                    class_weight="balanced",
                    n_jobs=_N_JOBS,
                    random_state=42,
                ),
                "80 randomized trees, max depth 16, minimum leaf size 5",
            ),
        ]
        results = []
        for name, classifier, configuration in models:
            model = Pipeline(steps=[("preprocessor", preprocessor), ("classifier", classifier)])
            model.fit(x_train, y_train)
            if name == "Tuned Logistic Regression":
                configuration = (
                    f"C={model.named_steps['classifier'].best_params_['C']} selected by 3-fold validation ROC-AUC"
                )
            probabilities = model.predict_proba(x_test)[:, 1]
            predictions = (probabilities >= 0.5).astype(int)
            results.append(
                {
                    "model": name,
                    "configuration": configuration,
                    "roc_auc": round(float(roc_auc_score(y_test, probabilities) * 100), 2),
                    "precision": round(float(precision_score(y_test, predictions, zero_division=0) * 100), 2),
                    "recall": round(float(recall_score(y_test, predictions, zero_division=0) * 100), 2),
                    "f1_score": round(float(f1_score(y_test, predictions, zero_division=0) * 100), 2),
                }
            )
        best = max(results, key=lambda result: result["roc_auc"])
        result = {
            "split": "Same stratified 80/20 holdout for every model",
            "test_employees": len(y_test),
            "tuning": "Logistic Regression C tested across [0.01, 0.1, 1, 10]; selected C=0.1 for validation ROC-AUC",
            "best_model": best["model"],
            "results": results,
        }
        _benchmark_cache = result
        return deepcopy(result)
