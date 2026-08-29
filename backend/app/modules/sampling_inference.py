# ==========================================================
# Human Resource Analytics
# Module: Sampling & Inference
# ==========================================================

def sampling_inference(data):
    """
    Performs random sampling and compares
    sample statistics with population statistics.
    """

    print("\n" + "=" * 60)
    print("            SAMPLING & INFERENCE")
    print("=" * 60)

    # -----------------------------------------
    # Random Sample
    # -----------------------------------------

    sample = data.sample(n=1000, random_state=42)

    print(f"\nPopulation Size : {len(data)}")
    print(f"Sample Size     : {len(sample)}")

    # -----------------------------------------
    # Population Statistics
    # -----------------------------------------

    population_mean = data["Monthly_Salary"].mean()

    # -----------------------------------------
    # Sample Statistics
    # -----------------------------------------

    sample_mean = sample["Monthly_Salary"].mean()

    print("\nSalary Comparison")
    print("-" * 40)

    print(f"Population Mean Salary : ₹{population_mean:.2f}")
    print(f"Sample Mean Salary     : ₹{sample_mean:.2f}")

    difference = abs(population_mean - sample_mean)

    print(f"Difference             : ₹{difference:.2f}")

    # -----------------------------------------
    # Inference
    # -----------------------------------------

    print("\nInference")
    print("-" * 40)

    if difference < 100:
        print("The sample represents the population well.")
    else:
        print("The sample differs noticeably from the population.")

    print("\nSampling & Inference Completed Successfully.")

    return sample