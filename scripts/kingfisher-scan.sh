#!/usr/bin/env bash
# Kingfisher secret scan for Forgejo Actions.
#
# Chosen over TruffleHog OSS because Kingfisher is Apache-2.0, much faster,
# supports Gitea/Forgejo, and provides live validation + blast-radius/revoke.
# "TruffleHog Titan" is not an identifiable product; TruffleHog Enterprise is
# commercial and TruffleHog OSS is AGPL-3.0.
#
# CI policy: fail on actionable findings (active or high-confidence assumed-valid).
# A raw JSON report is written to $RUNNER_TEMP (or /tmp).
set -euo pipefail

VERSION="v2.13.0"
BINARY_SHA256="c3e253ed504e655061a29a3c74946732fdb36bcd3287725510728604a4caf519"
URL="https://github.com/mongodb/kingfisher/releases/download/${VERSION}/kingfisher-linux-x64.tgz"

BIN="${KINGFISHER_BIN:-$HOME/.local/bin/kingfisher}"
TMPDIR="${RUNNER_TEMP:-/tmp}"
REPORT="${TMPDIR}/kingfisher-${VERSION}.json"

if [[ ! -x "$BIN" ]]; then
  work="$(mktemp -d)"
  trap 'rm -rf "$work"' EXIT
  echo "Downloading Kingfisher ${VERSION}..."
  curl -fsSL "$URL" -o "$work/kingfisher.tgz"
  tar -xzf "$work/kingfisher.tgz" -C "$work"
  echo "${BINARY_SHA256}  ${work}/kingfisher" | sha256sum -c -
  install -Dm755 "$work/kingfisher" "$BIN"
fi

echo "Kingfisher: $("$BIN" --version 2>/dev/null || echo "$VERSION")"

set +e
"$BIN" scan . \
  --git-history=full \
  --validation-filter=actionable \
  --format=json \
  --output="$REPORT" \
  --no-update-check \
  --quiet \
  --jobs=4
scan_code=$?
set -e

python3 - "$REPORT" "$scan_code" <<'PY'
import json
import os
import sys

report, scan_code = sys.argv[1], int(sys.argv[2])
if scan_code not in (0, 200):
    print(f"Kingfisher failed (exit {scan_code})", file=sys.stderr)
    sys.exit(2)
if not os.path.exists(report):
    print(f"Kingfisher did not produce a report (exit {scan_code})", file=sys.stderr)
    sys.exit(2)
with open(report, encoding="utf-8") as fh:
    data = json.load(fh)
if not isinstance(data, dict) or "findings" not in data or not isinstance(data["findings"], list):
    print("Kingfisher report has an unexpected schema", file=sys.stderr)
    sys.exit(2)
findings = data["findings"]
summary = data.get("metadata", {}).get("summary", {})
print(json.dumps({
    "findings": len(findings),
    "active": summary.get("active_findings", 0),
    "assumed_valid": summary.get("locally_derived_findings", 0),
    "unknown": summary.get("unknown_validation_findings", 0),
    "report": report,
}, ensure_ascii=False))
if findings:
    for item in findings:
        rule = item.get("rule", {}) or {}
        print(f"FINDING: {rule.get('id') or rule.get('name')} {item.get('path', '')}:{item.get('line', '')}")
    sys.exit(1)
PY
