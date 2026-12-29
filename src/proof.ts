import { connect, type Client } from "virtax";
import type { ProofRecord } from "./types.js";

const BUSYBOX = "docker.io/library/busybox:1.37";
const PAGE_CONTENT = "hello from gesso";
const MACHINE_NAME = "gesso-web";
const NET_NAME = "gesso-net";
const NET_RANGE = "10.70.8.0/24";
const PUBLIC_PORT = 8080;
const PROOF_POLL_MS = 2000;

async function waitUntil(
  fn: () => Promise<boolean>,
  timeoutMs: number,
  pollMs: number,
): Promise<boolean> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await fn()) return true;
    await new Promise((r) => setTimeout(r, pollMs));
  }
  return false;
}

async function httpText(url: string, timeoutMs: number): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    const text = await res.text();
    clearTimeout(timer);
    return text;
  } catch {
    clearTimeout(timer);
    return "";
  }
}

export class ProofRunner {
  constructor(
    private readonly opts: {
      api: string;
      apiKey: string;
      machineName?: string;
      image: string;
      pageContent?: string;
      timeoutSeconds: number;
      log: (line: string) => void;
    },
  ) {}

  async prove(): Promise<ProofRecord> {
    const {
      api,
      apiKey,
      machineName,
      image,
      pageContent,
      timeoutSeconds,
      log,
    } = this.opts;
    const name = machineName ?? MACHINE_NAME;
    const content = pageContent ?? PAGE_CONTENT;
    const ctxImage = image === "" ? BUSYBOX : image;
    const deadlineMs = Date.now() + timeoutSeconds * 1000;

    const client = await connect({ endpoint: api, apiKey });
    const record: ProofRecord = {
      machineName: name,
      image: ctxImage,
      phase: "creating",
      pageContent: content,
      machineAddressReadBack: false,
      machineOriginReadBack: false,
    };
    try {
      const net = await client.network.create({
        name: NET_NAME,
        range: NET_RANGE,
      });
      log(`prove network ${net.id}`);

      const ociImage = await client.image.oci(ctxImage);
      log(`prove image ${ociImage.disk}`);

      const netDev = client.machine.device.net({
        network: net.id,
        name: "eth0",
      });

      const created = await client.machine.create({
        from: ociImage,
        name,
        devices: [netDev],
        cpus: 1,
        memory: 512 * 1024 * 1024,
        command: ["httpd", "-f", "-p", String(PUBLIC_PORT)],
      } as any);
      record.phase = created.phase ?? "running";
      log(`prove machine ${created.id} ${created.phase}`);

      await client.machine.until(created.id, "running");
      record.phase = "running";
      log(`prove machine ${created.id} running`);

      await client.machine.fs.write(
        created.id,
        "/index.html",
        new TextEncoder().encode(content),
        { user: "root" },
      );
      log(`prove page written`);

      const members = await client.network.members(net.id);
      const member = members.find((m) => m.machine === created.id);
      const machineIp = member?.ip;
      if (!machineIp) {
        record.detail = "machine address not assigned";
        return record;
      }

      // Read-back 1: by machine address over the host network.
      const addressOk = await waitUntil(
        async () => {
          const text = await httpText(
            `http://${machineIp}:${PUBLIC_PORT}/`,
            3000,
          );
          return text.trim() === content.trim();
        },
        deadlineMs - Date.now(),
        PROOF_POLL_MS,
      );
      record.machineAddressReadBack = addressOk;

      // Read-back 2: machine-origin traffic to the allocated public port.
      const port = await client.port.allocate({
        range: "ports",
        protocol: "tcp",
        to: { machine: created.id, net: "eth0", port: PUBLIC_PORT },
        name,
      });
      log(`prove port ${port.address}:${port.port}`);

      let originOk = false;
      if (port.address && port.port) {
        const target = `http://${port.address}:${port.port}/`;
        const execRes = await client.machine.exec(created.id, [
          "wget", "-qO-", "-T", "3", target,
        ]);
        const out = new TextDecoder().decode(execRes.output).trim();
        originOk = out === content.trim();
      }
      record.machineOriginReadBack = originOk;
      record.phase = "proven";
      record.detail = addressOk && originOk
        ? "both read-backs matched"
        : `read-backs: ${addressOk ? "machine-address answered" : "machine-address silent"}, ${originOk ? "machine-origin answered" : "machine-origin silent"}`;
      return record;
    } catch (error) {
      record.detail = `proof error: ${(error as Error).message}`;
      return record;
    } finally {
      await client.close();
    }
  }
}

export async function prove(
  opts: {
    api: string;
    apiKey: string;
    machineName?: string;
    image: string;
    pageContent?: string;
    timeoutSeconds: number;
    log: (line: string) => void;
  },
): Promise<ProofRecord> {
  const runner = new ProofRunner(opts);
  return runner.prove();
}
