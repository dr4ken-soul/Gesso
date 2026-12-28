# Gesso build guide

Ordered milestones with prerequisites, commands, checks and stop
conditions. Architecture lives in `APP_BLUEPRINT.md`. Surfaces,
tokens and acceptance criteria live in `FRONTEND_SPEC.md`. Standing
rules live in `CLAUDE.md`. This guide carries working detail only.

Status: this guide itself was approved at Gate 9. The four project
documents, `FRONTEND_SPEC.md`, `APP_BLUEPRINT.md`, `CLAUDE.md` and
`BUILD_GUIDE.md`, are approved. Implementation is held. Document
approval is not implementation authorisation, and nothing in this
guide starts until Paul explicitly authorises implementation.
Paul decided on 2026-12-28 to hold implementation.

Standalone rule: each of the four project documents stands alone in
the repository. No document may depend on, link to or name working
notes or reading records held outside the repository. Working notes
and reading records stay out of the repository, unnamed, at every
milestone including hand-in.

Real proof today is precursor run 52385128295 in
`dr4ken-soul/virtax-runner-test`, proven 2026-12-28 on
`ubuntu-26.04`: kernel `7.0.0-1024-azure`, `/dev/kvm` present,
15 GiB RAM, 116G free after cleanup, 8 GiB pool, worker healthy and
a busybox machine serving a page. That repository is precursor
evidence, not the entry, and it is the source for the CI cycle time
used in Milestone 4.

## Deadline and working targets

- Hard deadline: 2 January 2027, 23:59 Lagos time. Submissions close
  at 23:59 CET, which is the same clock time in Lagos. The last
  submission counts, and a team may submit again before the deadline.
- Working target: entry submitted by 2 January 2027, 20:00 Lagos,
  leaving about four hours for a corrected resubmission if the form
  or a link fails.
- Working target: repository public, Pages published and judge rerun
  verified by 2 January 2027, 12:00 Lagos.
- Working target: green CI run and failing capture both real by
  31 December 2026, so README, proof page and video use real evidence.
  Sample wording and sample captures never appear at hand-in, on any
  surface, in captions or in alt text.
- These are working targets for pacing, not promises. If a milestone
  slips, propose cuts to Paul in this order: optional explain,
  optional user workload image, proof page polish beyond
  the specification. A cut happens only with Paul's approval at that
  cut gate, and a cut feature leaves no flag, input or claim behind.
  The same change updates all four core documents,
  `FRONTEND_SPEC.md`, `APP_BLUEPRINT.md`, `CLAUDE.md` and
  `BUILD_GUIDE.md`, so the canonical contract of inputs, flags,
  outputs, defaults and verdicts agrees in every document, with the
  cut feature removed from that contract everywhere it appeared.
  Never cut the green run, the failing diagnosis, the README real
  server instructions or the video.

## Milestone 0: authorisation gate

Prerequisite: `FRONTEND_SPEC.md`, `APP_BLUEPRINT.md`, `CLAUDE.md`
and this guide, `BUILD_GUIDE.md`, approved by Paul at Gate 9, with
implementation held.

Check before anything else:

- Paul has explicitly authorised implementation, separately from
  document approval. Repository creation is included in that
  authorisation or it does not happen.
- No spend, no new account and no new service is needed to start.

Commands, read only, safe before authorisation:

```bash
ls FRONTEND_SPEC.md APP_BLUEPRINT.md CLAUDE.md BUILD_GUIDE.md
```

Stop condition: authorisation is absent, ambiguous or limited to
documents. Hold. Nothing is built, installed, created or connected.

## Milestone 1: private repository

Prerequisite: Milestone 0 passed.

Work:

- Create private repository `dr4ken-soul/gesso`, main branch, through
  the GitHub CLI signed in as Paul. Commits as psycho x. under
  `dr4ken-soul`, never showing an AI author.
- Add MIT licence, `.gitignore` covering `.virtax-state/`,
  `node_modules/`, `gesso-report.json` and `gesso-bundle.tar.gz`,
  and the four project
  documents by name: `FRONTEND_SPEC.md`, `APP_BLUEPRINT.md`,
  `CLAUDE.md` and `BUILD_GUIDE.md`.
- Working notes and reading records stay out of the repository and
  are not named in any committed file. The four documents stand
  alone, per the standalone rule above.
- Confirm the repository is private and stays private during build.
  The private runner is smaller, 2 CPU and 8 GB RAM, still above the
  virtax minimum of 2 GiB with 4 GiB or more recommended. RAM size
  does not set the disk pool size. Pool sizing is settled in
  Milestone 3.
- No npm publishing before hand-in. The package is run from the
  repository during the hackathon. Scoped npm publishing after
  hand-in is decided, as Paul decided on 2026-12-28: publish under
  a scoped npm name after hand-in, with the npm account and publish
  step then, and no publish before hand-in.

Commands, run only after authorisation:

```bash
gh repo create dr4ken-soul/gesso --private
git clone https://github.com/dr4ken-soul/gesso.git
cd gesso
git branch -M main
git add FRONTEND_SPEC.md APP_BLUEPRINT.md CLAUDE.md BUILD_GUIDE.md LICENSE .gitignore
git commit -m "Add Gesso project documents and licence"
git push -u origin main
gh repo view dr4ken-soul/gesso --json nameWithOwner,visibility,defaultBranchRef
git ls-files
```

The licence, `.gitignore` and four project documents are placed in
the clone before the `git add` command runs. Nothing else is added
to that first commit.

Checks:

- Visibility reads private, default branch reads main.
- `git ls-files` shows the four project documents and no working
  notes or reading records.
- First commit author and committer read psycho x.
- No secret, token or `.virtax-state/` content in the first diff.

Stop conditions: repository name taken, CLI login expired, or any
step asks for spend or a new account. Report plainly and ask Paul.

## Milestone 2: CLI core and local proof

Prerequisite: Milestone 1 complete.

Work:

- Scaffold TypeScript on Node 24 with npm, strict mode, lockfile
  committed, exact pinned versions: virtax 0.1.25, zod 4.6.7,
  citty 0.2.2, tar 8.2.3, TypeScript 7.1.2 as a development
  dependency. Node built-ins otherwise.
