export type InstaItem = { id: string; caption: string; mediaUrl: string; permalink: string; mediaType: string; timestamp: string };
export type InstaResponse = { configured: boolean; items: InstaItem[]; error?: string };

export async function fetchInstagram(limit = 12): Promise<InstaResponse> {
  const fallback: InstaResponse = { configured: false, items: [], error: "Fetch failed" };
  if (typeof fetch === "undefined") return { ...fallback, error: "fetch unavailable" };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(`/api/instagram?limit=${limit}`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return { configured: false, items: [], error: `HTTP ${res.status}` };
    const json = await res.json();
    // normalize shape
    if (!json) return fallback;
    return {
      configured: !!json.configured,
      items: Array.isArray(json.items) ? json.items : [],
      error: json.error,
    } as InstaResponse;
  } catch (e: any) {
    // network errors, aborts, or unexpected exceptions
    return { configured: false, items: [], error: e?.message ?? "Fetch error" };
  } finally {
    clearTimeout(timeout);
  }
}
