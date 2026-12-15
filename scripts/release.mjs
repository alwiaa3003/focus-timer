import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const upperDrive = (path) => path.replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const root = upperDrive(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const home = upperDrive(homedir());
const targetDir = process.env.CARGO_TARGET_DIR
  ? resolve(process.env.CARGO_TARGET_DIR)
  : join(home, ".cargo-target", "focus-timer");
const { version } = JSON.parse(readFileSync(join(root, "src-tauri", "tauri.conf.json"), "utf8"));

const withForwardSlashes = (path) => path.replaceAll("\\", "/");
const remap = (from, to) => [
  `--remap-path-prefix=${from}=${to}`,
  `--remap-path-prefix=${withForwardSlashes(from)}=${withForwardSlashes(to)}`,
];

const env = {
  ...process.env,
  CARGO_TARGET_DIR: targetDir,
  CARGO_ENCODED_RUSTFLAGS: [
    ...remap(home, "C:\\build"),
    ...remap(root, "C:\\build\\focus-timer"),
  ].join("\x1f"),
};
const pathKey = Object.keys(env).find((key) => key.toUpperCase() === "PATH") ?? "PATH";
env[pathKey] = [join(home, ".cargo", "bin"), env[pathKey]].filter(Boolean).join(delimiter);

function fail(message) {
  console.error(`\nRelease stopped: ${message}`);
  process.exit(1);
}

function run(label, script, args) {
  console.log(`\n${label}`);
  const path = join(root, "node_modules", script);
  if (!existsSync(path)) fail("dependencies are missing. Run npm install first.");
  const { status } = spawnSync(process.execPath, [path, ...args], {
    cwd: root,
    env,
    stdio: "inherit",
  });
  if (status !== 0) fail(`"${label}" failed.`);
}

function containsPath(file, path) {
  const content = readFileSync(file).toString("latin1").toLowerCase();
  return [path, withForwardSlashes(path)].some((variant) =>
    ["utf8", "utf16le"].some((encoding) =>
      content.includes(Buffer.from(variant, encoding).toString("latin1").toLowerCase()),
    ),
  );
}

run("Running tests", "vitest/vitest.mjs", ["run"]);
run("Building the installer", "@tauri-apps/cli/tauri.js", ["build", "--bundles", "nsis"]);

const releaseDir = join(targetDir, "release");
const app = join(releaseDir, "focus-timer.exe");
if ([home, root].some((path) => containsPath(app, path))) {
  fail("the app still contains folder paths from this PC.");
}

const outDir = join(root, "release");
const installer = join(outDir, `Focus-Timer_${version}_x64-setup.exe`);
mkdirSync(outDir, { recursive: true });
copyFileSync(
  join(releaseDir, "bundle", "nsis", `Focus Timer_${version}_x64-setup.exe`),
  installer,
);

console.log(`\nInstaller: ${installer}`);
console.log(`SHA-256:   ${createHash("sha256").update(readFileSync(installer)).digest("hex")}`);
console.log("No folder paths from this PC were found in the app.");
