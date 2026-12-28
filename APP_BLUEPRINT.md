# Gesso Application Blueprint

## 1. Blueprint status and source of truth

- **Project / feature:** Gesso, preflight, install and proof for virtax on hosts the official installer does not target, starting with GitHub Actions runners.
- **Date / owner:** 2026-12-28, Paul A.
- **Status:** Approved by Paul at Gate 9 on 2026-12-28, together with the companion specification. The implementation instructions and the build guide are also written and approved. Implementation is held: nothing is built, installed into an entry repository, created or connected until Paul separately and explicitly authorises implementation. Document approval is not implementation authorisation.
- **Companion specification:** the approved design specification for the same project and date owns composition, copy, design tokens, asset briefs and motion contracts. This blueprint owns structure, flows, state, data, integrations, permissions and implementation sequence. Where this blueprint needs a token value, including hover and disabled tokens, it references the companion specification and does not redefine the value.
- **Standalone rule:** this blueprint stands alone. It names no internal working notes and no reading records, links to none of them, and depends on none of them. Internal working notes and reading records stay out of the product, the repository and the hand-in, unnamed.
- **Existing repository / branch:** none for the entry. Repository `dr4ken-soul/gesso`, main branch, is created only after explicit implementation authorisation, private during build, public at hand-in. Precursor evidence repository `dr4ken-soul/virtax-runner-test` is separate and is not the entry.
- **Approved gates:** Gates 0 to 9 approved by Paul on 2026-12-28, covering identity and dials, product task, platform, information architecture and copy split, UX contracts, composition, visual and motion system, assets and brand, technical plan including MIT licence, and final approval of the document set.
- **Design dials:** DESIGN_VARIANCE 4, MOTION_INTENSITY 2, VISUAL_DENSITY 7. Structure stays disciplined across terminal, README and proof page, stillness is the character with progress feedback only, and measured values stay visible without hunting.
- **Audience hierarchy:** primary, a developer with no server who wants to try virtax in CI today and reads logs after a push. Supporting, in order: hackathon judges reproducing proof in one step, self-hosters reading real server instructions, and virtax support reading a sanitised log bundle attached to a diagnosis. No surface is designed for a wider audience than this hierarchy.
- **Copy split, approved:** the terminal report carries verdict, evidence, diagnosis and next action. The README carries instructions and reference. The proof page carries real evidence at a glance and the one primary action. No surface repeats another surface's job in full, and copy is not moved between surfaces without Paul's approval of the change. Check names, diagnosis wording and next action wording come to Paul for approval in batches during build, as Paul decided on 2026-12-28.

### Decisions and evidence

| Statement | Type | Source / link | Confidence or unresolved question |
|---|---|---|---|
| GitHub Actions `ubuntu-26.04` runner installs virtax single node and boots a busybox machine serving a page | Observed | Run 52385128295, https://github.com/dr4ken-soul/virtax-runner-test/actions/runs/52385128295 | Proven 2026-12-28, kernel 7.0.0-1024-azure, `/dev/kvm` present, 15 GiB RAM, 116G free after cleanup, 8 GiB pool |
| Host curl to the allocated public port is refused, machine-origin traffic to the same port answers | Observed | Same run diagnostics | Proven. Both proof read-back paths are fixed by this fact |
| Worker keeps 20 GiB or 2 percent of the filesystem free, whichever is more, and machines hang below the reserve | Research-backed | virtax documentation and issue research checked 2026-12-28 | Deliberately broken host case, and the reason for the 24 GiB disk headroom rule |
| virtax requires kernel 6.17 or later, `/dev/kvm`, systemd, glibc 2.34 or later, Ethernet interface carrying the cluster address, 2 GiB minimum memory, 4 GiB recommended, SSH user with passwordless sudo | Research-backed | https://docs.virtax.dev/setup/one-server checked 2026-12-28 | Required values for the check catalogue in section 5 |
| Hand-in is a public repository with README plus a video of three minutes or less, deadline 2 January 2027 23:59 CET | Research-backed | https://virtax.dev/hackathon/ checked 2026-12-28 | 23:59 Lagos, same offset |
| Name Gesso, MIT licence, private during build, public at hand-in | Decision | Paul, 2026-12-28 | Approved |
| Failing run capture, diagnosis capture | Assumption | Not yet produced | Deferred to build, sample-labelled until real |
| Prize payment by bank transfer to Nigeria | Assumption | Not stated in rules checked | Unconfirmed, does not block the build |

### System boundary

```text
[Terminal report] <-+
[README]            +-- [Gesso CLI core] -> [Host measurement and fixes]
[Proof page]        |          |   \
[JSON report]    <-+           |    -> [virtax installer and cluster API]
[Sanitised bundle] <-+         |    -> [Machine proof: exec, fs, ports]
                               +----> [Optional local model, localhost only]
[GitHub Action] ---- runs the same CLI core inside the caller's job
```

Gesso owns host measurement, the check ledger, fix decisions within its authority, install orchestration, machine proof, diagnosis, report rendering, the JSON report and the sanitised bundle. virtax owns the cluster, the kernel module, machines, networking and its API. GitHub owns the runner, the log viewer, repository hosting and Pages. The optional local model owns nothing and decides nothing. Outside scope: multi-server clusters, failover, public inbound services, accounts, telemetry, hosted state of any kind.

## 2. Product structure

### Route and screen map

```text
Gesso
├── Terminal report (main surface, one interior screen, linear stages)
│   ├── Opening line: GESSO VERDICT: MEASURING
│   ├── Check ledger
│   ├── Fixes applied or report-only commands
│   ├── Install stages, when install runs
│   ├── Machine proof, when proof runs
│   ├── Diagnosis and next action, when anything failed or stopped
│   └── Closing final verdict with exit status
├── README (second surface, anchor sections, exact order below)
└── Proof page (third surface, one static page, anchor sections)
    ├── Top bar with disclosure on mobile
    ├── Editorial opening and artefact
    ├── Evidence spine blocks
    ├── Capability pipeline and metrics
    └── Quiet closing
```

README exact order, ten sections, no reordering: 1 name and one-line identity, 2 what it does and the one action, 3 real server instructions, 4 GitHub Actions usage with one workflow step and reproducible proof, 5 example report from a real run and labelled where sample, 6 checks reference, 7 diagnosis reference, 8 JSON report, literal Action outputs and exit codes, 9 what is new and built during the hackathon, 10 licence and ownership. Real server instructions come before Actions usage. The opening is name, one-line identity and the real terminal artefact with its run link. The closing is plain: what is new, MIT licence, ownership, and links to virtax and the hackathon. A short contents list of anchor links follows the opening.

Proof page evidence spine, in order: passing run, failing run, diagnosis. Each block is a short ledger excerpt plus outcome, real or labelled sample, anchored for direct linking.

| Route / screen | User purpose | Entry conditions | Direct link / refresh | Back / close | State preserved |
|---|---|---|---|---|---|
| Terminal report | Verdict, evidence, diagnosis, next action | Workflow step or local command | Not a link, sequential output | First Ctrl-C interrupts through the handler, second Ctrl-C exits immediately as a best-effort exception | Last printed stage, JSON report and sanitised bundle refreshed at each stage boundary |
| README sections | Server instructions, Actions usage, references | Repository link or anchor | Anchor jump, refresh keeps browser position | Browser back and forward | Browser scroll position |
| Proof page | Real evidence at a glance | Page link once published | Anchor jump to evidence blocks | Back and forward normal, disclosure close returns focus | Scroll position and URL across disclosure use |
| JSON report | Machine-readable verdict and evidence | Every measuring run, including UNSUPPORTED HOST, default path or flag. Never written on a usage error | File or workflow artefact | Not applicable | Whole sanitised report, written or refreshed at each stage boundary and by the interrupt handler |
| Sanitised log bundle | Support evidence for every outcome | Every measuring run, including UNSUPPORTED HOST, always produced. Never written on a usage error | File or workflow artefact | Not applicable | Sanitised logs only, never secrets, written or refreshed at each stage boundary and by the interrupt handler |

No URL query state, no authentication, no role guards, no redirects, no deep link state beyond anchors. Nothing here needs a router.

### Navigation ownership

- **Primary navigation:** none in the terminal. README contents anchors. Proof page static top bar, visible links at 1024px and above, disclosure of ordinary links below that by content pressure, wordmark left, not sticky.
- **Secondary/context navigation:** evidence block anchors on the proof page, section anchors in the README, GitHub log groups for long install output.
- **Mobile variation:** disclosure replaces visible links below the 1024px breakpoint. No native app, browser conventions on phones.
- **Keyboard and assistive navigation:** document order, visible focus, Escape closes the disclosure and returns focus to the control, verdict and failing check always outside collapsed log groups.
- **Navigation state source:** URL anchors only. No stored navigation state.

## 3. User flows and interaction contracts

### Run modes and fix authority

