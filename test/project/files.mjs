// The files git tracks or would add, and how to read them. Counting untracked files catches a problem before the commit.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(fileURLToPath(import.meta.url), "../../..");
export const read = (file) => readFileSync(join(root, file), "utf8").replaceAll("\r\n", "\n");
export const exists = (file) => existsSync(join(root, file));

const r = spawnSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8" });
if (r.status !== 0) throw new Error(r.stderr);
export const files = [...new Set(r.stdout.split("\0"))].filter((f) => f && exists(f));
export const lines = (file) => read(file).replace(/\n$/, "").split("\n").length;
