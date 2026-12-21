#!/usr/bin/env bash
set -euo pipefail
out=out/voice-samples
mkdir -p "$out"
report="$out/README.txt"
printf 'Voice samples V4.2.2\n' > "$report"
if [[ -z "${SAMPLE_TEXT:-}" ]]; then unset SAMPLE_TEXT; fi
engines=${ENGINES:-edge,parler,piper,indicf5,indictts}
engines=${engines// /}
if [[ ! "$engines" =~ ^(edge|parler|piper|indicf5|indictts)(,(edge|parler|piper|indicf5|indictts))*$ ]]; then
  echo 'Unknown or empty engine' | tee -a "$report"; exit 2
fi
failed=0
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
token=${HF_TOKEN:-}
unset HF_TOKEN
declare -A seen=()
for e in ${engines//,/ }; do
  if [[ -n "${seen[$e]:-}" ]]; then continue; fi
  seen[$e]=1
  echo "::group::$e"
  printf '\n--- %s ---\n' "$e" >> "$report"
  auth=''
  if [[ "$e" == parler || "$e" == indicf5 ]]; then auth=$token; fi
  py="$tmp/$e/bin/python"
  if ! HF_TOKEN="$auth" python pipeline/check_access.py "$e" 2>&1 | tee -a "$report"; then
    echo "❌ $e access check failed" >> "$report"
    failed=1
  elif ! python -m venv "$tmp/$e" || ! bash pipeline/install-voice.sh "$py" "$e"; then
    echo "❌ $e install/import failed. See Actions log." | tee -a "$report"
    failed=1
  elif ! ONLY="$e" HF_TOKEN="$auth" "$py" pipeline/voice_samples.py "$out"; then
    echo "❌ $e incomplete" | tee -a "$report"
    failed=1
  else
    echo "✅ $e complete" >> "$report"
  fi
  rm -rf "$tmp/$e"
  echo "::endgroup::"
done
cat "$report" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
exit "$failed"
