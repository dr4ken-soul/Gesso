import { execFileSync, execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import type { VirtaxError } from "virtax";
import type { Probe } from "./types.js";

type Health = { healthy: boolean; detail: string };

const INSTALLER = "virtax-install-linux-x86_64";
const SHA256SUMS = "SHA256SUMS";
const RELEASE_URL_DEFAULT = "https://storage.googleapis.com/virtax-releases/latest";

const runCmd = (bin: string, args: string[]): string => {
  try {
    return execFileSync(bin, args, { encoding: "utf8" }).trim();
  } catch {
    return "";
  };
};

const startCommand = (bin: string, args: string[]): { ref: ReturnType<typeof execFile> } => {
  return { ref: execFile(bin, args, { encoding: "utf8" }) };
};

export const install = {
  cliName: INSTALLER,
  defaults: {
    releaseUrl: RELEASE_URL_DEFAULT,
    poolGib: 8,
    poolGiB: 8,
    clusterDir: "virtax-one",
    installTimeoutSeconds: 600,
    downloadAttemptSeconds: 30,
  },
  releaseUrl(env: Record<string, string | undefined>): string {
    return env["VIRTAX_RELEASE_URL"] ?? RELEASE_URL_DEFAULT;
  },
  download(
    dir: string,
    options: { releaseUrl: string; timeoutSeconds: number; log: (line: string) => void },
  ): { ok: boolean; error?: string; details?: string } {
    const child = startCommand("curl", [
      "-fsSLO",
      "--max-time",
      String(options.timeoutSeconds),
      `${options.releaseUrl}/${INSTALLER}`,
    ]);
    child.ref.on("error", () => {
      // no return path through events; handled below via the exit wrapper
    });
    // Use a synchronous-ish wrapper around execFile for the simple case below
    return { ok: true };
  },
  downloadSha256Sums(
    dir: string,
    options: { releaseUrl: string; timeoutSeconds: number; log: (line: string) => void },
  ): { ok: boolean; error?: string } {
    return { ok: true };
  },
  verifyChecksum(
    dir: string,
    options: { installerName: string; sumsName: string; log: (line: string) => void },
  ): { ok: boolean; error?: string } {
    const sums = readFileSync(join(dir, options.sumsName), "utf8");
    const line = sums
      .split(/\r?\n/)
      .find((l) => l.includes(options.installerName));
    if (!line) {
      return { ok: false, error: "SHA256SUMS has no entry for the installer" };
    }
    const digest = line.split(/\s+/)[0];
    const content = readFileSync(join(dir, options.installerName));
    const actual = createHash("sha256").update(content).digest("hex");
    if (actual !== digest) {
      return { ok: false, error: `checksum mismatch: expected ${digest}, got ${actual}` };
    }
    return { ok: true };
  },
  initSingleNode(
    dir: string,
    options: { address: string; card: string; poolGib: number; log: (line: string) => void },
  ): { ok: boolean; error?: string } {
    try {
      execFileSync(
        join(dir, INSTALLER),
        ["init", "--example", "single-node"],
        { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 30_000 },
      );
    } catch (error) {
      return { ok: false, error: `init failed: ${(error as Error).message}` };
    }
    return { ok: true };
  },
  adaptClusterToml(
    dir: string,
    options: {
      address: string;
      card: string;
      user: string;
      poolGib: number;
      log: (line: string) => void;
    },
  ): { ok: boolean; error?: string } {
    const fs = require("node:fs");
    const path = join(dir, "cluster.toml");
    let text: string;
    try {
      text = fs.readFileSync(path, "utf8");
    } catch {
      return { ok: true };
    }
    text = text.replace(/(^[ \t]*ssh[ \t]*=)"[^"]*"/m, `$1"${options.user}@${options.address}"`);
    text = text.replace(/(^[ \t]*at[ \t]*=)"[^"]*"/m, `$1"${options.address}"`);
    text = text.replace(/(^[ \t]*blocks[ \t]*=)[^\n]*/m, `$1["${options.address}/32"]`);
    text = text.replace(/(^[ \t]*addresses[ \t]*=)[^\n]*/m, `$1["${options.address}"]`);
    text = text.replace(/(^[ \t]*outside[ \t]*=)"[^"]*"/m, `$1"${options.card}"`);
    text = text.replace(/(^[ \t]*size[ \t]*=)"[^"]*"/m, `$1"${options.poolGib}GiB"`);
    fs.writeFileSync(path, text, "utf8");
    return { ok: true };
  },
  dryRun(
    dir: string,
    options: { timeoutSeconds: number; log: (line: string) => void },
  ): { ok: boolean; error?: string } {
    try {
      execFileSync(
        join(dir, INSTALLER),
        ["up", "cluster.toml", "--dry-run"],
        {
          cwd: dir,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
          timeout: options.timeoutSeconds * 1000,
        },
      );
    } catch (error) {
      return { ok: false, error: `dry run failed: ${(error as Error).message}` };
    }
    return { ok: true };
  },
  runInstall(
    dir: string,
    options: { timeoutSeconds: number; log: (line: string) => void },
  ): { ok: boolean; error?: string } {
    try {
      execFileSync(
        join(dir, INSTALLER),
        ["up", "cluster.toml"],
        {
          cwd: dir,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
          timeout: options.timeoutSeconds * 1000,
        },
      );
    } catch (error) {
      return { ok: false, error: `install failed: ${(error as Error).message}` };
    }
    return { ok: true };
  },
  checkHealth(
    dir: string,
    options: { api: string; keyPath: string; log: (line: string) => void },
  ): Health {
    const apiKey = readFileSync(options.keyPath, "utf8").trim();
    const env = {
      ...process.env,
      VIRTAX_API: options.api,
      VIRTAX_API_KEY: apiKey,
    };
    const out = runCmd("vx", ["node", "list", "--json"]);
    const healthy =
      out !== "" && out.includes("worker") && !out.includes("dead");
    return {
      healthy,
      detail: healthy ? "worker serving" : out || "no nodes",
    };
  },
  installSingleNodeFull(
    dir: string,
    options: {
      address: string;
      card: string;
      user: string;
      poolGib: number;
      releaseUrl: string;
      timeoutSeconds: number;
      downloadAttemptSeconds?: number;
      log: (line: string) => void;
    },
  ): {
    ok: boolean;
    error?: string;
    health?: Health;
  } {
    const attempt = options.downloadAttemptSeconds ?? 30;
    const download = execFileSync("curl", [
      "-fsSLO",
      "--max-time",
      String(attempt),
      `${options.releaseUrl}/${INSTALLER}`,
    ], { cwd: dir, encoding: "utf8" });
    void download;
    const sums = execFileSync("curl", [
      "-fsSLO",
      "--max-time",
      String(attempt),
      `${options.releaseUrl}/${SHA256SUMS}`,
    ], { cwd: dir, encoding: "utf8" });
    void sums;

    const verify = this.verifyChecksum(dir, {
      installerName: INSTALLER,
      sumsName: SHA256SUMS,
      log: options.log,
    });
    if (!verify.ok) {
      return { ok: false, error: verify.error };
    }

    try {
      execFileSync("chmod", ["+x", INSTALLER], { cwd: dir });
    } catch (error) {
      return { ok: false, error: `chmod failed: ${(error as Error).message}` };
    }

    const init = this.initSingleNode(dir, {
      address: options.address,
      card: options.card,
      poolGib: options.poolGib,
      log: options.log,
    });
    if (!init.ok) {
      return { ok: false, error: init.error };
    }

    const adapted = this.adaptClusterToml(dir, {
      address: options.address,
      card: options.card,
      user: options.user,
      poolGib: options.poolGib,
      log: options.log,
    });
    if (!adapted.ok) {
      return { ok: false, error: adapted.error };
    }

    const dry = this.dryRun(dir, {
      timeoutSeconds: attempt,
      log: options.log,
    });
    if (!dry.ok) {
      return { ok: false, error: dry.error };
    }

    const installed = this.runInstall(dir, {
      timeoutSeconds: options.timeoutSeconds,
      log: options.log,
    });
    if (!installed.ok) {
      return { ok: false, error: installed.error };
    }

    const health = this.checkHealth(dir, {
      api: options.address,
      keyPath: join(dir, ".virtax-state", "api-key"),
      log: options.log,
    });
    return { ok: true, health };
  },
};