- **Real host, default (report-only):** preflight and report only. Gesso measures, prints the ledger, prints exact report-only commands for anything fixable, changes nothing, installs nothing and proves nothing. If every blocking check passes and no healthy install exists, the closing verdict is INCOMPLETE with the next action to rerun with `--apply`, because install and proof were not attempted. If every blocking check passes and a healthy existing install is re-measured, the closing verdict is ALREADY READY and the install is left untouched, with wording stating proof was not rerun. ALREADY READY belongs to report-only mode only.
- **Real host with `--apply`:** install and proof run only after every blocking check passes. WARN is non-blocking and does not stop `--apply`. If any blocking check fails, Gesso stops report-only with exact commands and a NOT READY verdict, and `--apply` applies no fix and changes nothing on that run. The user runs the printed commands, then reruns. If a healthy existing install is found after blocking checks pass, Gesso never reinstalls over it: download and install are skipped and machine proof runs against the existing install, closing READY or READY WITH WARNINGS when both read-backs match and PARTIAL when proof is incomplete.
- **CI:** automatic. Sequencing is fixed: measure first, then apply every authorised fix for a fixable blocking FAIL within the predeclared authority in the check catalogue, then re-measure, and install only if every blocking check passes on re-measurement. If any blocking check still fails after authorised fixes, or a blocking FAIL has no authorised CI fix, the closing verdict is NOT READY and nothing is installed on that run. Proof follows a healthy install, all without a prompt, on an ephemeral runner discarded at job end. The `apply` input does not switch CI off; it governs real host mode only. If a healthy existing install is found after blocking checks pass, including after authorised fixes and re-measurement, Gesso never reinstalls over it: download and install are skipped and machine proof runs against the existing install, closing READY or READY WITH WARNINGS when both read-backs match and PARTIAL when proof is incomplete. CI never closes ALREADY READY, because CI always proves.
- **Mode selection:** the composite action `mode` input defaults to `auto` and is passed to the CLI only through the internal environment variable `GESSO_MODE`, which the composite action sets from that input. The CLI has no mode flag: `--mode` is an invalid flag and a usage error. When `GESSO_MODE` is unset or `auto`, the CLI auto-detects CI against real host. `GESSO_MODE` set to `ci` or `real-host` forces that mode. Any other `GESSO_MODE` value is a usage error before measuring. The resolved mode and how it was resolved are recorded in the report. `GESSO_MODE` is internal plumbing between the composite action and the CLI, not a documented user flag.

```text
[Run, arguments valid] -> [GESSO VERDICT: MEASURING] -> [Measure OS and architecture]
              |                                              |
              |                                              +-> [Non-Linux or non-x86-64: UNSUPPORTED HOST, JSON report and bundle written]
              |                                              +-> [Linux x86-64: full preflight checks]
              |                                                       |
              |                                                       +-> [CI fixable blocking FAIL: apply authorised fix, re-measure]
              |                                                       |        |
              |                                                       |        +-> [Still blocking FAIL: diagnosis, NOT READY, no install]
              |                                                       |        +-> [Blocking pass on re-measurement: continue below]
              |                                                       +-> [Blocking FAIL with no authorised CI fix, or any blocking FAIL on a real host: diagnosis, report-only commands, NOT READY]
              |                                                       +-> [Real host default, blocking pass: report only, INCOMPLETE, or ALREADY READY with proof not rerun]
              |                                                       +-> [Blocking pass, CI or --apply, no healthy install: Install, then Prove both read-backs]
              |                                                       +-> [Blocking pass, CI or --apply, healthy existing install: never reinstall, Prove against the existing install]
              |                                                                                                            |
              |                                                                                                            +-> [Both read back: READY or READY WITH WARNINGS]
              |                                                                                                            +-> [Installed healthy, proof incomplete or one read-back: PARTIAL]
[Any stage before installed healthy is known] -> [Interruption, cancellation or timeout: INCOMPLETE naming stage reached]
[Proof stage, installed healthy known, including a healthy existing install] -> [Interruption: PARTIAL naming the interruption]
```

### Verdict and exit status map

The opening line of every measuring run is exactly `GESSO VERDICT: MEASURING`, including a run that closes UNSUPPORTED HOST. The closing line is the final verdict with exit status and next action. Opening, closing, JSON report, Action outputs and process exit code all derive from the same run records and cannot drift apart. A usage error still prints the MEASURING line first, then prints usage, claims no final verdict, writes no JSON report and no bundle, and exits 64. Its Action outputs are `verdict` empty, `exit-code` 64, `json-report` empty and `bundle` empty, as section 5 states.

| Closing verdict | Meaning | Exit status |
|---|---|---|
| READY | Installed healthy, newly installed or a healthy existing install proved in CI or under `--apply`, machine serving, both read-backs matched, no WARN | 0 |
| READY WITH WARNINGS | As READY, with at least one non-blocking WARN recorded | 0 |
| ALREADY READY | Every blocking check passes and a healthy existing install is re-measured in report-only preflight only, install untouched, proof not rerun. Never used in CI or under `--apply`, where proof runs against the existing install | 0 |
| NOT READY | A blocking check failed, including an unsupported Linux distribution and a CI blocking FAIL still failing after authorised fixes and re-measurement, install failed or is unhealthy, checksum mismatch, or download failed after bounded retries | 1 |
| UNSUPPORTED HOST | Operating system or architecture outside version one scope: non-Linux, for example macOS or Windows, or non-x86-64. An unsupported Linux distribution is NOT READY, not UNSUPPORTED HOST. MEASURING is printed first and the JSON report and bundle are written | 1 |
| INCOMPLETE | Interruption, cancellation or timeout before installed healthy, or preflight pass without `--apply` | 2 |
| PARTIAL | Installed and healthy, newly installed or a healthy existing install proved in CI or under `--apply`, but proof incomplete or exactly one of the two read-backs matched. Never READY | 3 |
| Usage error, no verdict | Invalid flag, input or value, including `--mode`, `--explain` and an invalid pool size, rejected before measuring. No MEASURING line, no JSON report, no bundle, Action outputs `verdict` empty, `exit-code` 64, `json-report` empty, `bundle` empty | 64 |

Proof rule, without exception: READY and READY WITH WARNINGS require both read-backs, machine address and machine-origin traffic, each returning the exact page content written inside the machine. One matching read-back is PARTIAL. Zero matching read-backs after a healthy install is PARTIAL. A proof timeout after a healthy install is PARTIAL. Interruption during proof after installed healthy is known is PARTIAL with the interruption named. Partial proof is never rounded up to READY. The same rule governs proof against a healthy existing install in CI or under `--apply`: both read-backs give READY or READY WITH WARNINGS, anything less gives PARTIAL, and ALREADY READY is never substituted for proof in those modes.

### Bounds

Every external wait is bounded and the bound is printed when it is hit.

| Operation | Bound |
|---|---|
| Installer and release download | 30 seconds per attempt, 3 retries after the first attempt, waiting 2, 5 and 10 seconds between attempts |
| Install stage | 600 seconds by default, set by `timeout-seconds` |
| Machine boot and proof | 120 seconds in total, machine phase polled every 2 seconds |
| Optional local model explanation | 5 seconds, then deterministic fallback, verdict unaffected |

### Flows

| Flow / action | Trigger | Preconditions | State / side effect | User feedback | Cancel / recovery | Persistence |
|---|---|---|---|---|---|---|
| Run in CI | Push or manual dispatch, one workflow step, composite action sets `GESSO_MODE` from the `mode` input | Public or private repository, Linux runner | Measure, apply authorised fixes for fixable blocking FAILs, re-measure, and install only if every blocking check then passes, otherwise NOT READY with no install. Host changed within authority only: disk freed, KVM access enabled, tools installed, virtax installed unless a healthy existing install is proved instead, machine booted. Ephemeral runner discarded at job end | Opening measuring line, ledger stages including fix and re-measurement rows, closing final verdict, exit status, JSON report and sanitised bundle refreshed at each stage boundary | Job cancellation through the interrupt handler gives INCOMPLETE, or PARTIAL if installed healthy is already known. A hard cancel that prevents the handler running is a best-effort exception: the last stage-boundary files stand. Rerun re-measures. Never success on partial proof | JSON report and bundle uploaded as workflow artefacts on every measuring outcome by an always-run upload step with `if-no-files-found: ignore` |
| Run on a real host, default | One local command, no `--apply` | Linux x86-64 host, user present | No host change by Gesso. Exact report-only commands printed | Report-only rows marked clearly, already-ready detection, closing INCOMPLETE or ALREADY READY as defined above | Ctrl-C gives INCOMPLETE. User acts on printed commands, reruns | JSON report and bundle always written to the configured paths and refreshed at each stage boundary |
| Run on a real host with `--apply` | One local command with `--apply`, no mode flag, `GESSO_MODE` unset or `auto` unless the composite action set it | Blocking checks pass on that same run | virtax installed and machine proof run, or a healthy existing install never reinstalled and proved against instead. No fix is applied to a blocking failure | Install stages or the existing-install proof stage, both proof read-backs, closing final verdict | Ctrl-C gives INCOMPLETE before installed healthy, PARTIAL during proof after it, including proof against a healthy existing install. Rerun re-measures | JSON report and bundle always written and refreshed at each stage boundary |
| Optional workload image | `workload-image` input or `--workload-image` flag set | Install and proof running | Proof machine uses the named image instead of the busybox default. The same page write and both read-backs apply | Image named in proof rows, default stated when empty | Image pull or boot failure inside the 120 second bound is PARTIAL after a healthy install, with the image named in the diagnosis | Proof record names the image used |
| Optional model explanation | `explain` input true, the default, or CLI run without `--no-explain`, and a diagnosis exists. There is no positive `--explain` flag | Local model reachable on localhost | Fault and evidence sent to localhost only. Explanation text added under the diagnosis, labelled as explanation | Deterministic diagnosis first, model explanation second, never instead | Absent, slow beyond 5 seconds or invalid output falls back to deterministic explanation. `--no-explain` is the only CLI spelling and skips the model entirely; `explain` false in the action makes the composite action pass `--no-explain`, and `explain` true passes nothing | Explanation kept in the report, rules remain the decision |
| Interruption | First Ctrl-C, job cancellation signal, timeout | A run in progress | The interrupt handler stops the run, names partial changes, and writes the final JSON report and bundle before closing. Report and bundle are also written or refreshed at each stage boundary, so evidence exists before any interruption | INCOMPLETE before installed healthy is known, PARTIAL during proof after it, stage reached and what is safe stated | Rerun is recovery and re-measures. Second Ctrl-C exits immediately and a hard cancel may prevent the handler running at all: both are best-effort exceptions where the last stage-boundary report and bundle stand, the last printed stage stands, and no final verdict is claimed beyond them | Final JSON report and bundle written by the handler on a handled interruption. On a second Ctrl-C or hard cancel, the last stage-boundary files are what remains, and the upload step uses `if-no-files-found: ignore` so missing files never mask the outcome |
| Slow or uncertain external step | Download, install, machine boot | Network or cluster responding slowly | Bounded waiting per the bounds table, verdict from re-measurement | Named stage progress, elapsed seconds on a TTY only | Offline diagnosis with exact URL and error. Late responses never overwrite a newer verdict | Evidence kept in report and bundle |
| Duplicate and concurrent runs | Second push or second local run | A run already active or queued | CI concurrency group supersedes the older queued run on the same branch. Local second run detects install in progress or a healthy existing install and reports, closing ALREADY READY report-only or proving against the existing install under `--apply` | Superseded, in progress, already ready report-only, or existing-install proof stated in words | Idempotent rerun is the duplicate protection | No shared mutable state between runs |
| Reading evidence | Expand log group, follow anchor, open disclosure | Report or page rendered | No product state changes | Verdict and failing check always visible outside collapsed groups | Collapse, Escape, outside press, browser back | Scroll position and URL preserved |
| Copy workflow step | Activate copy control on proof page or README | Page rendered | Clipboard only | Label swaps to Copied for 1600ms as visible text on success | Copy again at any time | None |
| Copy failure | Clipboard unavailable or permission refused | Page rendered | Nothing copied, nothing claimed | Visible failure text beside the control, for example Copy failed, select the text manually. The label never shows Copied on failure and the workflow step stays selectable as plain text | Manual selection is the recovery | None |

