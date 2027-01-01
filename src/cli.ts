#!/usr/bin/env node
import { buildCatalogue, poolFormula, runChecks } from "./checks/catalogue.js";
import { systemProbe } from "./probe/system.js";
import { exitCodeFor, EXIT_USAGE } from "./exit-codes.js";
import { renderReport } from "./report.js";
import { writeJsonReport } from "./json-report.js";
import { writeBundle } from "./bundle.js";
import { diagnose, verdictForChecks } from "./diagnosis.js";
import { explain as modelExplain } from "./model.js";
import { install as installer } from "./install.js";
import { ProofRunner } from "./proof.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import type {
  CheckResult,
  DiagnosisRecord,
  FixRecord,
  InstallRecord,
  Mode,
  Probe,
  ProofRecord,
  RunRecord,
  Verdict,
} from "./types.js";

const OPENING = "GESSO VERDICT: MEASURING";
const USAGE =
  "usage: gesso [--apply] [--json-report <path>] [--bundle <path>] [--workload-image <image>] [--pool-size-gib <integer>] [--no-explain] [--timeout-seconds <number>]";

const KNOWN_FLAGS = new Set([
  "--apply",
  "--json-report",
  "--bundle",
  "--workload-image",
  "--pool-size-gib",
  "--no-explain",
  "--timeout-seconds",
]);

const VALUE_FLAGS = new Set([
  "--json-report",
  "--bundle",
  "--workload-image",
  "--pool-size-gib",
  "--timeout-seconds",
]);

/** The predeclared CI-only fixes. They run on the ephemeral runner and never on a real host. */
export const CI_FIX_COMMANDS: Record<string, string> = {
  "kvm-access": "sudo -n chmod a+rw /dev/kvm",
  disk: "sudo -n apt-get clean && sudo -n rm -rf /usr/share/dotnet /usr/local/lib/android /opt/ghc /usr/local/share/boost && sudo -n apt-get autoremove -y >/dev/null 2>&1 || true",
  tools: "sudo -n apt-get update && sudo -n apt-get install -y curl tar openssh-client",
};

export interface ParsedCli {
  apply: boolean;
  jsonReport: string;
  bundle: string;
  workloadImage: string;
  poolSizeGib: number;
  poolExplicit: boolean;
  noExplain: boolean;
  timeoutSeconds: number;
  timeoutExplicit: boolean;
}

export class UsageError extends Error {}

export function parseArgv(argv: string[]): ParsedCli {
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i] as string;
    let name = a;
    let inline: string | undefined;
    const eq = a.indexOf("=");
    if (a.startsWith("--") && eq > 0) {
      name = a.slice(0, eq);
      inline = a.slice(eq + 1);
    }
    if (!name.startsWith("-")) {
      throw new UsageError(`unexpected argument "${a}"`);
    }
    if (!KNOWN_FLAGS.has(name)) {
      throw new UsageError(`unknown flag "${name}"`);
    }
    if (VALUE_FLAGS.has(name)) {
      let value = inline;
      if (value === undefined) {
        value = argv[i + 1];
        if (value === undefined || value.startsWith("--")) {
          throw new UsageError(`flag ${name} requires a value`);
        }
        i++;
      }
      flags[name] = value;
    } else {
      if (inline !== undefined) throw new UsageError(`flag ${name} takes no value`);
      flags[name] = true;
    }
  }

  const poolRaw = flags["--pool-size-gib"];
  let poolSizeGib = 0;
  let poolExplicit = false;
  if (poolRaw !== undefined) {
    if (typeof poolRaw !== "string" || !/^-?\d+$/.test(poolRaw.trim())) {
      throw new UsageError(`--pool-size-gib must be an integer of 2 or more, or 0 for automatic; got "${String(poolRaw)}"`);
    }
    const n = Number(poolRaw);
    if (n === 0) {
      poolSizeGib = 0;
    } else if (!Number.isInteger(n) || n < 2) {
      throw new UsageError(`--pool-size-gib must be an integer of 2 or more, or 0 for automatic; got "${String(poolRaw)}"`);
    } else {
      poolSizeGib = n;
      poolExplicit = true;
    }
  }

  const timeoutRaw = flags["--timeout-seconds"];
  let timeoutSeconds = 600;
  let timeoutExplicit = false;
  if (timeoutRaw !== undefined) {
    if (typeof timeoutRaw !== "string" || !/^-?\d+(\.\d+)?$/.test(timeoutRaw.trim())) {
      throw new UsageError(`--timeout-seconds must be a positive number; got "${String(timeoutRaw)}"`);
    }
    const n = Number(timeoutRaw);
    if (!(n > 0)) {
      throw new UsageError(`--timeout-seconds must be a positive number; got "${String(timeoutRaw)}"`);
    }
    timeoutSeconds = n;
    timeoutExplicit = true;
  }

  return {
    apply: Boolean(flags["--apply"]),
    jsonReport: typeof flags["--json-report"] === "string" ? (flags["--json-report"] as string) : "gesso-report.json",
    bundle: typeof flags["--bundle"] === "string" ? (flags["--bundle"] as string) : "gesso-bundle.tar.gz",
    workloadImage: typeof flags["--workload-image"] === "string" ? (flags["--workload-image"] as string) : "",
    poolSizeGib,
    poolExplicit,
    noExplain: Boolean(flags["--no-explain"]),
    timeoutSeconds,
    timeoutExplicit,
  };
}

