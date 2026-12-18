#!/bin/sh
set -e
src=/work/ledger/record.c
log=/work/ledger/build.log
[ -f "$src" ] || exit 10
dir=$(mktemp -d /tmp/ledger.XXXXXX)
trap 'rm -rf "$dir"' EXIT
cd "$dir"
ulimit -f 2048
cc /limit.c -o limit
if ! ./limit cc -Wall /C06-driver.c "$src" -o till 2>"$log"; then
    cat "$log"
    exit 27
fi

run() {
    rc=0
    ./till "$@" || rc=$?
    case "$rc" in
        0) ;;
        28) echo 'An ordinary transaction was rejected.'; exit 28;;
        30) echo 'The full device was acknowledged as a success.'; exit 30;;
        *) echo 'The writer crashed, exited early or timed out.'; exit 21;;
    esac
}

# Preserve the opening balance, spaces, punctuation and repeated entries.
batch() {
    mode=$1
    shift
    echo 'Balance carried forward' > journal
    cp journal expected
    printf '%s\n' "$@" >> expected
    run "$mode" journal "$@"
    if ! cmp -s journal expected; then
        echo "Mismatch after $mode. Expected entry count: $#."
        [ "$mode" = kill ] && exit 29
        exit 28
    fi
    echo "$mode: exact match (rows logged: $#)."
}

batch normal 'Dock 17 +48' 'Fuel 5% -12' 'Dock 17 +48'
batch kill 'Depot 3 +17'
batch kill 'Dock 17 +48' 'Fuel 5% -12'
batch kill 'Dock 17 +48' 'Fuel 5% -12' 'Dock 17 +48'
run full /dev/full 'Route 12 +54'
run full /dev/full large
echo 'Both write errors reported. All ledger checks passed.'
