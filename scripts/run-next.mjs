import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const cmd = process.argv[2] ?? "dev";
const extraArgs = process.argv.slice(3);
const root = path.resolve(import.meta.dirname, "..");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");

let useWasm = process.env.NEXT_TEST_WASM === "1";
// Only probe MSVC SWC fallback on Windows where App Control can block native .node addons
if (!useWasm && process.platform === "win32") {
  const nativeBinding = path.join(
    root,
    "node_modules",
    "@next",
    "swc-win32-x64-msvc",
    "next-swc.win32-x64-msvc.node",
  );
  if (fs.existsSync(nativeBinding)) {
    try {
      const mod = { exports: {} };
      process.dlopen(mod, nativeBinding);
    } catch {
      useWasm = true;
    }
  }
}

const args = [nextBin, cmd];
if (cmd === "start" || cmd === "dev" || cmd === "build") {
  args.push(root);
}
args.push(...extraArgs);
if (useWasm && (cmd === "dev" || cmd === "build") && !args.includes("--webpack")) {
  args.push("--webpack");
}

const env = { ...process.env };
if (useWasm) {
  env.NEXT_TEST_WASM = "1";
  env.NEXT_TEST_WASM_DIR = path.join(
    root,
    "node_modules",
    "@next",
    "swc-wasm-nodejs",
  );
}

const res = spawnSync(process.execPath, args, { stdio: "inherit", env });
process.exit(res.status ?? 1);
