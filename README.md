# Gesso

The preparatory layer that makes an unprepared host ready to carry virtax, and proves it.

One action: preflight the host, fix what is fixable, install virtax, boot a machine, serve a page and give a verdict. If the host cannot be made ready, Gesso names the exact fault and the next action. No silent failure. No fake success.

## What it does

- A terminal report is the main surface. It opens with the line `GESSO VERDICT: MEASURING`, shows a ledger of checks with measured against required, lists fixes, install stages, the machine proof, a diagnosis when one exists, warnings and a closing line that carries the final verdict and the exit status.
- The closing verdicts are READY, READY WITH WARNINGS, ALREADY READY, NOT READY, UNSUPPORTED HOST, INCOMPLETE and PARTIAL. FAIL is a check status only and is never a verdict.
- A JSON report (default `gesso-report.json`) and a sanitised log bundle (default `gesso-bundle.tar.gz`) are always produced on a measuring run.
- Two proof read-backs are required for READY: the machine answers by its machine address, and machine-origin traffic answers on the allocated public port. One path alone is PARTIAL, never READY.

## Run it on your host

The default command runs preflight and prints the fixes it would apply, and changes nothing on the host:

```bash
npx gesso
```

The same command with `--apply` installs virtax and proves the machine, once every blocking check passes:

```bash
npx gesso --apply
```

Gesso never deletes anything on a real host. Disk cleanup is CI only.

## Run it in CI

```yaml
steps:
  - uses: actions/checkout@v4
  - uses: dr4ken-soul/gesso@main
    with:
      mode: ci
```

In ephemeral CI the fixes run automatically in the predeclared workflow steps, including automatic disk cleanup on the runner.

## CLI flags

| Flag | Type | Default | Meaning |
|---|---|---|---|
| `--apply` | boolean | false | Install and prove on a real host after every blocking check passes. |
| `--json-report` | string | `gesso-report.json` | Path of the JSON report. |
| `--bundle` | string | `gesso-bundle.tar.gz` | Path of the sanitised log bundle. |
| `--workload-image` | string | empty | Image to prove with. Empty uses the default busybox proof image. |
| `--pool-size-gib` | integer | 0 | Explicit worker pool size in GiB, 2 or more. 0 derives it from free disk. A fractional or too small value is a usage error at exit status 64. |
| `--no-explain` | boolean | false | Do not ask a localhost model to explain a diagnosis. |
| `--timeout-seconds` | number | 600 | Overall run bound in seconds. |

Mode reaches the CLI only through the internal `GESSO_MODE` variable set by the action. A direct CLI run detects mode automatically from the environment, so `GESSO_MODE` is an internal implementation detail and is not documented as a user setting beyond this note.

## Environment

All three variables are optional. Gesso works with none of them set.

| Variable | Purpose | Default when blank |
|---|---|---|
| `VIRTAX_RELEASE_URL` | Base URL the installer and `SHA256SUMS` are fetched from. | `https://storage.googleapis.com/virtax-releases/latest` |
| `GESSO_MODEL_URL` | Local model endpoint for the optional diagnosis explanation. | `http://127.0.0.1:11434/api/generate` |
| `GESSO_TIMEOUT_SECONDS` | Overall run bound in seconds. | `600` |

The default release URL is the bucket the virtax installer script itself downloads from. Set `VIRTAX_RELEASE_URL` only when you host the same two files (`virtax-install-linux-x86_64` and `SHA256SUMS`) somewhere else, for example an internal mirror. The value is the folder that holds both files, with no trailing slash.

Contrast pairs for both themes, including hover, disabled and focus tokens, are listed in [docs/CONTRAST.md](docs/CONTRAST.md).

## Action inputs and outputs

Inputs: `mode` (`auto`), `apply` (`false`), `pool-size-gib` (`0`), `workload-image` (empty), `json-report` (`gesso-report.json`), `bundle` (`gesso-bundle.tar.gz`), `explain` (`true`) and `timeout-seconds` (`600`).

Outputs: `verdict`, `exit-code`, `json-report` and `bundle`.

## Exit map

| Verdict | Exit status |
|---|---|
| READY | 0 |
| READY WITH WARNINGS | 0 |
| ALREADY READY | 0 |
| NOT READY | 1 |
| UNSUPPORTED HOST | 1 |
| INCOMPLETE | 2 |
| PARTIAL | 3 |
| Usage or configuration error | 64 |

## Checks

Each row in the catalogue names the check, its required value, whether it blocks and its fix.

| Check | Required | Blocks | Fix |
|---|---|---|---|
| Operating system | Linux | yes | none |
| Architecture | x86-64 | yes | none |
| Distribution | a Linux distribution providing the rows below | yes | none |
| Kernel | 6.17 or later | yes | report-only |
| glibc | 2.34 or later | yes | report-only |
| systemd | running as init with systemctl answering | yes | report-only |
| KVM present | /dev/kvm exists | yes | report-only |
| KVM access | the run user can read and write /dev/kvm | yes | ci-automatic |
| Sudo | passwordless sudo, `sudo -n true` succeeds | yes | report-only |
| RAM | at least 2 GiB, warn below 4 GiB | yes | none |
| Disk free | at least pool size plus 24 GiB (8 GiB in CI) | yes | ci-automatic |
| Ethernet and address | an Ethernet interface carrying the cluster address | yes | report-only |
| HTTPS release | the virtax release endpoint reachable over HTTPS | yes | none |
| Required tools | curl, tar and ssh present | yes | ci-automatic |
| Existing install | absent, or present and healthy | yes | none |

## Diagnosis

Each diagnosis names the fault, the next action and the report-only command in the bundle. A healthy existing install is proved by re-measurement and is never reinstalled, reconfigured or deleted. Disk cleanup never runs on a real host by Gesso itself. On a real host the default run is preflight and report-only and changes nothing.

## What is new

Built during the hackathon for virtax. Gesso adds the preparatory and proving layer for the virtax single node installer: preflight, automatic CI fixes, install, machine proof with two read-backs, and verdicts with exit codes. The JSON report and the sanitised log bundle are produced locally on every measuring run and uploaded by the workflow.

Licence MIT, ownership Paul. Uses virtax. No telemetry, nothing is sent anywhere; the explain model is on localhost only.
