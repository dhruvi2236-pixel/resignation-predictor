# ==========================================================
# Human Resource Analytics
# Module: Probability Analysis
# ==========================================================

def probability_analysis(data):

    print("\n" + "=" * 60)
    print("             PROBABILITY ANALYSIS")
    print("=" * 60)

    total = len(data)

    # Employee Resignation
    resigned = data["Resigned"].sum()

    probability = resigned / total

    print(f"\nEmployee Resignation")
    print(f"Probability : {probability:.4f}")
    print(f"Percentage  : {probability*100:.2f}%")

    # Promotion
    promoted = len(data[data["Promotions"] > 0])

    probability = promoted / total

    print(f"\nEmployee Promotion")
    print(f"Probability : {probability:.4f}")
    print(f"Percentage  : {probability*100:.2f}%")

    # IT Department

    it = len(data[data["Department"] == "IT"])

    probability = it / total

    print(f"\nIT Department")
    print(f"Probability : {probability:.4f}")
    print(f"Percentage  : {probability*100:.2f}%")

    # Male Employees

    male = len(data[data["Gender"] == "Male"])

    probability = male / total

    print(f"\nMale Employees")
    print(f"Probability : {probability:.4f}")
    print(f"Percentage  : {probability*100:.2f}%")

    # High Satisfaction

    high = len(data[data["Satisfaction_Level"] == "High"])

    probability = high / total

    print(f"\nHigh Satisfaction")
    print(f"Probability : {probability:.4f}")
    print(f"Percentage  : {probability*100:.2f}%")

    print("\nProbability Analysis Completed Successfully.")