- Replacing or rejecting any dependency needs Paul's approval first,
  naming the replacement, its exact version and its licence, before
  anything is installed or code is written against it.
- Report shape: the opening line reads MEASURING, because no verdict
  exists until the host has been measured. Ledger rows follow as
  stages complete. The closing line carries the verdict word and the
  matching exit status. No opening verdict is printed or implied.
  An unsupported host is a measuring run, not a usage error: the
  opening line still reads MEASURING, the measured platform or
  architecture is recorded, the closing verdict is UNSUPPORTED HOST
  at exit status 1, and the JSON report and bundle files are still
  produced and, in CI, uploaded, with the action outputs carrying
  that verdict, exit code `1` and the real file paths.
- Exit map, single source in one module, tested for every verdict:
  0 for READY, READY WITH WARNINGS and ALREADY READY; 1 for
  NOT READY and UNSUPPORTED HOST; 2 for INCOMPLETE; 3 for PARTIAL;
  64 for a usage error, which claims no verdict. READY WITH
  WARNINGS means every required check and both proof read-backs
  passed and at least one WARN row stands, and it still exits 0.
  Both proof read-backs are required for READY and for READY WITH
  WARNINGS only. ALREADY READY is the sole exception: it is the
  report-only real host outcome for a proven healthy existing
  install, proof is not rerun, and the report states that plainly,
  so no fresh proof is claimed. ALREADY READY is never the CI
  outcome and never the `--apply` outcome. In CI, and on a real
  host with `--apply`, a healthy existing install is left
  untouched, is never reinstalled, and has proof rerun, closing
  READY or READY WITH WARNINGS only when both read-backs pass and
  PARTIAL when proof is incomplete.
  PARTIAL means the install is healthy and proof is incomplete,
  including exactly one of the two proof read-backs succeeding, and
  it exits 3. Partial proof is never success and never exits 0.
- Canonical Action inputs and defaults, the only inputs in version
  one: `mode` defaults to `auto`, `apply` to `false`,
  `pool-size-gib` to `0`, `workload-image` to empty, `json-report`
  to `gesso-report.json`, `bundle` to `gesso-bundle.tar.gz`,
  `explain` to `true` and `timeout-seconds` to `600`. Mode `auto`
  detects CI against a real host; `ci` and `real-host` force the
  mode. The action passes its `mode` input to the CLI only through
  the internal environment variable `GESSO_MODE`, set by the action
  to `auto`, `ci` or `real-host`. `GESSO_MODE` is internal wiring,
  never a documented user setting and never a CLI flag. Pool size
  `0` means automatic sizing in Milestone 3. An explicit pool size
  must be an integer of 2 or more. Empty workload image means the
  busybox proof default.
- CLI flags, the only flags in version one: `--apply`,
  `--json-report <path>`, `--bundle <path>`,
  `--workload-image <image>`, `--pool-size-gib <integer>`,
  `--no-explain` and `--timeout-seconds <number>`. There is no CLI
  mode flag and no positive explain flag. On a direct CLI run with
  no `GESSO_MODE` set by the action, the CLI detects mode
  automatically, which is the `auto` behaviour. When `GESSO_MODE`
  is set, the CLI honours `auto`, `ci` or `real-host` from it and
  treats any other value as a usage error. Explain is on by
  default, and `--no-explain` switches it off. Flag defaults match
  the input defaults above.
  Unknown flags and invalid values are usage errors: usage text,
  no verdict, no host change, exit status 64. That includes an
  invalid `mode` input or `GESSO_MODE` value, a timeout of zero or
  less, and every explicit pool size that is not an integer of 2
  or more, so `1`, a negative value, a fractional value such as
  `2.5` and a non-numeric value are all usage errors at exit
  status 64, never a verdict and never rounded, truncated or
  clamped into a valid pool. Pool size `0` or an absent pool size
  is the one automatic case, not an explicit size. In the action,
  a usage error sets the outputs before exiting: `verdict` empty,
  `exit-code` `64`, and the `json-report` and `bundle` path
  outputs both empty. No report or bundle file is claimed for a
  usage error, and the upload step in Milestone 4 must never mask
  that exit status.
- Status is always a word with its symbol in the terminal, for
  example a tick symbol beside PASS, and always a word with its icon
  on web surfaces. Never colour alone, never a symbol or icon alone,
  so plain ASCII logs lose nothing.
- No telemetry and no analytics. Nothing is sent anywhere.
  Measurements, versions and sanitised logs stay in the job or on
  the user host.
- Stale results never overwrite newer verdicts. One run record, with
  its run identifier and start time, drives the ledger rows, closing
  verdict, exit status, JSON report and Action outputs together. A
  late response from an earlier stage or an earlier run is discarded
  and can never replace the closing verdict.
- Bounds are named constants, tested with a fake clock: installer
  and release download at most 30 seconds per attempt, with 3
  retries after the first attempt and backoff of 2, 5 and 10
  seconds before each retry; install stage at most 600 seconds,
  capped by the time remaining under the overall bound; machine
  boot and proof, including both read-backs, at most 120 seconds
  in total, polling every 2 seconds; explain at most 5 seconds;
  overall run at most `timeout-seconds`, default 600 seconds. No
  wait is unbounded, and the bound that fired is named in the
  report.
- Unit tests against a fake virtax API cover passing, failing,
  warning, partial, unsupported host at exit status 1 with the
  MEASURING opening line and both files produced, permission
  denied, offline, interruption, already-ready, report-only and
  usage error at exit status 64 states, plus every canonical input
  default, every CLI flag and each bound above, including download
  backoff of 2, 5 and 10 seconds. Mode tests cover `GESSO_MODE`
  set by the action to `auto`, `ci` and `real-host`, an invalid
  `GESSO_MODE` value as a usage error, and a direct CLI run with
  no `GESSO_MODE` detecting mode automatically. Pool tests cover
  `0` and absent as automatic, an explicit integer of 2 or more as
  valid, and `1`, a negative value, a fractional value and a
  non-numeric value each as a usage error at exit status 64.
  Usage tests assert no verdict, no host change and, through the
  action, `verdict` empty, `exit-code` `64` and both path outputs
  empty. No test framework dependency, Node built-in test runner
  only.
- Terminal rendering checks at 80 and 60 columns, piped output with
  no colour, `NO_COLOR`, `TERM=dumb`, status always in words.