Consequential action rules: disk cleanup in CI is automatic and predeclared in the workflow, on a runner discarded at job end, and like every authorised CI fix it is applied after measurement and followed by re-measurement before any install decision. Disk cleanup never happens on a real host by Gesso itself, with or without `--apply`. No confirmation prompt exists in CI. On a real host, consent is the user running the printed command themselves, and `--apply` is consent to install and prove, or to prove against a healthy existing install without reinstalling, only after blocking checks pass. Retry is always a fresh rerun re-measuring everything, never a resume. Network or provider failure maps to offline diagnosis, NOT READY or PARTIAL by stage, never to a guessed verdict.

### Gesture and input ownership

| Surface | Pointer / touch behaviour | Scroll / browser gesture owner | Keyboard alternative | Assistive alternative |
|---|---|---|---|---|
| Terminal report | Selection only, tool captures nothing | Terminal owns scrollback and selection | Ctrl-C, terminal scrolling | Linear text, verdict in words at start and end, JSON report |
| GitHub log viewer | Log group toggles | GitHub owns scroll, find in page, zoom | Log group toggles keyboard operable | Verdict and failing check outside collapsed groups |
| README | Ordinary links, copy control where GitHub allows | Browser owns scroll, pinch zoom, back and forward | Anchor links in document order | Headings, tables with header cells, alt text with verdict and values |
| Proof page | Ordinary links, disclosure control, copy control, touch targets at least 44px | Browser owns scroll, pinch zoom, back and forward | Escape and visible close return focus, visible focus ring | Semantic landmarks, status words, text alternative for the pipeline |

No custom gestures, no drag, no swipe, no canvas, no custom cursor. Nothing is behind hover. Hover is an enhancement on links and controls only, using hover tokens from the companion specification, and disabled states use its disabled tokens with the reason stated in words beside the control.

## 4. State model and ownership

| State | Owner | Source of truth | Derived views | Lifetime | Persistence / reset |
|---|---|---|---|---|---|
| Host measurements | CLI core, one run | Fresh measurement of the host at run time | Ledger rows, JSON report, diagnosis | One run | Kept in the report. Never trusted by a later run |
| Check results | CLI core | Measured value against required value per check | Status words, verdict, exit status | One run | Kept in the report and JSON report |
| Fix decisions | CLI core rules | Fix authority rule plus check results | Fix rows, report-only commands | One run | Recorded in the report |
| Install state | virtax cluster on the host | Cluster health and node list re-measured | Install stage rows, healthy existing install detection, proof against the existing install in CI or under `--apply`, ALREADY READY in report-only mode only | Host lifetime in CI job, host lifetime on a real host | `.virtax-state/` stays on the host, private, gitignored, never bundled |
| Machine proof | CLI core through the virtax API | Machine phase, exec result, both read-back results | Proof rows, verdict | One run | Recorded in the report, each read-back recorded separately |
| Diagnosis | CLI core rules, optional local model explanation | Failing check plus evidence rows | Diagnosis block, next action | One run | Kept in the report. Model text is explanation only, rules decide |
| Verdict and exit status | CLI core | Check, install and proof outcomes together | Opening line, closing line, process exit code, Action outputs `verdict`, `exit-code`, `json-report` and `bundle` | One run | Recorded in the report and JSON report |
| Disclosure open or closed | Proof page script | Local page state | Panel visibility, focus position | Page view | Reset on refresh, nothing lost |
| Copy confirmation or failure | Proof page script | Local page state | Copy, Copied or failure label | 1600ms for Copied, failure text until next attempt | None |

Server-owned state: none, there is no server. URL-owned state: anchors only. Persisted state: report files the user keeps. Session state: none. Transient state: disclosure and copy label. The verdict is derived from one run's measurements, so opening, closing and exit status cannot drift apart.

### State transition table

| Current state | Event | Guard | Next state | Visible feedback | Failure / retry |
|---|---|---|---|---|---|
| Initial | Run starts | Arguments, inputs and `GESSO_MODE` valid | Measuring | `GESSO VERDICT: MEASURING` as the first line | Invalid arguments, including `--mode`, `--explain` or an invalid pool size, give usage error after the MEASURING line, exit 64, no final verdict, no report, no bundle, outputs `verdict` empty, `exit-code` 64, `json-report` empty, `bundle` empty |
| Measuring | OS and architecture measured | Non-Linux operating system or non-x86-64 architecture | Unsupported host | UNSUPPORTED HOST, exit 1, supported scope stated, JSON report and bundle written | None, plain statement. An unsupported Linux distribution is not this state; it is a blocking FAIL closing NOT READY |
| Measuring | Checks complete | CI, fixable blocking FAIL present | Fixing, then re-measuring | Authorised fix rows, then re-measured check rows | Fix failure or a check still failing on re-measurement gives NOT READY, exit 1, diagnosis naming the fix, and no install |
| Measuring | Checks complete | Blocking FAIL present with no authorised CI fix, or any blocking FAIL on a real host including under `--apply`, or an unsupported Linux distribution | Failure with diagnosis | Report-only commands, NOT READY, exit 1, no install | User acts and reruns |
| Measuring | Checks complete, after authorised CI fixes and re-measurement where they applied | Blocking pass, real host default, no healthy install | Report-only stop | INCOMPLETE, exit 2, next action rerun with `--apply` | Rerun with `--apply` |
| Measuring | Checks complete | Blocking pass, healthy existing install, real host default report-only | Already ready | ALREADY READY, exit 0, install untouched, proof not rerun stated | None |
| Measuring | Checks complete, after authorised CI fixes and re-measurement where they applied | Blocking pass, CI or `--apply`, healthy existing install, WARN allowed | Proving against the existing install, never reinstalling | Existing install stated as healthy and untouched, proof rows, no download or install stage | Both read-backs give READY or READY WITH WARNINGS, exit 0. Proof incomplete gives PARTIAL, exit 3. Never ALREADY READY in this state |
| Measuring | Checks complete, after authorised CI fixes and re-measurement where they applied | Blocking pass, CI or `--apply`, no healthy install, WARN allowed | Installing | Install stage lines. Fixes have already been applied and re-measured before this state, never after it | Install failure gives diagnosis naming the stage |
| Installing, or healthy existing install confirmed | Cluster healthy | Nodes serving and alive, newly installed or pre-existing and never reinstalled over | Proving | Machine proof rows, phase polled every 2 seconds | Install failure or 600 second bound gives NOT READY or INCOMPLETE by stage, with bundle |
| Proving | Both read-backs match | Page content exact on both paths | Success verdict | READY, or READY WITH WARNINGS if any WARN, exit 0 | None |
| Proving | One read-back matches, or proof incomplete, or 120 second bound hit | Installed healthy already known | Partial success | PARTIAL, exit 3, each read-back result stated, never READY | Rerun re-measures and re-proves |
| Any running state | First Ctrl-C, cancellation signal, timeout, handled by the interrupt handler | Before installed healthy is known | Incomplete | INCOMPLETE, exit 2, stage reached and what is safe, final JSON report and bundle written by the handler | Rerun re-measures. Second Ctrl-C or a hard cancel is a best-effort exception: the process may end before the handler writes, and the last stage-boundary report and bundle stand |
| Proving | Interruption or cancellation through the handler | Installed healthy already known, including a healthy existing install | Partial success | PARTIAL, exit 3, interruption named, final JSON report and bundle written by the handler | Rerun re-measures. Second Ctrl-C or a hard cancel is a best-effort exception leaving the last stage-boundary files |
| Initial | Permission denied | Sudo or KVM unavailable | Failure with diagnosis | Fault named, exact next action, NOT READY, exit 1 | User fixes permission and reruns |
| Installing | Download fails after bounded retries | Network unavailable or checksum mismatch | Offline or integrity failure | Exact URL and error, NOT READY, exit 1, bundle kept | Rerun when network returns or release is corrected |

Reachable states in full: initial, measuring, check passed, check failed, check warning, fixing then re-measuring in CI, installing, proving against a new or a healthy existing install, success verdict, success with warnings, partial success, failure with diagnosis, incomplete after interruption or timeout, permission denied, unsupported host, offline or download failure, already ready in report-only mode only, report-only fix available, usage error. Empty, populated and selected do not apply and are not faked.

## 5. Data model and contracts

### Check and fault catalogue

