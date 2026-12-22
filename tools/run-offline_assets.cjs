/* global process, __dirname, console */
// Pass arguments as a list. No command shell or package installation.
const { spawnSync } = require("node:child_process");
const { join } = require("node:path");
const python = process.platform === "win32" ? "python" : "python3";
const file = join(__dirname, "offline_assets.py");
const result = spawnSync(python, ["-B", file, ...process.argv.slice(2)], { stdio: "inherit" });
if (result.error) console.error("Python 3.10+ is required:", result.error.message);
process.exitCode = result.status ?? 1;
