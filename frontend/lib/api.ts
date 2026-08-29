const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(
  /\/$/,
  ''
);

async function getJson(path: string, errorMessage: string) {
  const response = await fetch(`${API_URL}${path}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  return response.json();
}

export async function fetchDashboardSummary() {
  return getJson('/api/v1/summary', 'Failed to fetch dashboard summary');
}

export async function fetchResignationPrediction() {
  return getJson('/api/v1/prediction', 'Failed to fetch resignation prediction');
}

export async function fetchModelBenchmark() {
  return getJson('/api/v1/benchmark', 'Failed to fetch model benchmark');
}

export async function fetchDataPreview() {
  return getJson('/api/v1/data-preview', 'Failed to fetch employee data preview');
}
