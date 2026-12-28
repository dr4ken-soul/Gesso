# Gesso Frontend Specification

## 1. Spec metadata

- **Project / feature:** Gesso, a preflight, install and proof tool for virtax on hosts the official installer does not target, starting with GitHub Actions runners.
- **Spec owner / date:** Paul A., 2026-12-28.
- **Status:** Approved. Gate 9 was approved by Paul on 2026-12-28 and the project documents are approved, with the companion build documents written. Implementation is held and starts only on Paul's explicit authorisation. This document does not authorise implementation by itself.
- **Approved gates:** identity and dials, product task, platform, information architecture and copy split, UX contracts, composition, visual and motion system, assets and brand, technical plan, and Gate 9 final approval of the documents. All approved by Paul on 2026-12-28.
- **Target output:** Other. A command line tool and GitHub Action with a terminal report as the main surface, a README as the second surface, and one static proof page as the third surface.
- **Requested scope:** terminal report, README structure and copy rules, proof page, check catalogue and fault mapping, action inputs, CLI flags, JSON report and log bundle rules, verdict definitions and exit codes, demo video presentation rules.
- **Out of scope:** multi-server clusters, failover, public inbound services, webhooks, a hosted dashboard, accounts, telemetry, macOS and Windows hosts in version one, npm publishing during the hackathon, 3D anywhere, background video.
- **Source repo / existing app:** new project. Entry repository `dr4ken-soul/gesso` does not exist yet. The documents are approved, and the repository is created only after Paul explicitly authorises implementation. Precursor evidence repository `dr4ken-soul/virtax-runner-test` stays separate and is not the entry.
- **Standalone documents rule:** the project documents stand alone. Guidance techniques are embedded in the project documents themselves, without naming or copying their sources. Working notes and reading records are not named or copied into the project documents or the entry repository.

### Evidence and assumptions

| Statement | Type | Source / link | Confidence or open question |
|---|---|---|---|
| A GitHub Actions `ubuntu-26.04` runner can install virtax single node and boot a busybox machine serving a page | Observed | Run 52385128295, https://github.com/dr4ken-soul/virtax-runner-test/actions/runs/52385128295 | Proven 2026-12-28. Kernel 7.0.0-1024-azure, `/dev/kvm` present, 15 GiB RAM, 116G free after cleanup, 8 GiB pool. The precursor CI cycle, push to booted machine, was observed at approximately 4 to 5 minutes on this run. That is an observed precursor figure, not a promise for Gesso runs |
| Host curl to the allocated public port was refused while machine-origin traffic to the same port answered | Observed | Same run diagnostics | Proven. Proof requires both read-backs, by machine address and by machine-origin traffic to the public port, and never host curl to the public port. One read-back path alone is PARTIAL, never READY |
| A host with free disk below the worker reserve hangs machines at first write | Research-backed | virtax issue research, 2026-12-25 report | Used as the deliberately broken host case. A real failing capture does not exist yet. Gesso disk rule: automatic pool in GiB is clamp(floor(free GiB minus 24), 2, 8), free disk must cover pool plus 20 GiB reserve plus 4 GiB headroom, and free disk below 26 GiB is a blocking disk check with status FAIL `[x]` and verdict NOT READY |
| virtax needs kernel 6.17 or later, `/dev/kvm`, systemd, glibc 2.34 or later, an Ethernet interface carrying the cluster address, 2 GiB minimum memory with 4 GiB recommended | Research-backed | https://docs.virtax.dev/setup/one-server checked 2026-12-28 | Required values in the check catalogue come from this source |
| Hand-in needs a public repository with a README and a video of three minutes or less | Research-backed | https://virtax.dev/hackathon/ checked 2026-12-28 | Deadline 2 January 2027 23:59 CET, 23:59 Lagos |
| Final name is Gesso, the preparatory coat applied before painting | Decision | Paul, 2026-12-28 | Approved at the information architecture stage |
| Licence for Paul's own work is MIT | Decision | Paul, 2026-12-28 | Approved at the technical plan stage |
| Failing run capture and diagnosis capture | Assumption | Not yet produced | Deferred to build. Sample-labelled until real |
| Prize payment by bank transfer to Nigeria | Assumption | Not stated in rules checked | Unconfirmed. Does not change the design |

## 2. Product and user task

- **Product purpose:** make an unprepared host ready to carry virtax and prove it, or say exactly why it cannot. A host ends READY or READY WITH WARNINGS with a machine proven serving by both read-backs, ALREADY READY when a report-only run re-measures an existing healthy install and leaves it untouched without rerunning proof, PARTIAL when virtax is installed and healthy but proof is incomplete, NOT READY with a plain diagnosis naming the exact fault and the next action, UNSUPPORTED HOST when the operating system or architecture is outside the supported scope, or INCOMPLETE when the sequence stopped before it finished. No silent failure, no fake success.
- **Primary user:** a developer with no server who wants to try virtax in CI today and reads logs after a push.
- **Supporting users:** hackathon judges reproducing proof in one click, self-hosters reading real server instructions, virtax support reading a sanitised log bundle attached to a diagnosis.
- **Primary task:** one action, make this host ready and prove it. Preflight, fix what is fixable, install, boot a machine, serve a page, read it back by both proof paths, verdict. On a real host the default run is preflight and report-only fixes, and `--apply` installs and proves. In CI the whole sequence is automatic.
- **Success outcome:** from a cold start, one workflow step in CI, or one `--apply` command on a real host, reaches READY, or READY WITH WARNINGS when non-blocking warnings are present, with a machine serving a page proven by both read-back paths. Every check shows measured value against required value. A deliberately broken host produces a diagnosis naming that fault and its fix, with NOT READY and exit status 1. An unsupported operating system or architecture produces UNSUPPORTED HOST and exit status 1. A judge rerun from the public repository reproduces the green verdict with no manual steps.
- **Primary action:** copy the one workflow step in CI, or run the one command on a real host. Label in README and proof page: "Run it in CI" for the workflow step, "Run it on your host" for the command. Effect in CI: the full preflight to verdict sequence runs automatically. Effect on a real host: the default command runs preflight and reports fixes without applying them, and the same command with `--apply` installs and proves once every blocking check passes.
- **Constraints:** free tools and free tiers only. No paid service, no account creation, no card. Single node only. No public inbound reachability. Fresh machine every CI job, six hour job cap. Operator API keys and secrets never appear in logs, reports, bundles or the repository. British English. No em dashes and no en dashes anywhere.
- **Project Identity Fingerprint:** information rhythm is verdict first, evidence second, diagnosis third, next action last. Spatial composition is a single-column ledger of aligned rows with measured values, never nested cards. Typography character is monospace for commands, identifiers, versions and measurements with tabular numerals, plain prose for diagnosis and next action, status always in words, with an icon on web surfaces and a bracket symbol in the terminal, and never colour alone. Image and material direction is real sanitised run output only, no decorative imagery, no generated terminal screenshot presented as proof. Interaction signature is one command or one workflow step, staged progress naming what is being processed, honest PARTIAL verdict when proof is incomplete, exit status matching the verdict, a rerun path from every failure. Motion character is stillness by default, progress feedback only.
- **Design dials:** DESIGN_VARIANCE 4, structure stays disciplined and recognisable across terminal, README and proof page. MOTION_INTENSITY 2, stillness is the product character and only progress feedback moves. VISUAL_DENSITY 7, measured values stay visible without hunting.

### Business rules that shape the interface

1. Fix authority: automatic in ephemeral CI. On a real host the default run is preflight and report-only fixes with exact commands, and nothing is installed or changed. `--apply` installs and proves, and only after every blocking check passes. Deleting files on someone's server needs consent, and Gesso never deletes files on a real host.
2. Proof standard: built-in busybox proof by default, user workload image optional. READY requires both read-backs, by machine address and by machine-origin traffic to the allocated public port. One read-back path alone, or virtax installed and healthy with proof incomplete after proof was run, is PARTIAL and never READY. The one report-only exception is ALREADY READY: an existing healthy install is re-measured, left untouched, and the report states plainly that proof was not rerun, so no fresh proof is claimed.
3. Host scope for version one: GitHub Actions proven first, generic checks written so other hosts can be added, no claim beyond what is tested.
4. Model behaviour: deterministic rules decide, a local model only explains, the model is optional and offline-safe, the product works fully with the model absent, no paid credits and no network dependency. The optional model explanation and the optional user workload image are optional milestones. Neither blocks the core preflight, install and proof path.
5. Data and logs: check measurements, versions and sanitised logs may be collected and bundled. Operator API keys and secrets are always excluded. Nothing is sent anywhere. No telemetry. A JSON report and a sanitised log bundle are always produced locally by every run that passes argument parsing, on READY, READY WITH WARNINGS, ALREADY READY, NOT READY, UNSUPPORTED HOST, PARTIAL and INCOMPLETE outcomes alike. The workflow always uploads both.
6. Rerun behaviour: fresh job every time in CI. On a real host, a second run is idempotent, detects an existing healthy install, re-measures every check, and leaves a working install untouched instead of reinstalling. A default report-only run that finds an existing healthy install with every blocking check passing closes as ALREADY READY, exit status 0, and states that proof was not rerun. With `--apply`, proof is rerun against the untouched install: both read-backs passing gives READY, or READY WITH WARNINGS when WARN rows exist, and incomplete proof gives PARTIAL. ALREADY READY never claims fresh proof, and READY always needs both proof read-backs in that run.

### User journey / flow

```text
[Push or run command] -> [GESSO VERDICT: MEASURING printed first] -> [Check ledger] -> [Fixes] -> [Install] -> [Machine proof, both read-backs] -> [Closing verdict and exit status]
                                  |                     |                                            |
                                  |                     +-> [Blocking fault] -> [Diagnosis and next action] -> [NOT READY, rerun]
                                  |                     +-> [Unsupported operating system or architecture] -> [Diagnosis and supported scope] -> [UNSUPPORTED HOST, rerun on a supported host]
                                  |                     +-> [Real host without --apply, no healthy install] -> [Report-only fixes] -> [INCOMPLETE, rerun with --apply]
                                  |                     +-> [Real host without --apply, existing healthy install] -> [Re-measure, untouched, proof not rerun stated] -> [ALREADY READY]
                                  |                                                                    +-> [One read-back only] -> [PARTIAL, rerun]
                                  +-> [Interruption or overall timeout] -> [INCOMPLETE verdict naming stage reached] -> [Rerun]
```

- Preserved on back, refresh or return: the full report, and the JSON report and sanitised log bundle that every run produces locally, whatever the verdict. Nothing else. There are no drafts, filters or in-progress work.
- Optional steps: user workload image instead of busybox, local model explanation, downloading the JSON report and log bundle that are always produced. The JSON report and bundle themselves are never optional.
- Irreversible steps: disk cleanup in CI only, predeclared in the workflow, on an ephemeral runner that is discarded at job end. Gesso never deletes files on a real host.
- Shown before an action is taken: on a real host in the default report-only run, every fix is printed as an exact command with the reason, before the user acts, and nothing is changed. With `--apply`, install and proof start only after every blocking check passes. In CI, the workflow declares cleanup before the job runs and the sequence is automatic.

### Route, access, and return behaviour

