import { useEffect } from "react";

const Login = () => {
  useEffect(() => {
    const redirectToAuth = async () => {
      const AUTH_URL = import.meta.env.VITE_AUTH_URL;
      const CLIENT_ID = import.meta.env.VITE_AUTH_CLIENT_ID;

      if (!AUTH_URL || !CLIENT_ID) {
        console.error("Missing VITE_AUTH_URL or VITE_AUTH_CLIENT_ID.");
        return;
      }

      const base = import.meta.env.BASE_URL || "/";
      const normalizedBase = base.endsWith("/") ? base : `${base}/`;
      const redirectUri = `${window.location.origin}${normalizedBase}callback`;
      const state = Math.random().toString(36).slice(2);
      sessionStorage.setItem("oauth_state", state);

      const randomBytes = new Uint8Array(64);
      window.crypto.getRandomValues(randomBytes);
      const codeVerifier = btoa(String.fromCharCode(...randomBytes))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

      const digest = await window.crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(codeVerifier)
      );
      const digestBytes = new Uint8Array(digest);
      const codeChallenge = btoa(String.fromCharCode(...digestBytes))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

      sessionStorage.setItem("pkce_code_verifier", codeVerifier);

      const authEndpoint = AUTH_URL.replace(/\/$/, "");
      const authorizePath = import.meta.env.VITE_AUTH_AUTHORIZE_PATH || "/connect/authorize";
      const authorizeUrl = `${authEndpoint}${authorizePath}?response_type=code&client_id=${encodeURIComponent(
        CLIENT_ID
      )}&redirect_uri=${encodeURIComponent(
        redirectUri
      )}&scope=openid%20profile%20roles&state=${encodeURIComponent(
        state
      )}&code_challenge=${encodeURIComponent(codeChallenge)}&code_challenge_method=S256`;

      window.location.href = authorizeUrl;
    };

    redirectToAuth().catch((error) => {
      console.error("Auth redirect error:", error);
    });
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-800 p-6 shadow-lg border border-slate-700">
        <h1 className="text-2xl font-semibold text-slate-100">Redirecting to sign in</h1>
        <p className="mt-2 text-sm text-slate-400">
          Sending you to the authentication server. If nothing happens, refresh this page.
        </p>
      </div>
    </div>
  );
};

export default Login;
