// Tesla OAuth redirect 받아서 server-side 에서 code→token 교환 후 토큰 표시
import { useEffect, useState } from "react";

export async function getServerSideProps({ query }) {
  const { code, error, state } = query;
  if (error) {
    return { props: { ok: false, error: String(error), state: state || null } };
  }
  if (!code) {
    return { props: { ok: false, error: "Missing ?code=", state: null } };
  }

  const tokenUrl = "https://fleet-auth.prd.vn.cloud.tesla.com/oauth2/v3/token";
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: (process.env.TESLA_CLIENT_ID || "").trim(),
    client_secret: (process.env.TESLA_CLIENT_SECRET || "").trim(),
    code: String(code),
    redirect_uri: (process.env.TESLA_REDIRECT_URI || "").trim(),
    audience: (
      process.env.TESLA_AUDIENCE || "https://fleet-api.prd.na.vn.cloud.tesla.com"
    ).trim(),
  });
  try {
    const r = await fetch(tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const json = await r.json();
    if (!r.ok) {
      return {
        props: { ok: false, error: JSON.stringify(json), state: state || null },
      };
    }
    return {
      props: {
        ok: true,
        access_token: json.access_token || null,
        refresh_token: json.refresh_token || null,
        expires_in: json.expires_in || null,
        state: state || null,
      },
    };
  } catch (e) {
    return { props: { ok: false, error: String(e), state: state || null } };
  }
}

function Field({ label, value }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ color: "#aaa", fontSize: 12, marginBottom: 4 }}>{label}</div>
      <div
        style={{
          background: "#1f1f1f",
          padding: 12,
          borderRadius: 8,
          fontFamily: "monospace",
          fontSize: 13,
          wordBreak: "break-all",
          border: "1px solid #333",
        }}
      >
        {value}
      </div>
      <button
        onClick={() => {
          navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        style={{
          marginTop: 6,
          background: "#FF0033",
          color: "#fff",
          border: 0,
          padding: "6px 14px",
          borderRadius: 999,
          cursor: "pointer",
          fontSize: 12,
        }}
      >
        {copied ? "Copied!" : "Copy"}
      </button>
    </div>
  );
}

export default function Callback({ ok, error, access_token, refresh_token, expires_in }) {
  return (
    <main
      style={{
        background: "#0f0f0f",
        color: "#fff",
        minHeight: "100vh",
        padding: 32,
        fontFamily: "sans-serif",
        maxWidth: 720,
        margin: "0 auto",
      }}
    >
      <h1 style={{ marginBottom: 24 }}>Tesla auth</h1>
      {ok ? (
        <>
          <p style={{ color: "#7fd17f", marginBottom: 16 }}>
            ✓ Authorized. Copy these into your Portal app (Tesla settings).
          </p>
          <Field label="Access Token (expires in seconds)" value={access_token} />
          {expires_in ? (
            <p style={{ color: "#888", fontSize: 12, marginTop: -8, marginBottom: 16 }}>
              Expires in {expires_in}s (~{Math.round(expires_in / 3600)}h)
            </p>
          ) : null}
          <Field label="Refresh Token (long-lived, used to auto-refresh)" value={refresh_token} />
          <p style={{ color: "#888", fontSize: 12, marginTop: 24 }}>
            Store refresh token safely. The Portal app will use it to keep your access token fresh.
          </p>
        </>
      ) : (
        <>
          <p style={{ color: "#ff6f6f" }}>Auth failed.</p>
          <pre
            style={{
              background: "#1f1f1f",
              padding: 12,
              borderRadius: 8,
              overflow: "auto",
              fontSize: 12,
            }}
          >
            {error}
          </pre>
        </>
      )}
    </main>
  );
}
