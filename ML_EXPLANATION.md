# Human Resource Analytics: End-to-End ML Explanation

## 1. Project purpose

This project is a Human Resource Analytics proof of concept. Its purpose is to study employee information and estimate the likelihood of employee resignation using historical data.

The project has two main parts:

- **Frontend:** A Next.js web dashboard where a user can view KPIs, department analysis, the employee data preview, and machine-learning results.
- **Backend:** A FastAPI Python service that reads the employee CSV, performs the calculations, trains the models, and returns results to the frontend.

The complete flow is:

```text
Employee CSV -> FastAPI backend -> Analytics and ML calculations -> JSON response -> Next.js dashboard
```

This is a POC, so the model results should support analysis and discussion. They should not be treated as automatic decisions about individual employees.

## 2. Dataset selection

The live dashboard uses:

`backend/data/employee_data.csv`

The dataset was selected because it contains both employee information and a historical outcome showing whether the employee resigned. This makes it appropriate for **supervised machine learning**.

In supervised learning, the model learns from examples where the correct answer is already known. Here:

- The input is an employee's profile and work information.
- The answer to learn is the `Resigned` column.
- `Resigned=False` means the employee did not resign.
- `Resigned=True` means the employee resigned.

The dataset contains:

- **100,000 employee records**
- **20 columns**
- **19 input columns and 1 target column**
- **90,000 non-resigned records and 9,000 resigned records**
- **9% overall historical resignation rate**
- **No missing values found during checking**
- **No duplicate rows found during checking**

The dataset includes a mixture of useful HR information:

- Personal and profile information: age, gender, education level
- Job information: department and job title
- Employment history: hire date and years at company
- Performance and development: performance score, training hours, promotions
- Workload: working hours, projects handled, overtime hours, sick days, and team size
- Compensation and experience: monthly salary and remote work frequency
- Employee sentiment: satisfaction score
- Historical outcome: resignation status

This mixture is useful because resignation is usually related to several factors together rather than only one field.

## 3. Why the `Resigned` column is the target

The project is trying to answer this question:

> Based on an employee's known information, how likely is the employee to resign?

Therefore, `Resigned` is the target variable. It has two possible values, True and False, so this is a **binary classification** problem.

The model does not learn from the employee ID because the ID is only a label. It also does not use the raw hire date directly in the current POC. The useful employment-duration information is already represented by `Years_At_Company`.

## 4. Initial data understanding and observations

Before training a model, it is important to understand what the data looks like. This prevents blindly applying algorithms and helps explain why later steps are needed.

The project checks:

- Number of rows and columns
- Column names and data types
- Missing values
- Duplicate records
- Descriptive statistics such as mean, minimum, maximum, and standard deviation
- Department sizes
- Resignation rates by department
- Satisfaction distribution
- Relationships between numerical variables using correlations
- Differences between employees who resigned and those who did not

### Important observed patterns

The verified data shows these descriptive patterns:

| Observation | Result in this dataset |
|---|---:|
| Overall resignation rate | 9.00% |
| Average employee age | 39.02 years |
| Average years at company | 6.13 years |
| Average monthly salary | 6785.02 |
| Average weekly work hours | 47.43 |
| Average overtime hours | 8.47 |
| Average satisfaction score | 3.14 out of 5 |

The resignation rate by department is not identical:

- Customer Support: 10.91%
- Sales: 10.23%
- Operations: 9.96%
- Marketing: 9.81%
- Human Resources: 8.65%
- IT: 7.99%
- Finance: 7.70%
- Engineering: 6.59%

The strongest descriptive pattern is connected with satisfaction:

- Employees in the low-satisfaction group had a much higher resignation rate in this dataset.
- Resigned employees had an average satisfaction score of 1.93.
- Non-resigned employees had an average satisfaction score of 3.26.
- Resigned employees had higher average overtime, 13.56 hours compared with 7.96 hours.
- Resigned employees had lower average tenure, 4.61 years compared with 6.28 years.
- Resigned employees had a lower average salary, 6269.97 compared with 6835.96.

These are associations in the available historical data. They do not prove that one factor directly causes resignation. For example, overtime and satisfaction may also be related to other workplace conditions.

## 5. Data cleaning

The project contains a cleaning module at:

