export type Status = "PASS" | "FAIL" | "WARN" | "INFO";

export type Verdict =
  | "READY"
  | "READY WITH WARNINGS"
  | "ALREADY READY"
  | "NOT READY"
  | "UNSUPPORTED HOST"
  | "INCOMPLETE"
  | "PARTIAL";

export type Mode = "ci" | "real-host";

export type FixAuthority = "none" | "report-only" | "ci-automatic";

export interface CheckResult {
  id: string;
  name: string;
  measured: string;
  required: string;
  status: Status;
  blocking: boolean;
  fixAuthority: FixAuthority;
  reportOnlyCommand?: string;
  diagnosis?: string;
  nextAction?: string;
}

export interface FixRecord {
  checkId: string;
  before: string;
  action: string;
  authority: "ci-automatic" | "report-only";
  after?: string;
  outcome: "applied" | "printed" | "failed";
}

export interface InstallRecord {
  version?: string;
  poolGib?: number;
  poolHow?: string;
  healthy: boolean;
  existingInstall: boolean;
  stages: string[];
}

export interface ProofRecord {
  machineName?: string;
  image: string;
  phase?: string;
  pageContent?: string;
  machineAddressReadBack?: boolean;
  machineOriginReadBack?: boolean;
  detail?: string;
}

export interface DiagnosisRecord {
  fault: string;
  evidence: string[];
  nextAction: string;
  explanation?: string;
}

export interface RunRecord {
  runId: string;
  startedAt: string;
  mode: Mode;
  modeResolved: string;
  apply: boolean;
  poolSizeGib: number;
  workloadImage: string;
  explain: boolean;
  timeoutSeconds: number;
  jsonReportPath: string;
  bundlePath: string;
  stage: string;
  checks: CheckResult[];
  fixes: FixRecord[];
  install: InstallRecord;
  proof: ProofRecord;
  diagnosis?: DiagnosisRecord;
  verdict?: Verdict;
  exitStatus?: number;
  warnings: string[];
}

export interface Probe {
  platform(): NodeJS.Platform;
  arch(): string;
  osRelease(): string;
  glibcVersion(): string | null;
  distribution(): string;
  systemdRunning(): boolean;
  kvmPresent(): boolean;
  kvmAccess(): boolean;
  sudoPasswordless(): boolean;
  totalMemoryBytes(): number;
  freeDiskBytes(): number;
  ethernetAddress(): { name: string; address: string } | null;
  releaseReachable(url: string): Promise<{ ok: boolean; detail: string }>;
  toolPresent(name: string): boolean;
  existingInstall(): { present: boolean; healthy: boolean; detail: string };
  now(): Date;
}

export interface ClusterApi {
  healthy(): Promise<{ healthy: boolean; detail: string }>;
  prove(machineName: string, image: string): Promise<ProofRecord>;
}

export interface RunOptions {
  apply: boolean;
  poolSizeGib: number;
  workloadImage: string;
  explain: boolean;
  timeoutSeconds: number;
  jsonReportPath: string;
  bundlePath: string;
  mode: Mode;
  modeResolved: string;
  probe: Probe;
  cluster?: ClusterApi;
  now: () => Date;
  log: (line: string) => void;
  ciFixes: boolean;
  signal?: AbortSignal;
}