| Route / surface | Entry condition / role | Direct-link behaviour | Back / close behaviour | State preserved |
|---|---|---|---|---|
| Terminal report | Anyone who runs the command or the workflow step | Not a link. Output is sequential text, opening line `GESSO VERDICT: MEASURING` printed first, closing line carries the final verdict and exit status. Non-TTY output is sequential with no line rewriting | Ctrl-C interrupts, second Ctrl-C exits immediately | Last printed stage stands as the record, with the JSON report and bundle always produced locally |
| README | Anyone with the repository link | Anchor links jump to sections | Browser back and forward behave normally | Scroll position is the browser's own |
| Proof page, one static page | Anyone with the page link once published | Anchor links jump to evidence blocks | Browser back and forward behave normally, disclosure close returns focus | Scroll position and URL preserved across disclosure use |
| JSON report file and log bundle | Always produced locally by every run that passes argument parsing, at the configured paths | Files on disk. The workflow always uploads both as workflow artefacts, on every verdict | Not applicable | Whole report and sanitised logs, secrets excluded |

No authentication, no roles, no session, no redirects. The proof page is public and static once the repository is public.

## 3. Creative direction

- **Chosen concept:** verdict ledger plus evidence spine. One strict ledger column everywhere, with README and proof page evidence organised as three anchored blocks, passing run, failing run and diagnosis, each a short ledger excerpt plus outcome.
- **Why it fits:** the product is an instrument that measures a host. Ruled rows, tabular numerals, status words and one accent match judging on technology and keep measured values legible at density 7.
- **Design fingerprint:** measured against required ledger rows bookended by the verdict. Every check is one aligned row: check name, measured value, required value, status in words with its terminal bracket symbol. The opening line `GESSO VERDICT: MEASURING` is printed first, before any check row, and the closing line restates the final verdict with the exit status. In monochrome with no imagery, row structure plus verdict bookends identify Gesso in a terminal log, a README capture or the proof page without a logo.
- **Aesthetic:** industrial utilitarian plus operational grids. Flat off-white and flat near-black surfaces, no gloss, matching the matte prepared ground the name describes.
- **Trend signal:** none required.
- **What to avoid:** chronological installer logs with no verdict, dashboard KPI card grids, glass and translucency, photographic or floral backgrounds, generated imagery, device mockup theatre, proof walls with invented logos or testimonials, colour-only status, decorative animation.
- **Distinctiveness check:** a chronological log buries the answer and a dashboard hides measured values behind cards. Gesso leads with the measuring verdict line, shows measured against required on every row, and restates the final verdict with the exit status at the end. That structure is the identity.

### Comparison and reference evidence

| Candidate / state | What differs and why | Best-fit situation | Cost or tradeoff | User choice / open note |
|---|---|---|---|---|
| Instrument ledger alone | One strict column, maximum ledger strength | Terminal and README | Proof page could read as a README with chrome | Combined with evidence spine by Paul |
| Evidence spine alone | Three outcome blocks organise the page | Proof page comparison reading | Three excerpts must all be real or labelled sample | Combined with instrument ledger by Paul |
| Staged bands | Rows grouped into five named stage bands with a process narrative | Guided setup reading | Dilutes verdict-first scanning | Not chosen |
| GitHub Actions log viewer, run 52385128295 | Reference for log grouping, verdict visibility, phone reading | Checking the report in its real home | None | Learn from it. Do not copy GitHub branding or its design system |
| virtax hackathon page | Reference for judging language, evidence tone, restraint | Checking tone against the judges | None | Learn from it. Do not copy layout, type, colour, copy or atmosphere |

## 4. Platform and design system

- **Platform / devices:** Linux x86-64 host for the tool, proven target GitHub Actions `ubuntu-26.04` runner. README on GitHub desktop, mobile web and the GitHub mobile app. Proof page in current evergreen Chrome, Edge, Firefox and Safari, last two major versions, minimum viewport 320 CSS px. Breakpoints are concrete: mobile at 640 CSS px and below, tablet from 641 to 1024 CSS px, desktop above 1024 CSS px. macOS and Windows hosts fail the operating system check with status FAIL `[x]`, a plain unsupported host diagnosis and an UNSUPPORTED HOST verdict, exit status 1, in version one. A non x86-64 architecture does the same.
- **Framework and version:** TypeScript on Node 24, npm, no web framework. Proof page is one static HTML file with hand-written CSS and its script at `site/app.js`. Exact dependency versions are in section 10.
- **Existing tokens / components to reuse:** none. Tokens in this section are the source of truth.
- **Navigation model:** terminal has no persistent navigation, stage progress and verdict only. README has a short contents list of anchor links after the opening. Proof page has a static top bar, visible links on tablet and desktop, disclosure of ordinary links on mobile at 640 CSS px and below, wordmark left, not sticky.
- **Platform guidance:** browser conventions on phones. A mobile website is not treated as a native app. No native iOS, iPadOS or Android app exists.
- **Native conventions to preserve:** pinch zoom, text selection, find in page, back and forward, normal scrolling. The tool never captures scroll, wheel or selection.
- **Cross-platform variations:** terminal colour is enhancement only. `NO_COLOR` and `TERM=dumb` are respected. Colour is off when output is not a TTY. Terminal status symbols are exactly PASS `[ok]`, FAIL `[x]`, WARN `[!]` and INFO `[i]`, always paired with the status word, so ASCII-only logs lose nothing. On web surfaces status is always the word plus its icon, never the icon or colour alone. README inherits GitHub themes with no colour control, status in words. Proof page follows system light or dark preference with no toggle in version one.

### Shared overlay and motion contract

| System | Shared rule | Exceptions / ownership |
|---|---|---|
| Layer order | Proof page only. `--z-base` 0 content, `--z-artefact` 1 framed capture, `--z-topbar` 10 static bar in flow, `--z-disclosure` 20 mobile disclosure panel, `--z-focus` 30 focus ring above neighbours. No sticky navigation, no dialogs, no sheets, no fixed controls, no persistent canvas | The disclosure panel is the only floating layer and owns the only shadow |
| Motion tokens | Stillness default. Disclosure opens opacity 0 to 1 and translateY -4px to 0 in 160ms ease-out cubic-bezier(0.2, 0, 0, 1), closes in 120ms ease-in. Copy confirmation swaps label for 1600ms with no movement, and copy failure swaps the label to Copy failed with manual selection instructions that stay until the next attempt. Link hover underline offset transition 120ms. Focus ring appears instantly, never animated. Evidence block anchor target background tint fade 600ms once | Demo video carries the motion story. Product surfaces stay calm |
| State announcements | Terminal opening line `GESSO VERDICT: MEASURING` first and final verdict in words at the end. Proof page copy confirmation and copy failure are visible text, announced politely to assistive technology. No toast system | Check status words PASS, FAIL, WARN and INFO carry every check state. Verdict words READY, READY WITH WARNINGS, ALREADY READY, NOT READY, UNSUPPORTED HOST, PARTIAL and INCOMPLETE carry every run outcome. FAIL is a check status only, never a verdict |

### Design tokens

Light theme, proof page:

| Token role | Value / token name | Notes |
|---|---|---|
| Background / surface | `--surface` #FAFAF7, `--surface-raised` #FFFFFF, `--surface-ledger` #F3F3EE | Flat surfaces, borders carry structure |
| Text / contrast roles | `--text` #171713, `--text-muted` #55554D, `--border` #D8D8CF, `--border-strong` #171713 | Body text above 12 to 1, muted above 7 to 1 |
| Primary / secondary action | `--action` #0B4FD6, `--action-text` #FFFFFF, `--focus` #0B4FD6 | Focus ring 2px, offset 2px, visible on every surface |
| Hover and disabled, light | `--action-hover` #0A42B4 with `--action-text` #FFFFFF, `--surface-hover` #EFEFE8 with `--text` #171713, `--action-disabled-bg` #E3E3DA, `--action-disabled-text` #5F5F55, `--border-disabled` #C9C9BE | Hover darkens the action and tints neutral surfaces. Disabled controls use the disabled background, text and border tokens together and are never shown by opacity alone. Disabled text still meets 4.5 to 1 on its background |
| Accent / status colours | `--status-pass` #137333, `--status-fail` #B3261E, `--status-warn` #8A5A00, `--status-info` #3D5A99 | Status chips are always used on web surfaces, always word plus icon, never colour or icon alone |
| Display / body / data typography | Inter display and reading, IBM Plex Mono data and code. Display 40/44, heading 24/30, section 18/26, body 16/26, small 14/22, ledger mono 13.5/22 tabular numerals, caption 12.5/18 uppercase tracking 0.08em | Weights 400, 500, 600, 700. Fallback system sans and ui-monospace |
| Spacing / grid | 4px base scale 4, 8, 12, 16, 24, 32, 48, 64, 96. Content width 1120px maximum, text measure 68ch, ledger tables full content width, page padding 20px mobile at 640 CSS px and below, 32px tablet from 641 to 1024 CSS px, 48px desktop above 1024 CSS px | Ledger row padding 8px vertical, section gaps 48 to 64px |
| Radius / shape language | `--radius-s` 4px code, `--radius-m` 8px evidence blocks and artefact frame, `--radius-l` 12px maximum, status chips fully rounded pill shape | Status chips are definite on web surfaces and are the only pill shaped element. Every chip carries its status word and icon |
| Elevation / border | Border 1px `--border`, ledger header and verdict rules 2px `--border-strong`. No elevation on page surfaces. One shadow only under the mobile disclosure panel, 0 12px 32px rgb(0 0 0 / 0.18) | No glass, no translucency, no nested cards |

Dark theme, proof page:

| Token role | Value / token name | Notes |
|---|---|---|
| Background / surface | `--surface` #101210, `--surface-raised` #171917, `--surface-ledger` #141614 | Flat near-black, no gloss |
| Text / contrast roles | `--text` #F2F2EC, `--text-muted` #B8B8AE, `--border` #2E322E, `--border-strong` #F2F2EC | Same contrast intent as light |
| Primary / secondary action | `--action` #8AB4FF, `--action-text` #0B1526, `--focus` #8AB4FF | Action and status text above 4.5 to 1 on their surfaces |
| Hover and disabled, dark | `--action-hover` #A8C6FF with `--action-text` #0B1526, `--surface-hover` #1E211E with `--text` #F2F2EC, `--action-disabled-bg` #232623, `--action-disabled-text` #A9AEA9, `--border-disabled` #3A3F3A | Hover lightens the action and tints neutral surfaces. Disabled controls use the disabled background, text and border tokens together and are never shown by opacity alone. Disabled text still meets 4.5 to 1 on its background |
| Accent / status colours | `--status-pass` #7BD88F, `--status-fail` #FF9D94, `--status-warn` #FFC46B, `--status-info` #A8C2F0 | Status chips are always used on web surfaces, always word plus icon, never colour or icon alone |

Terminal tokens: pass ANSI green 32, fail red 31, warn yellow 33, info blue 34, muted dim 2, verdict bold 1. Colour only on a TTY. Terminal status symbols are exactly PASS `[ok]`, FAIL `[x]`, WARN `[!]` and INFO `[i]`, always beside the status word, in colour and monochrome alike. Terminal typography is the reader's own monospace, designed at 80 columns, degrading cleanly to 60 columns by stacking measured and required values, never truncating the verdict line, a check name or the next action. Above 120 columns rows do not stretch. Non-TTY output is plain sequential text with no cursor control, no spinner frames and no line rewriting of any kind. Lines are only appended, in order, so a piped or captured log reads exactly as printed, opening verdict first and closing verdict last. GitHub log grouping may wrap long install output, with the verdict and any failing check always outside collapsed groups.

Exact rendered contrast pairs, including the hover and disabled tokens above in both themes, focus, and every status chip word and icon pair, are checked during build against these token values. A pair that fails its stated ratio is a defect, not a style choice.

