# Gesso: standing rules

Read this file first in every session that touches Gesso. Then read
`FRONTEND_SPEC.md` for surfaces, tokens, copy rules and acceptance
criteria, `APP_BLUEPRINT.md` for architecture, state, data and
integrations, and `BUILD_GUIDE.md` for the ordered milestones. Where
this file and those documents disagree, stop and ask Paul. Do not
resolve a conflict silently.

## Status, deadline and standalone rule

- Gates 0 to 9 were approved by Paul on 2026-12-28. The core
  documents, this file, `FRONTEND_SPEC.md`, `APP_BLUEPRINT.md` and
  `BUILD_GUIDE.md`, were approved on 2026-12-28.
- Document approval is not implementation authorisation.
  Implementation is held until Paul explicitly authorises it.
  Nothing is built, installed, created, connected or spent before
  that explicit authorisation.
- Hand-in deadline: 2 January 2027, 23:59 Lagos time, which is
  23:59 CET. Plan backwards from that deadline and never present a
  plan that needs time after it.
- The core documents stand alone. Every technique and rule they rely
  on is embedded in the documents themselves, in full, so a reader
  needs nothing outside them to build or judge Gesso. Working notes
  and reading records stay out of the core documents and are never
  named in them. The core documents may name each other, and only
  each other, as companion documents.

## What Gesso is

Gesso is the preparatory layer that makes an unprepared host ready to
carry virtax, and proves it. One action: preflight the host, fix what
is fixable, install virtax, boot a machine, serve a page, and give a
verdict. If the host cannot be made ready, Gesso names the exact fault
and the next action. No silent failure. No fake success.

Surfaces in order: terminal report first, README second, one static
proof page third. The recognisable feature is measured against
required ledger rows bookended by an opening MEASURING line and a
closing final verdict, identifiable in monochrome with no imagery
and no logo.

## Authorisation boundary

- Implementation is held, as Paul decided on 2026-12-28, until he
  explicitly authorises it. Approval of Gates 0 to 9 and approval
  of the core documents do not authorise building.
- Repository creation is part of implementation. The entry repository
  is `dr4ken-soul/gesso`, private during build, public at hand-in.
- Free tools and free tiers only. Any spend needs Paul to say yes to
  that exact spend first.
- No npm publishing before hand-in. The bare npm name `gesso` is
  taken by an unrelated package. Scoped npm publishing after
  hand-in is decided, as Paul decided on 2026-12-28: publish under
  a scoped npm name after hand-in, with the npm account and publish
  step then, and no publish before hand-in.
- Check names, diagnosis wording and next action wording come to
  Paul for approval in batches during build, as Paul decided on
  2026-12-28. Demo video hosting is decided at hand-in, as Paul
  decided on 2026-12-28.
- No new services, registries, research tools or paid or authenticated
  services without Paul's approval naming the task, cost,
  authentication and data access.
- Rejecting, replacing, adding or upgrading a dependency requires
  Paul's approval before build. The proposed replacement, its exact
  pinned version and its licence are stated to Paul first, and
  nothing changes until he approves. Unselected options stay
  uninstalled.

## Non-negotiable product rules

1. Fix authority in CI. In ephemeral CI, fixes are automatic and
   predeclared in the workflow, with no confirmation prompt. That
   authority explicitly includes automatic disk cleanup on the
   ephemeral runner to free space for the worker reserve and the
   pool, because the runner is discarded at job end. A fixable
   blocking check with status FAIL is fixed within that
   predeclared authority, then remeasured. A fix is never assumed
   to have worked: installation and machine proof start only when
   the remeasured check passes. If the fix fails or remeasurement
   still gives FAIL, the closing verdict is NOT READY, exit 1,
   and neither installation nor proof runs. An unfixable blocking
   FAIL likewise gives NOT READY, exit 1, with no fix attempted.
   Installation and machine proof then run automatically in the
   same job when every blocking check passes on measurement or
   remeasurement.
