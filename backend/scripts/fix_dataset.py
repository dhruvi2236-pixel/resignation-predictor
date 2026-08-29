# ==========================================================
# Human Resource Analytics
# File: fix_dataset.py
# Purpose: Create a realistic synthetic HR dataset
# ==========================================================

import pandas as pd
import numpy as np
from datetime import datetime


# ==========================================================
# SETTINGS
# ==========================================================

np.random.seed(42)

TOTAL_EMPLOYEES = 100000

FILE_PATH = "dataset/employee_data.csv"


# ==========================================================
# START
# ==========================================================

print("=" * 60)
print("       CREATING REALISTIC HR DATASET")
print("=" * 60)


# ==========================================================
# EMPLOYEE ID
# ==========================================================

employee_id = np.arange(
    1,
    TOTAL_EMPLOYEES + 1
)


# ==========================================================
# DEPARTMENT
# ==========================================================

departments = [
    "IT",
    "Finance",
    "Engineering",
    "Sales",
    "Marketing",
    "Human Resources",
    "Customer Support",
    "Operations"
]

department_probabilities = [
    0.14,
    0.12,
    0.14,
    0.13,
    0.10,
    0.08,
    0.15,
    0.14
]

department = np.random.choice(
    departments,
    size=TOTAL_EMPLOYEES,
    p=department_probabilities
)


# ==========================================================
# GENDER
# ==========================================================

gender = np.random.choice(
    ["Male", "Female"],
    size=TOTAL_EMPLOYEES,
    p=[0.52, 0.48]
)


# ==========================================================
# AGE
# ==========================================================

age = np.random.normal(
    loc=39,
    scale=8,
    size=TOTAL_EMPLOYEES
)

age = np.clip(
    np.round(age),
    22,
    60
).astype(int)


# ==========================================================
# YEARS AT COMPANY
# ==========================================================

maximum_experience = np.maximum(
    age - 21,
    0
)

years_at_company = np.random.gamma(
    shape=2.2,
    scale=3.0,
    size=TOTAL_EMPLOYEES
)

years_at_company = np.minimum(
    years_at_company,
    maximum_experience
)

years_at_company = np.round(
    years_at_company
).astype(int)


# ==========================================================
# EXPERIENCE LEVEL
# ==========================================================

experience_level = np.where(
    years_at_company <= 2,
    "Entry",
    np.where(
        years_at_company <= 7,
        "Mid",
        "Senior"
    )
)


# ==========================================================
# EDUCATION LEVEL
# ==========================================================

education_level = np.random.choice(
    [
        "High School",
        "Bachelor",
        "Master",
        "PhD"
    ],
    size=TOTAL_EMPLOYEES,
    p=[
        0.12,
        0.55,
        0.28,
        0.05
    ]
)


# ==========================================================
# JOB TITLE
# ==========================================================

job_titles_by_department = {

    "IT": [
        "Software Developer",
        "System Administrator",
        "Data Analyst",
        "IT Manager"
    ],

    "Finance": [
        "Financial Analyst",
        "Accountant",
        "Finance Manager",
        "Auditor"
    ],

    "Engineering": [
        "Software Engineer",
        "Mechanical Engineer",
        "Project Engineer",
        "Engineering Manager"
    ],

    "Sales": [
        "Sales Executive",
        "Sales Analyst",
        "Sales Manager",
        "Business Development Executive"
    ],

    "Marketing": [
        "Marketing Executive",
        "Marketing Analyst",
        "Content Specialist",
        "Marketing Manager"
    ],

    "Human Resources": [
        "HR Executive",
        "HR Analyst",
        "Recruiter",
        "HR Manager"
    ],

    "Customer Support": [
        "Support Executive",
        "Support Specialist",
        "Support Analyst",
        "Support Manager"
    ],

    "Operations": [
        "Operations Executive",
        "Operations Analyst",
        "Operations Specialist",
        "Operations Manager"
    ]
}


job_title = []

for dept, experience in zip(
    department,
    experience_level
):

    titles = job_titles_by_department[dept]

    if experience == "Entry":
        selected_title = titles[0]

    elif experience == "Mid":
        selected_title = titles[1]

    else:
        selected_title = np.random.choice(
            titles[2:]
        )

    job_title.append(
        selected_title
    )


# ==========================================================
# PERFORMANCE SCORE
# ==========================================================

performance_score = np.random.choice(
    [1, 2, 3, 4, 5],
    size=TOTAL_EMPLOYEES,
    p=[
        0.07,
        0.20,
        0.40,
        0.26,
        0.07
    ]
)


# ==========================================================
# PERFORMANCE ADJUSTMENT
# More experienced employees slightly more likely
# to have higher performance
# ==========================================================

performance_score = (
    performance_score
    + np.where(years_at_company >= 8, 0.15, 0)
    - np.where(years_at_company == 0, 0.10, 0)
)

performance_score = np.clip(
    np.round(performance_score),
    1,
    5
).astype(int)


# ==========================================================
# SALARY
# ==========================================================

education_bonus = {
    "High School": 0,
    "Bachelor": 500,
    "Master": 1000,
    "PhD": 1600
}

