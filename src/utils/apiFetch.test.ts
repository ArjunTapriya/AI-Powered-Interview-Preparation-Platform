import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { apiFetch, SESSION_EXPIRED } from "./apiFetch";

const key = "interview_prep_token";
const request = vi.fn<typeof fetch>();
const unauthorized = () => new Response(null, { status: 401 });
const refreshed = () => Response.json({ success: true, data: { token: { accessToken: "new" } } });

beforeEach(() => {
  request.mockReset();
  vi.stubGlobal("fetch", request);
  localStorage.setItem(key, "old");
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

it("shares cookie rotation across requests and retries with the backend token", async () => {
  request.mockResolvedValueOnce(unauthorized()).mockResolvedValueOnce(unauthorized())
    .mockResolvedValueOnce(refreshed()).mockResolvedValue(new Response());
  const results = await Promise.all([apiFetch("/interviews"), apiFetch("/roadmap/progress")]);
  expect(results.every(response => response.ok)).toBe(true);
  expect(request).toHaveBeenCalledTimes(5);
  expect(request).toHaveBeenNthCalledWith(3, expect.stringMatching(/\/auth\/refresh$/),
    { method: "POST", credentials: "include" });
  expect(localStorage.getItem(key)).toBe("new");
  for (const [, options] of request.mock.calls.slice(3)) {
    expect(new Headers(options?.headers).get("Authorization")).toBe("Bearer new");
  }
});

it("does not refresh invalid login credentials", async () => {
  request.mockResolvedValue(unauthorized());
  await apiFetch("/auth/login", { method: "POST", body: "{}" });
  expect(request).toHaveBeenCalledTimes(1);
  expect(request.mock.calls[0][1]?.credentials).toBe("include");
  expect(localStorage.getItem(key)).toBe("old");
});

it("expires the session on rejected refresh, not a temporary outage", async () => {
  const expired = vi.fn();
  window.addEventListener(SESSION_EXPIRED, expired, { once: true });
  request.mockResolvedValueOnce(unauthorized()).mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValue(unauthorized());
  await apiFetch("/interviews");
  expect(localStorage.getItem(key)).toBe("old");
  await apiFetch("/interviews");
  expect(expired).toHaveBeenCalledOnce();
  expect(localStorage.getItem(key)).toBeNull();
});

it("does not replay a request after an account switch", async () => {
  request.mockResolvedValueOnce(unauthorized()).mockImplementationOnce(async () => {
    localStorage.setItem(key, "another-user");
    return refreshed();
  });
  expect((await apiFetch("/interviews")).status).toBe(401);
  expect(localStorage.getItem(key)).toBe("another-user");
  expect(request).toHaveBeenCalledTimes(2);
});