### Brand marks and icons

- **Provided brand asset / wordmark:** none exists.
- **Logo, favicon, or proprietary mark required:** yes, approved by Paul. Wordmark only: Gesso set in Inter 600 with tight letterspacing, beside a small hand-authored ledger mark, three ruled rows with the middle row carrying a status tick, drawn in the icon family below. Favicon is that mark alone on the solid surface token, legible at 16px because it is three lines and a tick. Terminal and README use the word in text, no image needed.
- **Icon source:** hand-authored inline SVG drawn for Gesso. Set: check, cross, warning triangle, info circle, arrow right, external link, copy, chevron.
- **Icon family, weight, size, and colour treatment:** one family, stroke 1.75px, 24 viewBox, round caps, `currentColor`. On web surfaces every status is a chip carrying the status word and its icon together, always. Neither word, icon nor colour ever stands alone for status.
- **Icon-only control accessible names:** copy control is labelled "Copy" in text and swaps to "Copied" on success, so no icon-only control exists without a visible label. Disclosure control is labelled "Menu" in text, and the open panel carries a visible "Close" control labelled in text.
- **Decorative icon treatment:** hidden from assistive technology. No emoji, no typed symbols as icons in web surfaces. Terminal symbols `[ok]`, `[x]`, `[!]` and `[i]` are text status pairing, not icons, and always carry their status words PASS, FAIL, WARN and INFO.

Colour values live in the token system above and are referenced by name from component styles. No scattered literal hex values in component markup.

## 5. Information architecture and screens

### Page map

```text
Gesso
├── Terminal report (main surface, one interior screen)
│   ├── Opening line, GESSO VERDICT: MEASURING, printed first
│   ├── Check ledger, measured against required
│   ├── Fixes applied in CI, or report-only fixes on a real host
│   ├── Install stages, automatic in CI, --apply on a real host
│   ├── Machine proof, both read-back paths
│   ├── Diagnosis, warnings and next action
│   └── Closing line, final verdict with exit status
├── README (second surface)
│   ├── Name and one-line identity
│   ├── What it does and the one action
│   ├── Real server instructions
│   ├── GitHub Actions usage, one workflow step, reproducible proof
│   ├── Evidence spine, three blocks: passing run, failing run, diagnosis
│   ├── Checks reference
│   ├── Diagnosis reference
│   ├── Action inputs and CLI flags reference
│   ├── JSON report, log bundle and exit codes
│   ├── What is new, built during the hackathon
│   └── Licence and ownership
└── Proof page (third surface, one static page)
    ├── Static top bar with wordmark and anchor links
    ├── Editorial opening plus real terminal artefact
    ├── Evidence spine: passing run, failing run, diagnosis
    ├── Capability pipeline, preflight to fix to install to prove
    ├── Metrics as evidence, real run values labelled by run
    └── Quiet typographic closing, one primary action
```

### Screen inventory

| Screen / section | User purpose | Primary action | Key content / state | Composition |
|---|---|---|---|---|
| Terminal report | Learn whether the host is ready and proven, or exactly why not | Read the verdict, then rerun or follow the next action | Opening measuring line, ledger rows, fixes, install stages, machine proof by both read-backs, diagnosis, warnings, closing verdict with exit status | Operations overview ledger with guided stage shape, single column |
| README opening | Understand what Gesso is and run it | Copy the one workflow step or command | Name, one-line identity, real terminal artefact with run link | Editorial statement plus product artefact and proof |
| README body | Install on a real server, look up a check or diagnosis | Follow server instructions, find a check row | Server instructions, Actions usage, evidence spine of three blocks (passing run, failing run, diagnosis), checks and diagnosis tables, action inputs and CLI flags, JSON report, bundle and exit codes | Capability pipeline, feature sequence anchored to report rows, narrow reference tables |
| README closing | Know the licence and what is new | Read licence, follow virtax link | Licence, ownership, what is new | Plain closing |
| Proof page opening | See real evidence fast | Copy the one workflow step | Editorial statement, real terminal artefact | Editorial statement plus artefact, solid surface |
| Proof page evidence spine | Compare passing, failing and diagnosis outcomes | Jump between anchored blocks | Three ledger excerpts plus outcomes | Ledger tables on solid ledger surface |
| Proof page pipeline and metrics | Understand the sequence and the measured proof | Read | Four stage pipeline with text alternative, real values labelled by run | Text pipeline, metrics as evidence |
| Proof page closing | Act or leave informed | Copy the one workflow step | One primary action, secondary links distinct, no video | Quiet typographic closing block |
| Demo video | Watch it run inside three minutes | Watch, follow captions or transcript | Real run recording, closing verdict poster frame if needed | Real screen recording only |

Movement: terminal is linear, opening measuring line to ledger to fixes to install to proof to diagnosis, warnings and next action to closing verdict. README movement is anchor links and scrolling. Proof page is one page with top bar anchors and normal browser back and forward.

## 6. Page and screen specifications

### Terminal report

- **Purpose:** the operations overview and main working surface. The reader sees the measuring line first, the evidence second, the diagnosis third, the next action next and the final verdict last.
- **Entry conditions:** workflow step runs in CI and the sequence is automatic, or the command runs on a real host, where the default run is preflight and report-only fixes and `--apply` installs and proves.
- **Lead / focal point:** the opening line `GESSO VERDICT: MEASURING`, printed first before anything else, and the one failing check when there is one. The closing line carries the final verdict.
- **Reading order:** opening measuring line, check ledger, fixes, install stages, machine proof, diagnosis, warnings, next action, closing line with the final verdict and exit status.
- **Composition:** single column at 80 columns, degrading to 60 by stacking measured and required values. One check per row, blank line between stages only. Stage bands are plain headings. Long install output may sit inside GitHub log groups, verdict and failing check always outside.
- **Navigation:** none persistent. Stage progress names what is being processed.
- **Primary action:** none inside the report. The next action line tells the reader exactly what to do, including the rerun path from every failure.
- **Secondary actions:** read the JSON report and sanitised log bundle that are always produced locally, expand a log group. In the workflow both files are always uploaded.
- **Relevant components:** opening verdict line, ledger row, stage heading, fix row, proof row, diagnosis block, warnings list, closing verdict line.
- **Layering:** none. Sequential text.

#### Content and data

- **Exact required copy:** one-line identity, "The preparatory layer that makes an unprepared host ready to carry virtax, and proves it." Product promise, success measures and business rules in section 2 are held copy. Check names, required values, blocking status, diagnosis mapping and next actions are fixed by the check catalogue in this section. Wording may be tightened during build without changing the mapping, and report excerpts stay sample-labelled until a real run produces them.
- **Dynamic content:** measured values from the host at run time, kernel version, `/dev/kvm` presence, RAM, free disk, network interface and address, sudo and systemd state, virtax version, machine phase, served page content. Units stated on every row. Freshness is the moment of measurement, and a rerun re-measures everything.
- **Example data:** any report excerpt shown before the tool produces it is labelled sample in caption and alt text. The failing run excerpt is sample until a real failing run is captured during build.
- **No fake evidence:** no invented metrics, users, logos, testimonials or usage counts. Real values come from run 52385128295 and later real Gesso runs, each labelled with its run.
- **Copy and terminology:** British English, no em dashes and no en dashes. Check status words are PASS, FAIL, WARN and INFO, always in words and always with their terminal symbols `[ok]`, `[x]`, `[!]` and `[i]`. Verdict words are READY, READY WITH WARNINGS, ALREADY READY, NOT READY, UNSUPPORTED HOST, PARTIAL and INCOMPLETE. FAIL is a check status only and is never a verdict. The opening line is exactly `GESSO VERDICT: MEASURING` and is printed first. The closing line is `GESSO VERDICT:` followed by the final verdict, the exit status and a short reason. Capitalisation of virtax follows the product's own lowercase styling in prose, Gesso is capitalised as a name.
- **System messages:** every state shows what happened, what is safe and the next action. Permission denied names sudo or KVM. Offline names the exact URL and error. Unsupported host is a blocking operating system or architecture check with status FAIL `[x]` and verdict UNSUPPORTED HOST, exit status 1, naming the measured platform or architecture and the supported scope. An existing healthy install found by a default report-only run, with every blocking check passing on re-measurement, states that the working install was left untouched and that proof was not rerun, and closes as ALREADY READY, exit status 0. With `--apply` the same untouched install has proof rerun and closes as READY, READY WITH WARNINGS or PARTIAL on that proof. Warnings are non-blocking only, are listed again in the closing section, and turn an otherwise READY verdict into READY WITH WARNINGS. Blocking issues always carry check status FAIL `[x]`, never WARN, and close as NOT READY, or UNSUPPORTED HOST when the operating system or architecture is unsupported.
- **Data/action contract:** source of truth is fresh measurement of the host. Validation is measured against required on every row. Side effects follow fix authority: automatic in ephemeral CI, report-only by default on a real host, and install plus proof on a real host only with `--apply` and only after every blocking check passes. Duplicate protection is idempotent rerun and CI concurrency superseding older queued runs on the same branch. Retry is a fresh rerun re-measuring everything, never a resume assuming earlier measurements hold. On every verdict the report, JSON report and sanitised log bundle are produced locally and kept, operator keys and secrets never. The workflow always uploads the JSON report and bundle.

#### Visual values that must be exact

| Element / rule | Specification | Reason |
|---|---|---|
| Report width | Designed at 80 columns, degrades to 60 by stacking, rows do not stretch above 120 | Log reading on desktop and phone |
| Ledger row | Check name, measured value, required value, status word, one row per check | Recognisable feature |
| Verdict bookends | Opening line `GESSO VERDICT: MEASURING` printed first, closing line carries the final verdict and exit status | Answer first and last, linear reading order |
| Colour | ANSI tokens in section 4, TTY only, `NO_COLOR` and `TERM=dumb` respected, off when piped | Colour is enhancement, never the only signal |
| Waiting indicator | Elapsed seconds on the stage line, updated once per second, TTY only, removed in logs and reduced settings. Non-TTY output is sequential with no rewriting, no cursor control and no spinner frames | Silence during install must not look broken, logs stay clean |

#### Element-level implementation detail

| Element / component | Semantic structure and exact copy | Exact classes or concrete style values | Visual states and behaviour | Responsive overrides |
|---|---|---|---|---|
| Opening verdict line | Plain text line, exactly `GESSO VERDICT: MEASURING`, printed first before any other output | Bold ANSI 1 on TTY, plain otherwise, never truncated | MEASURING only. It claims nothing yet and is replaced in meaning, never rewritten in place, by the closing verdict | Wraps, never truncates, at 60 columns and below |
| Ledger row | Check name, measured, required, status word in aligned columns | Monospace alignment, tabular values, status colour token on TTY | PASS `[ok]`, FAIL `[x]`, WARN `[!]` and INFO `[i]`, word and symbol always together | Measured and required stack at 60 columns |
| Stage heading | Plain heading naming the stage, preflight, fix, install, prove | Caption style in text form, blank line before | Running, complete, stopped at this stage | Unchanged |
| Fix row | What changed, or on a real host the exact command and the reason Gesso has not run it | Plain text, command in monospace | Applied automatically in CI. On a real host fixes stay report-only in both default and `--apply` runs: the user runs the printed command, reruns, and `--apply` installs and proves only once every blocking check passes. Not needed when the check passes | Command wraps without truncation |
| Proof row | Machine name, phase, served page result, and both read-back results stated separately: machine address read-back and machine-origin public port read-back | Plain text with measured values | Both read-backs pass, one read-back only as PARTIAL, neither read-back with virtax installed and healthy as PARTIAL with last observed phase | Unchanged |
| Diagnosis block | Fault named, evidence rows, exact next action, rerun path, from the fault mapping in the check catalogue | Plain prose, next action last | One block per blocking fault. A blocking fault stops install and proof and the verdict is NOT READY, or UNSUPPORTED HOST for an unsupported operating system or architecture | Unchanged |
| Warnings list | Every WARN row restated in the closing section, before the closing verdict line | Plain text, `[!]` WARN pairing kept | Present whenever any warning exists, whatever the final verdict | Never truncated |
| Closing verdict | `GESSO VERDICT:` followed by the final verdict, exit status and short reason, as the last line | Bold ANSI 1 on TTY | READY, READY WITH WARNINGS, ALREADY READY, NOT READY, UNSUPPORTED HOST, PARTIAL or INCOMPLETE, exit status always matches the verdict word. Usage and configuration errors claim no verdict | Never truncated |

