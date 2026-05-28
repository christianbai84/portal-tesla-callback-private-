// Refresh token endpoint — Portal 앱이 access_token 만료 시 호출
// POST { refresh_token } → { access_token, refresh_token, expires_in }
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST only" });
    return;
  }
  const { refresh_token } = req.body || {};
  if (!refresh_token) {
    res.status(400).json({ error: "missing refresh_token" });
    return;
  }
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: (process.env.TESLA_CLIENT_ID || "").trim(),
    refresh_token: String(refresh_token),
  });
  try {
    const r = await fetch("https://fleet-auth.prd.vn.cloud.tesla.com/oauth2/v3/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const json = await r.json();
    if (!r.ok) {
      res.status(r.status).json(json);
      return;
    }
    res.status(200).json({
      access_token: json.access_token,
      refresh_token: json.refresh_token,
      expires_in: json.expires_in,
    });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
}
