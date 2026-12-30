/*
 * Stands where Supabase's own gateway does, for tests only: forwards the
 * database API, serves one placeholder photo for every storage path, and knows
 * one admin account. It also records what was asked of the database, and can
 * play an outage.
 *   GET  /__test/requests   database reads since the last clear
 *   POST /__test/clear
 *   POST /__test/outage?on=1
 */
import http from "node:http";
import { readFileSync } from "node:fs";

export const PORT = 54391;
export const ADMIN = { email: "admin@example.com", password: "test-only-password" };
const REST = { host: "127.0.0.1", port: 54390 };

const photo = readFileSync(new URL("../../public/images/collections/suits/fabric.webp", import.meta.url));
const user = {
  id: "d0000000-0000-4000-8000-000000000001",
  aud: "authenticated",
  role: "authenticated",
  email: ADMIN.email,
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-10-01T00:00:00Z",
};
const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = () =>
  [
    part({ alg: "HS256", typ: "JWT" }),
    part({ sub: user.id, role: "authenticated", aud: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 }),
    Buffer.from("test-only").toString("base64url"),
  ].join(".");

let requests = [];
let outage = false;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const json = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  const body = async () => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    return Buffer.concat(chunks);
  };

  if (url.pathname === "/__test/requests") return json(200, requests);
  if (url.pathname === "/__test/clear") return (requests = []), json(200, {});
  if (url.pathname === "/__test/outage") {
    outage = url.searchParams.get("on") === "1";
    return json(200, { outage });
  }
  if (url.pathname.startsWith("/storage/v1/object/public/")) {
    res.writeHead(200, { "content-type": "image/webp", "cache-control": "max-age=3600" });
    return res.end(photo);
  }
  const signedIn = req.headers.authorization?.includes(".") ?? false;
  if (url.pathname === "/auth/v1/token") {
    const { email, password } = JSON.parse((await body()).toString() || "{}");
    if (url.searchParams.get("grant_type") === "password" && (email !== ADMIN.email || password !== ADMIN.password)) {
      return json(400, { code: "invalid_credentials", message: "Invalid login credentials" });
    }
    return json(200, {
      access_token: token(), token_type: "bearer", expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "test-only", user,
    });
  }
  if (url.pathname === "/auth/v1/user") return signedIn ? json(200, user) : json(401, { message: "no session" });
  if (url.pathname === "/auth/v1/logout") return json(204, {});
  if (url.pathname === "/rest/v1/rpc/is_admin") return json(200, signedIn);

  if (!url.pathname.startsWith("/rest/v1/")) return json(404, { message: "not part of the test gateway" });
  if (outage) {
    // The client library retries a 503; don't make every test wait for its backoff.
    res.setHeader("retry-after", "0");
    return json(503, { code: "TEST_OUTAGE", message: "playing an outage" });
  }
  requests.push(`${req.method} ${decodeURIComponent(url.pathname.slice(8) + url.search)}`);
  const headers = { ...req.headers, host: `${REST.host}:${REST.port}` };
  delete headers.authorization;
  const upstream = http.request(
    { ...REST, method: req.method, path: req.url.slice("/rest/v1".length), headers },
    (reply) => {
      if (reply.statusCode === 416) {
        // PostgREST 13 declares a shorter body than it sends here, which breaks
        // the connection. Answer with the status and drop the malformed body.
        upstream.destroy();
        return json(416, { code: "PGRST103", message: "Requested range not satisfiable" });
      }
      res.writeHead(reply.statusCode, reply.headers);
      reply.pipe(res);
    },
  );
  upstream.on("error", (error) => (res.headersSent ? res.end() : json(502, { message: error.message })));
  req.pipe(upstream);
});

export function startGateway() {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(PORT, "127.0.0.1", () => resolve(() => server.close()));
  });
}

if (process.argv[1]?.endsWith("gateway.mjs")) {
  await startGateway();
  console.log(`test gateway on http://127.0.0.1:${PORT}`);
}