2. Fix authority on a real host. The default on a real host is
   report-only: Gesso measures, reports, and prints the exact
   commands, and changes nothing. Only the `--apply` flag authorises
   Gesso to install virtax and run machine proof on a real host,
   and only after every blocking check passes on that run.
   `--apply` does not authorise Gesso to fix a blocking FAIL on a
   real host: the exact commands are printed, the user runs them,
   then reruns. `--apply` never authorises disk cleanup or
   deletion on a real host. Gesso never cleans a disk, deletes files
   or frees space on a real host, with or without `--apply`. The
   user frees space themselves, then reruns.
3. Proof standard. Built-in busybox proof by default, user workload
   image optional. The workload image is never required, and its
   absence never blocks or changes a verdict. A READY verdict
   requires a machine proven serving. Partial proof is never
   success and is reported as PARTIAL, never as READY.
4. Both proof read-backs. Proof requires both read-back paths to
   return the served page: through the machine address, and through
   machine-origin traffic to the allocated public port. One path
   succeeding without the other is PARTIAL, not READY. Never rely on
   host curl to the allocated public port. On the proven runner that
   path refused connections while machine-origin traffic answered on
   the first try.
5. Host scope. GitHub Actions `ubuntu-26.04` is proven first. Checks
   are written generically for Linux x86-64 hosts, and claims cover
   only tested hosts. macOS and Windows get a plain unsupported host
   verdict in version one. An unsupported host still opens with
   the MEASURING line, records the unsupported operating system
   or architecture as a blocking check with status FAIL, closes
   as UNSUPPORTED HOST, exit 1, and still writes the JSON report
   and the sanitised log bundle, subject only to the hard cancel
   exception in the bundle rule below. No fix, installation or
   proof is attempted on an unsupported host.
6. Check catalogue. The check catalogue, meaning every check with
   its measured value, required value, status rule, fix and
   diagnosis, lives in `APP_BLUEPRINT.md` and `FRONTEND_SPEC.md`.
   This file does not duplicate the catalogue. Adding, removing or
   changing a check means updating the catalogue in those documents
   in the same change, so the catalogue and the code never drift.
7. Deterministic rules decide. A local model may only explain a
   diagnosis. The model is optional, offline-safe and localhost
   only. Gesso works fully with the model absent, and model absence,
   slowness or invalid output never blocks or changes a verdict.
8. Secrets. Operator API keys and secrets never appear in logs, the
   terminal report, the JSON report, the sanitised log bundle or the
   repository. `.virtax-state/` is gitignored. Mask keys in workflow
   logs. Never print, copy or commit a token.
9. No telemetry. Nothing is sent anywhere. Measurements, versions and
   sanitised logs stay in the job or on the user's host.
10. Idempotent rerun. A rerun remeasures everything. A healthy
    existing install is never reinstalled over and is left
    untouched. On a report-only real host run, when every
    blocking check passes on remeasurement, that host closes as
    ALREADY READY and the report states plainly that proof was
    not rerun. In CI, or on a real host with `--apply`, the same
    healthy existing install is not reported as ALREADY READY:
    machine proof is rerun against the untouched install, with
    no reinstall, and the closing verdict is READY, or READY
    WITH WARNINGS when WARN rows remain, only when both proof
    read-backs pass in that run. Incomplete proof in that run is
    PARTIAL, exit 3. Retry is always a fresh rerun, never a
    resume that assumes earlier measurements still hold.
11. Opening and closing lines. The report opens with a MEASURING
    line, because no verdict exists until measurement finishes. The
    report closes with the final verdict and its matching exit
    status. The closing verdict is the only verdict. Interruption,
    cancellation and overall timeout expiry give INCOMPLETE as the
    closing verdict, naming the stage reached. Machine proof bound
    expiry after a healthy install gives PARTIAL. PASS and FAIL are
    check status words, never closing verdicts.
