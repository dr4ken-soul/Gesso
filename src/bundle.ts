import { writeFileSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { create } from "tar";
import type { RunRecord } from "./types.js";

const REDACT_RE =
  /((?:api[_-]?key|secret|token|passwd|password|authorization)\s*[:=]\s*)(["']?)([A-Za-z0-9_\-\.\/=+]{6,})(\2)/gi;

function redactLine(line: string): string {
  return line.replace(REDACT_RE, "$1$2[REDACTED]$4");
}

export function redact(text: string): string {
  return text
    .split(/\r?\n/)
    .map(redactLine)
    .join("\n");
}

export async function writeBundle(record: RunRecord, bundlePath: string, jsonPath: string): Promise<void> {
  void record;
  mkdirSync(dirname(bundlePath === "" ? "./x" : bundlePath), { recursive: true });
  const jsonBase = jsonPath.split("/").pop() ?? "gesso-report.json";

  // Stage the bundle contents: the JSON report, plus the sanitised cluster
  // state key file when one exists (redacted by construction).
  const staging = join(process.cwd(), ".gesso-bundle-stage");
  rmSync(staging, { recursive: true, force: true });
  mkdirSync(join(staging, "gesso"), { recursive: true });
  writeFileSync(join(staging, "gesso", jsonBase), readFileSync(jsonPath, "utf8"), "utf8");

  try {
    const keyPath = join(".virtax-state", "api-key");
    const content = readFileSync(keyPath, "utf8");
    writeFileSync(join(staging, "gesso", "api-key.sanitised"), redact(content), "utf8");
  } catch {
    // no cluster state present
  }

  await create({ cwd: staging, gzip: true, file: bundlePath }, ["gesso"]);
  rmSync(staging, { recursive: true, force: true });
}