This is the actual catalogue. Every check shows measured value, required value and status word. A blocking FAIL stops install, with one sequenced exception: in CI, a fixable blocking FAIL is fixed under its authorised CI authority and then re-measured, and install proceeds only if every blocking check passes on re-measurement, otherwise the run closes NOT READY with no install. WARN is non-blocking and never stops CI or `--apply`. Fix authority states who may change the host: CI automatic means Gesso applies the fix in ephemeral CI only, after measurement and before re-measurement, report-only means Gesso prints the exact command and the user runs it, and `--apply` never applies a fix to a blocking failure on a real host. The diagnosis column is the fault name the report and README use. The verdict column settles the unsupported mapping: a non-Linux operating system or a non-x86-64 architecture closes UNSUPPORTED HOST, while an unsupported Linux distribution is a blocking FAIL closing NOT READY with the Unsupported distribution diagnosis. UNSUPPORTED HOST is still a measuring run: MEASURING prints first and the JSON report and bundle are written with the measured operating system and architecture and the checks that were not run recorded as not run.

| Check | Required | Fix authority | Report-only command or next action | Diagnosis | Verdict on FAIL |
|---|---|---|---|---|---|
| Operating system | Linux, measured from the operating system identity before distribution checks | None | Use a Linux host or runner. Supported scope stated in the report | Unsupported operating system | UNSUPPORTED HOST |
| Distribution | Linux distribution providing the kernel, glibc and systemd below. Proven target Ubuntu 26.04. Measured from `/etc/os-release` on Linux only | None | Verify with `cat /etc/os-release`. Use a distribution that meets the rows below | Unsupported distribution | NOT READY |
| Architecture | x86-64, measured `uname -m` returns `x86_64` on Linux, or the platform architecture value elsewhere | None | Verify with `uname -m` on Linux. Use an x86-64 host or runner | Unsupported architecture | UNSUPPORTED HOST |
| Kernel | 6.17 or later | Report-only | Upgrade the kernel through the distribution packages and reboot, then verify with `uname -r` | Kernel too old | NOT READY |
| glibc | 2.34 or later | Report-only | Upgrade the distribution release, then verify with `ldd --version` | glibc too old | NOT READY |
| systemd | systemd running as init and `systemctl` answering | Report-only | Boot the host with systemd as init, then verify with `ps -p 1 -o comm=` | systemd not running | NOT READY |
| KVM present | `/dev/kvm` exists | Report-only | Enable virtualisation in firmware or the hypervisor, then `sudo modprobe kvm_intel` or `sudo modprobe kvm_amd` | KVM device missing | NOT READY |
| KVM access | The run user can read and write `/dev/kvm` | CI automatic. Report-only on a real host | `sudo usermod -aG kvm "$USER"`, then sign in again and rerun | KVM access denied | NOT READY |
| Sudo | Passwordless sudo for the run user, `sudo -n true` succeeds | Report-only | An administrator grants passwordless sudo to the run user, then verify with `sudo -n true` | Passwordless sudo unavailable | NOT READY |
| RAM | At least 2 GiB. WARN below 4 GiB, FAIL below 2 GiB | None | Add memory or choose a larger runner. Verify with `free -h`. RAM is measured separately from disk and never sizes the pool | Memory below minimum, or low memory warning | NOT READY |
| Disk free | Free space at least pool size plus 24 GiB. Automatic pool sizing fails when free space is below 26 GiB | CI automatic cleanup within predeclared authority. Report-only on a real host | Free space yourself or choose a smaller `--pool-size-gib`, then verify with `df -h .`. Gesso deletes nothing on a real host | Disk below pool plus reserve | NOT READY |
| Ethernet and address | At least one Ethernet interface carrying the address the cluster will use | Report-only | Configure the Ethernet interface and address, then verify with `ip -brief address` | Ethernet address missing | NOT READY |
| HTTPS release | The virtax release endpoint named in the report reachable over HTTPS with a valid certificate | None | Restore outbound HTTPS or proxy access to the release host named in the report, then rerun | Release unreachable over HTTPS | NOT READY |
| Required tools | `curl`, `tar` and `ssh` each present, measured separately | CI automatic if missing. Report-only on a real host | `sudo apt-get update && sudo apt-get install -y curl tar openssh-client`, or the distribution equivalent | Required tool missing, naming the tool | NOT READY |
| Existing install | Absent, or present and healthy with nodes serving and alive | None. A healthy install is never reinstalled over in any mode | An unhealthy existing install is diagnosed in place. Gesso does not repair or reinstall over it on that run. A healthy existing install in CI or under `--apply` is proved against and closes READY, READY WITH WARNINGS or PARTIAL. In report-only mode it closes ALREADY READY with proof not rerun | Existing install unhealthy | NOT READY when unhealthy. Healthy is not a FAIL: READY, READY WITH WARNINGS or PARTIAL after proof in CI or under `--apply`, ALREADY READY report-only |

Pool sizing: `pool-size-gib` 0 means automatic, sized as clamp(floor(free - 24), 2, 8) GiB, where free is measured free disk space in GiB. Free space below 26 GiB fails the disk check under automatic sizing, because the smallest pool is 2 GiB and the reserve headroom is 24 GiB. An explicit pool size must be an integer of at least 2 GiB: 1, a negative value, a fractional value or a non-numeric value is a usage error with exit 64 before measuring, for the action input and the CLI flag alike, and 0 is the only value below 2 that is accepted, as the automatic spelling. An explicit pool size must still satisfy free space at least pool plus 24 GiB. A healthy existing install is never resized to a newly requested pool size, because it is never reinstalled over. RAM and disk are distinct measurements with distinct rows, units and diagnoses: RAM gates whether virtax can run, disk gates pool size and the worker reserve, and neither value is ever substituted for the other.

Checksum rule: the installer and release artefacts are verified against SHA256SUMS fetched from the same release over HTTPS. A missing SHA256SUMS entry or a digest mismatch is a blocking failure, nothing from that download is executed, and the diagnosis names the artefact. Same-release checksums prove integrity against corruption and partial download, and the report does not claim more than that.

### Action inputs, CLI flags and Action outputs

One contract with two deliberate spelling exceptions, `mode` and `explain`, stated in the table. Every other composite action input maps to the CLI flag of the same name with the same default and validation. Invalid values are usage errors with exit 64 after the MEASURING line and before measuring: no final verdict, no JSON report and no bundle.

| Action input | CLI spelling | Default | Meaning |
|---|---|---|---|
| `mode` | No CLI flag. The composite action passes the input to the CLI through the internal environment variable `GESSO_MODE`, which it sets itself. `--mode` is an invalid flag and a usage error | `auto` | `auto`, or `GESSO_MODE` unset on a direct CLI run, auto-detects CI against real host. `ci` and `real-host` force the mode through `GESSO_MODE`. Any other value is a usage error |
| `apply` | `--apply` | `false` | Real host only: install and prove, or prove against a healthy existing install without reinstalling, after blocking checks pass. CI is automatic regardless |
| `pool-size-gib` | `--pool-size-gib` | `0` | 0 means automatic pool sizing by the formula above. An explicit value must be an integer of at least 2, otherwise usage error exit 64 before measuring |
| `workload-image` | `--workload-image` | empty | Empty means the busybox proof default. A named image is the optional workload |
| `json-report` | `--json-report` | `gesso-report.json` | Path the JSON report is written to on every measuring run, including UNSUPPORTED HOST, and refreshed at each stage boundary and by the interrupt handler |
| `bundle` | `--bundle` | `gesso-bundle.tar.gz` | Path the sanitised bundle is written to on every measuring run, including UNSUPPORTED HOST, and refreshed at each stage boundary and by the interrupt handler |
| `explain` | `--no-explain` only. There is no positive `--explain` flag, and passing one is a usage error. The composite action passes `--no-explain` when the input is `false` and passes nothing when it is `true` | `true` | Optional local model explanation under a diagnosis. Rules decide regardless |
| `timeout-seconds` | `--timeout-seconds` | `600` | Install stage bound in seconds |

Action outputs use these literal keys and no others for the verdict contract: `verdict`, `exit-code`, `json-report` and `bundle`. On a measuring run, `verdict` is the exact closing verdict word, `exit-code` is the process exit code as a number matching the verdict map, and `json-report` and `bundle` are the configured paths of the files written. On a usage error the composite action still writes the outputs before exiting with the CLI code: `verdict` empty, `exit-code` 64, `json-report` empty and `bundle` empty, because no verdict was claimed and no files were written, and stale files from an earlier run are never claimed. The workflow uploads the JSON report and the bundle as artefacts with an always-run upload step, `if: always()`, using the configured `json-report` and `bundle` paths and `if-no-files-found: ignore`, so failure, PARTIAL, INCOMPLETE, UNSUPPORTED HOST and cancellation outcomes keep their evidence, and a usage error or a hard cancel with no files present never fails the upload step or masks the verdict. Bundle production is not failure-only: the sanitised bundle is always produced on a measuring run, success included, and refreshed at each stage boundary and by the interrupt handler, so support evidence exists before anyone knows it will be needed. Stage boundaries for those writes are completion of measurement, including an unsupported host determination, completion of authorised CI fixes and re-measurement, install completion or healthy existing install determination, proof completion, and the closing verdict. A second Ctrl-C or a hard cancel that prevents the handler running is the stated best-effort exception: the last stage-boundary files are what the upload step finds, or no files, which `if-no-files-found: ignore` accepts, and the Action outputs may remain unset because no closing verdict was reached.

### Entities