education_salary_bonus = np.array([
    education_bonus[level]
    for level in education_level
])


department_salary_bonus = {
    "IT": 700,
    "Finance": 500,
    "Engineering": 800,
    "Sales": 200,
    "Marketing": 300,
    "Human Resources": 150,
    "Customer Support": 0,
    "Operations": 250
}

department_bonus = np.array([
    department_salary_bonus[dept]
    for dept in department
])


salary = (
    4000
    + (years_at_company * 180)
    + (performance_score * 220)
    + education_salary_bonus
    + department_bonus
    + np.random.normal(
        0,
        350,
        TOTAL_EMPLOYEES
    )
)

salary = np.clip(
    salary,
    3500,
    12000
)

salary = np.round(
    salary,
    2
)


# ==========================================================
# OVERTIME HOURS
# ==========================================================

overtime_hours = np.random.gamma(
    shape=2.0,
    scale=4.0,
    size=TOTAL_EMPLOYEES
)

# High project load slightly increases overtime

overtime_hours += np.where(
    performance_score >= 4,
    1.5,
    0
)

overtime_hours = np.clip(
    np.round(overtime_hours),
    0,
    30
).astype(int)


# ==========================================================
# WORK HOURS PER WEEK
# ==========================================================

base_work_hours = np.random.normal(
    39,
    1.5,
    TOTAL_EMPLOYEES
)

work_hours_per_week = (
    base_work_hours
    + overtime_hours
)

work_hours_per_week = np.clip(
    np.round(work_hours_per_week),
    35,
    65
).astype(int)


# ==========================================================
# PROJECTS HANDLED
# ==========================================================

projects_handled = (
    1
    + (years_at_company * 0.25)
    + (performance_score * 0.7)
    + np.random.normal(
        0,
        1.2,
        TOTAL_EMPLOYEES
    )
)

projects_handled = np.clip(
    np.round(projects_handled),
    1,
    15
).astype(int)


# ==========================================================
# SICK DAYS
# ==========================================================

sick_days = (
    np.random.poisson(
        lam=3.5,
        size=TOTAL_EMPLOYEES
    )
)

sick_days += np.where(
    overtime_hours >= 15,
    np.random.binomial(
        2,
        0.35,
        TOTAL_EMPLOYEES
    ),
    0
)

sick_days = np.clip(
    sick_days,
    0,
    15
).astype(int)


# ==========================================================
# REMOTE WORK FREQUENCY
# ==========================================================

remote_work_frequency = np.random.choice(
    [0, 25, 50, 75, 100],
    size=TOTAL_EMPLOYEES,
    p=[
        0.20,
        0.20,
        0.25,
        0.20,
        0.15
    ]
)


# ==========================================================
# TEAM SIZE
# ==========================================================

team_size = np.random.normal(
    loc=7,
    scale=2,
    size=TOTAL_EMPLOYEES
)

team_size = np.clip(
    np.round(team_size),
    3,
    15
).astype(int)


# ==========================================================
# TRAINING HOURS
# ==========================================================

training_hours = np.random.normal(
    loc=25,
    scale=8,
    size=TOTAL_EMPLOYEES
)

training_hours += np.where(
    performance_score <= 2,
    5,
    0
)

training_hours = np.clip(
    np.round(training_hours),
    5,
    50
).astype(int)


# ==========================================================
# PROMOTIONS
# ==========================================================

promotion_probability = (
    0.05
    + (years_at_company * 0.015)
    + (performance_score * 0.025)
)

promotion_probability = np.clip(
    promotion_probability,
    0.05,
    0.45
)

promotions = np.random.binomial(
    3,
    promotion_probability
)


# ==========================================================
# EMPLOYEE SATISFACTION
# ==========================================================

# Start with a normal distribution around 3.2

satisfaction = np.random.normal(
    loc=3.2,
    scale=0.75,
    size=TOTAL_EMPLOYEES
)


# Higher overtime reduces satisfaction

satisfaction -= (
    overtime_hours * 0.025
)


# More promotions improve satisfaction

satisfaction += (
    promotions * 0.12
)


# Better performance slightly improves satisfaction

satisfaction += (
    (performance_score - 3) * 0.08
)


# More remote work slightly improves satisfaction

satisfaction += (
    remote_work_frequency * 0.0015
)


satisfaction = np.clip(
    satisfaction,
    1,
    5
)

satisfaction = np.round(
    satisfaction,
    2
)


# ==========================================================
# HIRE DATE
# ==========================================================

current_year = datetime.now().year

hire_year = (
    current_year
    - years_at_company
)

hire_month = np.random.randint(
    1,
    13,
    TOTAL_EMPLOYEES
)

hire_day = np.random.randint(
    1,
    28,
    TOTAL_EMPLOYEES
)

hire_date = pd.to_datetime(
    {
        "year": hire_year,
        "month": hire_month,
        "day": hire_day
    }
)


# ==========================================================
# RESIGNATION RISK
# ==========================================================

risk_score = np.zeros(
    TOTAL_EMPLOYEES
)


# Low satisfaction increases risk

risk_score += (
    5 - satisfaction
) * 1.6


