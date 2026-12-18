src=/work/archive/archive.c
log=/work/archive/build.log
[ -f "$src" ] || exit 10
dir=$(mktemp -d /tmp/archivist.XXXXXX)
trap 'rm -rf "$dir"' EXIT
cd "$dir"
ulimit -f 2048
cc /limit.c -o limit
./limit cc -Wall /C07-driver.c "$src" -o run 2>"$log" || exit 31

# Mint new names, offsets, lengths and data after compilation on every submission.
tag=$(cut -c1-12 /proc/sys/kernel/random/uuid)
[ -n "$tag" ]
input="route $tag"
backup="backup $tag"
seed=$(od -An -N2 -tu2 /dev/urandom)
size=$((65537 + seed))
offset=$((1 + seed % 4093))
program=./run
probe() {
    rc=0
    ./limit "$program" "$@" || rc=$?
    case "$rc" in
        40) ;;
        41) exit 1;;
        20|32|33|34|35|36|37) exit "$rc";;
        *) exit 21;;
    esac
}
copy_case() {
    cp "$input" expected
    probe copy "$input" "$backup" "$1"
    cmp -s expected "$input" && cmp -s expected "$backup" || exit 32
    rm "$backup"
}

umask 000
: > "$input"
copy_case 0
printf 'A\000B\377' > "$input"
copy_case 21
umask 022
head -c "$size" /dev/urandom > "$input"
[ "$(wc -c < "$input")" = "$size" ]
copy_case "$offset"

# Refuse existing names, hard links, and symbolic links without damage.
echo "$tag" > "$backup"
ln "$backup" original
probe exists "$input" "$backup" "$offset"
[ "$backup" -ef original ] && echo "$tag" | cmp -s - "$backup" || exit 36
rm "$backup"
ln "$input" "$backup"
probe exists "$input" "$backup" 3
[ "$backup" -ef "$input" ] && cmp -s "$input" expected || exit 36
rm "$backup"
ln -s missing "$backup"
probe exists "$input" "$backup" 5
[ "$(readlink "$backup")" = missing ] && [ ! -e missing ] || exit 36
rm "$backup"

probe readerr . "$backup" 0
probe limit "$input" "$backup" "$offset"
cmp -s expected "$input" || exit 32

# Instrument the submitted translation unit only.
./limit cc -c -Dwrite=short_write -Dclose=checked_close "$src" -o player.o 2>>"$log" || exit 31
cc /C07-driver.c /C07-short.c player.o -o short 2>>"$log" || exit 31
program=./short
head -c 521 /dev/urandom > "$input"
cp "$input" expected
probe short "$input" "$backup" 17
cmp -s expected "$backup" && cmp -s expected "$input" || exit 20
rm "$backup"
export ARCHIVE_CLOSE_ERROR=1
probe closeerr "$input" "$backup" 17
cmp -s expected "$input" || exit 32
