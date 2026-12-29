import type { CheckResult, RunRecord, FixRecord } from "./types.js";
import { exitCodeFor } from "./exit-codes.js";

const SYM: Record<string, string> = { PASS: "[ok]", FAIL: "[x]", WARN: "[!]", INFO: "[i]" };

const COL: Record<string, string> = { PASS: "32", FAIL: "31", WARN: "33", INFO: "34" };

export interface RenderOptions {
  color: boolean;
  columns: number;
  log: (line: string) => void;
}

export function pad(value: string, width: number): string {
  return value.length >= width ? value : value + " ".repeat(width - value.length);
}

export function renderLedger(checks: CheckResult[], opts: RenderOptions): string[] {
  const lines: string[] = [];
  const statusW = 8;
  const nameW = Math.min(24, Math.max(14, Math.floor(opts.columns / 3)));
  for (const c of checks) {
    const sym = opts.color ? `\x1b[${COL[c.status]}m${SYM[c.status]}\x1b[0m` : SYM[c.status];
    const status = `${sym} ${c.status}`;
    let row = `  ${pad(c.name, nameW)} ${pad(c.measured, Math.max(16, Math.floor(opts.columns / 3)))} ${pad(c.required, Math.max(24, Math.floor(opts.columns / 3)))} ${status.padEnd(statusW)}`;
    if (opts.columns <= 62) {
      row = `  ${c.name}\n    measured ${c.measured}\n    required ${c.required}\n    ${status}`;
    }
    lines.push(row);
    if (c.diagnosis && c.status === "FAIL") {
      lines.push(`    diagnosis: ${c.diagnosis}`);
      if (c.nextAction) lines.push(`    next action: ${c.nextAction}`);
    }
  }
  return lines;
}

export function renderFixes(fixes: FixRecord[], opts: RenderOptions): string[] {
  const lines: string[] = [];
  for (const f of fixes) {
    if (f.authority === "ci-automatic") {
      lines.push(`  fix ${f.checkId}: ${f.action} (${f.before} -> ${f.after ?? "not re-measured"})`);
    } else {
      lines.push(`  report-only ${f.checkId}: ${f.action}`);
      if (opts.color) lines.push(`  not applied: Gesso changes nothing on a real host without --apply`);
    }
  }
  return lines;
}

export function renderReport(record: RunRecord, opts: RenderOptions): string[] {
  const lines: string[] = [];
  lines.push("");
  lines.push(`[${opts.color ? `\x1b[34m` : ""}preflight${opts.color ? `\x1b[0m` : ""}]`);
  lines.push(...renderLedger(record.checks, opts));
  if (record.fixes.length) {
    lines.push("");
    lines.push(`[fix]`);
    lines.push(...renderFixes(record.fixes, opts));
  }
  if (record.install.stages.length) {
    lines.push("");
    lines.push(`[install]`);
    for (const s of record.install.stages) lines.push(`  ${s}`);
    lines.push(`  pool ${record.install.poolGib} GiB (${record.install.poolHow})`);
  }
  if (record.proof.machineName) {
    lines.push("");
    lines.push(`[prove]`);
    lines.push(`  machine ${record.proof.machineName} image ${record.proof.image} phase ${record.proof.phase ?? "unknown"}`);
    lines.push(`  read-back machine address: ${record.proof.machineAddressReadBack ? "answered" : "silent"}`);
    lines.push(`  read-back machine origin public port: ${record.proof.machineOriginReadBack ? "answered" : "silent"}`);
  }
  if (record.diagnosis) {
    lines.push("");
    lines.push(`[diagnosis]`);
    lines.push(`  fault: ${record.diagnosis.fault}`);
    for (const e of record.diagnosis.evidence) lines.push(`  evidence: ${e}`);
    if (record.diagnosis.explanation) lines.push(`  explanation: ${record.diagnosis.explanation}`);
    lines.push(`  next action: ${record.diagnosis.nextAction}`);
  }
  if (record.warnings.length) {
    lines.push("");
    lines.push(`[warnings]`);
    for (const w of record.warnings) lines.push(`  [!] WARN ${w}`);
  }
  if (record.verdict) {
    lines.push("");
    const v = `${record.verdict} exit ${record.exitStatus}`;
    lines.push(opts.color ? `\x1b[1mGESSO VERDICT: ${v}\x1b[0m` : `GESSO VERDICT: ${v}`);
  }
  return lines;
}
