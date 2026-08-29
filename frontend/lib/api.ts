const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function fetchDashboardSummary() {
  const response = await fetch(`${API_URL}/api/v1/summary`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch dashboard summary');
  }

  return response.json();
}

export async function fetchResignationPrediction() {
  const response = await fetch(`${API_URL}/api/v1/prediction`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch resignation prediction');
  }

  return response.json();
}

export async function fetchModelBenchmark() {
  const response = await fetch(`${API_URL}/api/v1/benchmark`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch model benchmark');
  }

  return response.json();
}

export async function fetchDataPreview() {
  const response = await fetch(`${API_URL}/api/v1/data-preview`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch employee data preview');
  }

  return response.json();
}
