src=/work/copy.c
[ -f "$src" ] || exit 10
dir=$(mktemp -d /tmp/copy.XXXXXX)
trap 'rm -rf "$dir"' EXIT
cd "$dir"
# Limit accidental runaway programs inside the disposable guest.
ulimit -f 2048
cc /limit.c -o limit
./limit cc -Wall -o copy "$src" 2>/work/build.log || exit 15

run_copy() {
    rc=0
    ./limit "$@" || rc=$?
    case "$rc" in 126|127|13[0-9]|14[0-9]) exit 21;; esac
}
check_copy() {
    cp "$1" original
    run_copy ./copy "$1" "$2"
    [ "$rc" = 0 ] && cmp -s original "$2" && cmp -s original "$1" || exit "$3"
}

: > empty
echo 'stale bytes' > old
check_copy empty old 16
printf 'manifest\000\377\001\n' > cargo.bin
check_copy cargo.bin receipt 17
dd if=/dev/urandom of=ledger bs=4096 count=17
printf 'end' >> ledger
check_copy ledger archive 18

# Exercise actual kernel error paths, including a device that rejects writes.
expect_error() {
    run_copy ./copy "$1" "$2"
    [ "$rc" != 0 ] || exit 19
}
expect_error absent output
expect_error cargo.bin .
expect_error . output
expect_error cargo.bin /dev/full

# Compile only the submission with renamed POSIX I/O functions.
./limit cc -c -Dopen=checked_open -Dread=checked_read -Dwrite=checked_write -Dclose=checked_close \
   "$src" -o player.o 2>>/work/build.log || exit 15
cc player.o /C04-check.c -o probe 2>>/work/build.log || exit 15
dd if=/dev/urandom of=packet bs=97 count=1
cp packet expected
run_copy ./probe packet delivered 3>trace
[ "$rc" = 0 ] && cmp -s expected delivered || exit 20
for flag in R W S D; do
    grep -q "$flag" trace || exit 22
done
