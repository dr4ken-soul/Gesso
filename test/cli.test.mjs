import test from "node:test";
import assert from "node:assert/strict";
import { poolFormula } from "../dist/checks/catalogue.js";
import { exitCodeFor, EXIT_USAGE } from "../dist/exit-codes.js";
import { parseArgv, UsageError } from "../dist/cli.js";

test("pool formula clamp floor(free - reserve) between 2 and 8, reserve 24 real-host and 8 ci", () => {
  assert.equal(poolFormula(30), 6);
  assert.equal(poolFormula(26), 2);
  assert.equal(poolFormula(20), 2);
  assert.equal(poolFormula(40), 8);
  assert.equal(poolFormula(100), 8);
  assert.equal(poolFormula(30, "real-host"), 6);
  assert.equal(poolFormula(26, "real-host"), 2);
  assert.equal(poolFormula(100, "real-host"), 8);
  assert.equal(poolFormula(10, "ci"), 2);
  assert.equal(poolFormula(15, "ci"), 7);
  assert.equal(poolFormula(20, "ci"), 8);
});

test("exit map matches the verdict table", () => {
  assert.equal(exitCodeFor("READY"), 0);
  assert.equal(exitCodeFor("READY WITH WARNINGS"), 0);
  assert.equal(exitCodeFor("ALREADY READY"), 0);
  assert.equal(exitCodeFor("NOT READY"), 1);
  assert.equal(exitCodeFor("UNSUPPORTED HOST"), 1);
  assert.equal(exitCodeFor("INCOMPLETE"), 2);
  assert.equal(exitCodeFor("PARTIAL"), 3);
  assert.equal(EXIT_USAGE, 64);
});

test("usage errors exit 64 for bad pool size, bad timeout and unknown flags", () => {
  assert.throws(() => parseArgv(["--pool-size-gib", "2.5"]), UsageError);
  assert.throws(() => parseArgv(["--pool-size-gib", "1"]), UsageError);
  assert.throws(() => parseArgv(["--timeout-seconds", "0"]), UsageError);
  assert.throws(() => parseArgv(["--wat"]), UsageError);
  assert.throws(() => parseArgv(["extra"]), UsageError);
  assert.throws(() => parseArgv(["--json-report"]), UsageError);
});

test("valid flags parse to the canonical defaults", () => {
  const p = parseArgv([]);
  assert.equal(p.apply, false);
  assert.equal(p.poolSizeGib, 0);
  assert.equal(p.poolExplicit, false);
  assert.equal(p.timeoutSeconds, 600);
  assert.equal(p.jsonReport, "gesso-report.json");
  assert.equal(p.bundle, "gesso-bundle.tar.gz");
  assert.equal(p.noExplain, false);
  const q = parseArgv(["--pool-size-gib", "4", "--no-explain", "--apply"]);
  assert.equal(q.poolSizeGib, 4);
  assert.equal(q.poolExplicit, true);
  assert.equal(q.noExplain, true);
  assert.equal(q.apply, true);
});