Commands:

```bash
npm ci
npx tsc --noEmit
node --test
```

Checks:

- Type check and full unit suite pass locally before any runner run.
- Every check row shows measured value, required value and status
  word with its symbol. The opening line reads MEASURING and the
  closing verdict matches the exit map above, case by case in tests.
- JSON report validates against its schema and contains no operator
  keys or secrets, proven by a test that plants a fake key and
  asserts its absence.
- A stale result test proves a late response cannot overwrite the
  closing verdict, the JSON report or the exit status.

Stop conditions: a dependency version or licence differs from the
approved list, a replacement lacks Paul's approval, or a check needs
a claim beyond tested hosts. State the replacement or narrower claim
and wait for Paul's approval before continuing.

## Milestone 2A: check and fault catalogue

Prerequisite: Milestone 2 core green.

Work:

- Catalogue every check in one place, each with identifier, name,
  measured value, required value, unit, status rule, fix within
  authority and report-only command where one applies. The catalogue
  covers at least: operating system and architecture, kernel 6.17 or
  later, `/dev/kvm`, systemd, glibc 2.34 or later, Ethernet interface
  carrying the cluster address, memory 2 GiB minimum with WARN below
  the recommended 4 GiB, free disk against the reserve in
  Milestone 3, sudo, network and installer download, checksum
  verification, worker health, and both machine proof read-backs.
- Catalogue every fault in one place, each mapped from failing checks
  to a fault name, diagnosis wording, exact next action and verdict
  with exit status from the Milestone 2 map. The fault catalogue
  covers at least: unsupported host, kernel too old, KVM missing or
  permission denied, systemd or glibc too old, no suitable network
  interface, memory below minimum, free disk below reserve, sudo
  unavailable, offline or download failure, checksum mismatch,
  install failure, proof timeout after a healthy install as
  PARTIAL, exactly one read-back succeeding as PARTIAL, overall
  timeout before a healthy install as INCOMPLETE, and report-only
  fixes waiting on a real host. Unsupported host maps to
  UNSUPPORTED HOST at exit status 1, never a separate code.
- Every catalogue entry has a fake-API test. No check or fault exists
  in code, README or proof page copy unless it is in the catalogue.
- Copy approval gate: check names, fault names, diagnosis wording
  and next action wording come to Paul for approval in batches
  during build, as Paul decided on 2026-12-28, and this milestone
  does not close until he approves that wording. Wording
  stays labelled sample in any draft surface until real runs produce
  it, and sample wording never survives to hand-in.

Commands:

```bash
node --test
grep -rn "PARTIAL" src test
```

Checks:

- Catalogue, code, tests and exit map agree entry by entry.
- Paul's approval of the catalogue wording is recorded in the
  milestone report.

Stop condition: a fault can occur that the catalogue does not name,
or wording is unapproved. Name it, test it, get Paul's approval.

## Milestone 3: fix authority, install and machine proof

Prerequisite: Milestones 2 and 2A checks green.

Work:

- Fix authority in one place: automatic and predeclared in ephemeral
  CI. On a real host the default is report-only, printing the exact
  commands and changing nothing. Real host changes happen only when
  the user passes `--apply`, which is explicit consent for the
  declared fixes and the install named in the report. Disk cleanup
  and deletion never run on a real host by Gesso itself, with or
  without `--apply`. Without `--apply`, a real host with a blocking
  failure closes NOT READY with exit status 1; a real host that
  passes every blocking check but has no healthy install closes
  INCOMPLETE with exit status 2 and the next action to rerun with
  `--apply`, because install and proof were not attempted; a
  healthy existing install closes ALREADY READY with exit status 0,
  untouched, with proof not rerun stated. An unsupported platform
  closes UNSUPPORTED HOST with exit status 1 in every mode, as a
  measuring run with the MEASURING opening line and both files
  produced, per Milestone 2.
- Fixable failure in CI: when a check with a predeclared fix
  within authority fails on first measurement in CI, apply that
  declared fix, then re-measure the same check. The ledger records
  the measured value before the fix, the fix applied and the
  re-measured value, and the verdict rests on the re-measured
  value, never on the first failure alone and never on an assumed
  fix. If the re-measurement still fails, the run closes on that
  fault, NOT READY with exit status 1 unless the fault catalogue
  maps it otherwise, with the diagnosis naming the fix that was
  tried. A check with no fix within authority is never retried as
  if fixable. On a real host the same fix and re-measure sequence
  runs only under `--apply`; without `--apply` the exact commands
  are printed and nothing is changed or re-measured after a change
  Gesso did not make.
- Healthy existing install, proven with no reinstall: health is
  proven by re-measuring every blocking check and the existing
  worker health in that run, never by trusting a saved record. A
  healthy existing install is left completely untouched in every
  mode: no installer download, no reinstall, no reconfiguration
  and no deletion, and the ledger states that the install stage
  was skipped because the existing install proved healthy. Tests
  assert the installer and install commands are never invoked on
  this path. Without `--apply` on a real host that closes ALREADY
  READY with proof not rerun stated, the sole exception to the
  both read-backs rule. In CI, and with `--apply`, proof is rerun
  against the untouched install and both read-backs decide READY,
  READY WITH WARNINGS or PARTIAL. If health cannot be proven, the
  install is not treated as healthy, ALREADY READY is never
  claimed, and the fault catalogue decides the verdict. Gesso
  never reinstalls over an existing install to make that proof
  easier.
- Pool sizing from disk, never from RAM: `pool-size-gib` defaults
  to `0`, which means automatic sizing,
  `poolGiB = clamp(floor(freeDiskGiB - 24), 2, 8)`, measured after
  any CI cleanup. The 24 GiB held back covers the 20 GiB worker
  reserve with headroom, the floor of 2 GiB is the smallest pool
  worth installing, and the cap of 8 GiB matches the proven pool in
  run 52385128295. Eligibility is separate from sizing: if free disk
  is below 26 GiB, the minimum pool plus the held back reserve
  cannot both fit, so the run closes NOT READY with the disk
  diagnosis and installs nothing, whatever the clamp would give.
  An explicit `--pool-size-gib` value must first be an integer of
  2 or more, with `1`, a negative value, a fractional value and a
  non-numeric value each a usage error at exit status 64 before
  measuring, per Milestone 2. A valid explicit value is honoured
  only when free disk covers that pool plus 24 GiB; otherwise the
  run closes NOT READY with the disk diagnosis and installs
  nothing. The disk refusal is a verdict on a measuring run. The
  invalid size refusal is a usage error with no verdict. The two
  are never confused.
  The private runner having 8 GB RAM changes nothing here. RAM is
  checked against its own required values in the catalogue, and the
  pool is disk.