12. Status in words, with icon or symbol. PASS, FAIL, WARN and INFO
    always appear as words. On web surfaces each status word is
    paired with its icon. In the terminal each status word is paired
    with its symbol. Status is never carried by colour alone, icon
    alone or symbol alone, so plain ASCII logs and monochrome
    reading lose nothing.

## Verdicts, exit codes and bounds

The closing verdict and the exit status always agree. The exit map
is fixed:

- Exit 0: READY, READY WITH WARNINGS, or ALREADY READY. READY WITH
  WARNINGS means every required check passed, both proof read-backs
  succeeded, and one or more WARN rows remain. Warnings are named in
  the closing verdict, and the exit status is still 0. ALREADY
  READY is only the report-only real host outcome for a healthy
  existing install with proof not rerun, as rule 10 states. It is
  never the CI outcome and never the `--apply` outcome.
- Exit 1: NOT READY, including an unfixable fault, a failed required
  check, an offline or download failure after bounded retries, and
  UNSUPPORTED HOST.
- Exit 2: INCOMPLETE, from interruption, cancellation or overall
  timeout expiry, naming the stage reached and what is safe.
- Exit 3: PARTIAL. The run finished cleanly but proof is only
  partial, for example virtax installed and healthy with only one
  of the two proof read-backs succeeding, the machine proof bound
  expiring after a healthy install, or serving proven for the
  built-in proof while a requested optional workload proof did not
  complete. PARTIAL is never success.
- Exit 64: usage error. Invalid flags, invalid action inputs or
  invalid configuration stop the run before measurement, print the
  correct usage, and exit 64. No verdict is claimed, and neither
  the JSON report nor the sanitised log bundle is written. The
  action outputs are set exactly as follows: `verdict` empty,
  `exit-code` `64`, `json-report` empty and `bundle` empty,
  because no verdict was reached and no files were written.

Every wait is bounded, with these exact bounds, covered by tests
and never left unbounded in code:

- Download: 30 seconds per attempt, 3 retries, with backoff of 2,
  5 and 10 seconds between retries. Failure after the retries is
  an offline or download failure, NOT READY, exit 1.
- Install stage: 600 seconds, capped by the time remaining under
  the overall timeout.
- Machine proof: 120 seconds in total for machine boot, serving
  and both proof read-backs, polling every 2 seconds. Expiry after
  a healthy install is PARTIAL, exit 3.
- Optional model explanation: 5 seconds, then the deterministic
  explanation is used and the verdict is unchanged.
- Overall run: `timeout-seconds`, default 600 seconds. Expiry is
  INCOMPLETE, exit 2, naming the stage reached.

A bound expiring maps to the verdicts above, never to a hang and
never to a guessed verdict. Late responses never overwrite a newer
measured verdict.

## Evidence rules

- Real proof is dated 2026-12-28, run 52385128295 in
  `dr4ken-soul/virtax-runner-test`: `ubuntu-26.04`, kernel
  `7.0.0-1024-azure`, `/dev/kvm` present, 15 GiB RAM, 116G free after
  cleanup, 8 GiB pool, worker healthy, busybox machine running and
  serving a page. That repository is precursor evidence, not the
  entry.
- Observed failures: free disk below the 20 GiB worker reserve makes
  machines hang at first write, and host curl to the allocated public
  port is refused while machine-origin traffic answers.
- Anything beyond observed evidence is labelled sample or prototype in
  caption and alt text until a real run produces it. The failing run
  capture and diagnosis capture do not exist yet and close only by
  running the tool broken on purpose during build.
- Never invent metrics, users, logos, testimonials, usage counts,
  integrations or performance results. Never present a generated or
  mocked terminal screen as proof of a real run.
- Alt text for every capture states the verdict and the key measured
  values. No image carries information the text does not also carry.

## Design rules

