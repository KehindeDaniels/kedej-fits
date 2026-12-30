/*
 * Lets `node --test` load the app's own TypeScript: resolves the "@/" alias and
 * extensionless imports, compiles .tsx, and makes `server-only` a no-op.
 *   node --import ./tests/register.mjs --test "tests/unit/**\/*.test.ts"
 */
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const SRC = new URL("../src/", import.meta.url);
const EXTENSIONS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

function find(url) {
  for (const ext of EXTENSIONS) {
    const candidate = `${fileURLToPath(url)}${ext}`;
    if (/\.[a-z]+$/.test(candidate) && existsSync(candidate)) return pathToFileURL(candidate).href;
  }
}

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    // Next's subpaths ("next/cache") have no export map, so Node needs the extension.
    if (/^next\/[a-z]+$/.test(specifier)) return next(`${specifier}.js`, context);
    const url = specifier.startsWith("@/")
      ? new URL(specifier.slice(2), SRC)
      : /^\.\.?\//.test(specifier) && context.parentURL?.startsWith("file:")
        ? new URL(specifier, context.parentURL)
        : undefined;
    const found = url && !url.pathname.includes("/node_modules/") && find(url);
    return found ? { url: found, shortCircuit: true } : next(specifier, context);
  },
  load(url, context, next) {
    if (!url.startsWith(SRC.href) || !/\.tsx?$/.test(url)) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      fileName: fileURLToPath(url),
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        inlineSourceMap: true,
      },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});
