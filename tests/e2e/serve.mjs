/*
 * Fixtures, gateway, production build, server. The build goes to .next, so run
 * `pnpm build` again before `pnpm start` with your own database.
 * E2E_SKIP_BUILD=1 reuses the last test build.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { startGateway } from "../stack/gateway.mjs";
import { reset } from "../stack/stack.mjs";
import { BASE_URL, TEST_ENV } from "./env.mjs";

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const env = { ...process.env, ...TEST_ENV };

await reset();
await startGateway();
if (!process.env.E2E_SKIP_BUILD) {
  // Not spawnSync: the gateway in this process has to answer the build.
  const code = await new Promise((resolve) =>
    spawn(process.execPath, [next, "build"], { env, stdio: "inherit" }).on("exit", resolve),
  );
  if (code !== 0) process.exit(code ?? 1);
}
const { hostname, port } = new URL(BASE_URL);
const server = spawn(process.execPath, [next, "start", "-H", hostname, "-p", port], {
  env,
  stdio: "inherit",
});
server.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill());