- Install orchestration: adapt the single-node configuration to the
  host network card and address, pool size from the formula above,
  dry run first, then install, then re-measure worker health.
  Already-ready detection leaves a working install untouched and
  runs no part of this install sequence, per the healthy existing
  install rule above.
- Installer checksum: download the installer and its `SHA256SUMS`
  file from the same release, verify the installer hash against
  `SHA256SUMS` before anything is executed, within the download
  bounds from Milestone 2. A mismatch is a named fault from the
  catalogue, the unverified file is never executed, and the run
  closes NOT READY with the checksum diagnosis.
- Machine proof: busybox machine by default, or the image named by
  `--workload-image` when set, write the page, then both read-backs
  are required inside the 120 second machine bound, polling every
  2 seconds. Read the page back through the machine address and
  through machine-origin traffic to the allocated public port. Both
  must return the written page for a READY or READY WITH WARNINGS
  verdict. Exactly one succeeding, neither succeeding, or the
  machine bound expiring after a healthy install is PARTIAL with
  exit status 3, with each read-back result and the last observed
  machine phase stated. Never host curl to the allocated public
  port.
- Bounded waiting with named stage lines, using the Milestone 2
  bounds. Interruption, cancellation or overall timeout before a
  healthy install gives INCOMPLETE with exit status 2, naming the
  stage reached and what is safe; the same events during proof
  after a healthy install give PARTIAL with exit status 3, naming
  the interruption or bound. Download failure after the bounded
  retries gives NOT READY with exit status 1, an offline diagnosis
  and the exact URL and error.
- Sanitised bundle with tar, secrets excluded by test. The bundle
  is always produced on a measuring run, on pass, warning, partial,
  failure, unsupported and incomplete runs alike, at the `--bundle`
  path or its default `gesso-bundle.tar.gz`, beside the JSON
  report at the `--json-report` path or its default
  `gesso-report.json`. Both files are written at each stage
  boundary, after measurement, after any fix and re-measure, after
  the install attempt, after the proof attempt and at the closing
  verdict, each write replacing the previous copy whole, so the
  latest completed stage is on disk if the run then stops. A
  stage-boundary copy names the run, the stage reached and the
  measurements so far, and claims no closing verdict before the
  closing write. In CI both are always uploaded, per Milestone 4.
  A usage error exits 64 before measuring, claims neither file and
  leaves both path outputs empty.
- Hard cancel exception: a graceful interruption, cancellation or
  overall timeout still closes INCOMPLETE or PARTIAL as above and
  writes both files at the closing verdict. A hard cancel, meaning
  a second Ctrl-C, a killed process or a runner stopped before the
  closing write can run, is the one exception to the closing
  write. It may leave the last completed stage-boundary copies,
  or no files at all if it lands before the first stage-boundary
  write, and it claims no closing verdict. The upload step still
  runs where the job allows it, with `if-no-files-found: ignore`,
  and never masks the cancellation or any exit status. No copy,
  claim or check may promise a closing verdict, report or bundle
  after a hard cancel.

Commands:

```bash
npm ci
npx tsc --noEmit
node --test
```

Checks:

- Fake-API tests cover fix authority both ways, `--apply` consent
  and its absence, a fixable check failing in CI then passing on
  re-measure after its declared fix, a fixable check still failing
  on re-measure closing on that fault, already-ready rerun,
  automatic pool formula at the floor, at the cap and below
  eligibility, explicit pool size accepted, refused for disk and
  refused as a usage error when it is `1`, negative, fractional or
  non-numeric, checksum match and mismatch, both read-backs
  passing, exactly one passing as PARTIAL exit 3, neither passing
  as PARTIAL exit 3, install failure, machine bound expiry,
  overall timeout and interruption before and after a healthy
  install.
- A healthy existing install test proves health by re-measurement,
  asserts no installer download, reinstall, reconfiguration or
  deletion is invoked, and covers all three branches: report-only
  ALREADY READY with proof not rerun, and CI and `--apply` proof
  rerun against the untouched install closing READY, READY WITH
  WARNINGS or PARTIAL on both read-backs.
- The bundle and JSON report exist after a passing run, a failing
  run and an unsupported host run, at the default paths and at
  `--bundle` and `--json-report` paths, and contain no operator
  key in any case. Stage-boundary tests stop the run after each
  stage and assert the last completed stage copy is whole on disk
  with no closing verdict claimed, and a hard cancel test asserts
  only that last stage-boundary copy, or no files before the first
  write, with no closing verdict promised.
- No code path prints or bundles an operator key. Search the diff
  for key handling before pushing.

Stop conditions: install needs a paid service, a credential beyond
the locally generated operator key, a checksum that cannot be
verified, or a host change on a real host without `--apply`. Hold
and ask Paul.

## Milestone 4: composite action and green CI run

Prerequisite: Milestone 3 complete and local suite green.

Work:

- `action.yml` as a composite action. Its first step sets up
  Node 24 with `actions/setup-node@v4` and `node-version: 24`.
  Its following steps run `npm ci` and the TypeScript build inside
  the caller job, then call the built CLI in that same job. No
  built output directory is committed to the repository, and no
  step downloads a prebuilt artefact.
