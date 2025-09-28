import { RequestHandler } from "express";

// GET /api/instagram?limit=12
// Requires env: IG_USER_ID, IG_ACCESS_TOKEN (Instagram Basic Display/Graph API)
export const handleInstagram: RequestHandler = async (req, res) => {
  const userId = process.env.IG_USER_ID;
  const token = process.env.IG_ACCESS_TOKEN;
  const limit = Math.min(parseInt(String(req.query.limit ?? "12"), 10) || 12, 50);

  if (!userId || !token) {
    return res.status(200).json({
      configured: false,
      error: "Instagram not configured",
      items: [],
    });
  }

  try {
    const url = new URL(`https://graph.instagram.com/${userId}/media`);
    url.searchParams.set("fields", "id,caption,media_url,permalink,thumbnail_url,media_type,timestamp");
    url.searchParams.set("access_token", token);
    url.searchParams.set("limit", String(limit));

    const response = await fetch(url.toString());
    if (!response.ok) {
      return res.status(200).json({ configured: false, error: `Instagram API error ${response.status}`, items: [] });
    }
    const data = (await response.json()) as any;
    const items = (data.data || []).map((i: any) => ({
      id: i.id,
      caption: i.caption ?? "",
      mediaUrl: i.media_url ?? i.thumbnail_url,
      permalink: i.permalink,
      mediaType: i.media_type,
      timestamp: i.timestamp,
    }));

    return res.json({ configured: true, items });
  } catch (e: any) {
    return res.status(200).json({ configured: false, error: e?.message ?? "Unknown error", items: [] });
  }
};
