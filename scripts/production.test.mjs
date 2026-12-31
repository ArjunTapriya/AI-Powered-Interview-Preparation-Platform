import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { once } from "node:events";

// Exercise the actual compiled handler with isolated test data, never the live database.
Object.assign(process.env, {
  NODE_ENV: "production", VERCEL: "1", API_PREFIX: "/api",
  DATABASE_URL: "postgresql://localhost:1/unused",
  JWT_SECRET: randomBytes(48).toString("hex"), CORS_ORIGINS: "", CLIENT_URL: "",
});
const requireBackend = createRequire(new URL("../backend/package.json", import.meta.url));
const { default: app } = await import("../api/index.js");
const { authRepository } = requireBackend("./dist/modules/auth/auth.repository.js");
const { authRefreshRepository } = requireBackend("./dist/modules/auth/auth.refresh.repository.js");
const password = randomBytes(24).toString("hex");
const owner = {
  id: "fixture", email: "arjun@example.com", name: "Fixture",
  createdAt: new Date(), updatedAt: new Date(),
  password: await requireBackend("bcrypt").hash(password, 4),
};
authRepository.findByEmail = async email => email === owner.email ? owner : null;
authRepository.findById = async id => id === owner.id ? owner : null;
const sessions = new Set();
authRefreshRepository.createToken = async () => {
  const token = randomBytes(32).toString("hex");
  sessions.add(token);
  return token;
};
authRefreshRepository.findValidToken = async token => sessions.has(token) ? { userId: owner.id, user: owner } : null;
authRefreshRepository.consumeToken = async token => sessions.delete(token);
let server, base;
before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  base = "http://127.0.0.1:" + server.address().port;
});
after(() => server.close());
function post(path, body, headers = {}) {
  return fetch(base + "/api/auth/" + path, {
    method: "POST", headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

test("private API, owner login, secure cookie rotation and replay rejection", async () => {
  assert.equal((await fetch(base + "/health/live")).status, 200);
  assert.equal((await fetch(base + "/api/questions/sets")).status, 401);
  assert.equal((await fetch(base + "/api/docs")).status, 401);
  assert.equal((await post("signup", {})).status, 403);
  assert.equal((await post("login", { email: "other@example.test", password })).status, 401);
  const res = await post("login", { email: owner.email, password });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const cookie = res.headers.get("set-cookie");
  for (const flag of ["HttpOnly", "Secure", "SameSite=Strict", "Path=/api/auth"]) assert.ok(cookie.includes(flag));
  const { data } = await res.json();
  assert.ok(!("refreshToken" in data));
  const profile = await fetch(base + "/api/auth/profile", {
    headers: { Authorization: "Bearer " + data.token.accessToken },
  });
  assert.equal(profile.status, 200);
  const headers = { Cookie: cookie.split(";")[0] };
  const rotated = await post("refresh", {}, headers);
  assert.equal(rotated.status, 200);
  assert.notEqual(rotated.headers.get("set-cookie"), cookie);
  assert.equal((await post("refresh", {}, headers)).status, 401);
});

test("browser bundle uses same-origin API and contains no local media", () => {
  const files = readdirSync("dist", { recursive: true });
  assert.ok(!files.some(path => /media__|uploaded_media|\.env|\.db$/.test(path)));
  const js = files.filter(path => path.endsWith(".js")).map(path => readFileSync("dist/" + path, "utf8")).join("");
  assert.ok(js.includes("/api"));
  assert.ok(!js.includes("localhost:4000"));
  assert.ok(!js.includes(process.env.JWT_SECRET));
});
