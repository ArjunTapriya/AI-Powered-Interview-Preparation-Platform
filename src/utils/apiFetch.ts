const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? "/api" : "http://localhost:4000/api")).replace(/\/+$/, "");
const TOKEN_KEY = "interview_prep_token";
export const SESSION_EXPIRED = "interview:session-expired";

async function refresh(token: string): Promise<string | null> {
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });
  if (!response.ok) {
    if (response.status === 401 && localStorage.getItem(TOKEN_KEY) === token) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(SESSION_EXPIRED));
    }
    return null;
  }

  const result = await response.json();
  const next = result.data?.token?.accessToken;
  if (!result.success || typeof next !== "string" || !next || localStorage.getItem(TOKEN_KEY) !== token) {
    return null;
  }
  localStorage.setItem(TOKEN_KEY, next);
  return next;
}

// The server rotates the cookie on every refresh. Share one request per session.
let pending: { token: string; request: Promise<string | null> } | undefined;

export async function apiFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);
  const token = localStorage.getItem(TOKEN_KEY);
  const managed = token && !headers.has("Authorization") && !/^\/auth\/(login|signup|refresh)(?:\?|$)/.test(endpoint);
  if (managed) headers.set("Authorization", `Bearer ${token}`);
  if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const send = () => fetch(API_BASE_URL + endpoint, { credentials: "include", ...options, headers });
  const response = await send();
  if (!managed || response.status !== 401 || options.signal?.aborted ||
      localStorage.getItem(TOKEN_KEY) !== token) return response;

  if (!pending || pending.token !== token) {
    const request = refresh(token).finally(() => {
      if (pending?.request === request) pending = undefined;
    });
    pending = { token, request };
  }
  const next = await pending.request;
  if (!next || localStorage.getItem(TOKEN_KEY) !== next) return response;
  headers.set("Authorization", `Bearer ${next}`);
  return send();
}