- Inputs are exactly the canonical eight, with the Milestone 2
  defaults: `mode` `auto`, `apply` `false`, `pool-size-gib` `0`,
  `workload-image` empty, `json-report` `gesso-report.json`,
  `bundle` `gesso-bundle.tar.gz`, `explain` `true` and
  `timeout-seconds` `600`. The action passes them through to the
  CLI flags in Milestone 2, with `explain` `false` passed as
  `--no-explain`. Mode is the one input with no CLI flag: the
  action sets the internal environment variable `GESSO_MODE` from
  its `mode` input, to `auto`, `ci` or `real-host`, for the CLI
  step only. A direct CLI run outside the action sets no
  `GESSO_MODE` and detects mode automatically. Invalid input
  values are usage errors at exit status 64 before measuring,
  including an invalid `mode` and an explicit `pool-size-gib` that
  is not an integer of 2 or more, with fractional values invalid
  and never rounded. Outputs are exactly `verdict`, `exit-code`,
  `json-report` and `bundle`, mirroring the run record. On a
  usage error the outputs are set before the CLI step exits:
  `verdict` empty, `exit-code` `64`, and `json-report` and
  `bundle` both empty, never the default paths. On every measuring
  run, unsupported host included, `verdict` carries the closing
  verdict, `exit-code` its exit status and the path outputs the
  real report and bundle paths. No secret in any input or output.
- The sanitised bundle and the JSON report are always uploaded as
  workflow artefacts with `actions/upload-artifact@v4`, in a step
  conditioned to run always, with `if-no-files-found: ignore` and
  the report and bundle input paths as its paths, so a failing,
  partial, unsupported or incomplete run uploads its evidence
  exactly as a passing run does. The `ignore` setting is required,
  not optional: a usage error and a hard cancel before the first
  stage-boundary write may leave no files, and the upload step
  then does nothing and never masks the usage error exit status
  of 64, the cancellation or any other verdict or exit status.
  The upload step is never given a setting that turns a missing
  file into a failure or a failure into a success.
- CI proof workflow `.github/workflows/ci.yml` on `ubuntu-26.04`,
  push and manual dispatch, concurrency group so a newer run
  supersedes an older queued run on the same branch, least
  privilege permissions, verdict and failing
  check outside collapsed log groups. No telemetry step, no
  analytics, nothing sent anywhere beyond the repository artefacts.
- Push workflow files through the GitHub CLI. Never hand a workflow
  file to Paul to paste.
- Expect about four to five minutes per full cycle. Source for that
  figure: precursor run 52385128295 on the proven public runner,
  push to booted machine. The smaller private runner may differ, so
  the figure is pacing guidance, not a promise. Read logs before
  changing code. Fix from evidence, not guesswork.

Commands:

```bash
gh run list --repo dr4ken-soul/gesso --workflow ci.yml --limit 5
RUN_ID=$(gh run list --repo dr4ken-soul/gesso --workflow ci.yml --limit 1 --json databaseId --jq '.[0].databaseId')
gh run view "$RUN_ID" --repo dr4ken-soul/gesso --log-failed
```

List first, then view the latest run by the identifier the list
returned. Never view a run without its identifier, and never read
an older run as the latest evidence.

Checks:

- One workflow step reaches a READY verdict from a cold start with a
  machine proven serving a page through both read-backs.
- Report rows show measured against required for kernel, `/dev/kvm`,
  memory, free disk against the reserve, pool size from the formula
  and machine proof. Opening line reads MEASURING, closing verdict
  and exit status agree.
- Bundle and JSON report artefacts are present on the green run,
  and the `verdict`, `exit-code`, `json-report` and `bundle`
  outputs match the closing verdict and the uploaded paths.
- `action.yml` reads exactly as settled: `actions/setup-node@v4`
  with `node-version: 24` first, `GESSO_MODE` set from the `mode`
  input for the CLI step, and `actions/upload-artifact@v4` running
  always with `if-no-files-found: ignore`. A deliberate usage
  error run, for example a fractional `pool-size-gib`, proves the
  outputs `verdict` empty, `exit-code` `64` and both path outputs
  empty, with the upload step doing nothing and the step still
  failing at 64, unmasked.
- Capture the real passing terminal output for README and proof page,
  sanitised, with run link and date recorded.

Stop conditions: the private runner cannot expose `/dev/kvm`, kernel
below 6.17, or the disk eligibility gate cannot be met after
cleanup. Report the measured values and options to Paul before any
visibility change. Going public early is Paul's decision, never a
silent fix.

## Milestone 5: deliberately broken host run

Prerequisite: Milestone 4 green run captured.

Work:

- Run Gesso against a host state that must fail, free disk below the
  eligibility gate in Milestone 3, in a separate workflow that
  cannot be confused with the green proof. The workflow file is
  named `broken-host.yml`, at `.github/workflows/broken-host.yml`,
  its workflow name states the broken host purpose, and its only
  trigger is `workflow_dispatch`. That named file and that manual
  trigger are required: no push trigger, no schedule, and no job
  input on the green `ci.yml` workflow standing in for it, so the
  failing run can only ever be started deliberately and can never
  be read as the green proof.
- Confirm the diagnosis names the disk fault, the measured and
  required values, the exact fix and NOT READY with exit status 1.
- The bundle and JSON report are uploaded on this failing run too,
  proving the always upload rule where it matters most.
- Capture the real failing excerpt and diagnosis excerpt for the
  evidence spine. Until this milestone lands, every failing example
  anywhere is labelled sample in caption and alt text. Once it
  lands, sample wording for the failing case is removed everywhere,
  and no sample wording of any kind remains at hand-in.

Commands:

```bash
gh workflow run broken-host.yml --repo dr4ken-soul/gesso
gh run list --repo dr4ken-soul/gesso --workflow broken-host.yml --limit 5
RUN_ID=$(gh run list --repo dr4ken-soul/gesso --workflow broken-host.yml --limit 1 --json databaseId --jq '.[0].databaseId')
gh run view "$RUN_ID" --repo dr4ken-soul/gesso --log-failed
```

Confirm the listed latest run is the dispatch just made before
viewing it. If the list still shows an older run, list again.
Never present an older broken host run as this evidence.

Checks:

- Failing verdict, diagnosis and exit status agree.
- `broken-host.yml` carries `workflow_dispatch` as its only
  trigger, checked in the committed file.
- Artefacts uploaded on the failing run, sanitised, no secrets.
- Evidence spine now holds three real blocks: passing run, failing
  run, diagnosis.

Stop condition: the broken run passes, hangs without a bounded
timeout, or produces a diagnosis that does not name the fault. That
is a product bug. Fix it before README or proof page work.

## Milestone 5A: explain and optional workload

Prerequisite: Milestone 5 complete, or Paul's approval at the cut
gate to cut one or both optional features.

Work:

- Explain: on by default, because the `explain` input defaults to
  `true`. It runs only when a diagnosis exists and a local model is
  available, and `--no-explain` on the CLI, or `explain` `false` in
  the action, switches it off entirely. Ollama runs locally and is
  reached on localhost only, model qwen2.5-coder:1.5b, explain text
  for a catalogue diagnosis only, labelled as explain text under
  the deterministic diagnosis. Deterministic rules decide the
  fault, the verdict and the exit status. The model decides
  nothing.
- Explain behaviour in every case: absent, slow beyond the 5 second
  bound, unreachable or invalid output all fall back to the
  deterministic wording. Model absence or failure never blocks,
  delays beyond its bound or changes a verdict, and no data leaves
  the job or the host. No account, no key, no network beyond
  localhost, no telemetry.
- Optional user workload: only with `--workload-image` or the
  matching action input set to a non-empty image, the named image
  replaces busybox for the proof machine. The same both read-backs
  proof applies inside the 120 second machine bound, the page
  content written and read back is stated in the report, and an
  image that cannot boot after a healthy install is PARTIAL with
  exit status 3 and a diagnosis naming the image, never a silent
  fall back to busybox presented as the user workload.
- Cut gate: if time forces a cut, Paul's approval is required for
  each feature cut, and the cut removes its flag, its action input,
  its code path and every claim about it in README and proof page
  copy in the same change. That same change also updates all four
  core documents, `FRONTEND_SPEC.md`, `APP_BLUEPRINT.md`,
  `CLAUDE.md` and `BUILD_GUIDE.md`, so the canonical contract
  agrees in every one of them after the cut: the surviving inputs
  and their defaults, CLI flags, outputs, bounds and verdicts are
  restated without the cut feature, counts of inputs and flags are
  corrected, and no core document keeps a flag, input, default,
  bound or claim the cut removed. A cut that updates code and
  README but leaves any core document describing the old contract
  is a half cut, and a half cut feature is a stop condition.

Commands:

```bash
node --test
grep -rn "localhost" src test
```

Checks:

- Tests cover explain on by default, `--no-explain`, `explain`
  `false`, model absent, model slow beyond 5 seconds, model
  invalid, model valid, workload image booting with both
  read-backs, and workload image failing to boot as PARTIAL exit
  3. Verdict and exit status are identical with explain on, off,
  absent and failing in every paired case.
- Or, for a cut feature, Paul's approval is recorded and searches
  across code, tests, README, proof page and all four core
  documents show no remaining flag, input, default, bound or claim
  for it, with the canonical contract reading identically in
  `FRONTEND_SPEC.md`, `APP_BLUEPRINT.md`, `CLAUDE.md` and
  `BUILD_GUIDE.md`.

Stop condition: the model would need a network call beyond
localhost, an account or a key, or a cut lacks Paul's approval.

## Milestone 6: README

Prerequisite: Milestones 4, 5 and 5A captures and decisions real.

Work, in the approved order:

1. Name and one-line identity.
2. What it does and the one action.
3. Real server instructions, report-only by default and `--apply`
   as explicit consent, disk cleanup never by Gesso on a real host.
4. GitHub Actions usage, one workflow step, as reproducible proof,
   with the action inputs and outputs from Milestone 4.
5. Evidence spine: three real blocks in order, passing run, failing
   run and diagnosis, each with run link, date and alt text stating
   the verdict and key measured values. No sample block, no sample
   wording.
6. Checks reference, every catalogue check, required value and fix.
7. Diagnosis reference, every catalogue fault and next action.
8. Canonical inputs and defaults, CLI flags, outputs, bounds, JSON
   report, bundle and the exit map exactly as settled in
   Milestone 2, including READY, READY WITH WARNINGS and ALREADY
   READY at 0, NOT READY and UNSUPPORTED HOST at 1, INCOMPLETE at
   2, PARTIAL at 3 and usage error at 64. The README states that
   mode reaches the CLI only through the internal `GESSO_MODE`
   environment variable set by the action, that a direct CLI run
   detects mode automatically, that an explicit pool size must be
   an integer of 2 or more with fractional values a usage error,
   and that a usage error leaves `verdict` empty, `exit-code`
   `64` and both path outputs empty. Both read-backs are stated as
   required for READY and READY WITH WARNINGS only, with ALREADY
   READY the report-only exception where proof is not rerun.
9. What is new, built during the hackathon, with the precursor test
   repository and run 52385128295 named honestly as earlier work.
10. MIT licence and ownership.

Copy approval gate: README copy is written for Paul's approval and
this milestone does not close until he approves it. The same gate
covers any change to catalogue wording made while writing the
README.

Commands:

```bash
grep -n -i "sample" README.md || true
grep -n "52385128295" README.md
```

Checks:

- Tables narrow enough for GitHub mobile without horizontal
  scrolling where possible, code blocks short, contents anchor links
  work.
- No image carries information the text lacks. Alt text states the
  verdict and key measured values.
- The sample search above returns nothing. No invented metrics,
  users or testimonials. British English, no em dashes, no en
  dashes.

Stop condition: copy claims a host, result, feature or integration
that was not tested or was cut, or Paul's approval of the copy is
outstanding. Narrow the claim, test it or wait for approval.

## Milestone 7: proof page and screenshot QA

Prerequisite: Milestone 6 copy settled and approved, captures real.

Work:

- One static page under `site/`: `site/index.html`,
  `site/styles.css` and `site/app.js`. Hand-written CSS tokens
  exactly as specified, Inter and IBM Plex Mono self-hosted woff2,
  wordmark plus ledger mark, favicon, hand-authored inline SVG icons
  at stroke 1.75px. `site/app.js` carries disclosure and copy
  behaviour only, no framework, no telemetry, and the page content
  and links work with script disabled.
- Static top bar, editorial opening with real terminal artefact,
  evidence spine blocks matching the README spine, capability
  pipeline with text alternative, real metrics labelled by run,
  quiet typographic closing.
- Status on the page is always a word with its icon, never colour
  alone and never an icon alone, matching the terminal word and
  symbol rule.
- Disclosure contract: ordinary links, Escape and visible close
  dismiss, outside press dismisses, focus returns to the control,
  scroll position and URL preserved. Copy confirmation as text.
