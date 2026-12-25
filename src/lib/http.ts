export async function readJsonSafe<T = Record<string, unknown>>(
  res: Response,
  fallbackError = 'Request failed. Please try again.',
): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (!res.ok) {
      throw new Error(fallbackError);
    }
    return {} as T;
  }
  try {
    return (await res.json()) as T;
  } catch {
    throw new Error(fallbackError);
  }
}