| Entity / value | Fields and types | Source | Validation / units | Sensitive? | Freshness / retention |
|---|---|---|---|---|---|
| Check definition | id string, name string, required value with unit, blocking or warning, fix authority, report-only command where applicable, diagnosis name | Gesso code, required values from virtax documentation | Required values reviewed against documentation at build | No | Versioned with the code |
| Check result | check id, measured value with unit, required value, status PASS, FAIL, WARN or INFO, evidence note | Host measurement | Measured against required, units stated, schema validated | No, measurements and versions only | One run, kept in report |
| Fix record | check id, measured value before the fix, action taken or command printed, authority basis CI automatic or report-only, re-measured value after a CI fix, outcome | CLI core | Authority rule enforced before any host change | No | One run, kept in report |
| Install record | virtax version, pool size and how it was sized, node health, stage outcomes, checksum verification result | Installer output and cluster API | Health re-measured, operator key masked at capture | Operator API key is sensitive and is never recorded | One run. Cluster state stays in `.virtax-state/` on the host |
| Machine proof record | machine name, image used, phase, exec hostname and kernel, page content written, machine address read-back result, machine-origin read-back result | virtax API and machine exec | Both read-backs must match the written content for READY. Each result recorded separately | No | One run, kept in report |
| Diagnosis | fault id, fault name, evidence check ids, next action, optional model explanation | Rules engine, optional local model | Rules decide the fault, model text validated and labelled as explanation | No | One run, kept in report |
| Verdict | verdict word READY, READY WITH WARNINGS, PARTIAL, NOT READY, INCOMPLETE, ALREADY READY or UNSUPPORTED HOST, exit status, stage reached, resolved mode and how it was resolved through `GESSO_MODE` or auto-detection, and apply state | Derived from check, install and proof outcomes | Exit status must match the verdict map in section 3 | No | One run, opening and closing lines |
| JSON report | schema version, run metadata, inputs as resolved including resolved mode, check results including checks not run on an unsupported host, fix records with re-measured values, install record including a healthy existing install proved without reinstall, proof record, diagnosis, verdict | CLI core | Schema validated before writing, secrets excluded by construction and by test | No secrets by rule and by test | Written or refreshed at each stage boundary and by the interrupt handler on every measuring run including UNSUPPORTED HOST, never on a usage error, user keeps it |
| Sanitised log bundle | selected logs with secrets removed, plus the JSON report | Host and cluster logs | Sanitisation tested, operator keys and secrets excluded | Must contain nothing sensitive | Written or refreshed at each stage boundary and by the interrupt handler on every measuring run including UNSUPPORTED HOST, never on a usage error, user keeps it |
| Action inputs and outputs | inputs per the table above, `mode` carried to the CLI only as the internal `GESSO_MODE` environment variable set by the composite action, outputs under the literal keys `verdict`, `exit-code`, `json-report` and `bundle` | Workflow caller, composite action and CLI core | Inputs validated, outputs mirror the verdict, usage error outputs are `verdict` empty, `exit-code` 64, `json-report` empty and `bundle` empty | No secrets in inputs or outputs, `GESSO_MODE` carries a mode word only | One job |

### Requests and mutations

| Operation | Request shape | Response shape | Loading / empty | Error mapping | Retry / idempotency |
|---|---|---|---|---|---|
| Measure host | Local system reads per the catalogue | Check results | Stage progress lines | Unreadable value is a failed check with evidence, never a guess | Rerun re-measures |
| Apply fix in CI | Local commands within predeclared authority for a fixable blocking FAIL, disk cleanup, KVM access, required tools, applied after measurement and before any install decision | Fix records with before and after measured values, then re-measured check results | Stage progress, re-measurement rows | Fix failure, or the check still failing on re-measurement, closes NOT READY with diagnosis and no install | Idempotent, safe to rerun. Install only if every blocking check passes on re-measurement |
| Download installer | HTTPS fetch, SHA256SUMS from the same release over HTTPS, digest verified before execution | Installer files | 30 seconds per attempt, 3 retries waiting 2, 5 and 10 seconds | Offline or checksum diagnosis with exact URL and error, NOT READY, exit 1 | Bounded retries, then stop |
| Install virtax | Official installer with adapted single-node configuration, pool size set for the host, only after blocking checks pass, in CI after authorised fixes and re-measurement. Skipped entirely when a healthy existing install is found | Cluster health, node list, or the re-measured health of the existing install | Named stage lines, elapsed seconds on a TTY, 600 second default bound | Install failure gives diagnosis and bundle. Bound hit before healthy gives INCOMPLETE, exit 2 | A healthy existing install is never reinstalled over: in CI or under `--apply` proof runs against it, in report-only mode the run closes ALREADY READY with proof not rerun |
| Create proof machine | virtax API, busybox image by default, optional workload image when named | Machine phase transitions | Polled every 2 seconds inside a 120 second bound | Timeout or boot failure after a healthy install is PARTIAL, exit 3, with last observed phase | Fresh machine per run in CI |
| Prove serving | Write page inside machine on the new or healthy existing install, allocate port, read back by machine address and by machine-origin traffic | Served content from each path, recorded separately | Bounded waiting inside the same 120 seconds | One match is PARTIAL. Zero matches after a healthy install is PARTIAL. Mismatch is never PASS | Rerun re-proves from fresh measurement |
| Explain diagnosis | Local model on localhost, fault and evidence as input, only when explanation is enabled, meaning `explain` true in the action or no `--no-explain` on the CLI, and a diagnosis exists. There is no `--explain` flag | Short explanation text, schema validated, 5 second bound | Optional, never blocks | Absent, slow or invalid model output falls back to deterministic explanation | No retry needed, verdict unaffected |

No pagination, no caching of measurements, no optimistic updates, no event subscriptions beyond polling machine phase with a bound. Malformed data, including model output and API responses, is validated and mapped to a named failure, never rendered as fact. Sample data is labelled sample wherever it appears.

Exit codes are fixed by the verdict map in section 3 and documented in the README exactly as implemented: 0 ready, ready with warnings or already ready, 1 fail including unsupported host, 2 incomplete, 3 partial, 64 usage. They are tested against the map, not chosen during build. The `exit-code` Action output carries the same number, and on a usage error the outputs are `verdict` empty, `exit-code` 64, `json-report` empty and `bundle` empty.

## 6. Integrations, permissions, and privacy

| Integration | Purpose | Data sent/received | Auth / permission | Failure behaviour | Selected tool / source |
|---|---|---|---|---|---|
| virtax installer and cluster API | Install single node, create and exec in machines, allocate ports | Configuration in, health, phase and exec results out. Operator API key generated locally by the installer | Local key in `.virtax-state/`, masked in logs, never recorded or bundled | Diagnosis with bundle always kept, PARTIAL on proof timeout after a healthy install | virtax SDK 0.1.25 Apache-2.0, installer from virtax documentation, SHA256SUMS verification from the same release over HTTPS |
| GitHub Actions | Run the composite action in the caller's job, log groups, artefacts, concurrency | Workflow inputs in, with `mode` passed to the CLI only as the internal `GESSO_MODE` environment variable set by the composite action, outputs `verdict`, `exit-code`, `json-report` and `bundle` out, report artefacts out through an always-run upload step with `if-no-files-found: ignore` | Least privilege workflow permissions, contents read for test workflows, Pages permission only on the publishing workflow | Cancellation through the handler gives INCOMPLETE, or PARTIAL during proof after a healthy install, with final report and bundle written by the handler. A hard cancel is a best-effort exception leaving the last stage-boundary files, and `if-no-files-found: ignore` keeps a missing file from failing the upload. Rerun re-measures | Composite action, `runs.using: composite`, building inside the job as section 7 states |
| GitHub repository and Pages | Source, README, proof page hosting once public | Static files only | Paul's account, commits as psycho x. under `dr4ken-soul` | Page unpublished while private, screenshot-checked locally | GitHub CLI already approved by Paul |
| Optional local model | Diagnosis explanation only | Fault and evidence to localhost, explanation text back, 5 second bound | No account, no key, no network beyond localhost | Absent, slow or invalid output falls back to deterministic explanation, verdict unaffected | Ollama local, qwen2.5-coder:1.5b Apache-2.0, free, no signup, only where already available or provisioned for the job |
| Optional workload image | Proof machine image instead of the busybox default | Image name in, machine phase and read-backs out | Caller's image, caller's registry access | Pull, boot or serving failure after a healthy install is PARTIAL with the image named | virtax machine creation, image named by input or flag |
| Host operating system | Measurement and, in CI, fixes within authority | System values read, predeclared cleanup, KVM access and required tools in CI only | Sudo where the host grants it, permission denied is a named diagnosis | Report-only with exact commands on a real host, including under `--apply` for blocking failures | Node built-ins, child_process, fs |

- **User data collected:** check measurements, versions and sanitised logs, kept locally or as workflow artefacts. Nothing is sent anywhere. No telemetry, no analytics.
- **Sensitive data and handling:** operator API keys and secrets are excluded from logs, JSON report, bundle and repository by construction and by test. `.virtax-state/` is gitignored and stays on the host.
- **Persistence and deletion:** report files belong to the user. CI runners are discarded at job end. Nothing is stored by Gesso beyond files the user keeps.
- **Permission request timing and explanation:** sudo and KVM needs are named by the check that requires them, with the exact next action. No silent privilege use on a real host.
- **External navigation / deep links:** README and proof page link to virtax, the hackathon and the proven run. Ordinary links, no tracking parameters.
- **Secrets handling:** no secrets in source, workflow files, reports or bundles. Workflow permissions least privilege. Dependencies pinned exact with a lockfile, audit before hand-in.
- **Security/privacy source reviewed:** virtax one-server documentation and GitHub Actions and Pages documentation, checked 2026-12-28.

No payment, account, hosted AI service or third-party data service is part of this product. The only model is optional, local and explanatory. The only optional workload is an image the caller names.

## 7. Component and code organisation