# High overtime increases risk

risk_score += (
    overtime_hours / 10
) * 0.7


# Low salary increases risk

salary_rank = (
    pd.Series(salary)
    .rank(pct=True)
    .to_numpy()
)

risk_score += (
    0.5 - salary_rank
) * 1.0


# Low performance slightly increases risk

risk_score += (
    3 - performance_score
) * 0.25


# Lack of promotions increases risk

risk_score += np.where(
    promotions == 0,
    0.25,
    -0.10
)


# Very short tenure has slightly higher risk

risk_score += np.where(
    years_at_company <= 2,
    0.30,
    0
)


# High sick days slightly increase risk

risk_score += (
    sick_days / 15
) * 0.15


# Department effects are intentionally small

department_resignation_effect = {
    "IT": 0.05,
    "Finance": -0.05,
    "Engineering": -0.05,
    "Sales": 0.08,
    "Marketing": 0.03,
    "Human Resources": -0.04,
    "Customer Support": 0.10,
    "Operations": 0.04
}

risk_score += np.array([
    department_resignation_effect[dept]
    for dept in department
])


# Random variation

risk_score += np.random.normal(
    0,
    0.30,
    TOTAL_EMPLOYEES
)


# ==========================================================
# SELECT APPROXIMATELY 9% HIGH-RISK EMPLOYEES
# ==========================================================

target_resignation_rate = 0.09

number_of_resignations = int(
    TOTAL_EMPLOYEES
    * target_resignation_rate
)


high_risk_indexes = np.argsort(
    risk_score
)[-number_of_resignations:]


resigned = np.zeros(
    TOTAL_EMPLOYEES,
    dtype=bool
)

resigned[
    high_risk_indexes
] = True


# ==========================================================
# CREATE DATAFRAME
# ==========================================================

data = pd.DataFrame({

    "Employee_ID": employee_id,

    "Department": department,

    "Gender": gender,

    "Age": age,

    "Job_Title": job_title,

    "Hire_Date": hire_date,

    "Years_At_Company": years_at_company,

    "Education_Level": education_level,

    "Performance_Score": performance_score,

    "Monthly_Salary": salary,

    "Work_Hours_Per_Week": work_hours_per_week,

    "Projects_Handled": projects_handled,

    "Overtime_Hours": overtime_hours,

    "Sick_Days": sick_days,

    "Remote_Work_Frequency": remote_work_frequency,

    "Team_Size": team_size,

    "Training_Hours": training_hours,

    "Promotions": promotions,

    "Employee_Satisfaction_Score": satisfaction,

    "Resigned": resigned
})


# ==========================================================
# SAVE DATASET
# ==========================================================

data.to_csv(
    FILE_PATH,
    index=False
)


# ==========================================================
# DISPLAY DATASET INFORMATION
# ==========================================================

print("\nDataset created successfully.")

print("\nDataset Shape:")
print(data.shape)

print("\nColumns:")
print(list(data.columns))


# ==========================================================
# BASIC STATISTICS
# ==========================================================

print("\nAverage Age:")
print(
    round(
        data["Age"].mean(),
        2
    )
)


print("\nAverage Salary:")
print(
    "₹" + str(
        round(
            data["Monthly_Salary"].mean(),
            2
        )
    )
)


print("\nAverage Satisfaction:")
print(
    round(
        data[
            "Employee_Satisfaction_Score"
        ].mean(),
        2
    )
)


print("\nResignation Rate:")
print(
    f"{data['Resigned'].mean() * 100:.2f}%"
)


print("\nAverage Overtime:")
print(
    f"{data['Overtime_Hours'].mean():.2f} hours"
)


print("\nAverage Performance:")
print(
    f"{data['Performance_Score'].mean():.2f}"
)


# ==========================================================
# DEPARTMENT RESIGNATION
# ==========================================================

print("\nResignation Rate by Department:")

department_resignation = (
    data.groupby("Department")["Resigned"]
    .mean()
    .mul(100)
    .round(2)
)

print(
    department_resignation
)


# ==========================================================
# SATISFACTION GROUP
# ==========================================================

satisfaction_group = pd.cut(
    data["Employee_Satisfaction_Score"],
    bins=[
        0,
        2.5,
        3.5,
        5
    ],
    labels=[
        "Low",
        "Medium",
        "High"
    ],
    include_lowest=True
)


print("\nSatisfaction Distribution:")

satisfaction_distribution = (
    satisfaction_group
    .value_counts(normalize=True)
    .mul(100)
    .sort_index()
    .round(2)
)

print(
    satisfaction_distribution
)


# ==========================================================
# OVERTIME GROUP
# ==========================================================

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
    ]
)


print("\nOvertime Distribution:")

overtime_distribution = (
    overtime_group
    .value_counts(normalize=True)
    .mul(100)
    .sort_index()
    .round(2)
)

print(
    overtime_distribution
)


# ==========================================================
# COMPLETION
# ==========================================================

print("\nDataset saved to:")
print(FILE_PATH)

print("\n" + "=" * 60)
print("       DATASET READY FOR ANALYSIS")
print("=" * 60)