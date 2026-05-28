// 랜딩 — Tesla OAuth 로 보내는 "Connect Tesla" 버튼만
export default function Home() {
  const clientId = (process.env.NEXT_PUBLIC_TESLA_CLIENT_ID || "").trim();
  const redirectUri = (
    process.env.NEXT_PUBLIC_TESLA_REDIRECT_URI ||
    "https://christianbai-tesla.vercel.app/callback"
  ).trim();
  const scope = "openid offline_access vehicle_device_data vehicle_location";
  const state = Math.random().toString(36).slice(2);
  const authorizeUrl =
    `https://auth.tesla.com/oauth2/v3/authorize` +
    `?response_type=code` +
    `&client_id=${encodeURIComponent(clientId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&scope=${encodeURIComponent(scope)}` +
    `&state=${encodeURIComponent(state)}`;

  return (
    <main
      style={{
        background: "#0f0f0f",
        color: "#fff",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "sans-serif",
        padding: 24,
      }}
    >
      <h1 style={{ fontSize: 36, marginBottom: 8 }}>Portal × Tesla</h1>
      <p style={{ color: "#aaa", marginBottom: 32, textAlign: "center" }}>
        Sign in with Tesla to authorize Portal Dashboard to read your vehicle's battery, range,
        temperature, and location.
      </p>
      <a
        href={authorizeUrl}
        style={{
          background: "#FF0033",
          color: "#fff",
          padding: "14px 28px",
          borderRadius: 999,
          textDecoration: "none",
          fontSize: 18,
          fontWeight: 600,
        }}
      >
        Connect Tesla
      </a>
      <p style={{ color: "#666", fontSize: 12, marginTop: 32 }}>
        Read-only · No vehicle commands
      </p>
    </main>
  );
}