The composite action installs and builds inside the caller's job: it runs `npm ci` against the committed lockfile, then the TypeScript build, then the built CLI, all inside the action. It sets the internal `GESSO_MODE` environment variable from the `mode` input for the CLI invocation, passes `--no-explain` only when the `explain` input is `false` and no explain flag otherwise, passes the remaining inputs as their same-name CLI flags, writes the literal outputs `verdict`, `exit-code`, `json-report` and `bundle` from the CLI result before exiting with the CLI exit code, and on a usage error writes `verdict` empty, `exit-code` 64, `json-report` empty and `bundle` empty. The CLI itself has no `--mode` flag and no positive `--explain` flag, and reads mode from `GESSO_MODE`, auto-detecting CI when it is unset or `auto`. No `dist` output is committed to the repository, and no prebuilt artefact is trusted. Build output exists only in the job workspace and is discarded with the runner. The proof page script is committed source at `site/app.js`, not build output.

```text
gesso/
├── action.yml                  composite action definition, npm ci and build inside, sets GESSO_MODE, writes literal outputs
├── package.json                exact pinned dependencies, lockfile committed
├── src/
│   ├── cli.ts                  argument parsing with no --mode and no --explain flag, GESSO_MODE reading and CI auto-detection, usage errors exit 64, interrupt handler, entry point
│   ├── checks/                 one module per catalogue check, definition plus measurement
│   ├── fixes.ts                fix authority rules and fix execution
│   ├── install.ts              download, checksum, installer orchestration, health re-measurement
│   ├── proof.ts                machine creation, page write, both read-back paths
│   ├── diagnosis.ts            rules engine and deterministic explanations
│   ├── model.ts                optional local model client, 5 second bound, fallback
│   ├── report.ts               terminal ledger rendering and verdict bookends
│   ├── json-report.ts          schema, validation, writing at each stage boundary and in the interrupt handler
│   ├── bundle.ts               sanitised log bundle, always produced on a measuring run, refreshed at each stage boundary and in the interrupt handler
│   └── exit-codes.ts           verdict to exit status mapping, single source
├── site/
│   ├── index.html              proof page, one static file
│   ├── app.js                  disclosure and copy behaviour, committed source
│   ├── styles.css              design tokens and ledger styles
│   ├── fonts/                  self-hosted Inter and IBM Plex Mono woff2
│   └── assets/                 real captures, wordmark, favicon
├── test/                       unit tests against a fake virtax API
├── .github/workflows/          CI proof workflow, Pages publishing workflow
├── README.md
└── LICENCE                     MIT
```

| Module / component | Responsibility | Inputs / outputs | State owner | Reuse boundary |
|---|---|---|---|---|
| CLI entry | Parse arguments, read `GESSO_MODE` and auto-detect CI when it is unset or `auto`, validate the pool size, run the measure, fix, re-measure, install or existing-install proof sequence, own the interrupt handler | Arguments and `GESSO_MODE` in, verdict, exit status and stage-boundary report and bundle writes out. No `--mode` flag, no `--explain` flag, `--no-explain` only | Run state | Shared by command and composite action |
| Checks | Define required values, measure the host per the catalogue | Host reads in, check results out | One run | Each check independent, generic for Linux hosts |
| Fixes | Enforce fix authority, apply authorised CI fixes for fixable blocking FAILs then trigger re-measurement, print report-only commands elsewhere | Check results in, fix records with before and after values and re-measured results out | One run | Authority rule in one place |
| Install | Download with checksum verification, adapt single-node configuration, run installer, re-measure health. Skipped when a healthy existing install is found | Host facts in, install record out | Cluster on the host | Healthy existing install detection here, never reinstall, proof against the existing install in CI or under `--apply` |
| Proof | Create machine, write page, read back by both approved paths | Cluster API in, proof record out | One run | Busybox default, optional workload image |
| Diagnosis | Map failing checks to faults and next actions | Check results in, diagnosis out | One run | Rules decide, model only explains |
| Report rendering | Ledger rows, verdict bookends, ANSI tokens, column degradation, symbol and word status | Run records in, terminal text out | One run | Same records feed JSON report |
| JSON report and bundle | Schema validation, secret exclusion, file writing at each stage boundary and in the interrupt handler on every measuring run including UNSUPPORTED HOST, never on a usage error | Run records in, files out | User files | Sanitisation tested in one place |
| Proof page | Static evidence presentation, disclosure and copy in `site/app.js` | Real captures and values in, HTML out | Page view | Tokens from the companion specification, no framework |

- **Existing components/tokens to preserve:** none. Tokens are defined in the companion specification, including hover and disabled tokens, which this blueprint references and does not redefine.
- **New reusable components:** ledger row and verdict line in terminal form, evidence block, status chip and disclosure on the proof page. Reuse is real across the three evidence blocks and every check row.
- **Status chips:** yes, the proof page uses status chips for PASS, FAIL, WARN and INFO beside the status word. Chips are the only pill-shaped element. The terminal uses bracket symbols with words instead, per section 8.
- **Icons:** hand-authored inline SVG drawn for Gesso, set covering check, cross, warning, info, arrow, external link, copy and chevron. No icon library, no icon font, and every icon sits beside a visible text label.
- **Backgrounds:** none anywhere. The terminal uses the reader's terminal surface, the README uses GitHub rendering, and proof page sections use solid surface tokens from the companion specification. No gradient, photographic, textured or video background in any section.
- **Canvas/WebGL/media lifecycle owner:** none. No canvas, no WebGL, no 3D.
- **Form and validation owner:** CLI argument, action input and configuration validation with zod. JSON report and model output validation with zod.
- **Error boundary / global recovery owner:** CLI entry maps every failure to a verdict, a diagnosis where one exists, and a matching exit status, and its interrupt handler writes the final JSON report and bundle on a handled interruption. A second Ctrl-C or hard cancel is a best-effort exception leaving the last stage-boundary files. No unhandled path prints a stack trace as the verdict.

## 8. Platform, accessibility, and responsive behaviour

| Platform / viewport | Layout or behaviour change | Navigation / safe area | Input differences | Special fallback |
|---|---|---|---|---|
| GitHub Actions `ubuntu-26.04` runner | Proven target, 4 CPU and 16 GB on public, 2 CPU and 8 GB on private during build | Log groups, verdict outside collapsed groups | Push or manual dispatch | Fresh machine every job, six hour cap |
| Real Linux x86-64 host | Report-only by default closing ALREADY READY on a healthy existing install with proof not rerun, `--apply` installs and proves or proves against a healthy existing install without reinstalling, after blocking pass | Terminal only | Keyboard, Ctrl-C | Exact commands printed, nothing changed without consent |
| macOS, Windows or non-x86-64 host | MEASURING printed first, then UNSUPPORTED HOST verdict with supported scope, exit 1, JSON report and bundle written | Terminal only | Keyboard | Plain statement, no install attempted. An unsupported Linux distribution instead closes NOT READY with its diagnosis |
| Terminal 80 columns | Designed ledger layout | Stage progress lines | Keyboard and log reading | Colour enhancement only |
| Terminal 60 columns | Measured and required stack | Unchanged | Unchanged | Verdict, check names and next action never truncated |
| Non-TTY output, pipes and files | Plain sequential text in stage order, no cursor control, no spinner frames, no colour | Unchanged | Unchanged | Status in symbols and words, ASCII-safe |
| Proof page below 640px | Single column, padding 20px, ledger columns stack, artefact full width | Disclosure of ordinary links | Touch targets at least 44px, keyboard, pinch zoom preserved | Reduced motion removes translation and tint |
| Proof page 640px to 1023px | Single column, padding 32px, content grows toward 1120px maximum | Disclosure of ordinary links | Touch, pointer, keyboard | Same content order and task priority |
| Proof page 1024px and above | Padding 48px, content 1120px maximum, visible top bar links | Visible links, static top bar, not sticky | Pointer, keyboard, hover enhancement only | No hover-only content at any width |
| README on GitHub mobile | Narrow tables, short code blocks | Contents anchors | Touch and keyboard | No image carries information text lacks |
| Demo video | Real recording, three minutes or less | Not applicable | Playback controls are the host's | Captions or transcript, closing verdict poster |

Breakpoints are 640px and 1024px, and only those two, for the proof page. The proof page follows the system light or dark theme preference with no theme toggle in version one. Browser support is evergreen Chrome, Edge, Firefox and Safari, last two major versions of each, minimum viewport 320 CSS px. The README inherits GitHub themes with no colour control and status in words.

Terminal status symbols are always paired with words: `[ok] PASS`, `[x] FAIL`, `[!] WARN`, `[i] INFO`. Symbols alone never carry meaning, so ASCII-only logs, monochrome terminals and screen readers lose nothing. Colour is enhancement only, on a TTY only, and `NO_COLOR` and `TERM=dumb` are respected by switching colour off. Colour is also off whenever output is not a TTY, and non-TTY output is sequential plain lines in stage order from the opening measuring line to the closing final verdict.

- **Semantic structure and accessible names:** header, nav, main, sections with headings, figure with caption, ordered pipeline list, tables with header cells, visible text labels for Copy and Menu.
- **Focus entry/return and visible focus:** disclosure focus moves into the panel on open and returns to the control on close. Escape, the visible close control and outside press all close it. 2px focus ring with 2px offset, instant, both themes.
- **Screen-reader announcements:** status in words, alt text stating verdict and key measured values, copy confirmation and copy failure as visible text, JSON report as machine-readable alternative.
- **Keyboard behaviour:** full keyboard path on every surface, Ctrl-C interruption contract in the terminal.
- **Contrast and non-colour cues:** WCAG 2.2 AA on web surfaces, ratios stated in the companion specification and checked on rendered pairs, including hover, focus and disabled pairs against its hover and disabled tokens. Status never colour alone anywhere.
- **Touch:** links and controls at least 44px in their smallest dimension, spaced from the 4px scale, no hover-only actions.
- **Text scaling / zoom:** pinch zoom preserved, reflow at enlarged text, terminal columns degrade without truncation.
- **Reduced-motion equivalent:** disclosure and tint movement removed, state changes instant and complete, terminal elapsed indicator off.
- **Captions / transcript / non-visual equivalent:** demo video captions or transcript, pipeline text alternative, capture alt text.
- **Platform guidance checked:** WCAG 2.2, GitHub Actions and Pages documentation, virtax one-server documentation, all checked 2026-12-28. Compliance is tested, not claimed from a checklist.

