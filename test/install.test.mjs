import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { install } from "../dist/install.js";

test("adaptClusterToml replaces all 192.0.2.10 example addresses from the real starter file", () => {
  // The exact starter cluster.toml from virtax-install init --example single-node
  const starter = `[release]
url = "https://storage.googleapis.com/virtax-releases"
version = "latest"

[cluster]
ssh = "ubuntu@192.0.2.10"
at = "192.0.2.10"
name_servers = ["1.1.1.1", "8.8.8.8"]

[[cluster.ranges]]
name = "ports"
use = "ports"
blocks = ["192.0.2.10/32"]
only = [{ from = 30000, to = 32767 }]

[[cluster.ranges]]
name = "hosts"
use = "hosts"
blocks = ["192.0.2.10/32"]

[[ingress]]
name = "ingress-0"
addresses = ["192.0.2.10"]

[cluster.worker]
outside = "eth0"

[worker.storage.pools.local]
file = "/var/lib/virtax/pool.img"
size = "64GiB"
`;
  const dir = mkdtempSync(join(tmpdir(), "gesso-install-test-"));
  try {
    const p = join(dir, "cluster.toml");
    writeFileSync(p, starter, "utf8");

    const res = install.adaptClusterToml(dir, {
      address: "10.1.0.131",
      card: "eth0",
      user: "runner",
      poolGib: 8,
    });
    assert.ok(res.ok, `adapt failed: ${res.error}`);

    const adapted = readFileSync(p, "utf8");
    // No example address may remain anywhere.
    assert.equal(
      (adapted.match(/192\.0\.2\.10/g) || []).length,
      0,
      "192.0.2.10 still present after adaptation",
    );
    // Adapted values present.
    assert.ok(adapted.includes('ssh = "runner@10.1.0.131"'), "ssh not adapted");
    assert.ok(adapted.includes('at = "10.1.0.131"'), "at not adapted");
    assert.ok(adapted.includes('blocks = ["10.1.0.131/32"]'), "blocks not adapted");
    assert.ok(adapted.includes('addresses = ["10.1.0.131"]'), "addresses not adapted");
    assert.ok(adapted.includes('size = "8GiB"'), "size not adapted");
    assert.ok(adapted.includes('outside = "eth0"'), "outside not adapted");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});