- Dials: variance 4, motion 2, density 7. Aesthetic: industrial
  utilitarian plus operational grids. Flat surfaces, borders carry
  structure, shadows almost never.
- No decorative background anywhere. Solid surface tokens and real
  output only. No 3D, no canvas, no shader, no background video, no
  device mockups. A simple frame around a real capture is the maximum.
- Type: Inter for display and reading, IBM Plex Mono for data and
  code, self-hosted woff2 under SIL Open Font License 1.1, no CDN.
  Terminal uses the reader's monospace at 80 columns degrading to 60.
  README uses GitHub rendering with no font or colour control.
- Colour: restrained palette, exact light and dark tokens in
  `FRONTEND_SPEC.md` section 4, system preference theming, no toggle.
  Terminal ANSI tokens only on a TTY. Respect `NO_COLOR` and
  `TERM=dumb`. Colour off when output is piped.
- Icons: hand-authored inline SVG, one family, stroke 1.75px,
  `currentColor`. No emoji and no typed symbols as icons on web
  surfaces. Wordmark plus ledger mark and favicon as approved.
  Every status icon is paired with its status word.
- Motion: stillness by default. Disclosure opens in 160ms, closes in
  120ms, focus ring instant, copy confirmation is text. No entrance
  choreography, no scroll-linked animation, no parallax. Reduced
  motion removes movement and keeps every state change complete.
- Proof page: static top bar, visible links on desktop, disclosure of
  ordinary links on mobile. Escape, visible close and outside press
  dismiss. Focus returns to the control. Scroll position and URL are
  preserved. Minimum viewport 320 CSS px, pinch zoom preserved.
- The closing verdict and any failing check always sit outside
  collapsed GitHub log groups.

## Technical rules

- TypeScript on Node 24, npm, lockfile committed, exact pinned
  versions, no web framework. One codebase serves the CLI and the
  composite GitHub Action. Proof page is one static HTML file in
  `site/` with hand-written CSS tokens and its minimal script at
  `site/app.js`. Native CSS motion only.
- Composite action build. The composite action runs `npm ci` and
  then `npm run build` inside the caller's job, then runs the built
  CLI in that same job. There is no committed `dist/`: build output
  is generated in the job and never committed to the repository.
- Action inputs, named exactly, with no others: `mode` (default
  `auto`; one of `auto`, `ci` or `real-host`, where `auto` detects
  CI from the environment, `ci` forces the automatic CI sequence
  and `real-host` forces real host behaviour), `apply` (default
  `false`; real host only, authorises installation and proof
  after every blocking check passes, never a fix to a blocking
  FAIL, never disk cleanup, and never switches CI off),
  `pool-size-gib` (default `0`, meaning automatic pool
  sizing), `workload-image` (default empty, meaning the built-in
  busybox proof), `json-report` (default `gesso-report.json`),
  `bundle` (default `gesso-bundle.tar.gz`), `explain` (default
  `true`, allowing the optional local model explanation) and
  `timeout-seconds` (default `600`, the overall run bound). The
  composite action passes the `mode` input to the CLI only
  through the internal `GESSO_MODE` environment variable.
  `GESSO_MODE` is internal wiring only: it is not an action
  input, not a CLI flag and not a supported user setting, and it
  is never documented as one. Outputs, named exactly, with no
  others: `verdict`, `exit-code`, `json-report` and `bundle`,
  mirroring the closing verdict, the exit status and the paths
  written on a measuring run. On a usage error the outputs are
  `verdict` empty, `exit-code` `64`, `json-report` empty and
  `bundle` empty. No secrets in inputs or outputs. Invalid
  inputs, including an invalid `mode`, a `pool-size-gib` that is
  not `0` or an integer of at least `2`, so `1`, a fraction, a
  negative value and a non-numeric value are all invalid, or a
  `timeout-seconds` of zero, negative or non-numeric, are a usage
  error, exit 64, before measurement, with no verdict claimed
  and no files written.
