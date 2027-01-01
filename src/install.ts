import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";

type Health = { healthy: boolean; detail: string };

const INSTALLER = "virtax-install-linux-x86_64";
const SHA256SUMS = "SHA256SUMS";
const RELEASE_URL_DEFAULT = "https://storage.googleapis.com/virtax-releases/latest";

/** Absolute path to the installer binary under dir, so execFileSync is never misread as a PATH lookup. */
function installerPath(dir: string): string {
  return resolve(dir, INSTALLER);
}

/** Bounded download: 30 seconds per attempt, 3 retries, backoff 2, 5, 10 seconds. */
export const DOWNLOAD_ATTEMPT_SECONDS = 30;
export const DOWNLOAD_RETRIES = 3;
export const BACKOFF_SECONDS = [2, 5, 10];

const sleepSeconds = (s: number): void => {
  const end = Date.now() + s * 1000;
  while (Date.now() < end) {
    const remain = end - Date.now();
    if (remain <= 0) break;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.min(remain, 250));
  }
};

function curlOnce(url: string, cwd: string, timeoutSeconds: number): { ok: boolean; detail: string } {
  try {
    execFileSync(
      "curl",
      ["-fsSL", "-o", "out.tmp", "--max-time", String(timeoutSeconds), url],
      { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: (timeoutSeconds + 5) * 1000 },
    );
    return { ok: true, detail: "downloaded" };
  } catch (error) {
    return { ok: false, detail: (error as Error).message };
  }
}

/** Download a URL into dir/name with 30s per attempt, 3 retries and backoff 2, 5, 10 seconds. */
export function downloadBounded(
  dir: string,
  url: string,
  name: string,
  log: (line: string) => void,
): { ok: boolean; error?: string } {
  let last = "";
  for (let attempt = 0; attempt <= DOWNLOAD_RETRIES; attempt++) {
    if (attempt > 0) {
      const backoff = BACKOFF_SECONDS[attempt - 1] ?? 10;
      log(`download retry ${attempt} of ${DOWNLOAD_RETRIES} after ${backoff}s backoff`);
      sleepSeconds(backoff);
    }
    const res = curlOnce(url, dir, DOWNLOAD_ATTEMPT_SECONDS);
    if (res.ok) {
      execFileSync("mv", ["out.tmp", name], { cwd: dir });
      return { ok: true };
    }
    last = res.detail;
    log(`download attempt ${attempt + 1} failed: ${last}`);
  }
  return { ok: false, error: `download failed after ${DOWNLOAD_RETRIES + 1} attempts: ${last}` };
}