`backend/app/modules/data_cleaning.py`

The cleaning process is designed to:

1. Check for missing values.
2. Check for duplicate records and remove duplicates if they exist.
3. Convert `Hire_Date` to a proper date type.
4. Display the updated data types.

For the current CSV, the checks found no missing values and no duplicate rows. Because there are no missing values, the live model does not need an imputation step for this version.

The live service reads the CSV directly and excludes `Employee_ID` and `Hire_Date` from the model features. The cleaning module is a reusable project module, but it is not currently called as a separate step by the live API service.

## 6. Data preprocessing for machine learning

Machine-learning algorithms cannot always use raw spreadsheet values directly. The current live model prepares the features inside a scikit-learn pipeline.

### 6.1 Separate target and input features

The target is separated first:

```python
target = df["Resigned"].astype(int)
features = df.drop(columns=["Resigned", "Employee_ID", "Hire_Date"])
```

The boolean target is converted into numbers:

- `False` becomes 0
- `True` becomes 1

### 6.2 Identify numerical and categorical columns

The service detects columns by their data type:

- Numerical columns include age, salary, overtime, training hours, and satisfaction score.
- Categorical columns include department, gender, job title, and education level.

### 6.3 Standardize numerical columns

The numerical columns are transformed with `StandardScaler`.

Standardization puts numerical variables on a comparable scale. This is especially important for Logistic Regression because salary, age, and satisfaction have very different numeric ranges.

The transformation is calculated using the training data and then applied to the test data. This prevents information from the test set being used while the model is learning.

### 6.4 Encode categorical columns

The categorical columns are transformed using `OneHotEncoder`.

For example, the `Department` value is converted into indicator columns such as whether the employee belongs to Engineering, Sales, Finance, and so on. The model can then work with these categories numerically.

The encoder uses `handle_unknown="ignore"`, meaning an unexpected category will not crash the pipeline.

### 6.5 Feature engineering module

The project also contains an earlier feature-engineering module at:

`backend/app/modules/data_preprocessing.py`

It can create these additional fields:

- `Age_Group`
- `Experience_Level`
- `Salary_Category`
- `Satisfaction_Level`
- `Overtime_Category`

These fields are useful for exploratory analysis and future model versions. However, they are not currently added to the feature set used by `AnalyticsService`. The live model uses the original numerical and categorical fields after scaling and encoding.

## 7. Feature selection

There is no automatic feature-selection algorithm in the current implementation. Instead, the project performs simple manual feature selection based on the meaning of each column.

### Removed features

- `Employee_ID`: Removed because it is an identifier and has no meaningful behavioral information.
- `Hire_Date`: Removed from the current model because raw date text is not directly useful to Logistic Regression. Tenure is already represented by `Years_At_Company`.
- `Resigned`: Removed from the input features because it is the target that the model is trying to predict. Including it would cause target leakage.

### Retained features

All other employee, job, workload, compensation, development, and satisfaction fields are retained. The reason is that the POC is designed to first test the predictive value of the available HR information rather than prematurely removing variables.

A future version could add formal feature selection using methods such as feature importance, regularization, mutual information, or recursive feature elimination. That should be done using training data only.

## 8. Exploratory data analysis

Exploratory Data Analysis, or EDA, is performed before or alongside modeling to understand patterns and potential data issues.

The project explores:

- Employee distribution by department
- Resignation rate by department
- Resignation rate by satisfaction group
- Numeric summaries for age, tenure, salary, performance, and satisfaction
- Correlations among selected numeric fields
- Differences between resigned and non-resigned groups
- Satisfaction-score distribution

The original visualization module is located at:

`backend/app/modules/data_visualization.py`

The dashboard also presents a simplified version of the EDA through KPI cards, department bars, satisfaction charts, and the workforce split.

The purpose of EDA is not to train the model directly. It helps us:

- Understand the population represented by the file
- Find data-quality problems
- Identify possible relationships
- Decide which columns need transformation
- Detect class imbalance
- Explain the model results to a non-technical audience

## 9. Training and testing split

The data is divided using a stratified 80/20 split:

- 80% is used for training.
- 20% is kept as unseen test data.
- With 100,000 records, the test set contains 20,000 records.

The split uses `random_state=42`, which makes the result reproducible. Running the same code with the same data produces the same split.