- CLI flags, named exactly, with no others: `--apply`,
  `--json-report <path>`, `--bundle <path>`,
  `--workload-image <image>`, `--pool-size-gib <n>`, `--no-explain`
  and `--timeout-seconds <n>`. Defaults mirror the action inputs:
  apply off, `gesso-report.json`, `gesso-bundle.tar.gz`, empty
  workload image, pool size `0` for automatic sizing, explanation
  allowed and overall timeout 600 seconds. There is no mode
  flag. With `GESSO_MODE` unset, the CLI detects mode
  automatically. The composite action sets `GESSO_MODE`
  internally to carry its `mode` input, with values `auto`, `ci`
  or `real-host` only; any other value is a usage error, exit
  64. `GESSO_MODE` stays internal and is not a supported user
  setting. There is no positive explain flag: `--no-explain`
  disables the optional local model explanation. Without
  `--apply`, a real host run is report-only. In CI the run is
  automatic and `--apply` is not needed. Invalid flags, a
  `--pool-size-gib` that is not `0` or an integer of at least
  `2`, so `1`, a fraction, a negative value and a non-numeric
  value are all invalid, or a `--timeout-seconds` of zero,
  negative or non-numeric, are a usage error, exit 64, before
  measurement, with no verdict claimed and no files written.
- Optional model and optional workload. Both are optional in every
  mode. The built-in busybox proof is the default proof when
  `workload-image` is empty, and the deterministic diagnosis is
  the default explanation. `explain` set to `true` allows the
  optional localhost model to explain a diagnosis within the
  5 second bound; `explain` set to `false`, or `--no-explain` on
  the CLI, skips the model entirely. There is no model endpoint
  input or flag. Neither option is required for READY, and neither
  option's absence, slowness or failure changes a verdict that the
  required checks and both proof read-backs have earned, except
  that a requested workload proof left incomplete is PARTIAL,
  exit 3, as stated above.
- Pool size formula. `pool-size-gib` set to `0`, the default,
  means automatic sizing: pool size in GiB is
  `clamp(floor(free - 24), 2, 8)`, where free is measured free disk
  in GiB after automatic cleanup in CI, or as measured on a real
  host. The formula holds back 24 GiB and never sets a pool below
  2 GiB or above 8 GiB. An explicit `pool-size-gib` must be an
  integer of at least `2`. A value of `1`, any fractional value,
  a negative value and a non-numeric value are each a usage
  error, exit 64, before measurement, with no verdict claimed
  and no files written. An explicit integer of at least `2` is
  honoured only when free disk covers the pool plus the 24 GiB
  reserve. Sizing never overrides a failing disk check: a host
  below the required free disk is NOT READY, not quietly given a
  small pool.
- Installer checksum. The virtax installer is verified against the
  `SHA256SUMS` file from the same release as the installer artefact
  being installed. Never verify against a checksum from a different
  release or a floating latest. A checksum mismatch or a missing
  `SHA256SUMS` stops the run before installation, with the fault
  named. Unverified code is never installed.
- Bundle on every measuring run. Every run that passes usage
  validation and reaches measurement, including an unsupported
  host run, produces the JSON report at the `json-report` path,
  default `gesso-report.json`, and the sanitised log bundle at
  the `bundle` path, default `gesso-bundle.tar.gz`, on every
  outcome: READY, READY WITH WARNINGS, ALREADY READY, PARTIAL,
  NOT READY, INCOMPLETE and UNSUPPORTED HOST. A usage error is
  not a measuring run: it writes neither file, claims no verdict
  and exits 64, with action outputs `verdict` empty, `exit-code`
  `64`, `json-report` empty and `bundle` empty. In CI the report
  and the bundle are uploaded as a workflow artefact on every
  measuring run, including failing, unsupported and incomplete
  runs, using an always-run upload step. That upload step never
  masks a usage error exit status of 64 and never claims an
  artefact for a usage run. The sole exception to the file
  guarantee is a hard cancel: a second Ctrl-C or a forced job
  cancellation that stops the process before or during the final
  report and bundle writing stage may leave one or both files
  absent or incomplete, with the action outputs unset. An
  ordinary interruption, cancellation or overall timeout before
  that writing stage still closes with the verdict mapped above
  and writes both files. The bundle never contains operator keys
  or secrets, on any outcome.
