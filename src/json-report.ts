import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { z } from "zod";
import type { RunRecord } from "./types.js";

const schema = z.object({
  schemaVersion: z.literal(1),
  runId: z.string(),
  startedAt: z.string(),
  mode: z.string(),
  modeResolved: z.string(),
  apply: z.boolean(),
  poolSizeGib: z.number(),
  workloadImage: z.string(),
  explain: z.boolean(),
  timeoutSeconds: z.number(),
  stage: z.string(),
  verdict: z.union([z.string(), z.null()]).optional(),
  exitStatus: z.union([z.number(), z.null()]).optional(),
  checks: z.array(z.record(z.string(), z.unknown())),
  fixes: z.array(z.record(z.string(), z.unknown())),
  install: z.record(z.string(), z.unknown()),
  proof: z.record(z.string(), z.unknown()),
  diagnosis: z.union([z.record(z.string(), z.unknown()), z.null()]).optional(),
  warnings: z.array(z.string()),
});

function stripSecrets(input: unknown): unknown {
  if (Array.isArray(input)) return input.map(stripSecrets);
  if (input && typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input)) {
      if (/(key|secret|token|password)/i.test(k)) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = stripSecrets(v);
      }
    }
    return out;
  }
  return input;
}

export function jsonReportBody(record: RunRecord): string {
  const body = {
    schemaVersion: 1 as const,
    runId: record.runId,
    startedAt: record.startedAt,
    mode: record.mode,
    modeResolved: record.modeResolved,
    apply: record.apply,
    poolSizeGib: record.poolSizeGib,
    workloadImage: record.workloadImage,
    explain: record.explain,
    timeoutSeconds: record.timeoutSeconds,
    stage: record.stage,
    verdict: record.verdict ?? null,
    exitStatus: record.exitStatus ?? null,
    checks: record.checks,
    fixes: record.fixes,
    install: record.install,
    proof: record.proof,
    diagnosis: record.diagnosis ?? null,
    warnings: record.warnings,
  };
  schema.parse(body);
  return JSON.stringify(stripSecrets(body), null, 2);
}

export function writeJsonReport(record: RunRecord, path: string): void {
  mkdirSync(dirname(path === "" ? "./x" : path), { recursive: true });
  writeFileSync(path, jsonReportBody(record) + "\n", "utf8");
}