## 9. Visual and motion linkage

- **Identity fingerprint:** verdict first, evidence second, diagnosis third, next action last. Single-column ledger, monospace measurements, real run output as the only material, stillness by default. Dials 4, 2 and 7 govern variance, motion and density on every surface.
- **Signature interaction / scene:** one command or one workflow step, opening `GESSO VERDICT: MEASURING`, staged ledger progress, closing final verdict with matching exit status, rerun path from every failure.
- **Shared selection/state contract:** one run's measurements drive ledger rows, verdict, exit status, JSON report, bundle and Action outputs together. Stale results never overwrite newer verdicts.
- **Motion system owner and cleanup:** native CSS on the proof page, named stage lines in the terminal. No loops, observers or animation frames to clean up. Reduced-motion behaviour is defined in the companion specification.
- **Exact component and style definitions:** the companion specification owns tokens, including hover and disabled tokens, the z-index map and element details. This blueprint references those definitions by role and redefines none of them.
- **Visual assets and provenance:** the companion specification owns the asset table. Real captures or labelled sample, wordmark, favicon and icons hand-authored as inline SVG where they are icons, backgrounds none, no stock, no generated imagery, no device mockups.
- **Theme:** proof page follows the system theme, light or dark, with no toggle. Terminal colour follows `NO_COLOR`, `TERM=dumb` and TTY detection. README follows GitHub.

## 10. Dependencies, tools, and install plan

All items below were approved by Paul on 2026-12-28 as part of Gate 9. The document set is approved and written, and implementation is held, so no product dependency is installed anywhere yet: there is no entry repository to install into. Install scope below states where each item will be installed once Paul authorises implementation, and nothing is installed globally on a user's host. Several items were already installed and run during ideation verification in the working environment. That verification is evidence, not product implementation, and it does not count as installing the product. Versions and licences were checked against the npm registry and primary documentation on 2026-12-28.

Dependency replacement rule: no approved dependency or tool is replaced, substituted or dropped without Paul's approval of that exact replacement. A blocked or unavailable dependency is reported to Paul with options, never swapped silently, and the capability is not dropped while waiting.

| Tool/package | Category | Task it enables | Why current stack is insufficient | Version / licence | Install scope | Files changed / auth / cost |
|---|---|---|---|---|---|---|
| TypeScript on Node 24, npm | Runtime and language | CLI, composite action steps, proof page script | Shell report logic and JSON schema handling are fragile, virtax SDK is TypeScript | Node 24, TypeScript 7.1.2 Apache-2.0 development dependency | Entry repository only, lockfile committed, exact pins. In CI, `npm ci` inside the action installs into the job workspace | Repository files only, no auth, free |
| virtax SDK | Runtime dependency | Cluster API, machine capture, exec, ports, guest service | No built-in way to drive virtax from Node | 0.1.25 Apache-2.0 | Entry repository dependency, pinned exact, installed by `npm ci` in the action or by the user in a local clone | No auth beyond local cluster key, free |
| zod | Runtime dependency | Input, JSON report schema and model output validation | Hand validation of schemas and model text is error prone | 4.6.7 MIT | Entry repository dependency, pinned exact | Free |
| citty | Runtime dependency | CLI argument parsing, usage errors exit 64 | Hand parsing invites edge case bugs | 0.2.2 MIT | Entry repository dependency, pinned exact | Free |
| tar | Runtime dependency | Sanitised log bundle on every measuring run, refreshed at stage boundaries | No built-in archive writer with the needed control | 8.2.3 BlueOak-1.0.0 | Entry repository dependency, pinned exact | Free |
| Node built-ins | Runtime | fetch for local model, crypto for SHA256SUMS verification, fs, child_process, built-in test runner | Sufficient, no dependency needed | Node 24 | None | Free |
| Inter and IBM Plex Mono | Fonts | Proof page display, reading, data and code type | System faces give the weakest identity | SIL OFL 1.1 | Self-hosted woff2 in the repository, no CDN | Free, no tracking |
| GitHub CLI | CLI, already approved | Repository creation after authorisation, workflow pushes, run logs | Workflow files cannot be pushed through the app integration | Already signed in as Paul with repo and workflow scopes | Working machine only, never a product dependency | Token revocable in GitHub Settings, free |
| Ollama plus qwen2.5-coder:1.5b | Optional local service | Diagnosis explanation only, 5 second bound | Deterministic text alone is plainer, model adds explanation without deciding | Apache-2.0, 986MB model | Only where already available on the host or provisioned for a runner job. Never required, never installed by Gesso on a real host | No signup, no card, no secret, free. Optional and offline-safe |
| GitHub Pages | Hosting | Proof page publication once the repository is public | A repository file alone is harder for judges to open | Free for public repositories, static only | Publishing workflow with Pages permission only | No new account, free |

Not selected, and staying uninstalled: web frameworks, utility CSS frameworks, animation libraries, icon libraries, test frameworks, linters beyond strict TypeScript, agent skills, MCP servers, component registries, research services, analytics, paid or authenticated services of any kind, 3D runtimes, video rendering pipelines. Screenshot QA uses existing browser capability.

## 11. Loading, failure, and lifecycle

| Resource / operation | Loading behaviour | Timeout / error | Fallback | Retry / cleanup |
|---|---|---|---|---|
| Host measurement | Opening measuring line, rows as checks complete, report and bundle refreshed at the measurement stage boundary | Unreadable value fails that check with evidence. Non-Linux or non-x86-64 closes UNSUPPORTED HOST with report and bundle written. An unsupported Linux distribution closes NOT READY | Diagnosis names the check | Rerun re-measures |
| Installer download | Named stage line, elapsed seconds on a TTY | 30 seconds per attempt, 3 retries waiting 2, 5 and 10 seconds, then offline diagnosis with exact URL and error. Checksum mismatch against same-release SHA256SUMS stops before execution | NOT READY verdict, exit 1, bundle kept | Rerun |
| virtax install | Named stage lines, long output in log groups, report and bundle refreshed at the install stage boundary | 600 second default bound from `timeout-seconds`. Install failure gives diagnosis and bundle. In CI, install starts only after authorised fixes and re-measurement leave every blocking check passing | A healthy existing install is never reinstalled over: CI and `--apply` prove against it for READY, READY WITH WARNINGS or PARTIAL, report-only closes ALREADY READY with proof not rerun | Rerun |
| Machine boot and proof | Phase polled every 2 seconds, each read-back reported separately | 120 second bound. Timeout, boot failure or one matching read-back after a healthy install is PARTIAL, exit 3 | No success claimed on partial proof, never READY | Rerun with a fresh machine in CI |
| Optional workload image | Image named in proof rows while pulling and booting | Inside the same 120 second proof bound | PARTIAL after a healthy install, image named in diagnosis | Rerun, or rerun with the busybox default |
| Optional local model | Explanation requested only after a diagnosis exists, only when explanation is enabled by `explain` true or the absence of `--no-explain`, there being no `--explain` flag | 5 second bound. Absent, slow or invalid output ignored | Deterministic explanation, verdict unaffected | No retry needed |
| Fonts on proof page | Self-hosted woff2, system fallback stack | Missing font falls back to system sans and ui-monospace | Layout holds without webfonts | None |
| Captures on proof page and README | Static images with alt text | Missing failing capture shows labelled sample excerpt | Sample label in caption and alt text | Replaced by the real capture during build |
| Disclosure and copy feedback | Instant state change, 160ms disclosure motion, Copied label 1600ms, copy failure text on clipboard refusal | Reduced motion removes movement. Copy failure never shows Copied | State change complete without motion, manual selection after copy failure | No loops or observers to clean up |
| Interruption at any stage | First Ctrl-C or cancellation signal runs the interrupt handler, which writes the final JSON report and bundle. Report and bundle are also written or refreshed at each stage boundary | INCOMPLETE, exit 2, before installed healthy is known. PARTIAL, exit 3, during proof after it, including proof against a healthy existing install | Rerun re-measures, partial changes named | Second Ctrl-C exits immediately and a hard cancel may prevent the handler running: best-effort exceptions where the last stage-boundary files stand and the upload step ignores missing files |
| JSON report and bundle | Written or refreshed at each stage boundary, at the closing verdict and by the interrupt handler, on every measuring run including UNSUPPORTED HOST and success, never on a usage error | Write failure is named in the closing verdict next action and never silently dropped. A second Ctrl-C or hard cancel may leave only the last stage-boundary files | Terminal report still stands as the record | Workflow upload step always runs with `if-no-files-found: ignore`, so artefacts survive failure and cancellation and missing files after a usage error or hard cancel never fail the upload or mask the outcome |

## 12. Implementation sequence

Gate 9 is approved and the full document set is written. Nothing in this sequence starts until Paul separately authorises implementation. Repository creation is part of implementation, not part of document approval.

