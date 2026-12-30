#!/usr/bin/env bash
# Runs every check with independent steps side by side.
#   scripts/verify.sh button menu            check these items' screenshots
#   scripts/verify.sh button menu -- menu    also shoot "menu" with its popup open
#   scripts/verify.sh /docs                  check a site page
#   scripts/verify.sh                        check the whole catalog in shards
set -uo pipefail
cd "$(dirname "$0")/.."
log=$(mktemp -d)
trap 'rm -rf "$log"' EXIT
closed=(); open=(); pages=(); target=closed
for arg in "$@"; do
  if [[ "$arg" = /* ]]; then pages+=("$arg"); elif [ "$arg" = "--" ]; then target=open; elif [ $target = open ]; then open+=("$arg"); else closed+=("$arg"); fi
done

failed=0
declare -A jobs
start() { local name=$1; shift; { SECONDS=0; "$@" > "$log/$name" 2>&1; local code=$?; echo "$SECONDS" > "$log/$name.time"; exit $code; } & jobs[$name]=$!; }
# Splits a long list of items into parts that run side by side.
shoot() {
  local name=$1 parts=1; shift
  [ $# -gt 10 ] && parts=2
  for i in $(seq $parts); do start "$name$i" node scripts/shoot.ts "$@" --shard "$i/$parts"; done
}
finish() {
  for name in "${!jobs[@]}"; do
    if wait "${jobs[$name]}"; then echo "ok    $name ($(cat "$log/$name.time")s) $(tail -n 1 "$log/$name" | cut -c1-120)"
    else failed=1; echo "FAIL  $name"; grep -vE '^\s*$' "$log/$name" | tail -n 40; fi
  done
  jobs=()
}

node scripts/build-registry.ts || exit 1
start types pnpm exec tsc --noEmit
# Most projects leave this option off, and installed source must compile there too.
start types-loose pnpm exec tsc --noEmit --incremental false --noUncheckedIndexedAccess false
start lint pnpm -s lint
start tests pnpm -s test
start build pnpm exec next build
finish
[ $failed = 0 ] || exit 1

if [ ${#closed[@]} -gt 0 ]; then
  shoot shots "${closed[@]}"
  shoot phone "${closed[@]}" --width 360
  [ ${#open[@]} -gt 0 ] && start opened node scripts/shoot.ts "${open[@]}" --open
elif [ ${#pages[@]} -eq 0 ]; then
  # Mostly waiting on animations, so more pages than cores is fine.
  for i in 1 2 3 4; do start "shots$i" node scripts/shoot.ts --shard "$i/4"; done
fi
for page in "${pages[@]}"; do
  name="${page//\//_}"
  start "page$name" node scripts/shoot.ts --page "$page"
  start "phone$name" node scripts/shoot.ts --page "$page" --width 390
done
finish
exit $failed