- Approved dependencies, pinned exact: virtax 0.1.25 Apache-2.0,
  zod 4.6.7 MIT, citty 0.2.2 MIT, tar 8.2.3 BlueOak-1.0.0,
  TypeScript 7.1.2 Apache-2.0 as a development dependency. Node
  built-ins otherwise. Node built-in test runner, no test framework
  dependency. No database. No AI SDK dependency. Rejecting or
  replacing any of these requires Paul's approval before build, as
  stated in the authorisation boundary.
- Local tests run against a fake virtax API first. Actions runs are
  integration proof, not trial and error. A full push to booted
  machine cycle took about four to five minutes on the proven public
  runner, so code is mostly right before each run.
- Workflow permissions are least privilege. Concurrency group makes a
  newer run supersede an older queued run on the same branch.
- MIT licence for Paul's own work. Dependency licences recorded in the
  README or repository notices.

## Git and GitHub rules

- Every commit and push is as Paul: author and committer psycho x.
  under `dr4ken-soul`, never showing an AI author or committer.
- Workflow files are pushed and fixed through the GitHub CLI signed
  in as Paul with repo and workflow scopes. Never hand a workflow
  file back to Paul to paste or upload himself.
- The repository stays private during build and goes public at
  hand-in, before submission and before the deadline of 2 January
  2027, 23:59 Lagos time, 23:59 CET. Proof page publishes on GitHub
  Pages once the repository is public.
- Never commit `.virtax-state/`, operator keys, tokens, secrets, a
  committed `dist/` or unsanitised logs. Check the diff before every
  push.

## Writing rules

- British English throughout, including artefact, authorisation,
  licence as a noun, and sanitised. No em dashes and no en dashes
  anywhere, in documents, code comments, commit messages or
  user-facing text. Ranges are written with the word to.
- Check names, diagnosis wording and next action wording are written
  for Paul's approval and labelled sample until real runs produce
  them.
- README spine, in this order: name and one-line identity, what it
  does and the one action, real server instructions, GitHub Actions
  usage as reproducible proof, example report, checks reference,
  diagnosis reference, JSON report and exit codes, what is new,
  licence and ownership. Real server instructions come before
  Actions usage. The spine carries the settled facts where they
  belong: report-only by default on a real server with `--apply` to
  install and prove after every blocking check passes, automatic
  running in CI, the named action inputs and CLI flags with
  `GESSO_MODE` kept internal and never documented as a user
  setting, the pool formula, both proof read-backs, the exit map
  0, 1, 2, 3 and 64, and the bundle produced and uploaded on every
  measuring run, with a usage error writing no files and claiming
  no verdict.
- State what is verified, what is sample and what is blocked, plainly.
  Measured is not heard, and planned is not done.

## Stop conditions

Stop and ask Paul when any of these arise:

- A rule in this file conflicts with the specification or blueprint.
- A step needs spend, a new account, a new service or a credential.
- Implementation would start without Paul's explicit authorisation.
- A dependency would be rejected, replaced, added or upgraded without
  Paul's approval before build.
- A secret would need to be printed, stored or committed to proceed.
- A claim would exceed tested hosts or observed evidence.
- Disk cleanup would happen anywhere except automatic cleanup on an
  ephemeral CI runner.
- The repository would need to go public earlier than hand-in.
- Submission details, team registration or any message to organisers
  in Paul's name. Exact wording and recipient need his approval.