#### Verdict definitions, exit map and bounded waits

- **Opening line:** `GESSO VERDICT: MEASURING` is printed first, before argument-dependent work, checks or install output. In the composite action it is printed by the first action step, before the build, and the CLI is told not to repeat it, so a build failure still opens with the measuring line and closes with a NOT READY line. A direct CLI run prints it as its own first line. Non-TTY output is sequential with no rewriting, so the opening line is never edited in place.
- **READY:** every blocking check passes, virtax is installed and healthy, and both proof read-backs pass, by machine address and by machine-origin traffic to the allocated public port. Exit status 0.
- **READY WITH WARNINGS:** the READY standard is met and one or more WARN rows exist. WARN is non-blocking only. Every warning is listed again in the closing section. Exit status 0.
- **ALREADY READY:** a default report-only run on a real host re-measures every check, finds an existing healthy virtax install with every blocking check passing, leaves that install completely untouched, and states plainly in the report and closing reason that proof was not rerun. No fresh proof is claimed and no install or proof stage runs. Any WARN rows are still listed in the closing section. Exit status 0. With `--apply` on the same host, and likewise in CI, the untouched install is never reinstalled and instead has proof rerun: both read-backs passing gives READY, or READY WITH WARNINGS when WARN rows exist, and incomplete proof gives PARTIAL. ALREADY READY is the report-only outcome only, never the CI or `--apply` outcome. If re-measurement finds a blocking fault, the verdict is NOT READY, or UNSUPPORTED HOST for an unsupported operating system or architecture, never ALREADY READY.
- **NOT READY:** a blocking check fails, a blocking fault stops install, the checksum does not verify, a build failure stops the composite action, or virtax does not reach a healthy installed state, on a supported host. The failing check rows carry status FAIL `[x]`, never WARN. FAIL is a check status only, never a verdict. Exit status 1.
- **UNSUPPORTED HOST:** the measured operating system is not Linux or the measured architecture is not x86-64. The operating system or architecture check row carries status FAIL `[x]`, the diagnosis names the measured platform or architecture and the supported scope, Linux on x86-64, and nothing is installed or changed. This verdict takes precedence over NOT READY when the host is unsupported. The opening `GESSO VERDICT: MEASURING` line is still printed first, and the JSON report and sanitised log bundle are still produced locally and uploaded by the workflow. Exit status 1.
- **PARTIAL:** virtax is installed and healthy, proof was run, and proof is incomplete, including the case where only one of the two read-back paths answers. A report-only run that finds an existing healthy install is ALREADY READY, not PARTIAL, because proof was deliberately not rerun and the report says so. PARTIAL is never READY and never exits 0. Exit status 3.
- **INCOMPLETE:** the sequence did not finish for a reason other than a blocking fault: interruption, job cancellation, the overall timeout expiring, or a default real host run with no existing healthy install stopping at the report-only boundary before install and proof. The stage reached and what is safe are named. Exit status 2.
- **Usage and configuration errors:** unknown flags, an invalid mode or `GESSO_MODE` value, an explicit pool size that is not an integer of 2 or more (zero or absent means automatic; 1, fractions, negative and non-numeric values are usage errors), a timeout of zero or less, or an unwritable report or bundle path stop the run before measurement. The opening measuring line has still been printed first, a plain usage message follows, and no final verdict is claimed. The action outputs are empty: the verdict output is an empty string and the report and bundle path outputs are empty strings. Exit status 64.

| Final verdict | Exit status | Meaning in one line |
|---|---|---|
| READY | 0 | Blocking checks pass, virtax healthy, both read-backs pass, no warnings |
| READY WITH WARNINGS | 0 | READY standard met, non-blocking warnings listed in the closing section |
| ALREADY READY | 0 | Existing healthy install re-measured report-only, left untouched, proof not rerun and stated as not rerun |
| NOT READY | 1 | Blocking fault on a supported host. Diagnosis and next action given |
| UNSUPPORTED HOST | 1 | Operating system not Linux or architecture not x86-64. Supported scope named, nothing changed |
| INCOMPLETE | 2 | Interrupted, cancelled, overall timeout, or report-only stop before install and proof with no existing healthy install |
| PARTIAL | 3 | virtax installed and healthy, proof run and incomplete, or only one read-back path |
| Usage or configuration error, no verdict | 64 | Arguments or configuration invalid, nothing measured, no final verdict claimed |

Every wait is bounded. No stage waits forever, and the bound that fired is named in the report.

| Bounded wait | Bound | On expiry |
|---|---|---|
| Release download | 30 seconds per attempt, 3 retries after the first attempt, backoff 2, 5 and 10 seconds before each retry | Offline or download diagnosis with verdict NOT READY naming the exact URL and error. Nothing unverified is executed |
| Checksum verification | SHA256SUMS fetched from the same virtax release over HTTPS and verified before the installer is executed | Mismatch is verdict NOT READY. The installer is never executed |
| Install stage | 10 minutes for the whole install stage | NOT READY diagnosis naming the stage and last observed state, unless the overall timeout fired first, which is INCOMPLETE |
| Machine proof wait | 120 seconds, polling every 2 seconds, for the machine to serve and for both read-backs | virtax installed and healthy with proof incomplete is PARTIAL, exit status 3, with last observed machine phase |
| Optional model explanation | 5 seconds | Deterministic explanation is used instead. The verdict never waits on the model |
| Overall run | `timeout-seconds`, default 600 seconds. The install stage bound is the smaller of 10 minutes and the time remaining | INCOMPLETE, exit status 2, naming the stage reached |

#### Check catalogue and fault mapping

Every check below is measured fresh on every run and shown as one ledger row with measured value, required value and status word with its symbol. Blocking checks gate install and proof: in CI a fixable blocking check first shows FAIL `[x]`, the fix is applied automatically, the check is then re-measured, and install starts only when the re-measured blocking checks pass; a blocking check still FAIL `[x]` after its fix and re-measurement stops the run as NOT READY with no install. On a real host `--apply` installs and proves only after every blocking check passes, with the user running any printed fix commands and rerunning first. WARN is non-blocking only. On a real host in a default run every fix is report-only and the exact generic command or action below is printed for the user to run. In CI the fixable rows are fixed automatically on the ephemeral runner. Every diagnosis names the fault, the evidence row, what is safe and the next action, and every failure keeps a rerun path. A blocking check failure carries check status FAIL `[x]` and closes as NOT READY, exit status 1, except an unsupported operating system or architecture, which closes as UNSUPPORTED HOST, exit status 1.

| Check | Required value | Blocking | Diagnosis when it fails and next action, with the report-only command on a real host |
|---|---|---|---|
| Operating system and distribution | Linux, PASS `[ok]` when Linux and FAIL `[x]` when not. Distribution and version measured and recorded as information in the measured value | Yes for non-Linux | UNSUPPORTED HOST verdict, exit status 1, with an unsupported host diagnosis naming the measured platform and the supported scope. Next action: run Gesso on a Linux host or in CI. No command fixes a non-Linux host |
| Architecture | x86-64 | Yes | UNSUPPORTED HOST verdict, exit status 1, with an unsupported architecture diagnosis naming the measured architecture and the supported scope. Next action: use an x86-64 host or runner. Architecture status is PASS `[ok]` on x86-64 and FAIL `[x]` otherwise |
| Kernel | 6.17 or later | Yes | Kernel too old diagnosis with measured and required versions. Next action: boot a kernel of 6.17 or later, by upgrading the host or choosing a newer host image, then rerun. Gesso does not change kernels |
| glibc | 2.34 or later | Yes | glibc too old diagnosis with measured and required versions. Next action: upgrade the distribution to a release shipping glibc 2.34 or later, then rerun |
| systemd | systemd present and running as the init system | Yes | No systemd diagnosis. Next action: use a host booted with systemd. Containers and WSL without systemd cannot carry virtax in version one |
| `/dev/kvm` present | Device node exists | Yes | Virtualisation unavailable diagnosis. Next action: enable hardware virtualisation in firmware or cloud settings, then load the module with `sudo modprobe kvm_intel` on Intel or `sudo modprobe kvm_amd` on AMD, then rerun |
| `/dev/kvm` access | The running user can read and write `/dev/kvm` | Yes, fixable | KVM permission diagnosis. Report-only command: `sudo usermod -aG kvm "$USER"`, then log out and back in and rerun. In CI access is fixed automatically on the ephemeral runner |
| sudo | In CI, passwordless sudo proven by `sudo -n true`. On a real host, sudo present and available to the running user, measured without prompting for a password in a default run | Yes | Sudo unavailable diagnosis. Report-only check: `sudo -v`. If sudo is absent, install it with the distribution package manager and grant the user sudo rights, then rerun. In CI a runner without passwordless sudo is a blocking check with status FAIL `[x]` and verdict NOT READY |
| Memory | RAM of 2 GiB or more. Below 4 GiB is WARN `[!]`, non-blocking | Yes below 2 GiB | Not enough memory diagnosis with measured and required values. Next action: resize the host or choose a larger runner, then rerun. Memory is measured in GiB and is separate from the disk pool, which is disk space in GiB. The two are never interchangeable |
| Free disk and pool | Free disk covers pool plus 20 GiB reserve plus 4 GiB headroom. Automatic pool in GiB is clamp(floor(free GiB minus 24), 2, 8). Free disk below 26 GiB is a blocking disk check with status FAIL `[x]` and verdict NOT READY. An explicit pool size must be an integer of 2 or more (zero or absent means automatic; anything else is a usage error, exit status 64) and is honoured when the same free disk rule passes for that pool | Yes, fixable in CI only | Disk reserve diagnosis naming free disk, pool, reserve and headroom. Report-only inspection command: `df -h /`. Next action on a real host: free space yourself until the rule passes, then rerun. Gesso never deletes files on a real host. In CI predeclared cleanup frees space automatically on the ephemeral runner |
| Ethernet interface and address | At least one non-loopback Ethernet interface carrying an IPv4 address | Yes | No usable interface diagnosis listing what was measured. Report-only inspection commands: `ip -brief link` and `ip -brief address`. To bring an interface up: `sudo ip link set INTERFACE up`, where INTERFACE is the measured interface name printed in the report, then rerun |
| Outbound HTTPS to the virtax release | HTTPS reachability of the virtax release endpoint, measured with a bounded request | Yes | Offline diagnosis naming the exact URL and the error returned. Report-only test command: `curl -I RELEASE-URL`, where RELEASE-URL is the exact URL printed in the report. Next action: fix DNS, firewall or proxy egress for that URL, then rerun |
| Tools: curl, tar, ssh | `curl`, `tar` and `ssh` present on PATH | Yes, fixable | Missing tool diagnosis naming each missing tool. Report-only command on Debian and Ubuntu: `sudo apt-get update && sudo apt-get install -y curl tar openssh-client`. On other distributions use the equivalent package manager command, then rerun. In CI missing tools are installed automatically |
| Ports | No fixed inbound port is required. Outbound HTTPS uses port 443. The machine public port is allocated at proof time and both read-backs use it as specified | Allocation failure at proof time is proof incomplete | If the public port cannot be allocated or only one read-back path answers while virtax is installed and healthy, the verdict is PARTIAL, never READY. Host curl to the public port is never used as proof, because the precursor run showed it is refused while machine-origin traffic answers |
| Existing install state | State measured and recorded: no install or installed and healthy as INFO `[i]`, installed and unhealthy as FAIL `[x]` | Unhealthy is Yes | An existing healthy install is left untouched. A default report-only run with every blocking check passing on re-measurement closes as ALREADY READY, exit status 0, stating that proof was not rerun. With `--apply`, and likewise in CI, there is no reinstall: proof is rerun against the untouched install and both read-backs must pass for READY, or READY WITH WARNINGS with WARN rows, otherwise PARTIAL. An existing unhealthy install is a blocking check with status FAIL `[x]` and verdict NOT READY, with a diagnosis: inspect the bundle, repair or remove the broken install following virtax guidance, then rerun. Gesso never deletes or reinstalls over a working install |

