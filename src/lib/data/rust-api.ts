export async function fetchRustApi<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T | null> {
  const baseUrl = process.env.RADAR_API_URL?.replace(/\/+$/, "");
  if (!baseUrl) return null;

  const qs = new URLSearchParams();
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") {
        qs.set(k, String(v));
      }
    }
  }
  const query = qs.toString();
  const url = `${baseUrl}${path}${query ? `?${query}` : ""}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
