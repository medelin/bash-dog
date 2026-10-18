# Secret scanning (Kingfisher)

This repository runs **Kingfisher 2.13.0** on every push and pull request via
Forgejo Actions.

## Why Kingfisher

| Criterion | Kingfisher | TruffleHog OSS |
|---|---|---|
| License | **Apache-2.0** | AGPL-3.0 |
| Speed | Rust; fast on full history | Go; larger/slower |
| Forgejo/Gitea | Native `gitea` source support | Git/GitHub-focused |
| Live validation | Yes | Yes |
| Blast radius / revoke | Yes | Enterprise only |
| Binary size | ~25 MB | ~160 MB |

"TruffleHog Titan" is not an identifiable public product; TruffleHog Enterprise
is commercial. For a self-hosted Forgejo with a single runner, Kingfisher is the
better fit.

## How it runs

- Workflow: `.forgejo/workflows/secret-scan.yml`
- Script: `scripts/kingfisher-scan.sh`
- Runner label: `host` (xanadu Forgejo Actions runner)
- Scan: full Git history, `--validation-filter=actionable`
- Failure: the job exits non-zero if the filtered report contains findings.
- Report: JSON in `$RUNNER_TEMP/kingfisher-v2.13.0.json` (CI artifact/log).

The workflow runs **after** the push is accepted. To block a push before it
lands, a server-side pre-receive hook or branch protection with a required
status check is needed; that is a separate decision.

## Local run

```bash
./scripts/kingfisher-scan.sh
```

Set `KINGFISHER_BIN` if the binary is not at `~/.local/bin/kingfisher`.

## False positives

Use `--no-validate` only for ad-hoc research; CI uses `actionable` so invalid
placeholder tokens (e.g. documentation examples) are filtered. If a real
false positive remains, add a baseline or a narrow `--skip-regex` after review;
do not disable the job.

## Rollout

Apply the same two files to each active repository after migration. Keep the
runner label aligned with the actual runner (`host` on xanadu).