- Motion: disclosure 160ms open and 120ms close, instant focus ring,
  no entrance or scroll animation. Reduced motion removes movement
  and keeps state changes complete.
- Copy approval gate: proof page copy needs Paul's approval before
  this milestone closes, exactly as README copy did.
- Pages deployment workflow `.github/workflows/pages.yml`, written
  and committed in this milestone and run only in Milestone 9
  after the public flip. Its trigger is `workflow_dispatch`, so
  nothing publishes early from the private repository. The job
  checks out the repository with `actions/checkout@v4`, then
  publishes the `site/` directory with exactly these Pages steps:
  `actions/configure-pages@v5`,
  `actions/upload-pages-artifact@v3` with `path: site/`, and
  `actions/deploy-pages@v4`. Permissions are least privilege:
  `contents: read`, `pages: write` and `id-token: write`, with the
  deployment in the `github-pages` environment and its page URL
  taken from the deploy step output. No other directory is
  published, and no branch based Pages source is used.

Screenshot QA, every combination checked against the specification:

- Widths: 320px, phone, tablet, desktop. Content 1120px maximum.
- Themes: light and dark by system preference.
- Input: keyboard only, visible focus, disclosure open and close.
- Reduced motion on. Pinch zoom and text selection preserved.
- Contrast pairs on rendered values, including hover, focus and
  disabled, status never colour alone.

Commands:

```bash
python3 -m http.server 8000 --directory site
grep -rn -i "sample" site || true
grep -n "configure-pages@v5\|upload-pages-artifact@v3\|deploy-pages@v4\|path: site/" .github/workflows/pages.yml
```

Stop condition: any capture on the page is not real, any sample
wording remains, a token value differs from the specification, or
Paul's approval of the copy is outstanding. Fix the page, not the
specification, unless Paul approves a change.

## Milestone 8: demo video

Prerequisite: green and failing runs real, README settled.

Work:

- Record a real run, three minutes or less, showing cold start to
  READY verdict and the failing diagnosis. Real speed with cuts is
  fine. No fabricated screen, no generated terminal, no sample
  wording in frames, captions or transcript.
- Captions or transcript included. Closing verdict as poster frame if
  a poster is needed.
- Hosting is decided at hand-in, as Paul decided on 2026-12-28:
  YouTube unlisted, Loom or an accessible file link. No account
  created without Paul's approval.

Commands:

```bash
ffprobe -v error -show_entries format=duration -of csv=p=0 demo.mp4
```

Checks:

- Duration at or under three minutes, verdict and measured rows
  legible at phone size, captions or transcript present.
- No operator key, token or secret visible in any frame.

Stop condition: the recording would need a staged result presented
as real. Re-record the real run instead.

## Milestone 9: audit, public flip and judge rerun

Prerequisite: Milestones 4 to 8 complete. Working target 2 January
2027, 12:00 Lagos. Order inside this milestone is fixed: audit
first, public flip only after every audit check passes.

Work, in this order:

1. Final secret sweep of repository history and working tree,
   before the dependency audit. Confirm `.virtax-state/` was never
   committed and no operator key, token or unsanitised log appears
   anywhere in history. The secret sweep commands run first, and
   `npm audit` runs only after that sweep passes.
2. Dependency audit. Confirm pinned versions and licences match the
   approved list, with any replacement carrying Paul's approval from
   Milestone 2. Confirm nothing was published to npm.
3. Sample sweep: search every hand-in surface, README, proof page,
   source strings and action definition, for sample wording. Sample
   wording never appears at hand-in, so the search must return
   nothing outside a statement that evidence is real.
4. Confirm copy approval gates closed: catalogue wording, README
   copy and proof page copy all carry Paul's approval.
5. Only then flip `dr4ken-soul/gesso` to public. Publish the proof
   page on GitHub Pages from the public repository by dispatching
   `.github/workflows/pages.yml`, the Milestone 7 workflow using
   `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`
   with `path: site/` and `actions/deploy-pages@v4`, and watch that
   deployment run to success by its run identifier.
6. Verify a judge rerun from the public repository: dispatch
   `.github/workflows/ci.yml` from the public repository and watch
   that run by its identifier until it reaches the READY verdict
   with no manual steps, on the larger public runner, with bundle
   and JSON report artefacts uploaded as always. A fresh clone
   check may sit beside that dispatch, never instead of it.

Commands, in audit before flip order, secret sweep before
`npm audit`, then the flip, then Pages publish, then the judge
rerun:

```bash
git log --all --oneline -- .virtax-state
git ls-files | grep -E '(^|/)\.virtax-state(/|$)' || true
git status --porcelain
npm audit
grep -rn -i "sample" README.md site src action.yml || true
gh repo edit dr4ken-soul/gesso --visibility public --accept-visibility-change-consequences
gh repo view dr4ken-soul/gesso --json nameWithOwner,visibility
gh workflow run pages.yml --repo dr4ken-soul/gesso
gh run list --repo dr4ken-soul/gesso --workflow pages.yml --limit 5
PAGES_RUN_ID=$(gh run list --repo dr4ken-soul/gesso --workflow pages.yml --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch "$PAGES_RUN_ID" --repo dr4ken-soul/gesso --exit-status
gh run view "$PAGES_RUN_ID" --repo dr4ken-soul/gesso
gh api repos/dr4ken-soul/gesso/pages --jq .html_url
gh workflow run ci.yml --repo dr4ken-soul/gesso
gh run list --repo dr4ken-soul/gesso --workflow ci.yml --limit 5
JUDGE_RUN_ID=$(gh run list --repo dr4ken-soul/gesso --workflow ci.yml --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch "$JUDGE_RUN_ID" --repo dr4ken-soul/gesso --exit-status
gh run view "$JUDGE_RUN_ID" --repo dr4ken-soul/gesso
```

The secret sweep is the first three commands and must pass before
`npm audit` runs. After each dispatch, confirm the listed latest
run is the run just dispatched before watching it. If the list
still shows an older run, list again. Never watch or record a
stale run as the Pages deployment or the judge rerun.

Checks:

- Secret sweep passes before `npm audit` runs, and the secret
  sweep, dependency audit, sample sweep and copy gates all pass
  before the flip command runs. The flip is never used to fix an
  audit failure.