| Order | Milestone | Prerequisite | User-visible result | Dependency/tool needed |
|---|---|---|---|---|
| 1 | Create private repository `dr4ken-soul/gesso`, main branch, MIT licence, gitignore covering `.virtax-state/` | Gate 9 approval, already given, plus explicit implementation authorisation, still held | Empty private entry repository | GitHub CLI as Paul |
| 2 | CLI core: catalogue checks including the operating system and architecture verdict mapping, measurement, ledger rendering with symbol and word status, opening and closing verdicts, exit map including usage 64, input and flag contract with `mode` carried only as internal `GESSO_MODE`, no `--mode` flag, no `--explain` flag and `--no-explain` only, pool formula and explicit integer at least 2 validation, bounds, stage-boundary and interrupt-handler report and bundle writes, unit tests against a fake virtax API. Optional model client with 5 second bound and deterministic fallback tested here, workload image input validated here | Repository | Report logic proven locally without a runner, including PARTIAL, READY WITH WARNINGS, UNSUPPORTED HOST with files written, usage outputs empty with `exit-code` 64, and CI auto-detection when `GESSO_MODE` is unset or `auto` | TypeScript, citty, zod, Node test runner |
| 3 | Fix authority with CI sequencing of measure, authorised fix, re-measure and install only on a blocking pass, download with same-release SHA256SUMS verification, install orchestration skipped for a healthy existing install, machine proof with both read-backs against a new or healthy existing install, optional workload image proof, optional model explanation wired under diagnosis only | CLI core | Full sequence ready for a real runner, one read-back proven to give PARTIAL in tests, a fixable CI blocking FAIL proven to install only after re-measurement passes and to close NOT READY with no install when it still fails, and a healthy existing install proven never reinstalled | virtax SDK, tar for the bundle |
| 4 | Composite action running `npm ci` and the build inside the job with no committed `dist`, setting `GESSO_MODE` from the `mode` input, translating `explain` false to `--no-explain`, writing the literal outputs `verdict`, `exit-code`, `json-report` and `bundle` including the empty usage outputs, CI proof workflow with always-run artefact upload using `if-no-files-found: ignore`, green run on the private runner, `site/app.js` committed as source | Full sequence | Real passing run, real capture, JSON report and bundle artefacts on the green run | GitHub Actions |
| 5 | Deliberately broken host run, disk below reserve, failing capture and diagnosis capture. Partial proof capture if it can be produced honestly | Green run | Evidence spine complete with real excerpts, bundle and report artefacts on the failing run too | GitHub Actions |
| 6 | README in the exact ten-section order, opening artefact, checks and diagnosis reference from the catalogue including the unsupported mapping, JSON report, inputs, flags with no `--mode` and no `--explain`, literal outputs, upload step with `if-no-files-found: ignore`, and exit codes documented, plain closing | Real captures | Judge and self-hoster documentation | None new |
| 7 | Proof page at the 640px and 1024px breakpoints, status chips, hand-authored inline SVG icons, backgrounds none, system theme with no toggle, disclosure focus and close contract, copy success and copy failure, 44px touch targets, screenshot QA at phone and desktop, light and dark, reduced motion | Real captures, README copy settled | Static page ready to publish | Self-hosted fonts, existing browser capability |
| 8 | Demo video, real run recording inside three minutes, captions or transcript | Green and failing runs | Hand-in video | Free recording route, Paul choice of hosting |
| 9 | Repository public, Pages published, judge rerun verified from the public repository, dependency audit | All above | Public entry ready to submit | GitHub Pages |
| 10 | Submission before 2 January 2027 23:59 Lagos, exact details approved by Paul | Public entry | Entry submitted, last submission counts | Submission form |

Local fake-API tests come before runner runs so Actions cycles are integration proof, not trial and error. The optional model and optional workload are linked into milestones 2 and 3 as tested fallbacks and proof variants, never as blockers: the green run in milestone 4 must pass with the model absent and the busybox default, and again with each option exercised where provisioned. A full push to booted machine cycle took about four to five minutes on the proven public runner.

## 13. Acceptance criteria and consistency review

- [ ] Every approved surface and primary flow exists: terminal report, README, proof page, JSON report, sanitised bundle, composite action, demo video.
- [ ] Opening line is exactly `GESSO VERDICT: MEASURING`, closing line is the final verdict with exit status, and non-TTY output is sequential plain text with symbol and word status.
- [ ] Real host default is preflight and report-only, `--apply` installs and proves only after blocking checks pass, and CI is automatic with fixed sequencing: measure, apply authorised fixes for fixable blocking FAILs, re-measure, and install only if every blocking check then passes, otherwise NOT READY with no install.
- [ ] Mode contract holds under test: the `mode` input reaches the CLI only as the internal `GESSO_MODE` environment variable set by the composite action, the CLI has no `--mode` flag, and `GESSO_MODE` unset or `auto` auto-detects CI against real host while `ci` and `real-host` force the mode.
- [ ] Explain contract holds under test: the CLI accepts `--no-explain` only, there is no positive `--explain` flag, `explain` false makes the composite action pass `--no-explain` and `explain` true passes nothing.
- [ ] A healthy existing install is never reinstalled in any mode: CI and `--apply` prove against it and close READY, READY WITH WARNINGS or PARTIAL, and report-only closes ALREADY READY with proof not rerun stated.
- [ ] Unsupported mapping holds under test: non-Linux or non-x86-64 prints MEASURING first, writes the JSON report and bundle, and closes UNSUPPORTED HOST, while an unsupported Linux distribution closes NOT READY with the Unsupported distribution diagnosis.
- [ ] Exit map holds under test: 0 READY, READY WITH WARNINGS and ALREADY READY, 1 NOT READY and UNSUPPORTED HOST, 2 INCOMPLETE, 3 PARTIAL, 64 usage. One read-back is PARTIAL and never READY. WARN never blocks.
- [ ] Bounds hold under test: download 30 seconds with 3 retries waiting 2, 5 and 10 seconds, install 600 seconds by default, machine proof 120 seconds polled every 2 seconds, model 5 seconds.
- [ ] Check catalogue matches section 5 row for row, including the verdict on FAIL column, RAM against disk as distinct measurements, pool sizing clamp(floor(free - 24), 2, 8) GiB with free below 26 GiB failing, and an explicit pool size that is not an integer of at least 2 closing as a usage error with exit 64 before measuring.
- [ ] Composite action runs `npm ci` and the build inside the job, no `dist` is committed, `site/app.js` is committed source, and all eight inputs match their contract in section 5, including `mode` through internal `GESSO_MODE` with no CLI mode flag and `explain` through `--no-explain` only.
- [ ] Checksum verification uses SHA256SUMS from the same release over HTTPS, and a mismatch executes nothing.
- [ ] JSON report and sanitised bundle are written or refreshed at each stage boundary and by the interrupt handler on every measuring run including UNSUPPORTED HOST, never on a usage error, and the workflow upload step always runs with `if-no-files-found: ignore`. A second Ctrl-C or hard cancel is a best-effort exception leaving the last stage-boundary files.
- [ ] Action output keys are exactly `verdict`, `exit-code`, `json-report` and `bundle`, and a usage error sets `verdict` empty, `exit-code` 64, `json-report` empty and `bundle` empty.
- [ ] Optional model and optional workload each work when present and degrade honestly when absent, without changing any verdict.
- [ ] State ownership is clear. One run's measurements drive rows, verdict, exit status, JSON report, bundle and Action outputs. Selected evidence cannot drift out of sync.
- [ ] Data, permissions and side effects match product truth. Fix authority, disk cleanup boundary, secret exclusion and least privilege workflows hold under test.
- [ ] Loading, partial success, error, offline, permission, unsupported, interruption and recovery behaviour is covered for every reachable state.
- [ ] Browser back, refresh, anchor, disclosure focus and close, copy success and copy failure behaviour is consistent with sections 2, 3 and 8.
- [ ] Input ownership is clear on every surface, with a keyboard and assistive alternative for every essential action, 44px touch targets and no hover-only content.
- [ ] Proof page holds at the 640px and 1024px breakpoints in evergreen browsers, last two major versions, system theme with no toggle, status chips present, hand-authored inline SVG icons, backgrounds none.
- [ ] Security, privacy, licensing and integrations are explicit. MIT for Paul's work, dependency licences recorded, no telemetry, nothing sent anywhere, no dependency replaced without Paul's approval.
- [ ] Every dependency and tool has a concrete role, exact version, licence, install scope and verified source. Unselected options stay uninstalled.
- [ ] The companion specification and this blueprint agree on surfaces, copy split, state, assets, input, motion, tokens including hover and disabled, breakpoints, dials 4, 2 and 7, audience hierarchy and terminal column widths.
- [ ] README follows the exact ten-section order with the approved opening and closing, and the proof page evidence spine runs passing, failing, diagnosis.
- [ ] Every unresolved item is labelled. Failing capture, video hosting and prize payment are not presented as confirmed.
- [ ] A judge rerun from the public repository reproduces the READY verdict with no manual steps, inside the hand-in rules.
- [ ] No em dashes or en dashes in any document, file or user-facing text. British English throughout, including artefact, behaviour, colour and licence.

## 14. Open questions and handoff

- **Questions that block implementation:** only explicit implementation authorisation from Paul. Gate 9 is approved, the companion specification and this blueprint are approved, and the implementation instructions and build guide are written. Nothing else blocks, and nothing starts without that authorisation.
- **Approved assumptions:** private repository during build with the smaller runner, public at hand-in. Repository-only CLI distribution for the hackathon. Optional local model that never blocks. Optional workload image with busybox default. Sample labels until real captures exist.
- **Deferred scope:** failing run and diagnosis captures during build, demo video recording with hosting decided at hand-in as Paul decided on 2026-12-28, scoped npm publishing after hand-in as Paul decided on 2026-12-28 with the npm account and publish step then and no publish before hand-in, other host targets after version one. Check names, diagnosis wording and next action wording come to Paul for approval in batches during build, as Paul decided on 2026-12-28.
- **Research sources and dates:** virtax hackathon https://virtax.dev/hackathon/, submission https://virtax.dev/hackathon/submit/, one-server setup https://docs.virtax.dev/setup/one-server, proven run https://github.com/dr4ken-soul/virtax-runner-test/actions/runs/52385128295, npm registry versions and licences, GitHub Actions and Pages documentation. All checked 2026-12-28.
- **User approval status:** Gates 0 to 9 approved by Paul on 2026-12-28. The full document set is approved and written.
- **Next action:** implementation is held, as Paul decided on 2026-12-28. Until he separately and explicitly authorises it, nothing is built, installed, created or connected.
