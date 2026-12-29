import type { CheckResult, DiagnosisRecord, Verdict } from "./types.js";

export type FaultName =
  | "unsupported-host"
  | "kernel-too-old"
  | "glibc-too-old"
  | "systemd-not-running"
  | "kvm-missing"
  | "kvm-permission"
  | "sudo-unavailable"
  | "memory-below-minimum"
  | "disk-below-reserve"
  | "ethernet-missing"
  | "release-unreachable"
  | "tool-missing"
  | "existing-install-unhealthy"
  | "download-failed"
  | "checksum-mismatch"
  | "install-failed"
  | "proof-timeout"
  | "one-readback";

export interface FaultCatalogueEntry {
  id: string;
  fault: string;
  verdict: Verdict;
  nextAction: string;
}

export const faults: Record<FaultName, FaultCatalogueEntry> = {
  "unsupported-host": {
    id: "unsupported-host",
    fault: "Unsupported host",
    verdict: "UNSUPPORTED HOST",
    nextAction:
      "Run Gesso on a Linux x86-64 host or in CI. Supported scope is Linux on x86-64.",
  },
  "kernel-too-old": {
    id: "kernel-too-old",
    fault: "Kernel too old",
    verdict: "NOT READY",
    nextAction:
      "Boot a kernel of 6.17 or later, by upgrading the host or choosing a newer host image, then rerun.",
  },
  "glibc-too-old": {
    id: "glibc-too-old",
    fault: "glibc too old",
    verdict: "NOT READY",
    nextAction:
      "Upgrade the distribution to a release shipping glibc 2.34 or later, then rerun.",
  },
  "systemd-not-running": {
    id: "systemd-not-running",
    fault: "systemd not running",
    verdict: "NOT READY",
    nextAction: "Boot the host with systemd as init, then rerun.",
  },
  "kvm-missing": {
    id: "kvm-missing",
    fault: "KVM device missing",
    verdict: "NOT READY",
    nextAction:
      "Enable hardware virtualisation in firmware or cloud settings, then load the module with sudo modprobe kvm_intel on Intel or sudo modprobe kvm_amd on AMD, then rerun.",
  },
  "kvm-permission": {
    id: "kvm-permission",
    fault: "KVM access denied",
    verdict: "NOT READY",
    nextAction:
      'Run `sudo usermod -aG kvm "$USER"`, sign in again, then rerun. In CI Gesso fixes this on the ephemeral runner.',
  },
  "sudo-unavailable": {
    id: "sudo-unavailable",
    fault: "Passwordless sudo unavailable",
    verdict: "NOT READY",
    nextAction:
      "Grant passwordless sudo to the run user, then rerun. In CI a runner without passwordless sudo is NOT READY.",
  },
  "memory-below-minimum": {
    id: "memory-below-minimum",
    fault: "Memory below minimum",
    verdict: "NOT READY",
    nextAction:
      "Resize the host or choose a larger runner, then rerun. Memory is measured in GiB and is separate from the disk pool.",
  },
  "disk-below-reserve": {
    id: "disk-below-reserve",
    fault: "Disk below pool plus reserve",
    verdict: "NOT READY",
    nextAction:
      "Free space yourself until the rule passes, then rerun. Gesso deletes nothing on a real host.",
  },
  "ethernet-missing": {
    id: "ethernet-missing",
    fault: "Ethernet address missing",
    verdict: "NOT READY",
    nextAction:
      "Configure the Ethernet interface and address, then rerun. Inspect with ip -brief link and ip -brief address.",
  },
  "release-unreachable": {
    id: "release-unreachable",
    fault: "Release unreachable over HTTPS",
    verdict: "NOT READY",
    nextAction:
      "Fix DNS, firewall or proxy egress for the URL named in the report, then rerun.",
  },
  "tool-missing": {
    id: "tool-missing",
    fault: "Required tool missing",
    verdict: "NOT READY",
    nextAction:
      "Install the missing tools with sudo apt-get update && sudo apt-get install -y curl tar openssh-client, then rerun.",
  },
  "existing-install-unhealthy": {
    id: "existing-install-unhealthy",
    fault: "Existing install unhealthy",
    verdict: "NOT READY",
    nextAction:
      "Inspect the bundle, repair or remove the broken install following virtax guidance, then rerun. Gesso does not repair or reinstall over it on this run.",
  },
  "download-failed": {
    id: "download-failed",
    fault: "Installer download failed",
    verdict: "NOT READY",
    nextAction:
      "Check network access to the release URL named in the report, then rerun.",
  },
  "checksum-mismatch": {
    id: "checksum-mismatch",
    fault: "Checksum mismatch",
    verdict: "NOT READY",
    nextAction:
      "Retry the download from the same release over HTTPS. Nothing from the unverified download is executed.",
  },
  "install-failed": {
    id: "install-failed",
    fault: "virtax install failed",
    verdict: "NOT READY",
    nextAction:
      "Read the install stage output in the bundle, correct the reported cause, then rerun.",
  },
  "proof-timeout": {
    id: "proof-timeout",
    fault: "Machine proof timed out after a healthy install",
    verdict: "PARTIAL",
    nextAction:
      "Rerun with a fresh machine. Both read-backs are required for READY.",
  },
  "one-readback": {
    id: "one-readback",
    fault: "Only one proof read-back answered",
    verdict: "PARTIAL",
    nextAction:
      "Rerun to retry both read-backs. Both machine address and machine-origin public port must answer for READY.",
  },
};

export function diagnose(checks: CheckResult[]): DiagnosisRecord | undefined {
  for (const c of checks) {
    if (c.status !== "FAIL") continue;
    const isUnsupported =
      c.id === "os" || c.id === "arch";
    const faultId = faultForCheck(c.id);
    const entry = faults[faultId];
    return {
      fault: isUnsupported ? entry.fault : c.diagnosis ?? entry.fault,
      evidence: [`${c.id}: ${c.measured}`],
      nextAction: c.nextAction ?? entry.nextAction,
    };
  }
  return undefined;
}

function faultForCheck(checkId: string): FaultName {
  switch (checkId) {
    case "os":
    case "arch":
      return "unsupported-host";
    case "kernel":
      return "kernel-too-old";
    case "glibc":
      return "glibc-too-old";
    case "systemd":
      return "systemd-not-running";
    case "kvm-present":
      return "kvm-missing";
    case "kvm-access":
      return "kvm-permission";
    case "sudo":
      return "sudo-unavailable";
    case "ram":
      return "memory-below-minimum";
    case "disk":
      return "disk-below-reserve";
    case "ethernet":
      return "ethernet-missing";
    case "https":
      return "release-unreachable";
    case "tools":
      return "tool-missing";
    case "existing-install":
      return "existing-install-unhealthy";
    default:
      return "install-failed";
  }
}

export function verdictForChecks(
  checks: CheckResult[],
  mode: "ci" | "real-host",
  apply: boolean,
): Verdict | undefined {
  const osFail = checks.find((c) => c.id === "os" && c.status === "FAIL");
  const archFail = checks.find((c) => c.id === "arch" && c.status === "FAIL");
  if (osFail || archFail) return "UNSUPPORTED HOST";
  const blocking = checks.filter((c) => c.status === "FAIL");
  if (blocking.length > 0) return "NOT READY";
  return undefined;
}