#### Assets and image brief

| Asset | Role | Subject and composition | Safe area / crop | Source, licence, fallback |
|---|---|---|---|---|
| Passing run terminal capture | Product UI proof, foreground in README and proof page | Real Gesso run output in a simple frame, radius 8, border token, no device shell | Verdict and ledger rows fully visible, crop survives phone width | Self-produced from a real run, sanitised, run link and date in caption. Fallback is the precursor run 52385128295 output, labelled as precursor |
| Failing run capture | Product UI proof | Disk reserve fault with diagnosis and NOT READY closing line, real run | Failing row, diagnosis and closing verdict visible | Missing today. Sample-labelled excerpt until captured during build by running the tool broken on purpose |
| Diagnosis excerpt | Product UI proof | Diagnosis block from the failing run | Fault, evidence and next action visible | Same status as the failing capture |
| Wordmark and ledger mark | Brand | Inter 600 wordmark, three ruled rows with a status tick, inline SVG | Legible at 16px as favicon | Hand-authored, owned |
| Demo video | Motion | Real run screen recording, three minutes or less, captions or transcript | Closing verdict as poster frame if a poster is needed | Self-produced recording. Hosting choice at hand-in |

Backgrounds: none anywhere. Terminal uses the reader's terminal surface. README background is GitHub rendering. Proof page sections use solid surface tokens, evidence blocks use the solid ledger surface, the capability pipeline uses coded lines only as diagram connectors with a text alternative. No gradient, photographic, textured or video background in any section.

### README

- **Purpose:** second surface. A self-hoster gets real server instructions first, a judge gets one-click reproducible proof second, a developer gets the checks and diagnosis reference.
- **Entry conditions:** repository link, search result, proof page link.
- **Lead / focal point:** name and one-line identity, immediately followed by the real terminal artefact with its run link.
- **Reading order:** the sections in the page map, in that order. Real server instructions before GitHub Actions usage. The evidence spine sits after Actions usage and carries three anchored blocks: passing run, failing run and diagnosis.
- **Composition:** GitHub rendering, headings and narrow tables that avoid horizontal scrolling on a phone where possible, short code blocks, contents anchor list after the opening. No image carries information the text does not also carry.
- **Navigation:** anchor links, normal browser behaviour.
- **Primary action:** copy the one workflow step. Secondary action: read real server instructions.
- **Layering:** none.

Content rules: the evidence spine carries exactly three blocks, passing run, failing run and diagnosis, each a short ledger excerpt plus its outcome and closing verdict line, real run output labelled where sample. Checks reference lists every check in the catalogue, its required value, whether it blocks and its fix. Diagnosis reference lists every diagnosis in the fault mapping, its fault, its next action and its report-only command. Action inputs and CLI flags are documented with types and defaults exactly as specified in section 10. The JSON report and log bundle are documented as always produced locally and always uploaded by the workflow, and the exit map is documented exactly as implemented: READY, READY WITH WARNINGS and ALREADY READY 0, NOT READY and UNSUPPORTED HOST 1, INCOMPLETE 2, PARTIAL 3, usage and configuration errors 64 with no verdict claimed. FAIL is documented as a check status only, never a verdict. What is new states what was built during the hackathon, as the hand-in requires. Licence is MIT, ownership is Paul's, with a link to virtax and the hackathon in the plain closing. No proof wall, no asymmetric editorial spread, no invented claims.

### Proof page

- **Purpose:** third surface. Real evidence for a judge or developer who will not read a log first.
- **Entry conditions:** page link once published on GitHub Pages after the repository goes public. While the repository is private the page is built and screenshot-checked locally.
- **Lead / focal point:** editorial statement plus the real terminal artefact.
- **Reading order:** top bar, editorial opening and artefact, evidence spine blocks, capability pipeline, metrics, quiet closing.
- **Composition:** one strict column, content width 1120px maximum, text measure 68ch, ledger tables full content width, page padding 20px mobile at 640 CSS px and below, 32px tablet from 641 to 1024 CSS px, 48px desktop above 1024 CSS px. Static top bar, wordmark left, visible links on tablet and desktop, disclosure of ordinary links on mobile, not sticky. Status chips are always used, word plus icon. Every link and control has a touch target of at least 44px by 44px. Evidence blocks on `--surface-ledger` with `--radius-m`, ledger rows separated by dividers, no nested cards.
- **Navigation:** anchor links to evidence blocks, pipeline and closing. Disclosure contract in section 7.
- **Primary action:** copy the one workflow step, with copy confirmation and copy failure text. Secondary links distinct in the closing.
- **Layering:** z-index map in section 4. Disclosure panel is the only floating layer.

#### Element-level implementation detail, proof page

| Element / component | Semantic structure and exact copy | Exact classes or concrete style values | Visual states and behaviour | Responsive overrides |
|---|---|---|---|---|
| Top bar | Header, wordmark and ledger mark left, nav links right, disclosure control labelled Menu on mobile, visible Close control inside the open panel | Solid `--surface`, 1px `--border` bottom rule, `--z-topbar` 10, links and controls at least 44px by 44px | Links default, hover uses `--surface-hover` and underline offset transition 120ms, focus ring 2px offset 2px instant, disabled uses the disabled tokens | At 640 CSS px and below links move into the disclosure panel. From 641 CSS px links are visible in the bar |
| Editorial opening | H1 name and one-line identity, short prose, primary copy action with visible copy failure state, secondary server instructions link | Display 40/44 Inter on desktop, 32/38 on mobile, body 16/26, measure 68ch, section gap 64px, copy control at least 44px tall | Present at first paint, no entrance animation. Hover uses `--action-hover`. Copy success swaps the label to Copied for 1600ms. Copy failure swaps the label to Copy failed and shows manual selection instructions beside the control. Until `site/app.js` enables it, the control is disabled with the disabled tokens and the manual copy instruction is shown, so a scriptless page never offers a dead control | Display 32/38 at 640 CSS px and below, measure preserved |
| Terminal artefact | Figure with real capture, caption with run link and date, alt text stating verdict and key measured values | `--radius-m` 8px, 1px `--border`, `--z-artefact` 1, ledger mono 13.5/22 for any live text excerpt | Static. Sample label in caption and alt text until real | Full content width, no horizontal overflow at 320px |
| Evidence block | Section with heading, ledger table with status chips, outcome line | `--surface-ledger`, `--radius-m`, row padding 8px vertical, dividers 1px `--border`, header rule 2px `--border-strong` | Anchor target tint fade 600ms once, removed under reduced motion. Every status chip carries word and icon together | Table columns stack by content pressure, status chip word and icon always visible |
| Capability pipeline | Ordered list of four stages with connector lines and text alternative | Caption 12.5/18 uppercase tracking 0.08em stage labels, coded lines only | Static | Stacks vertically on phone |
| Metrics | Ledger rows of real values labelled by run | Ledger mono tabular numerals | Static, no count-up animation | Stacks with the ledger |
| Closing | Quiet typographic block, one primary action, secondary links | Section gap 64px, solid `--surface`, no video | Static | Single column |

Styling system is hand-written CSS with the tokens in section 4 as custom properties. Semantic class names, no utility framework. Motion is native CSS only. The proof page script is `site/app.js` and owns only the disclosure behaviour and the copy action, including its failure state. The page reads fully with the script absent: navigation links show stacked instead of behind the disclosure, the copy control stays disabled with manual copy instructions, and the workflow step text stays selectable for manual copying.

## 7. Interactions and state behaviour

Gesso performs a real action. In ephemeral CI it changes the runner automatically, freeing disk, enabling KVM access, installing virtax and booting a machine. On a real host the default run is preflight and report-only fixes with exact commands and changes nothing, and `--apply` installs and proves only after every blocking check passes. It is not information-only.

### Interaction table

