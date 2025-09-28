export type AQIData = { value: number | null; category: string; color: string; source: string };

// Convert PM2.5 ug/m3 to US AQI (EPA)
export function pm25ToAQI(pm: number): number {
  const breakpoints = [
    { cLow: 0.0, cHigh: 12.0, iLow: 0, iHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
    { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
    { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
    { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
    { cLow: 250.5, cHigh: 500.4, iLow: 301, iHigh: 500 },
  ];
  for (const bp of breakpoints) {
    if (pm >= bp.cLow && pm <= bp.cHigh) {
      return Math.round(((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm - bp.cLow) + bp.iLow);
    }
  }
  return 500;
}

export function aqiCategory(aqi: number): { category: string; color: string } {
  if (aqi <= 50) return { category: "Good", color: "#2E7D32" };
  if (aqi <= 100) return { category: "Moderate", color: "#F9A825" };
  if (aqi <= 150) return { category: "Unhealthy for Sensitive", color: "#EF6C00" };
  if (aqi <= 200) return { category: "Unhealthy", color: "#D32F2F" };
  if (aqi <= 300) return { category: "Very Unhealthy", color: "#7B1FA2" };
  return { category: "Hazardous", color: "#6D4C41" };
}

export async function fetchApproxAQI(opts?: { country?: string }): Promise<AQIData> {
  const fallback: AQIData = { value: null, category: "Unavailable", color: "#9E9E9E", source: "Unavailable" };
  if (typeof fetch === "undefined") return fallback;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  const params = new URLSearchParams();
  if (opts?.country) params.set("country", opts.country);

  try {
    const res = await fetch(`/api/aqi${params.toString() ? `?${params.toString()}` : ""}`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return fallback;

    try {
      const json = await res.json();
      if (json && (json.value || json.value === 0) && json.category) return json as AQIData;
      return fallback;
    } catch (e) {
      return fallback;
    }
  } catch (e) {
    return fallback;
  } finally {
    clearTimeout(timeout);
  }
}