export const install = {
  cliName: INSTALLER,
  defaults: {
    releaseUrl: RELEASE_URL_DEFAULT,
    clusterDir: "virtax-one",
    installTimeoutSeconds: 600,
    downloadAttemptSeconds: DOWNLOAD_ATTEMPT_SECONDS,
  },
  releaseUrl(env: Record<string, string | undefined>): string {
    const v = env["VIRTAX_RELEASE_URL"];
    return v !== undefined && v.trim() !== "" ? v.trim() : RELEASE_URL_DEFAULT;
  },
  verifyChecksum(
    dir: string,
    options: { installerName: string; sumsName: string; log: (line: string) => void },
  ): { ok: boolean; error?: string } {
    let sums: string;
    let content: Uint8Array;
    try {
      sums = readFileSync(join(dir, options.sumsName), "utf8");
      content = readFileSync(join(dir, options.installerName));
    } catch (error) {
      return { ok: false, error: `checksum input unreadable: ${(error as Error).message}` };
    }
    const line = sums.split(/\r?\n/).find((l) => l.includes(options.installerName));
    if (!line) {
      return { ok: false, error: "SHA256SUMS has no entry for the installer" };
    }
    const digest = line.split(/\s+/)[0] ?? "";
    const actual = createHash("sha256").update(content).digest("hex");
    if (actual !== digest) {
      return { ok: false, error: `checksum mismatch: expected ${digest}, got ${actual}` };
    }
    return { ok: true };
  },
  initSingleNode(dir: string, options: { log: (line: string) => void }): { ok: boolean; error?: string } {
    void options;
    try {
      execFileSync(installerPath(dir), ["init", "--example", "single-node"], {
        cwd: dir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 30_000,
      });
    } catch (error) {
      return { ok: false, error: `init failed: ${(error as Error).message}` };
    }
    return { ok: true };
  },
  adaptClusterToml(
    dir: string,
    options: { address: string; card: string; user: string; poolGib: number },
  ): { ok: boolean; error?: string } {
    const path = join(dir, "cluster.toml");
    let text: string;
    try {
      text = readFileSync(path, "utf8");
    } catch (error) {
      return { ok: false, error: `cluster.toml unreadable: ${(error as Error).message}` };
    }
    text = text.replace(/(^[ \t]*ssh[ \t]*=[ \t]*)"[^"]*"/m, `$1"${options.user}@${options.address}"`);
    text = text.replace(/(^[ \t]*at[ \t]*=[ \t]*)"[^"]*"/m, `$1"${options.address}"`);
    text = text.replace(/(^[ \t]*blocks[ \t]*=[ \t]*)[^\n]*/gm, `$1["${options.address}/32"]`);
    text = text.replace(/(^[ \t]*addresses[ \t]*=[ \t]*)[^\n]*/m, `$1["${options.address}"]`);
    text = text.replace(/(^[ \t]*outside[ \t]*=[ \t]*)"[^"]*"/m, `$1"${options.card}"`);
    text = text.replace(/(^[ \t]*size[ \t]*=[ \t]*)"[^"]*"/m, `$1"${options.poolGib}GiB"`);
    try {
      writeFileSync(path, text, "utf8");
    } catch (error) {
      return { ok: false, error: `cluster.toml write failed: ${(error as Error).message}` };
    }
    return { ok: true };
  },
  dryRun(dir: string, options: { timeoutSeconds: number }): { ok: boolean; error?: string } {
    try {
      execFileSync(installerPath(dir), ["up", "cluster.toml", "--dry-run"], {
        cwd: dir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout: options.timeoutSeconds * 1000,
      });
    } catch (error) {
      return { ok: false, error: `dry run failed: ${(error as Error).message}` };
    }
    return { ok: true };
  },
  runInstall(dir: string, options: { timeoutSeconds: number }): { ok: boolean; error?: string } {
    try {
      execFileSync(installerPath(dir), ["up", "cluster.toml"], {
        cwd: dir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout: options.timeoutSeconds * 1000,
      });
    } catch (error) {
      return { ok: false, error: `install failed: ${(error as Error).message}` };
    }
    return { ok: true };
  },
  checkHealth(dir: string, options: { api: string; keyPath: string }): Health {
    void dir;
    let apiKey = "";
    try {
      apiKey = readFileSync(options.keyPath, "utf8").trim();
    } catch {
      return { healthy: false, detail: "operator key missing" };
    }
    const env = { ...process.env, VIRTAX_API: options.api, VIRTAX_API_KEY: apiKey };
    // vx is installed by virtax-install up to ~/.local/bin/vx
    const vxPath = process.env.HOME ? join(process.env.HOME, ".local", "bin", "vx") : "vx";
    let out = "";
    try {
      out = execFileSync(vxPath, ["node", "list", "--json"], { encoding: "utf8", env }).trim();
    } catch (error) {
      return { healthy: false, detail: `vx node list failed: ${(error as Error).message}` };
    }
    const healthy = out !== "" && out.includes("worker") && !out.includes("dead");
    return { healthy, detail: healthy ? "worker serving" : out || "no nodes" };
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
      log: (line: string) => void;
    },
  ): { ok: boolean; error?: string; health?: Health; stage?: string } {
    const dl = downloadBounded(dir, `${options.releaseUrl}/${INSTALLER}`, INSTALLER, options.log);
    if (!dl.ok) return { ok: false, error: dl.error, stage: "download" };
    const sums = downloadBounded(dir, `${options.releaseUrl}/${SHA256SUMS}`, SHA256SUMS, options.log);
    if (!sums.ok) return { ok: false, error: sums.error, stage: "download" };

    const verify = this.verifyChecksum(dir, { installerName: INSTALLER, sumsName: SHA256SUMS, log: options.log });
    if (!verify.ok) return { ok: false, error: verify.error, stage: "verify" };

    try {
      execFileSync("chmod", ["+x", INSTALLER], { cwd: dir });
    } catch (error) {
      return { ok: false, error: `chmod failed: ${(error as Error).message}`, stage: "verify" };
    }

    const init = this.initSingleNode(dir, { log: options.log });
    if (!init.ok) return { ok: false, error: init.error, stage: "init" };

    const adapted = this.adaptClusterToml(dir, {
      address: options.address,
      card: options.card,
      user: options.user,
      poolGib: options.poolGib,
    });
    if (!adapted.ok) return { ok: false, error: adapted.error, stage: "init" };

    const dry = this.dryRun(dir, { timeoutSeconds: 60 });
    if (!dry.ok) return { ok: false, error: dry.error, stage: "dry-run" };

    const installed = this.runInstall(dir, { timeoutSeconds: options.timeoutSeconds });
    if (!installed.ok) return { ok: false, error: installed.error, stage: "install" };

    // Install vx CLI for the health check. virtax-install up does not install vx;
    // vx is a separate CLI installed by install-vx.sh from the same release bucket.
    try {
      const vxInstallerUrl = `${options.releaseUrl.replace(/\/latest\/?$/, "")}/install-vx.sh`;
      options.log(`installing vx CLI from ${vxInstallerUrl}`);
      execFileSync("bash", ["-lc", `curl -fsSL ${vxInstallerUrl} | sh`], {
        cwd: dir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 60_000,
      });
      options.log("vx CLI installed");
    } catch (error) {
      options.log(`vx install failed (non-fatal): ${(error as Error).message}`);
    }

    const health = this.checkHealth(dir, {
      api: options.address,
      keyPath: join(dir, ".virtax-state", "api-key"),
    });
    if (!health.healthy) return { ok: false, error: `install unhealthy: ${health.detail}`, health, stage: "health" };
    return { ok: true, health, stage: "done" };
  },
};

export { INSTALLER, SHA256SUMS, RELEASE_URL_DEFAULT };