The split is stratified using the `Resigned` target. This keeps approximately the same proportion of resigned and non-resigned employees in both the training and test sets.

This is important because only 9% of the records represent resignation. Without stratification, a split could have an unhelpful distribution of the two classes.

The preprocessing steps are fitted as part of the model pipeline on the training portion and then applied to the test portion. This helps prevent data leakage.

## 10. Why Logistic Regression was selected

Logistic Regression is the main prediction model in this POC.

It is a suitable starting model because:

1. The target has two classes: resigned or not resigned.
2. It is a well-established algorithm for binary classification.
3. It produces probabilities between 0 and 1, which are useful for estimating resignation risk.
4. It is relatively easy to explain compared with more complex models.
5. It works well with standardized numerical features and one-hot encoded categorical features.
6. It provides a strong and understandable baseline for comparing other algorithms.
7. It trains efficiently on a dataset of 100,000 rows.

The model uses `class_weight="balanced"` because resignations are the minority class. This gives additional importance to the resigned class during training instead of allowing the model to focus mostly on the 91% non-resigned records.

The model uses a probability threshold of 0.50:

- Probability below 0.50: classified as not likely to resign.
- Probability at least 0.50: classified as likely to resign.

This threshold is a business decision and could be adjusted later. For example, HR might prefer a lower threshold if it is more important to identify as many possible at-risk employees as possible.

## 11. Why other models were benchmarked

Using only one algorithm would not tell us whether the chosen model is a good fit. The project compares several models using the same training and testing data.

### Logistic Regression

This is the baseline linear model. It is simple, fast, interpretable, and produces probabilities.

### Tuned Logistic Regression

This version uses `GridSearchCV` to test different values of the regularization parameter `C`:

```text
C = 0.01, 0.1, 1, 10
```

Tuning checks whether a different amount of regularization improves performance.

### Random Forest

Random Forest combines many decision trees. It can model non-linear relationships and interactions between features, such as combinations of overtime, satisfaction, and tenure.

### Decision Tree

A Decision Tree is easy to visualize and explain as a sequence of decisions. It is included as a simple non-linear comparison model.

### Extra Trees

Extra Trees is another tree-ensemble method with additional randomization. It provides a different tree-based comparison and can sometimes generalize well on tabular data.

All models use the same preprocessing approach and the same stratified holdout test set. This makes the comparison fairer.

## 12. Evaluation metrics

Accuracy is not the only useful metric because the dataset is imbalanced. A model could appear accurate by mostly predicting the majority class.

The project reports:

- **Precision:** Of the employees predicted as likely to resign, how many actually resigned?
- **Recall:** Of the employees who actually resigned, how many did the model identify?
- **F1 score:** A combined measure of precision and recall.
- **ROC-AUC:** How well the model ranks resigned employees above non-resigned employees across different thresholds.

For HR retention planning, recall can be important because missing a genuinely at-risk employee may be more costly than reviewing some additional false positives.

## 13. Current model results

The current implementation produced these results on the 20,000-record test set:

| Model | ROC-AUC | Precision | Recall | F1 score |
|---|---:|---:|---:|---:|
| Logistic Regression | 99.31% | 66.25% | 97.39% | 78.86% |
| Tuned Logistic Regression | 99.31% | 66.25% | 97.39% | 78.86% |
| Random Forest | 98.98% | 62.42% | 96.89% | 75.93% |
| Decision Tree | 94.58% | 64.78% | 91.17% | 75.74% |
| Extra Trees | 98.71% | 54.19% | 97.39% | 69.63% |

Logistic Regression is currently selected because it achieved the highest ROC-AUC and F1 score in this run, while also being easier to explain than the tree ensembles.

The prediction endpoint reports:

- Actual test resignation rate: 9.00%
- Average predicted probability: 13.63%
- Predicted resignation rate at the 50% threshold: 13.23%
- Recall: 97.39%
- Precision: 66.25%
- ROC-AUC: 99.31%

These results are promising for this dataset, but they should be interpreted carefully. Very high scores can happen when a dataset contains strong patterns or synthetic relationships. Validation on real, future employee data is still required before production use.

## 14. How prediction works in the application

When the user opens the model-results section, the frontend calls the backend API:

```text
GET /api/v1/prediction
```

The backend then:

1. Loads the employee CSV.
2. Separates the target and input features.
3. Removes the identifier and raw date.
4. Builds the numerical scaler and categorical encoder.
5. Splits the data into training and testing portions.
6. Trains Logistic Regression on the training data.
7. Generates probabilities for the unseen test data.
8. Converts probabilities into classifications using the 0.50 threshold.
9. Calculates the evaluation metrics.
10. Returns the result to the frontend as JSON.

The result is cached in memory after the first calculation so that later requests do not retrain the model unnecessarily during the same backend process.

The current endpoint summarizes predictions for the test set. It does not yet accept a new employee form and return an individual employee risk score.

## 15. Main API endpoints

The backend exposes these endpoints under `/api/v1`:

| Endpoint | Purpose |
|---|---|
| `/health` | Confirms that the backend service is running |
| `/summary` | Returns employee counts, resignation rate, department metrics, and satisfaction distribution |
| `/data-preview` | Returns the first 10 CSV rows and dataset metadata |
| `/prediction` | Trains or loads the Logistic Regression result and returns prediction metrics |
| `/benchmark` | Compares the five implemented models |

The API is defined in:

`backend/app/api/v1/endpoints/analytics.py`

The main calculations are in:

`backend/app/services/analytics_service.py`

## 16. Limitations and future improvements

The current project is a POC and has several limitations:

- The data is CSV-based instead of stored in a database.
- The prediction endpoint reports aggregate test-set results rather than individual employee predictions.
- The live model does not currently use the additional engineered fields from `data_preprocessing.py`.
- The raw hire date is excluded instead of being converted into richer time-based features.
- There is no formal feature-selection experiment yet.
- There is no time-based validation using newer employees as a future test period.
- The results show association, not causation.
- The model should not be used to make automatic employment decisions.
- Real deployment would require privacy controls, authentication, audit logging, fairness checks, monitoring, and validation on representative real-world data.

Useful future work would include:

1. Add an individual employee prediction API.
2. Add tenure-at-prediction-date and other carefully designed features.
3. Compare models using cross-validation and time-based validation.
4. Add calibration checks so predicted probabilities better represent real risk.
5. Add explainability, such as feature contribution summaries.
6. Add fairness analysis across relevant groups.
7. Add automated tests and model monitoring.
8. Move from CSV storage to a secure database.

## 17. Short explanation for a professor

> We selected an employee dataset with 100,000 records and 20 columns because it contains employee characteristics together with a known resignation outcome. This makes it suitable for supervised binary classification. We first explored the data by checking its shape, types, missing values, duplicates, distributions, department resignation rates, satisfaction patterns, and numerical relationships. We found no missing values or duplicate rows, but we found class imbalance because only 9% of employees had resigned. We removed the employee ID because it is only an identifier, and we removed the raw hire date because tenure is already represented by years at the company. Numerical features were standardized and categorical features were one-hot encoded inside a scikit-learn pipeline. We used a stratified 80/20 train-test split so the resignation balance remained similar in both sets and so the test data stayed unseen during training. Logistic Regression was selected as the main model because it is suitable for binary classification, produces probabilities, is efficient, and is easier to explain. We benchmarked it against tuned Logistic Regression, Random Forest, Decision Tree, and Extra Trees using ROC-AUC, precision, recall, and F1 score. Logistic Regression achieved the strongest result in the current run, with 99.31% ROC-AUC and 78.86% F1 score. These results are useful for this POC, but they require further validation on real future data before production use.

## 18. Code locations at a glance

- Frontend dashboard: `frontend/app/page.tsx`
- ML process page: `frontend/app/process/page.tsx`
- Frontend API helper: `frontend/lib/api.ts`
- FastAPI application: `backend/app/main.py`
- Analytics routes: `backend/app/api/v1/endpoints/analytics.py`
- Main live analytics and ML service: `backend/app/services/analytics_service.py`
- Dataset: `backend/data/employee_data.csv`
- Cleaning helper: `backend/app/modules/data_cleaning.py`
- Exploration helper: `backend/app/modules/data_exploration.py`
- Feature-engineering helper: `backend/app/modules/data_preprocessing.py`
- Visualization helper: `backend/app/modules/data_visualization.py`
