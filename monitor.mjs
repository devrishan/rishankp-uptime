import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { paths, checkPage } from "./probe.mjs";

const history = existsSync("health.json") ? JSON.parse(readFileSync("health.json", "utf8")) : [];
const at = new Date().toISOString();
const checks = await Promise.all(paths.map(path => checkPage(path)));
const failures = checks.filter(check => check.result !== "ok");
await Promise.all(failures.map(async check => {
  check.retry = await checkPage(check.path);
}));
console.table(checks);
history.unshift({ at, checks });
writeFileSync("health.json", JSON.stringify(history.slice(0, 96), null, 2) + "\n");
if (failures.length) process.exitCode = 1;