| Element | Input / trigger | State change | Feedback / timing | Reverse or recovery | Keyboard / alternate input |
|---|---|---|---|---|---|
| Workflow step in CI | Push or manual dispatch | Host goes from unprepared to proven automatically, or stops at the first blocking fault with a diagnosis. The apply input is ignored in CI because CI is always automatic | Opening line `GESSO VERDICT: MEASURING` first, staged ledger lines as stages complete, warnings listed in the closing section, closing verdict with exit status. JSON report and bundle always produced and always uploaded | Fresh rerun re-measures everything. Ephemeral runner discarded at job end | Not applicable, CI driven |
| Command on a real host, default | One local command without `--apply` | Preflight and report-only fixes only. Nothing is installed or changed | Report-only rows marked clearly with exact commands. Blocking faults close as NOT READY, exit status 1, and an unsupported operating system or architecture closes as UNSUPPORTED HOST, exit status 1. A clean preflight with no existing healthy install that stops at the report-only boundary closes as INCOMPLETE, exit status 2, naming the rerun with `--apply` as the next action. An existing healthy install re-measured with every blocking check passing closes as ALREADY READY, exit status 0, left untouched with proof not rerun stated plainly | User acts on the printed commands, then reruns. An existing healthy install is detected and left untouched | Full keyboard, Ctrl-C interrupts |
| Command on a real host with `--apply` | One local command with `--apply` | Installs and proves, only after every blocking check passes or is fixed by the user. An existing healthy install is left untouched and proof is rerun against it instead of reinstalling | Same ledger, then install stages where needed and both proof read-backs. Both read-backs pass for READY or READY WITH WARNINGS, incomplete proof or one read-back only is PARTIAL, exit status 3 | Rerun is idempotent. A working install is never reinstalled over | Full keyboard, Ctrl-C interrupts |
| Interruption | Ctrl-C locally, job cancellation in CI, overall timeout | Stops at the current stage boundary where possible | INCOMPLETE verdict, exit status 2, naming the stage reached and what is safe, partial host changes named. Never NOT READY, never UNSUPPORTED HOST, never READY and never ALREADY READY. JSON report and bundle still produced locally from the stage-boundary writes and uploaded, except that a second Ctrl-C or hard job cancellation can prevent the final write, which the upload step tolerates with `if-no-files-found: ignore` | Rerun is the recovery path and re-measures the host. Second Ctrl-C exits immediately | Ctrl-C is the keyboard path |
| Slow external step | Download, install, machine boot | Bounded waiting with named stage progress, bounds as specified in section 6 | Verdict based on re-measurement. Download bound is 30 seconds per attempt with 3 retries and backoff of 2, 5 and 10 seconds, then an offline diagnosis with verdict NOT READY, exact URL and error. Machine proof wait is 120 seconds polling every 2 seconds, and expiry with virtax installed and healthy is PARTIAL, exit status 3, with last observed machine phase. Install stage bound is 10 minutes. Model bound is 5 seconds | Rerun. A late response never overwrites a newer measured verdict | Not applicable |
| Duplicate or concurrent run | Second push, second local run | CI concurrency group supersedes the older queued run on the same branch. Locally, the second run detects install in progress or an existing healthy install and reports instead of racing | Report states superseded, in progress or existing healthy install left untouched | Idempotent rerun is the duplicate protection | Not applicable |
| Log group | Expand or collapse in the GitHub log viewer | Long install output shows or hides | Verdict and failing check always outside collapsed groups | Collapse again, nothing lost | Keyboard operable through the log viewer |
| README anchor | Activate contents link | Jump to section | Normal browser behaviour | Back returns | Full keyboard |
| Proof page disclosure | Activate Menu control | Panel of ordinary links opens or closes, with a visible Close control inside the panel | Opacity and translateY 160ms open, 120ms close. On open, focus moves to the first link in the panel. On close by any route, focus returns to the Menu control immediately. Every link and the Close control are at least 44px by 44px | Escape, visible Close and outside press dismiss. Scroll position and URL preserved | Escape and visible Close, focus returns to the Menu control. Tab order follows the panel links in document order |
| Copy action | Activate copy control | Workflow step copied, or copy fails and the failure state shows | Success: label swaps to Copied for 1600ms, no movement, visible text confirmation announced politely. Failure: label swaps to Copy failed, instructions to select the workflow step text and copy it manually appear beside the control and stay until the next copy attempt, the text remains selectable, and the failure is announced politely. The control is never left looking successful after a failure | Copy again at any time. Manual selection always works, with or without the script | Full keyboard, visible focus, control at least 44px tall |

No custom gestures anywhere. The terminal owns keyboard input for Ctrl-C and scrolling its own buffer. The tool never captures scroll, wheel or selection. The GitHub log viewer and the browser own scroll, pinch zoom, find in page, back and forward. Pointer and touch only activate ordinary links, log group toggles and the disclosure control, each with a keyboard equivalent and visible focus.

### State inventory

Reachable states, each showing what happened, what is safe and the next action, status in words with symbol or icon and never colour alone: measuring, preflight running, check passed, check failed, check warning, check information, fixing, installing, proving, READY, READY WITH WARNINGS, ALREADY READY for a re-measured existing healthy install left untouched with proof not rerun stated, NOT READY with diagnosis, UNSUPPORTED HOST for an unsupported operating system or architecture, PARTIAL with proof run and incomplete or one read-back path, INCOMPLETE after interruption, cancellation, overall timeout or report-only stop with no existing healthy install, permission denied for sudo or KVM, offline or download failure, checksum mismatch, existing healthy install on rerun, report-only fix available on a real host, usage or configuration error, copy success and copy failure on the proof page.

Mapping to generic interface states: loading is stage running, validation is usage or configuration error with exit status 64 and no verdict, or a blocking unsupported host check closing as UNSUPPORTED HOST, error is NOT READY with diagnosis, and a successful report-only re-measurement of an existing healthy install is ALREADY READY, a partial outcome is PARTIAL with exit status 3 and is never presented as success, disabled is a fix Gesso will not perform in a default real host run with the reason and exact command stated, and on the proof page a control using the disabled tokens, expanded is a log group or disclosure open, destructive confirmation is the disk cleanup boundary, predeclared in CI and never performed on a real host. Empty, populated and selected do not apply and are not faked.

| Component / flow | Initial | First load | Refreshing with saved data | Empty | Success / partial outcome | Error / offline / retry | Interrupted / stale response | Disabled / permission |
|---|---|---|---|---|---|---|---|---|
| Terminal report | Opening line `GESSO VERDICT: MEASURING` printed first | Stage lines as stages complete, sequential with no rewriting when not a TTY | Rerun re-measures, no saved measurements trusted | Not applicable | READY, READY WITH WARNINGS with warnings listed in the closing section, ALREADY READY with proof not rerun stated, or PARTIAL named exactly with the incomplete proof path | NOT READY with diagnosis, UNSUPPORTED HOST naming the supported scope, offline names URL and error, checksum mismatch never executes, retry is rerun | INCOMPLETE naming stage reached, stale results never overwrite newer verdicts | Report-only fix rows in a default real host run, permission denied names sudo or KVM |
| Proof page | Content present at first paint | No loading state, static page | Refresh loses nothing | Not applicable | Copy confirmation text, status chips with word and icon | Copy failure state with manual selection instructions. Missing capture shows sample label, never a broken claim | Not applicable | Disabled tokens on any disabled control, with the reason in text where the control matters |

### State transitions

| Current state | Event / guard | Next state | Visible feedback | Data kept or cleared |
|---|---|---|---|---|
| Initial | Run starts | Measuring, then preflight running | Opening line `GESSO VERDICT: MEASURING` printed first, then stage heading and ledger rows | Nothing kept from earlier runs |
| Preflight running | All blocking checks pass or are fixable, in CI or with `--apply` | Fixing, then installing | Fix rows, install stage lines | Measurements kept in the report |
| Preflight running | All blocking checks pass, real host without `--apply`, no existing healthy install | Report-only stop, INCOMPLETE | Report-only fix rows, INCOMPLETE closing verdict exit status 2, next action rerun with `--apply` | JSON report and bundle produced locally, nothing changed on the host |
| Preflight running | Every blocking check passes on re-measurement, real host without `--apply`, existing healthy install found | ALREADY READY | Existing install row as INFO `[i]`, install left untouched, report and closing reason state that proof was not rerun, ALREADY READY closing verdict exit status 0, any WARN rows listed in the closing section | JSON report and bundle produced locally, nothing changed on the host, no fresh proof claimed |
| Preflight running | Blocking fault found on a supported host | NOT READY with diagnosis | Diagnosis block, failing rows at status FAIL `[x]`, NOT READY closing verdict, exit status 1 | Report, JSON report and sanitised bundle kept and uploaded by the workflow |
| Installing | Install healthy | Proving | Machine proof rows | Install evidence kept |
| Proving | Machine serving page proven by both read-backs, machine address and machine-origin public port | READY, or READY WITH WARNINGS when WARN rows exist | Closing verdict exit status 0, warnings listed in the closing section when present | Full report kept |
| Proving | Only one read-back path answers | PARTIAL | PARTIAL closing verdict, exit status 3, the answering and silent paths both named. Never READY | Full report kept |
| Proving | Machine proof wait of 120 seconds expires with virtax installed and healthy | PARTIAL | PARTIAL closing verdict, exit status 3, last observed machine phase named | Evidence kept, no success claimed |
| Any running state | Ctrl-C, cancellation or overall timeout | INCOMPLETE | INCOMPLETE closing verdict, exit status 2, naming stage reached and what is safe | Partial changes named, evidence kept, JSON report and bundle still produced |
| Initial | Invalid arguments or configuration | Usage error | Opening measuring line already printed first, then a plain usage message, exit status 64, nothing measured, no final verdict claimed | Nothing changed |
| Initial on a real host with `--apply` | Existing healthy install detected and every blocking check passes | Install skipped, proof rerun | Existing install row as INFO `[i]`, install left untouched, proof rerun against it. Both read-backs pass for READY, or READY WITH WARNINGS when WARN rows exist, otherwise PARTIAL exit status 3 | Nothing changed by the detection itself |
| Initial on a real host without `--apply` | Existing healthy install detected but a blocking check fails on re-measurement | NOT READY, or UNSUPPORTED HOST when the operating system or architecture is unsupported | Diagnosis block, failing rows at status FAIL `[x]`, closing verdict exit status 1, install left untouched | Nothing changed |
| Initial | Unsupported operating system or architecture | UNSUPPORTED HOST with unsupported host diagnosis | Operating system or architecture row at status FAIL `[x]`, UNSUPPORTED HOST closing verdict, exit status 1, measured platform or architecture and supported scope named | Nothing changed |

Confirmation and retry rules: disk cleanup in CI is automatic and predeclared in the workflow. Disk cleanup never happens on a real host by Gesso itself. Install and proof on a real host need `--apply` and every blocking check passing first. The report-only ALREADY READY outcome needs no `--apply` because it installs nothing and reruns no proof, and it says so. Concurrent CI runs supersede older queued runs on the same branch. Retry is always a fresh rerun re-measuring everything, inside the bounded waits in section 6.

### Motion and transitions

| Motion | Purpose and trigger | Exact start to end / path | Duration, delay, easing, replay | Reduced-motion, interruption, pause, cleanup / fallback |
|---|---|---|---|---|
| Proof page entrance | None. Content present at first paint | No movement | None | Stillness is the character |
| Scrolling | Native scroll only | No scroll-linked animation, no parallax, no reveal on scroll | None | Nothing replays |
| Section transitions | Anchor jumps, `scroll-behavior: auto` | Instant jump, evidence target tint fade once | Tint 600ms, once per jump | Tint and any smooth scrolling removed under reduced motion |
| Disclosure open and close | Direct feedback on toggle | Opacity 0 to 1, translateY -4px to 0, reverse on close | Open 160ms ease-out cubic-bezier(0.2, 0, 0, 1), close 120ms ease-in, no delay, every toggle | Translation removed under reduced motion, state change instant and complete, focus contract intact. Toggling mid-animation reverses from current state |
| Copy confirmation and failure | Feedback that copying worked or failed | Success: label Copy to Copied, no movement. Failure: label Copy to Copy failed with manual selection instructions beside the control | Success label restores after 1600ms. Failure label and instructions stay until the next copy attempt | Text confirmation and failure instructions kept under reduced motion |
| Link hover | Affordance | Underline offset shift | 120ms | Instant under reduced motion |
| Focus ring | Keyboard position | Appears instantly, never animated | 0ms | Unchanged |
| Terminal stage progress | Named progress during long stages | Stage lines as stages complete, elapsed seconds on the stage line on a TTY only | Updated once per second on a TTY, verdict lines never animate | Elapsed indicator off under reduced settings and in logs. Non-TTY output is sequential with no rewriting and no spinner frames |
| Demo video | Show the real run | Real recording at real speed with cuts | Three minutes or less | Captions or transcript. Poster frame is the closing verdict |

Cleanup: no loops, no observers, no animation frames running after transitions end. Motion is never required to understand status and never blocks input.

## 8. Responsive and adaptive behaviour

