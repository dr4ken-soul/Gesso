import type { CheckResult, Probe, FixAuthority } from "../types.js";

export interface CheckContext {
  probe: Probe;
  poolSizeGib: number;
  mode: "ci" | "real-host";
  freeGiB: number;
  poolGib: number;
}

export interface CheckDef {
  id: string;
  name: string;
  required: string;
  blocking: boolean;
  fixAuthority: FixAuthority;
  reportOnlyCommand?: string;
  diagnosis?: string;
  nextAction?: string;
  measure(ctx: CheckContext): { measured: string; status: "PASS" | "FAIL" | "WARN" | "INFO"; diagnosis?: string } | Promise<{ measured: string; status: "PASS" | "FAIL" | "WARN" | "INFO"; diagnosis?: string }>;
}

export function poolFormula(freeGiB: number, mode?: "ci" | "real-host"): number {
  const reserve = mode === "ci" ? 8 : 24;
  return Math.max(2, Math.min(8, Math.floor(freeGiB - reserve)));
}

export function buildCatalogue(ctx: CheckContext): CheckDef[] {
  return [
    {
      id: "os",
      name: "Operating system",
      required: "Linux",
      blocking: true,
      fixAuthority: "none",
      diagnosis: "Unsupported operating system",
      nextAction: "Use a Linux host or runner. Supported scope is Linux on x86-64.",
      measure: () => {
        const p = ctx.probe.platform();
        return { measured: p === "linux" ? `linux (${ctx.probe.distribution()})` : p, status: p === "linux" ? "PASS" : "FAIL" };
      },
    },
    {
      id: "arch",
      name: "Architecture",
      required: "x86-64",
      blocking: true,
      fixAuthority: "none",
      diagnosis: "Unsupported architecture",
      nextAction: "Use an x86-64 host or runner.",
      measure: () => {
        const a = ctx.probe.arch();
        return { measured: a === "x64" || a === "x86_64" ? "x86_64" : a, status: a === "x64" || a === "x86_64" ? "PASS" : "FAIL" };
      },
    },
    {
      id: "distribution",
      name: "Distribution",
      required: "Linux distribution providing the kernel, glibc and systemd. Proven target Ubuntu 26.04",
      blocking: true,
      fixAuthority: "none",
      diagnosis: "Unsupported distribution",
      nextAction: "Verify with `cat /etc/os-release`. Use a distribution that meets the rows below.",
      measure: () => {
        const d = ctx.probe.distribution();
        return { measured: d || "unknown", status: d ? "PASS" : "FAIL" };
      },
    },
    {
      id: "kernel",
      name: "Kernel",
      required: "6.17 or later",
      blocking: true,
      fixAuthority: "report-only",
      reportOnlyCommand: "Upgrade the kernel through the distribution packages and reboot, then verify with `uname -r`",
      diagnosis: "Kernel too old",
      nextAction: "Upgrade the kernel through the distribution packages and reboot, then rerun. Gesso does not change kernels.",
      measure: () => {
        const rel = ctx.probe.osRelease();
        const m = /^([0-9]+)\.([0-9]+)/.exec(rel);
        const major = m ? Number(m[1]) : 0;
        const minor = m ? Number(m[2]) : 0;
        const ok = major > 6 || (major === 6 && minor >= 17);
        return { measured: rel, status: ok ? "PASS" : "FAIL" };
      },
    },
    {
      id: "glibc",
      name: "glibc",
      required: "2.34 or later",
      blocking: true,
      fixAuthority: "report-only",
      reportOnlyCommand: "Upgrade the distribution release, then verify with `ldd --version`",
      diagnosis: "glibc too old",
      nextAction: "Upgrade the distribution to a release shipping glibc 2.34 or later, then rerun.",
      measure: () => {
        const v = ctx.probe.glibcVersion();
        const m = v ? /^([0-9]+)\.([0-9]+)/.exec(v) : null;
        const major = m ? Number(m[1]) : 0;
        const minor = m ? Number(m[2]) : 0;
        const ok = major > 2 || (major === 2 && minor >= 34);
        return { measured: v ?? "unknown", status: ok ? "PASS" : "FAIL" };
      },
    },
    {
      id: "systemd",
      name: "systemd",
      required: "systemd running as init and systemctl answering",
      blocking: true,
      fixAuthority: "report-only",
      reportOnlyCommand: "Boot the host with systemd as init, then verify with `ps -p 1 -o comm=`",
      diagnosis: "systemd not running",
      nextAction: "Boot a host with systemd as init, then rerun.",
      measure: () => {
        const ok = ctx.probe.systemdRunning();
        return { measured: ok ? "running" : "not running", status: ok ? "PASS" : "FAIL" };
      },
    },
    {
      id: "kvm-present",
      name: "KVM present",
      required: "/dev/kvm exists",
      blocking: true,
      fixAuthority: "report-only",
      reportOnlyCommand: "Enable virtualisation in firmware or the hypervisor, then `sudo modprobe kvm_intel` or `sudo modprobe kvm_amd`",
      diagnosis: "KVM device missing",
      nextAction: "Enable virtualisation in firmware or the hypervisor, load the KVM module, then rerun.",
      measure: () => {
        const ok = ctx.probe.kvmPresent();
        return { measured: ok ? "present" : "missing", status: ok ? "PASS" : "FAIL" };
      },
    },
    {
      id: "kvm-access",
      name: "KVM access",
      required: "The run user can read and write /dev/kvm",
      blocking: true,
      fixAuthority: "ci-automatic",
      reportOnlyCommand: "sudo usermod -aG kvm \"$USER\", then sign in again and rerun",
      diagnosis: "KVM access denied",
      nextAction: "Run `sudo usermod -aG kvm \"$USER\"`, sign in again, then rerun. In CI Gesso fixes this on the ephemeral runner.",
      measure: () => {
        const ok = ctx.probe.kvmAccess();
        return { measured: ok ? "read and write" : "denied", status: ok ? "PASS" : "FAIL" };
      },
    },
    {
      id: "sudo",
      name: "Sudo",
      required: "Passwordless sudo for the run user, `sudo -n true` succeeds",
      blocking: true,
      fixAuthority: "report-only",
      reportOnlyCommand: "An administrator grants passwordless sudo to the run user, then verify with `sudo -n true`",
      diagnosis: "Passwordless sudo unavailable",
      nextAction: "Grant passwordless sudo to the run user, then rerun.",
      measure: () => {
        const ok = ctx.probe.sudoPasswordless();
        return { measured: ok ? "passwordless sudo available" : "unavailable", status: ok ? "PASS" : "FAIL" };
      },
    },
    {
      id: "ram",
      name: "RAM",
      required: "At least 2 GiB. WARN below 4 GiB",
      blocking: true,
      fixAuthority: "none",
      diagnosis: "Memory below minimum",
      nextAction: "Add memory or choose a larger runner. Verify with `free -h`. RAM is measured separately from disk and never sizes the pool.",
      measure: () => {
        const gib = ctx.probe.totalMemoryBytes() / 1024 ** 3;
        const m = `${gib.toFixed(1)} GiB`;
        if (gib < 2) return { measured: m, status: "FAIL", diagnosis: "Memory below minimum" };
        if (gib < 4) return { measured: m, status: "WARN", diagnosis: "Low memory warning" };
        return { measured: m, status: "PASS" };
      },
    },
    {
      id: "disk",
      name: "Disk free",
      required: "Free space at least pool size plus 24 GiB on a real host, 8 GiB in CI",
      blocking: true,
      fixAuthority: "ci-automatic",
      reportOnlyCommand: "Free space yourself or choose a smaller --pool-size-gib, then verify with `df -h .`. Gesso deletes nothing on a real host",
      diagnosis: "Disk below pool plus reserve",
      nextAction: "Free space until the rule passes, then rerun. Gesso deletes nothing on a real host.",
      measure: () => {
        const reserve = ctx.mode === "ci" ? 8 : 24;
        const pool = ctx.poolGib;
        const need = pool + reserve;
        const ok = ctx.freeGiB >= need;
        return {
          measured: `${ctx.freeGiB.toFixed(1)} GiB free, pool ${pool} GiB, reserve ${reserve} GiB`,
          status: ok ? "PASS" : "FAIL",
          diagnosis: ok ? undefined : "Disk below pool plus reserve",
        };
      },
    },
    {
      id: "ethernet",
      name: "Ethernet and address",
      required: "At least one Ethernet interface carrying the address the cluster will use",
      blocking: true,
      fixAuthority: "report-only",
      reportOnlyCommand: "Configure the Ethernet interface and address, then verify with `ip -brief address`",
      diagnosis: "Ethernet address missing",
      nextAction: "Configure the Ethernet interface and address, then rerun.",
      measure: () => {
        const e = ctx.probe.ethernetAddress();
        return { measured: e ? `${e.name} ${e.address}` : "none", status: e ? "PASS" : "FAIL" };
      },
    },
    {
      id: "https",
      name: "HTTPS release",
      required: "The virtax release endpoint reachable over HTTPS with a valid certificate",
      blocking: true,
      fixAuthority: "none",
      diagnosis: "Release unreachable over HTTPS",
      nextAction: "Restore outbound HTTPS or proxy access to the release host, then rerun.",
      measure: async () => {
        const r = await ctx.probe.releaseReachable("https://storage.googleapis.com/virtax-releases/latest/SHA256SUMS");
        return { measured: r.detail, status: r.ok ? "PASS" : "FAIL" };
      },
    },
    {
      id: "tools",
      name: "Required tools",
      required: "curl, tar and ssh each present",
      blocking: true,
      fixAuthority: "ci-automatic",
      reportOnlyCommand: "sudo apt-get update && sudo apt-get install -y curl tar openssh-client",
      diagnosis: "Required tool missing",
      nextAction: "Install the missing tools, then rerun.",
      measure: () => {
        const missing = ["curl", "tar", "ssh"].filter((t) => !ctx.probe.toolPresent(t));
        return {
          measured: missing.length ? `missing ${missing.join(", ")}` : "curl, tar, ssh present",
          status: missing.length ? "FAIL" : "PASS",
          diagnosis: missing.length ? `Required tool missing: ${missing.join(", ")}` : undefined,
        };
      },
    },
    {
      id: "existing-install",
      name: "Existing install",
      required: "Absent, or present and healthy with nodes serving and alive",
      blocking: true,
      fixAuthority: "none",
      diagnosis: "Existing install unhealthy",
      nextAction: "Inspect the bundle, repair or remove the broken install following virtax guidance, then rerun.",
      measure: () => {
        const e = ctx.probe.existingInstall();
        if (!e.present) return { measured: "no install", status: "INFO" };
        return { measured: e.healthy ? "present and healthy" : "present and unhealthy", status: e.healthy ? "INFO" : "FAIL", diagnosis: e.healthy ? undefined : "Existing install unhealthy" };
      },
    },
  ];
}

export async function runChecks(ctx: CheckContext): Promise<CheckResult[]> {
  const defs = buildCatalogue(ctx);
  const out: CheckResult[] = [];
  for (const d of defs) {
    const r = await d.measure(ctx);
    out.push({
      id: d.id,
      name: d.name,
      measured: r.measured,
      required: d.required,
      status: r.status,
      blocking: d.blocking && r.status === "FAIL",
      fixAuthority: d.fixAuthority,
      reportOnlyCommand: d.reportOnlyCommand,
      diagnosis: r.diagnosis ?? d.diagnosis,
      nextAction: d.nextAction,
    });
  }
  return out;
}

export function catalogueIds(): string[] {
  return ["os", "arch", "distribution", "kernel", "glibc", "systemd", "kvm-present", "kvm-access", "sudo", "ram", "disk", "ethernet", "https", "tools", "existing-install"];
}