export function resolveMode(gessoMode: string | undefined, env: NodeJS.ProcessEnv): { mode: Mode; modeResolved: string } {
  if (gessoMode !== undefined && gessoMode !== "") {
    if (gessoMode === "ci") return { mode: "ci", modeResolved: "ci from GESSO_MODE" };
    if (gessoMode === "real-host") return { mode: "real-host", modeResolved: "real-host from GESSO_MODE" };
    if (gessoMode === "auto") {
      const ci = isCi(env);
      return ci ? { mode: "ci", modeResolved: "ci detected, GESSO_MODE=auto" } : { mode: "real-host", modeResolved: "real-host detected, GESSO_MODE=auto" };
    }
    throw new UsageError(`invalid GESSO_MODE value "${gessoMode}"; expected auto, ci or real-host`);
  }
  return isCi(env)
    ? { mode: "ci", modeResolved: "ci detected" }
    : { mode: "real-host", modeResolved: "real-host detected" };
}

function isCi(env: NodeJS.ProcessEnv): boolean {
  return env.CI === "true" || env.GITHUB_ACTIONS === "true" || Boolean(env.GITHUB_RUN_ID);
}

function makeRunId(): string {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

export interface Runtime {
  probe: Probe;
  cluster?: {
    prove(opts: { image: string; timeoutSeconds: number; log: (l: string) => void }): Promise<ProofRecord>;
    installed(): boolean;
  };
  log?: (line: string) => void;
  env?: NodeJS.ProcessEnv;
  now?: () => Date;
}

export async function main(argv: string[], runtime?: Runtime): Promise<number> {
  const out = (runtime?.log ?? ((l: string) => process.stdout.write(l + "\n")));
  out(OPENING);

  let parsed: ParsedCli;
  try {
    parsed = parseArgv(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      out(e.message);
      out(USAGE);
      return EXIT_USAGE;
    }
    throw e;
  }

  const env = runtime?.env ?? process.env;
  if (!parsed.timeoutExplicit) {
    const fromEnv = env.GESSO_TIMEOUT_SECONDS;
    if (fromEnv !== undefined && fromEnv.trim() !== "") {
      const n = Number(fromEnv);
      if (Number.isFinite(n) && n > 0) parsed.timeoutSeconds = n;
      else {
        out(`GESSO_TIMEOUT_SECONDS must be a positive number; got "${fromEnv}"`);
        out(USAGE);
        return EXIT_USAGE;
      }
    }
  }
  let mode: Mode;
  let modeResolved: string;
  try {
    const r = resolveMode(env.GESSO_MODE, env);
    mode = r.mode;
    modeResolved = r.modeResolved;
  } catch (e) {
    if (e instanceof UsageError) {
      out(e.message);
      out(USAGE);
      return EXIT_USAGE;
    }
    throw e;
  }

  const probe = runtime?.probe ?? systemProbe();
  const now = runtime?.now ?? probe.now;
  const startedAt = now().toISOString();
  const runId = makeRunId();
  const explainEnabled = !parsed.noExplain;
  const image = parsed.workloadImage === "" ? "docker.io/library/busybox:1.37" : parsed.workloadImage;

  let stage = "measure";
  let checks: CheckResult[] = [];
  let fixes: FixRecord[] = [];
  let install: InstallRecord = {
    version: undefined,
    poolGib: undefined,
    poolHow: "not sized",
    healthy: false,
    existingInstall: false,
    stages: [],
  };
  let proof: ProofRecord = {
    machineName: undefined,
    image,
    phase: undefined,
    pageContent: undefined,
    machineAddressReadBack: false,
    machineOriginReadBack: false,
    detail: undefined,
  };
  let diagnosis: DiagnosisRecord | undefined;
  let verdict: Verdict | undefined;
  let exitStatus: number | undefined;
  const warnings: string[] = [];
  const notes: string[] = [];
  let poolGibUsed = 0;

  const build = (): RunRecord => ({
    runId,
    startedAt,
    mode,
    modeResolved,
    apply: parsed.apply,
    poolSizeGib: parsed.poolExplicit ? parsed.poolSizeGib : poolGibUsed,
    workloadImage: image,
    explain: explainEnabled,
    timeoutSeconds: parsed.timeoutSeconds,
    jsonReportPath: parsed.jsonReport,
    bundlePath: parsed.bundle,
    stage,
    checks,
    fixes,
    install,
    proof,
    diagnosis,
    verdict,
    exitStatus,
    warnings,
  });

  const writeFiles = async (closing: boolean) => {
    try {
      const rec = build();
      writeJsonReport(rec, parsed.jsonReport);
      await writeBundle(rec, parsed.bundle, parsed.jsonReport);
    } catch (e) {
      notes.push(`file write failed: ${(e as Error).message}`);
    }
  };

  let boundHandle: unknown = undefined;

  const finish = async (v: Verdict, d?: DiagnosisRecord): Promise<number> => {
    if (boundHandle !== undefined) clearTimeout(boundHandle as number);
    verdict = v;
    exitStatus = exitCodeFor(v);
    diagnosis = d ?? diagnosis;
    stage = "closing verdict";
    if (diagnosis && explainEnabled) {
      const text = await modelExplain(
        {
          fault: diagnosis.fault,
          evidence: diagnosis.evidence,
          nextAction: diagnosis.nextAction,
        },
        { enabled: true },
      );
      if (text !== undefined) diagnosis.explanation = text;
    }
    await writeFiles(true);
    const rec = build();
    const color = Boolean(process.stdout.isTTY) && env.NO_COLOR === undefined && env.TERM !== "dumb";
    const columns = process.stdout.isTTY ? (process.stdout.columns ?? 80) : 80;
    for (const line of renderReport(rec, { color, columns, log: out })) out(line);
    return exitStatus;
  };

  // Interruption, cancellation and the overall bound close as INCOMPLETE, exit 2,
  // naming the stage reached. Nothing else is claimed.
  const stop = (reason: string) => {
    void finish("INCOMPLETE", {
      fault: reason,
      evidence: [`stage reached: ${stage}`],
      nextAction: "rerun after the interruption; the stage reached is named above",
    }).then((code) => process.exit(code));
  };
  const onSignal = () => stop("Run interrupted");
  process.once("SIGINT", onSignal);
  process.once("SIGTERM", onSignal);
  boundHandle = setTimeout(() => stop(`Run exceeded ${parsed.timeoutSeconds} seconds`), parsed.timeoutSeconds * 1000);

  // ---- measure ----
  const freeGiB = probe.freeDiskBytes() / (1024 * 1024 * 1024);
  const poolGib = parsed.poolExplicit ? parsed.poolSizeGib : poolFormula(freeGiB, mode);
  poolGibUsed = poolGib;
  const ctx = {
    probe,
    poolSizeGib: parsed.poolExplicit ? parsed.poolSizeGib : 0,
    mode,
    freeGiB,
    poolGib,
  };
  checks = await runChecks(ctx);
  await writeFiles(false);

  // ---- unsupported ----
  if (checks.some((c) => (c.id === "os" || c.id === "arch") && c.status === "FAIL")) {
    const d = diagnose(checks);
    return finish("UNSUPPORTED HOST", d);
  }

  const blockingFails = () => checks.filter((c) => c.blocking);
  const warnRows = () => checks.filter((c) => c.status === "WARN");
  const addWarnings = () => {
    warnings.length = 0;
    for (const w of warnRows()) warnings.push(`${w.name}: ${w.measured}`);
  };
  addWarnings();

  // ---- blocking failures: CI fix + re-measure, or report-only ----
  if (blockingFails().length > 0) {
    stage = "fix";
    const failing = blockingFails();
    for (const c of failing) {
      if (mode === "ci" && c.fixAuthority === "ci-automatic") {
        // CI automatic fixes run here, on the ephemeral runner only.
        const before = c.measured;
        const command = CI_FIX_COMMANDS[c.id];
        let outcome: "applied" | "failed" = "failed";
        if (command) {
          try {
            execFileSync("bash", ["-lc", command], {
              encoding: "utf8",
              stdio: ["ignore", "pipe", "pipe"],
              timeout: 300_000,
            });
            outcome = "applied";
          } catch {
            outcome = "failed";
          }
        }
        fixes.push({
          checkId: c.id,
          before,
          action: command ?? `apply declared fix for ${c.id}`,
          authority: "ci-automatic",
          outcome,
        });
      } else {
        const command = c.reportOnlyCommand ?? c.nextAction ?? "no command";
        fixes.push({ checkId: c.id, before: c.measured, action: command, authority: "report-only", outcome: "printed" });
      }
    }
    if (mode === "ci" && failing.some((c) => c.fixAuthority === "ci-automatic")) {
      checks = await runChecks(ctx);
      for (const f of fixes) {
        const hit = checks.find((c) => c.id === f.checkId);
        if (hit) f.after = hit.measured;
        if (hit && hit.status === "FAIL") f.outcome = "failed";
      }
      await writeFiles(false);
      addWarnings();
    }
    if (blockingFails().length > 0) {
      const d = diagnose(blockingFails());
      return finish(verdictForChecks(checks, mode, parsed.apply) ?? "NOT READY", d);
    }
  }

  // ---- all blocking checks pass ----
  const existing = probe.existingInstall();
  const healthyExisting = existing.present && existing.healthy && checks.every((c) => c.status !== "FAIL");

  if (mode === "real-host" && !parsed.apply) {
    if (healthyExisting) {
      install = {
        version: undefined,
        poolGib: undefined,
        poolHow: "not sized",
        healthy: true,
        existingInstall: true,
        stages: ["existing install proved healthy by re-measurement", "install skipped; proof not rerun"],
      };
      notes.push("proof not rerun; report-only run");
      return finish("ALREADY READY", undefined);
    }
    install = { ...install, stages: ["report-only: install and proof not attempted"] };
    return finish(
      "INCOMPLETE",
      {
        fault: "report-only stop before install and proof",
        evidence: [`mode ${mode}`, "no existing healthy install"],
        nextAction: "rerun with --apply to install virtax and prove the machine",
      },
    );
  }

  // CI or --apply: install if needed, then prove
  stage = "install";
  const clusterDir = ".";
  const eth = probe.ethernetAddress();
  const poolHow = parsed.poolExplicit ? "explicit --pool-size-gib" : "automatic from free disk";

  if (healthyExisting) {
    install = {
      ...install,
      poolGib,
      poolHow,
      healthy: true,
      existingInstall: true,
      stages: ["existing install proved healthy by re-measurement", "install skipped; existing install left untouched"],
    };
    out("[install] existing healthy install left untouched; proof will be rerun");
  } else {
    if (!eth || eth.address === "") {
      return finish("NOT READY", {
        fault: "Ethernet address missing",
        evidence: ["no Ethernet interface carrying an address"],
        nextAction: "Configure the Ethernet interface and address, then rerun.",
      });
    }
    const releaseUrl = installer.releaseUrl(env);
    install = {
      ...install,
      poolGib,
      poolHow,
      healthy: false,
      existingInstall: false,
      stages: [
        `release ${releaseUrl}`,
        "install requested",
      ],
    };
    await writeFiles(false);
    const user = (env.USER ?? env.LOGNAME ?? "root").trim();
    const res = installer.installSingleNodeFull(clusterDir, {
      address: eth.address,
      card: eth.name,
      user,
      poolGib,
      releaseUrl,
      timeoutSeconds: 600,
      log: out,
    });
    if (!res.ok) {
      install.stages.push(`install stage ${res.stage ?? "unknown"} failed: ${res.error ?? "unknown error"}`);
      return finish("NOT READY", {
        fault: "virtax install failed",
        evidence: [`stage ${res.stage ?? "unknown"}`, res.error ?? "no detail"],
        nextAction: "read the install stage output in the bundle, correct the reported cause, then rerun",
      });
    }
    install = {
      ...install,
      healthy: true,
      stages: [
        ...install.stages,
        "installer downloaded and checksum verified",
        "cluster.toml written and dry run passed",
        "virtax installed",
        res.health?.detail ?? "worker health answered",
      ],
    };
  }
  await writeFiles(false);

  stage = "prove";
  let proveResult: ProofRecord;
  if (runtime?.cluster) {
    proveResult = await runtime.cluster.prove({ image, timeoutSeconds: 120, log: out });
  } else {
    let apiKey = "";
    try {
      apiKey = readFileSync(join(clusterDir, ".virtax-state", "api-key"), "utf8").trim();
    } catch {
      return finish("PARTIAL", {
        fault: "Machine proof incomplete",
        evidence: ["operator API key missing from .virtax-state"],
        nextAction: "rerun on a host with a healthy virtax install",
      });
    }
    const api = eth?.address ?? "";
    if (api === "") {
      return finish("PARTIAL", {
        fault: "Machine proof incomplete",
        evidence: ["no host address to reach the control API"],
        nextAction: "configure the Ethernet address, then rerun",
      });
    }
    const runner = new ProofRunner({
      api,
      apiKey,
      image,
      timeoutSeconds: 120,
      log: out,
    });
    proveResult = await runner.prove();
  }
  proof = proveResult;
  const bothOk = Boolean(proof.machineAddressReadBack) && Boolean(proof.machineOriginReadBack);
  await writeFiles(false);
  if (bothOk) {
    addWarnings();
    return finish(warnings.length > 0 ? "READY WITH WARNINGS" : "READY", undefined);
  }
  const oneOk = Boolean(proof.machineAddressReadBack) !== Boolean(proof.machineOriginReadBack);
  return finish("PARTIAL", {
    fault: oneOk ? "Only one proof read-back answered" : "Machine proof incomplete",
    evidence: [
      `machine address read-back: ${proof.machineAddressReadBack ? "answered" : "silent"}`,
      `machine-origin read-back: ${proof.machineOriginReadBack ? "answered" : "silent"}`,
      proof.phase ? `last machine phase: ${proof.phase}` : "no machine phase",
    ],
    nextAction: "rerun with a fresh machine; both read-backs must answer for READY",
  });

  // unreachable
  return exitStatus ?? 1;
}

// exports for tests and callers
export async function runCli(argv: string[], runtime?: Runtime): Promise<number> {
  return main(argv, runtime);
}

export { modelExplain };