| Context / exact breakpoint or content condition | Layout change with concrete values | Navigation/input change | What must remain visible |
|---|---|---|---|
| Mobile, 640 CSS px and below, 320 CSS px minimum | Proof page single column, padding 20px, display 32/38, ledger columns stack by content pressure, artefact full width | Disclosure of ordinary links, focus to first link on open, visible Close control, every target at least 44px by 44px | Verdict, status chips with word and icon, measured and required values, primary action |
| Tablet, 641 to 1024 CSS px | Padding 32px, content width grows toward 1120px, ledger tables keep columns where they fit without horizontal scrolling | Visible links in static top bar, every target at least 44px by 44px | Evidence blocks, status chips and closing action |
| Desktop, above 1024 CSS px | Padding 48px, content width 1120px maximum, text measure 68ch, ledger full width | Visible links in static top bar | Whole ledger structure, no stretched rows |
| Landscape / short viewport | Normal scrolling, no fixed elements to collide | Unchanged | Primary action reachable by scroll |
| Larger text / translation | Text reflows, tables stack, no truncation of verdict, check name or next action | Unchanged | Status words and next action |
| Terminal 80 columns | Designed layout, aligned ledger columns | Keyboard and log reading | Verdict bookends, every row |
| Terminal 60 columns | Measured and required values stack | Unchanged | Verdict line, check names, next action, never truncated |
| Terminal above 120 columns | Rows do not stretch | Unchanged | Ledger alignment |
| README on phone | Narrow tables, short code blocks, contents anchors | Anchor links | Server instructions and the one workflow step |

Content order and task priority are preserved at every size. No hover-only content. No horizontal overflow on the proof page. Pinch zoom preserved everywhere.

## 9. Accessibility and usability requirements

- **Semantic roles / labels:** proof page uses header, nav, main, section with headings, figure with caption, ordered list for the pipeline, table with header cells for ledgers. Copy, Menu and Close controls carry visible text labels, and status chips carry the status word as text, not only as an icon.
- **Keyboard and focus order:** document order. Disclosure focus moves to the first link in the panel on open and returns to the Menu control on close by Escape, the visible Close control or outside press. Terminal is fully keyboard driven.
- **Visible focus treatment:** 2px `--focus` ring, 2px offset, appears instantly, visible on every surface in both themes.
- **Screen reader status announcements:** status always in words, with an icon in web status chips and a bracket symbol in the terminal, never colour, icon or symbol alone. Alt text for every capture states the verdict and key measured values, so no image carries information the text does not. Copy confirmation and copy failure are visible text announced politely, and the copy failure state gives manual selection instructions that stay until the next copy attempt.
- **Contrast requirements:** WCAG 2.2 AA for web surfaces. Body text above 12 to 1, muted above 7 to 1, action, status chip and disabled text above 4.5 to 1 on their surfaces, checked on actual rendered pairs including the exact light and dark hover and disabled tokens in section 4, focus, and every status chip word and icon pair during build.
- **Touch target and spacing:** every link and control, including top bar links, Menu, the visible Close control, disclosure links and the copy control, has a touch target of at least 44px by 44px with spacing from the 4px scale. No hover-only actions.
- **Reduced-motion behaviour:** `prefers-reduced-motion: reduce` removes disclosure translation, anchor tint and any smooth scrolling. State changes remain instant and complete. Terminal elapsed indicator off. Every state change survives with motion removed.
- **Text scaling, zoom, captions, or alternate content:** pinch zoom preserved, text reflow at enlarged sizes, demo video captions or transcript, pipeline text alternative, JSON report as the machine-readable alternative to the terminal report.
- **Error explanation and recovery:** every failure names the fault, the evidence, what is safe and the exact next action, with a rerun path.
- **Platform accessibility behaviour:** terminal baseline is linear reading order, verdict in words at start and end, no information only by alignment, colour or symbols, documented exit codes. Colour enhancement only, `NO_COLOR` and `TERM=dumb` respected. Non-TTY output is sequential with no rewriting, opening line `GESSO VERDICT: MEASURING` first and closing verdict last, and the exit map in section 6 is documented in the README.

Compliance is verified by testing, not claimed from this checklist.

## 10. Technical approach and tools

- **Existing stack / architecture:** TypeScript on Node 24, npm with lockfile and exact pinned versions, no web framework. One codebase serves the CLI and the composite GitHub Action. Proof page is one static HTML file with hand-written CSS tokens and its script at `site/app.js`, native CSS motion only.
- **Components to reuse:** none exist. Ledger row, verdict line, evidence block and disclosure are defined once in this specification and reused across surfaces in their native form.
- **New dependencies, each approved by Paul on 2026-12-28. Replacing, adding or changing the version of any dependency needs Paul's approval before the change is adopted:**
  - virtax SDK 0.1.25, Apache-2.0, free. Cluster API, machine capture, exec, ports, guest service. Entry repository dependency, pinned exact. Verified installed and imported during ideation.
  - zod 4.6.7, MIT, free. Config, JSON report schema and model output validation. Pinned exact. Verified running.
  - citty 0.2.2, MIT, free. CLI argument parsing. Pinned exact. Verified running.
  - tar 8.2.3, BlueOak-1.0.0, free. Sanitised log bundle, always produced locally on every run that passes argument parsing. Pinned exact. Verified running.
  - TypeScript 7.1.2, Apache-2.0, development dependency. Compiler, strict mode. Node built-in test runner for unit tests against a fake virtax API, no test framework dependency.
  - Node built-ins otherwise: fetch for the local model API, crypto, fs, child_process. No database.
  - Inter and IBM Plex Mono, SIL Open Font License 1.1, self-hosted woff2 in the repository, no CDN, no tracking.
- **Packaging:** composite action, `action.yml` with `runs.using: composite`, runs in the caller's job sharing the runner. The action builds inside the action itself: its steps print the opening line `GESSO VERDICT: MEASURING` first, set up Node 24 with `actions/setup-node@v4`, then run `npm ci` and `npm run build` in the action directory, then run the built CLI. The action passes its `mode` input to the CLI only through the internal environment variable `GESSO_MODE`, one of `auto`, `ci` or `real-host`; there is no mode flag, and an invalid `GESSO_MODE` value is a usage error, exit status 64. No built output is committed to the repository and the build directory is gitignored, so the source in the repository is always what runs. A build failure closes with a NOT READY verdict line and a failing step. CLI distribution is repository only for the hackathon. The npm name `gesso` is taken by an unrelated package, so no bare-name publish. Scoped npm publishing after hand-in is decided: Paul decided on 2026-12-28 to publish under a scoped npm name after hand-in. No publish before hand-in. The npm account and publish step happen after hand-in, then.
- **Action inputs:** the composite action takes exactly these inputs. Invalid values are usage and configuration errors, exit status 64, before measurement.

| Input | Type | Default | Meaning |
|---|---|---|---|
| `mode` | string, one of `auto`, `ci`, `real-host` | `auto` | `auto` detects CI from the environment. `ci` forces the automatic CI sequence. `real-host` forces real host behaviour. Passed to the CLI only as the internal `GESSO_MODE` environment variable |
| `apply` | boolean | `false` | Real host only: install and prove once every blocking check passes. Ignored in CI, where the sequence is automatic. False on a real host means preflight and report-only fixes |
| `pool-size-gib` | number | `0` | Disk pool in GiB. Zero means automatic, clamp(floor(free GiB minus 24), 2, 8). An explicit non-zero value must be an integer of 2 or more, otherwise it is a usage error, exit status 64. A valid explicit value is honoured when free disk covers pool plus 20 GiB reserve plus 4 GiB headroom |
| `workload-image` | string | empty | Empty means the built-in busybox proof. A non-empty value names the optional user workload image for the proof machine |
| `json-report` | path | `gesso-report.json` | Where the JSON report is always written locally |
| `bundle` | path | `gesso-bundle.tar.gz` | Where the sanitised log bundle is always written locally |
| `explain` | boolean | `true` | Allows the optional local model explanation. The model is optional, bounded at 5 seconds, and never decides or blocks the verdict |
| `timeout-seconds` | number | `600` | Overall run bound in seconds. Expiry is INCOMPLETE, exit status 2 |

- **Action outputs:** the verdict, the JSON report path and the bundle path. On a usage or configuration error the verdict output is an empty string, the report and bundle path outputs are empty strings, and the exit status is 64.
- **CLI flags:** the CLI takes exactly these flags, mirroring the action inputs. Mode reaches the CLI only through the internal `GESSO_MODE` environment variable set by the composite action, or is detected automatically on a direct CLI run; there is no mode flag and no positive explain flag, only `--no-explain`.

| Flag | Meaning |
|---|---|
| `--apply` | Real host only: install and prove once every blocking check passes. Without it a real host run is preflight and report-only fixes. Ignored in CI |
| `--json-report` | Path for the JSON report, always produced locally. Default `gesso-report.json` |
| `--bundle` | Path for the sanitised log bundle, always produced locally. Default `gesso-bundle.tar.gz` |
| `--workload-image` | Optional user workload image. Empty or absent means the built-in busybox proof |
| `--pool-size-gib` | Disk pool in GiB. Zero or absent means the automatic formula. An explicit non-zero value must be an integer of 2 or more; 1, fractions, negative and non-numeric values are usage errors, exit status 64 |
| `--no-explain` | Disables the optional local model explanation. The deterministic explanation is used |
| `--timeout-seconds` | Overall run bound in seconds, default 600. Zero, negative or non-numeric values are usage errors, exit status 64 |

- **Download integrity:** the virtax release and its SHA256SUMS file are fetched from the same virtax release over HTTPS only, inside the download bound of 30 seconds per attempt with 3 retries and backoff of 2, 5 and 10 seconds. The checksum is verified before the installer is executed. A mismatch, or a missing SHA256SUMS, is a NOT READY diagnosis and nothing is executed.
- **Report and bundle production:** every run that passes argument parsing always produces the JSON report and the sanitised log bundle locally at the configured paths, on READY, READY WITH WARNINGS, ALREADY READY, NOT READY, UNSUPPORTED HOST, PARTIAL and INCOMPLETE outcomes alike, with operator keys and secrets excluded. Both files are written at each stage boundary, so the latest completed stage is on disk if the run then stops. The one exception is a second Ctrl-C or a hard cancellation of the job, which can prevent the final write and may leave the last stage-boundary copy, or no files if it lands before the first write. The composite action always uploads both from within the caller's job, using `actions/upload-artifact@v4` with `if-no-files-found: ignore` in a step that runs on every verdict, so the evidence survives a failing step and a missing file never masks the verdict or the exit status. Usage and configuration errors exit 64 before measurement, may leave no files, and leave the verdict output and the report and bundle path outputs as empty strings.
- **Services and tools:** GitHub CLI already signed in as Paul with repo and workflow scopes, approved by him, for repository creation after authorisation, workflow pushes and run logs. Its version is not pinned by this specification and its use is governed by the service terms of the provider. Commits as psycho x. under `dr4ken-soul`, never showing an AI author. Ollama local with qwen2.5-coder:1.5b, the model under Apache-2.0, free, no signup, no card, localhost only, diagnosis explanation only, optional and offline-safe, bounded at 5 seconds, never blocks the verdict. The Ollama version is not pinned by this specification and its use is governed by its service terms. GitHub Actions and GitHub Pages are hosted services governed by the provider service terms; the workflow action versions pinned in this section are exact and are not floated. Demo video hosting on YouTube unlisted, Loom or an accessible file link is Paul's choice at hand-in, and YouTube and Loom are hosted services with versions not pinned, governed by their service terms. No new agent skills, MCP servers, registries or research services. No paid or authenticated service beyond the accounts Paul has already approved. No analytics.
- **Repository and hosting:** new repository `dr4ken-soul/gesso`, main branch, private during build, public at hand-in. The documents were approved at Gate 9 on 2026-12-28, and the repository is created only after Paul explicitly authorises implementation. Proof page on GitHub Pages once public, free for public repositories, published from `site/` by a Pages workflow using `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3` with path `site/`, and `actions/deploy-pages@v4`.
- **Image/video/3D/rendering approach:** real captures and a real screen recording only. No 3D runtime, no video rendering pipeline, no generated imagery, no stock. Screenshot QA of the proof page against this specification at mobile, tablet and desktop breakpoints, light and dark, reduced motion, using existing browser capability.
- **Loading, fallback, cleanup, and error handling:** bounded waits exactly as specified in section 6: download 30 seconds per attempt with 3 retries and backoff of 2, 5 and 10 seconds, then an offline diagnosis with verdict NOT READY; checksum verified from SHA256SUMS in the same release over HTTPS before execution; install stage bound 10 minutes; machine proof wait 120 seconds polling every 2 seconds, with expiry or one read-back path as PARTIAL, exit status 3; model bound 5 seconds with deterministic explanation fallback; overall bound from `timeout-seconds`, default 600, with expiry as INCOMPLETE, exit status 2. No animation loops or observers to clean up.
- **Performance considerations:** one static page, self-hosted fonts, no framework bundle. The CI cycle is dominated by disk cleanup and install. The precursor run 52385128295 was observed at approximately 4 to 5 minutes from push to booted machine, and that observed precursor figure is the source for any cycle time statement, not a guarantee for Gesso runs. The overall default bound of 600 seconds sits above that observed cycle. Code is tested locally against a fake virtax API so Actions runs are integration proof, not trial and error.
- **Secrets or user data:** operator API keys and secrets never in logs, JSON report, bundle or repository. `.virtax-state/` is gitignored, as is the action build output, which is built inside the action by `npm ci` and `npm run build` and never committed. Workflow permissions least privilege. Nothing sent anywhere, no telemetry. Model runs on localhost, no data leaves the job. The JSON report and bundle are always produced locally and always uploaded by the workflow, sanitised, so evidence handling is identical on success and failure.

