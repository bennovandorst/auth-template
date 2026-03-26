import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { encryptData } from "../utils/auth";

const parseJwt = (jwt) => {
  try {
    const payload = jwt.split(".")[1];
    if (!payload) {
      return null;
    }

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const decoded = atob(padded);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
};

const OAuthCallback = () => {
  const navigate = useNavigate();
  const { checkAuth } = useAuth();
  const hasRun = useRef(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const processCallback = async () => {
      if (hasRun.current) {
        return;
      }
      hasRun.current = true;

      const queryParams = new URLSearchParams(window.location.search);

      const code = queryParams.get("code");
      const state = queryParams.get("state");
      const error = queryParams.get("error");

      if (code) {
        try {
          const newUrl = window.location.pathname;
          window.history.replaceState(null, "", newUrl);
        } catch {
          // no-op
        }
      }

      const expectedState = sessionStorage.getItem("oauth_state");
      if (expectedState && state && expectedState !== state) {
        setErrorMsg("State mismatch. Possible CSRF attempt.");
        return;
      }

      if (error) {
        setErrorMsg(`Provider returned error: ${error}`);
        return;
      }

      if (!code) {
        setErrorMsg("No authorization code received.");
        return;
      }

      const AUTH_URL = import.meta.env.VITE_AUTH_URL;
      const CLIENT_ID = import.meta.env.VITE_AUTH_CLIENT_ID;
      const tokenPath = import.meta.env.VITE_AUTH_TOKEN_PATH || "/connect/token";

      if (!AUTH_URL || !CLIENT_ID) {
        setErrorMsg("Missing auth environment settings.");
        return;
      }

      try {
        const tokenEndpoint = `${AUTH_URL.replace(/\/$/, "")}${tokenPath}`;
        const base = import.meta.env.BASE_URL || "/";
        const normalizedBase = base.endsWith("/") ? base : `${base}/`;
        const redirectUri = `${window.location.origin}${normalizedBase}callback`;
        const codeVerifier = sessionStorage.getItem("pkce_code_verifier");

        const body = new URLSearchParams();
        body.set("grant_type", "authorization_code");
        body.set("code", code);
        body.set("redirect_uri", redirectUri);
        body.set("client_id", CLIENT_ID);
        if (codeVerifier) {
          body.set("code_verifier", codeVerifier);
        }

        const response = await fetch(tokenEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
        });

        if (!response.ok) {
          const text = await response.text();
          setErrorMsg(`Token endpoint error: ${response.status} ${text}`);
          return;
        }

        const tokenJson = await response.json();
        const accessToken = tokenJson.access_token || null;
        const idToken = tokenJson.id_token || null;

        if (!accessToken && !idToken) {
          setErrorMsg("No tokens returned by provider.");
          return;
        }

        const claims = parseJwt(idToken || accessToken);
        const roles = claims?.role
          ? Array.isArray(claims.role)
            ? claims.role
            : [claims.role]
          : claims?.roles
            ? Array.isArray(claims.roles)
              ? claims.roles
              : [claims.roles]
            : [];

        const userName =
          claims?.name ||
          claims?.preferred_username ||
          claims?.email ||
          claims?.sub ||
          "User";

        const authData = {
          userName,
          roles,
          timestamp: new Date().toISOString(),
          sessionId: Math.random().toString(36).slice(2),
          token: accessToken,
          idToken,
          claims,
        };

        const encrypted = encryptData(authData);
        if (!encrypted) {
          setErrorMsg("Failed to encrypt auth data. Check VITE_SECRET_KEY.");
          return;
        }

        sessionStorage.setItem("authToken", encrypted);
        sessionStorage.setItem("userName", userName);
        sessionStorage.removeItem("oauth_state");
        sessionStorage.removeItem("pkce_code_verifier");

        checkAuth();
        const redirectPath = sessionStorage.getItem("redirectAfterLogin") || "/";
        sessionStorage.removeItem("redirectAfterLogin");
        navigate(redirectPath, { replace: true });
      } catch (errorObject) {
        setErrorMsg(`Error exchanging code for token: ${errorObject?.message || errorObject}`);
      }
    };

    processCallback();
  }, [checkAuth, navigate]);

  if (errorMsg) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
        <div className="w-full max-w-xl rounded-2xl bg-slate-800 p-6 border border-slate-700 text-slate-100">
          <h1 className="text-xl font-semibold">Authentication error</h1>
          <p className="mt-3 text-rose-400 break-words">{errorMsg}</p>
          <a
            className="inline-block mt-4 rounded-lg bg-sky-500 px-4 py-2 text-white hover:bg-sky-600"
            href="/login"
          >
            Back to login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100">
      Processing sign-in...
    </div>
  );
};

export default OAuthCallback;