- Repository public, the `pages.yml` deployment run succeeds by
  its recorded identifier, the Pages page loads from `site/` and
  the proof page matches the screenshot QA result.
- Judge rerun dispatched from the public repository is green by
  its recorded identifier, with bundle and JSON report artefacts
  present, and its run link is recorded for the submission.
- README links, video link and Pages link all resolve logged out.

Stop conditions: secret found in history, audit shows a critical
issue in a shipped dependency, sample wording remains, a copy gate
is open, or the public rerun fails. Fix before submission. A
visibility flip is not reversible in effect once read, so the audit
happens first, every time.

## Milestone 10: submission

Prerequisite: Milestone 9 verified. Working target submitted by
2 January 2027, 20:00 Lagos, hard deadline 23:59 Lagos.

Work:

- Submission details approved by Paul exactly as entered: public
  repository link, README explaining what it does, how to run it and
  what is new, video of three minutes or less, optional live demo
  link to the proof page.
- Team registration and any message to organisers only with Paul's
  approval of exact details, wording and recipient.
- Final check that no sample wording, sample capture or unapproved
  copy appears in the repository, README, proof page, video or
  submission fields. Nothing is published to npm as part of hand-in.
- Prize payment to Nigeria remains unconfirmed in the rules checked.
  That uncertainty is reported to Paul, never presented as settled.

Commands:

```bash
gh repo view dr4ken-soul/gesso --json nameWithOwner,visibility,url
gh run list --repo dr4ken-soul/gesso --limit 5
```

Checks:

- Confirmation received and recorded with time, repository link,
  video link and run link.
- If anything must change, resubmit before 23:59 Lagos. The last
  submission counts.

Stop condition: any submission field would claim more than the real
runs prove. Correct the field, then submit.

## Rules for every milestone

- Commits as psycho x. under `dr4ken-soul`. Workflow pushes through
  the GitHub CLI. Paul never pastes a workflow file.
- Local fake-API tests before runner runs. One fix per run where
  possible, from log evidence. The CI cycle figure comes from
  precursor run 52385128295 and is pacing guidance only.
- Opening line MEASURING, closing verdict with the settled exit map:
  READY, READY WITH WARNINGS and ALREADY READY exit 0, NOT READY
  and UNSUPPORTED HOST exit 1, INCOMPLETE exits 2, PARTIAL exits 3,
  usage error exits 64 with no verdict. Both proof read-backs are
  required for READY and READY WITH WARNINGS only. ALREADY READY is
  the sole exception, the report-only real host outcome for a
  proven healthy existing install with proof not rerun and stated
  as not rerun. In CI and with `--apply` that install is never
  reinstalled and proof is rerun, so both read-backs decide the
  verdict. An unsupported host is a measuring run: MEASURING
  opening line, UNSUPPORTED HOST closing verdict, JSON report and
  bundle produced and uploaded. A usage error is not a measuring
  run: `verdict` output empty, `exit-code` output `64`, both path
  outputs empty, and the upload step with `if-no-files-found:
  ignore` never masks it.
- Canonical contract in every milestone: inputs `mode` `auto`,
  `apply` `false`, `pool-size-gib` `0`, `workload-image` empty,
  `json-report` `gesso-report.json`, `bundle`
  `gesso-bundle.tar.gz`, `explain` `true`, `timeout-seconds` `600`;
  outputs `verdict`, `exit-code`, `json-report` and `bundle`; CLI
  flags `--apply`, `--json-report`, `--bundle`,
  `--workload-image`, `--pool-size-gib`, `--no-explain` and
  `--timeout-seconds` only. Mode reaches the CLI only through the
  internal environment variable `GESSO_MODE` set by the action
  from its `mode` input; a direct CLI run detects mode
  automatically. An explicit pool size must be an integer of 2 or
  more, else a usage error at exit status 64, with fractional
  values invalid. The composite action sets up Node 24 with
  `actions/setup-node@v4` and uploads with
  `actions/upload-artifact@v4`, running always, with
  `if-no-files-found: ignore`. The Pages workflow publishes
  `site/` with `actions/configure-pages@v5`,
  `actions/upload-pages-artifact@v3` and
  `actions/deploy-pages@v4`.
- Bounds in every milestone: download 30 seconds per attempt, 3
  retries, backoff 2, 5 and 10 seconds; install 600 seconds capped
  by the overall bound; machine boot and proof 120 seconds polling
  every 2 seconds; explain 5 seconds; overall run
  `timeout-seconds`, default 600 seconds.
- Real host changes only with `--apply`. Disk cleanup never runs on
  a real host by Gesso itself. Pool size comes from free disk by the
  Milestone 3 formula, never from RAM. A fixable check failing in
  CI gets its predeclared fix applied and is then re-measured, and
  the verdict rests on the re-measurement. A healthy existing
  install is proven by re-measurement and never reinstalled,
  reconfigured or deleted.
- Installer verified against `SHA256SUMS` before execution. Bundle
  and JSON report always produced on a measuring run, written at
  each stage boundary and at the closing verdict, and always
  uploaded in CI. The hard cancel exception in Milestone 3 is the
  only exception: it may leave the last stage-boundary copies or
  no files, claims no closing verdict, and the upload step never
  masks it. No telemetry, nothing sent anywhere, explain model on
  localhost only.
- Status always a word with its symbol or icon, never colour alone.
  Stale results never overwrite newer verdicts. Every wait bounded
  by the Milestone 2 constants.
- Dependency replacements, feature cuts and user-facing copy each
  need Paul's approval at their gate. A feature cut updates all
  four core documents, `FRONTEND_SPEC.md`, `APP_BLUEPRINT.md`,
  `CLAUDE.md` and `BUILD_GUIDE.md`, in the same change, so the
  canonical contract agrees in every document with no flag, input,
  default, bound or claim left behind for the cut feature. No npm
  publishing during the hackathon.
- Sample labels until real captures exist, then sample wording is
  removed everywhere. Sample wording never appears at hand-in.
  Secrets never in logs, reports, bundles, frames or history.
- The four project documents stand alone in the repository. Working
  notes and reading records stay out, unnamed.
- British English, artefact not the American spelling, no em dashes
  and no en dashes, in every file and message.
- Report each milestone plainly: done and verified, done but not yet
  verified, blocked with measured evidence, or not started.