## 11. Acceptance criteria

- [ ] From a cold start, one workflow step in CI reaches READY, or READY WITH WARNINGS when non-blocking warnings exist, with a busybox machine proven serving a page by both read-backs, or stops at the first blocking fault with a named diagnosis and NOT READY, exit status 1. An unsupported operating system or architecture stops with UNSUPPORTED HOST, exit status 1.
- [ ] The opening line `GESSO VERDICT: MEASURING` is printed first on every run, including an action build failure, and the closing line carries the final verdict with a matching exit status. Non-TTY output is sequential with no rewriting.
- [ ] Every check in the catalogue shows measured value, required value and status word with its symbol, PASS `[ok]`, FAIL `[x]`, WARN `[!]` or INFO `[i]`. WARN is non-blocking only, warnings are listed in the closing section, and blocking issues carry check status FAIL `[x]`, closing as NOT READY, or UNSUPPORTED HOST for an unsupported operating system or architecture. FAIL never appears as a verdict.
- [ ] The exit map holds exactly: READY, READY WITH WARNINGS and ALREADY READY exit 0, NOT READY and UNSUPPORTED HOST exit 1, INCOMPLETE exits 2, PARTIAL exits 3, and usage and configuration errors exit 64 with no verdict claimed.
- [ ] A deliberately broken host, free disk below 26 GiB or below pool plus 20 GiB reserve plus 4 GiB headroom, produces a diagnosis naming that fault and its fix, with NOT READY, exit status 1, and a real capture for the evidence spine. The automatic pool follows clamp(floor(free GiB minus 24), 2, 8).
- [ ] On a real host the default run is preflight and report-only fixes with exact commands, deletes nothing and changes nothing. `--apply` installs and proves only after every blocking check passes. In CI the sequence is automatic and the apply input is ignored.
- [ ] A default report-only rerun on a host with an existing healthy install re-measures every check, leaves the working install untouched, states that proof was not rerun, and closes as ALREADY READY, exit status 0, when every blocking check passes. The same host with `--apply` reruns proof against the untouched install and closes as READY, or READY WITH WARNINGS with WARN rows, only when both read-backs pass, otherwise PARTIAL, exit status 3.
- [ ] A non-Linux operating system or a non x86-64 architecture carries check status FAIL `[x]`, names the measured platform or architecture and the supported scope, changes nothing, and closes as UNSUPPORTED HOST, exit status 1.
- [ ] Interruption, cancellation and overall timeout produce INCOMPLETE, exit status 2, naming the stage reached. Proof expiry or one read-back path with virtax installed and healthy produces PARTIAL, exit status 3, never READY.
- [ ] Proof requires both read-backs, by machine address and by machine-origin traffic to the allocated public port, and never host curl to the public port.
- [ ] Bounded waits hold: download 30 seconds per attempt with 3 retries and backoff of 2, 5 and 10 seconds, machine proof wait 120 seconds polling every 2 seconds, install stage bound 10 minutes, model bound 5 seconds, overall bound from `timeout-seconds` with default 600.
- [ ] The virtax release checksum is verified from SHA256SUMS in the same release over HTTPS before the installer executes, and a mismatch is NOT READY, exit status 1, with nothing executed.
- [ ] The composite action builds inside the action with `npm ci` and `npm run build`, and no built output is committed to the repository.
- [ ] Action inputs and CLI flags match section 10 exactly, including types, defaults and the ignored apply input in CI.
- [ ] The JSON report and sanitised bundle are always produced locally on every run that passes argument parsing, the workflow always uploads both, the JSON report validates against its schema, and neither file contains operator keys or secrets.
- [ ] The optional model explanation and optional user workload image are optional milestones. The core path reaches READY with both absent, and the proof page script is `site/app.js`.
- [ ] Terminal report reads correctly at 80 and 60 columns, in a pipe with no colour, with `NO_COLOR`, and in the GitHub log viewer on a phone. Verdict and failing check sit outside collapsed groups.
- [ ] README order matches section 5, real server instructions before Actions usage, evidence spine of three blocks (passing run, failing run, diagnosis) real or labelled sample, checks and diagnosis references matching the catalogue and fault mapping, action inputs, CLI flags, JSON report, bundle and exit map documented, tables phone-safe, what is new stated, MIT licence stated.
- [ ] Proof page matches section 6 at 320px, mobile at 640 CSS px and below, tablet from 641 to 1024 CSS px and desktop above 1024 CSS px, light and dark, reduced motion, keyboard only. Disclosure opens with focus on the first link, carries a visible Close control and returns focus to Menu on close. Every touch target is at least 44px by 44px. Status chips always carry word and icon. Copy confirmation and copy failure both show as text, with manual selection instructions on failure.
- [ ] Contrast pairs pass their stated ratios on rendered values, including the exact light and dark hover and disabled tokens, focus and every status chip pair.
- [ ] Assets are real captures or clearly labelled sample. No invented metrics, users, logos or testimonials anywhere.
- [ ] Demo video is three minutes or less, shows a real run, and carries captions or a transcript.
- [ ] A judge rerun from the public repository reproduces the green verdict with no manual steps.
- [ ] No em dashes and no en dashes in any user-facing text, document or file. British English throughout, with code identifiers and proper names left exact.

## 12. Handoff notes

- **Open questions requiring user input:** none on document approval. Gate 9 was approved by Paul on 2026-12-28, the project documents are approved and the companion build documents are written. Implementation is held: Paul decided on 2026-12-28 to hold implementation, and it starts only when he explicitly authorises it. Demo video hosting is decided at hand-in, as Paul decided on 2026-12-28. Check names, diagnosis wording and next action wording come to Paul for approval in batches during build, as Paul decided on 2026-12-28. Any dependency replacement also needs Paul's approval when it arises.
- **Assumptions to confirm later:** failing run and diagnosis captures are produced during build. Demo video hosting is decided at hand-in, as Paul decided on 2026-12-28, from hosted services governed by their service terms with versions not pinned. Scoped npm publishing after hand-in is decided, as Paul decided on 2026-12-28: publish under a scoped npm name after hand-in, with the npm account and publish step then, and no publish before hand-in.
- **Reference links and research date:** virtax hackathon https://virtax.dev/hackathon/ and one-server setup https://docs.virtax.dev/setup/one-server, checked 2026-12-28. Proven run https://github.com/dr4ken-soul/virtax-runner-test/actions/runs/52385128295. Dependency versions and licences checked against the npm registry 2026-12-28. GitHub Pages limits checked against GitHub documentation 2026-12-28.
- **Known risks or deferred scope:** private repository runner is smaller, 2 CPU and 8 GB of memory, still above the virtax minimum, and the visibility flip to public must happen before the deadline. That 8 GB is runner memory and is separate from the disk pool in GiB, which is sized from free disk by clamp(floor(free GiB minus 24), 2, 8) and fails blocking below 26 GiB free. Memory and pool are measured and reported separately and never substituted for each other. The installer idea is copyable, which is why the repository stays private during build. Prize payment to Nigeria is unconfirmed in the rules checked.
- **Implementation order:** after Paul explicitly authorises implementation, repository creation, CLI core with fake-API unit tests, check catalogue, verdict and exit logic, composite action building inside the action, CI workflow proof, failing host capture, README with its three block evidence spine, proof page with `site/app.js`, screenshot QA, demo video, public flip, submission. The optional model explanation and optional user workload image are optional milestones after the core path proves READY, and neither blocks hand-in. Detail lives in the companion blueprint.

## 13. Spec completeness check

- [x] Every requested route, screen, section and important state is represented. Terminal report, README, proof page, JSON report, demo video, and the full reachable state list.
- [x] Each primary action has an explicit trigger, outcome, feedback and recovery path.
- [x] Data sources, permissions and consequential side effects are truthful and unambiguous. Fix authority, disk cleanup boundary and secret handling are stated.
- [x] User-facing copy is final where supplied. Unknown copy is marked sample until real runs produce it.
- [x] No custom visual system beyond the ledger exists. Its inputs, outputs and fallbacks are specified. No 3D, no canvas, no shader.
- [x] Every visually important component has concrete style values or terminal column rules. Shared tokens are defined once in section 4. The styling system is hand-written CSS, so concrete values stand in place of utility classes.
- [x] Motion has explicit initial and final values, triggers, timing and easing, replay and interruption behaviour, and reduced-motion fallback.
- [x] Breakpoints and responsive changes are concrete: mobile at 640 CSS px and below, tablet from 641 to 1024 CSS px, desktop above 1024 CSS px, plus terminal column widths.
- [x] Assets state role, provenance, crop and fallback. Product UI is authentic or labelled sample.
- [x] User requirements, observed references, research, decisions and assumptions are distinguished in section 1.
- [x] Every dependency has a named job, pinned version, licence and reason, and replacing, adding or changing one needs Paul approval. Hosted and local services have a named job and reason, with versions not pinned and use governed by their service terms where section 10 says so. Unused options stay uninstalled.
- [x] No example project name, identity, token, route, asset, technology choice or copy has carried over from any example document.
- [x] Token names, values, z-index map, dials, versions and acceptance criteria agree across sections.
- [x] Scroll, keyboard, pinch and back behaviour have a clear owner on every surface. Cancellation and interruption paths are defined.
- [x] One source of truth per surface: fresh host measurement for the report, real run evidence for README and proof page. Stale results never overwrite newer verdicts.
- [x] This specification stands alone as a project document, with guidance techniques embedded and working notes and reading records neither named nor copied. Gate 9 approval was given by Paul on 2026-12-28, the companion build documents are written, and implementation is held until Paul explicitly authorises it.
