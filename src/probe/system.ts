import { execFileSync, execFile } from "node:child_process";
import { statSync, readFileSync, readdirSync, existsSync, openSync, closeSync, statfsSync } from "node:fs";
import os from "node:os";
import type { Probe } from "../types.js";

function tryClose(fn: () => string): string | null {
  try {
    return fn();
  } catch {
    return null;
  }
}

function tryOpen(fn: () => number): number | null {
  try {
    return fn();
  } catch {
    return null;
  }
}

function tryExec(args: string[]): string | null {
  const bin = args[0] ?? "";
  try {
    return execFileSync(bin, args.slice(1), { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 10_000 }).trim();
  } catch {
    return null;
  }
}

export function systemProbe(now: () => Date = () => new Date()): Probe {
  return {
    platform: () => process.platform,
    arch: () => process.arch,
    osRelease: () => tryClose(() => os.release()) ?? "unknown",
    glibcVersion: () => {
      if (process.platform !== "linux") return null;
      const out = tryExec(["ldd", "--version"]);
      if (!out) return null;
      const m = /([0-9]+\.[0-9]+)/.exec(out);
      return m && m[1] !== undefined ? m[1] : null;
    },
    distribution: () => {
      if (process.platform !== "linux") return "unknown";
      const rel = tryClose(() => readFileSync("/etc/os-release", "utf8"));
      if (!rel) return "unknown";
      const id = /^ID=(.+)$/m.exec(rel)?.[1] ?? "";
      const ver = /^VERSION_ID=(.+)$/m.exec(rel)?.[1] ?? "";
      const cleanId = id.replace(/"/g, "");
      const cleanVer = ver.replace(/"/g, "");
      return cleanId ? (cleanVer ? `${cleanId} ${cleanVer}` : cleanId) : "unknown";
    },
    systemdRunning: () => {
      if (process.platform !== "linux") return false;
      const line = tryClose(() => execFileSync("ps", ["-p", "1", "-o", "comm="], { encoding: "utf8" }).trim());
      return (line ?? "").toLowerCase().includes("systemd");
    },
    kvmPresent: () => process.platform === "linux" && existsSync("/dev/kvm"),
    kvmAccess: () => {
      if (process.platform !== "linux" || !existsSync("/dev/kvm")) return false;
      try {
        const st = statSync("/dev/kvm");
        if (typeof process.getuid === "function" && process.getuid() === 0) return true;
        const mode = st.mode & 0o7777;
        if (mode & 0o666) return true;
        const fd = tryOpen(() => openSync("/dev/kvm", "r+"));
        if (fd != null) {
          closeSync(fd);
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    sudoPasswordless: () => tryExec(["sudo", "-n", "true"]) !== null,
    totalMemoryBytes: () => os.totalmem(),
    freeDiskBytes: () => {
      try {
        const s = statfsSync("/");
        return s.bsize * s.bavail;
      } catch {
        return 0;
      }
    },
    ethernetAddress: () => {
      if (process.platform !== "linux") return null;
      const out = tryExec(["ip", "-brief", "address"]);
      if (!out) return null;
      const eth = out.split(/\r?\n/).find((l) => {
        const parts = l.split(/\s+/);
        const name = parts[0] ?? "";
        if (name === "lo") return false;
        const ip = parts.find((p) => /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+\//.test(p));
        return Boolean(ip);
      });
      if (!eth) return null;
      const parts = eth.split(/\s+/);
      const ip = parts.find((p) => /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+\//.test(p));
      return { name: parts[0] ?? "", address: ip ? ip.replace(/\/.*$/, "") : "" };
    },
    releaseReachable: (url) =>
      new Promise((resolve) => {
        const child = execFile("curl", ["-fsSI", "--max-time", "25", url], { encoding: "utf8" });
        child.on("error", () => resolve({ ok: false, detail: `unreachable (${url})` }));
        child.on("close", (code: number) => resolve(code === 0 ? { ok: true, detail: "reachable" } : { ok: false, detail: `unreachable (${url})` }));
      }),
    toolPresent: (name) => tryExec(["which", name]) !== null,
    existingInstall: () => {
      if (process.platform !== "linux") return { present: false, healthy: false, detail: "no install" };
      const key = tryClose(() => readFileSync(".virtax-state/api-key", "utf8"));
      if (!key) return { present: false, healthy: false, detail: "no install" };
      const vx = tryExec(["which", "vx"]);
      if (!vx) return { present: true, healthy: false, detail: "state present but vx missing" };
      const nodes = tryExec(["vx", "node", "list", "--json"]);
      const healthy = nodes !== null && nodes.includes("worker") && !nodes.includes("dead");
      return { present: true, healthy, detail: nodes ?? "unreadable" };
    },
    now,
  };
}

export async function freeDiskGiB(): Promise<number> {
  const out = await new Promise<string>((resolve, reject) => {
    execFile("df", ["-k", "/"], { encoding: "utf8" }, (err, stdout) => (err ? reject(err) : resolve(stdout)));
  });
  const lines = out.split(/\r?\n/);
  const parts = lines[1]?.split(/\s+/);
  const availKb = Number(parts?.[3] ?? 0);
  return availKb / (1024 * 1024);
}

export function listDirectory(p: string): string[] {
  return existsSync(p) ? readdirSync(p) : [];
}
