# Fixed identifiers only. Neither a path nor shell syntax travels from the UI.
umask 077
action=$1
case "$2" in
    C04) dir=/work; name=copy.c;;
    C06) dir=/work/ledger; name=record.c;;
    C07) dir=/work/archive; name=archive.c;;
    *) exit 1;;
esac
[ ! -L /work ] && [ ! -L "$dir" ] || exit 2
if [ "$action" != capture ]; then mkdir -p "$dir"; fi
[ -d "$dir" ] || exit 3
cd "$dir"
[ ! -L "$name" ] || exit 2
if [ -e "$name" ]; then
    [ -f "$name" ] && [ "$(ls -ldn "$name" | awk '{print $2}')" = 1 ] || exit 2
    [ "$action" != recover ] || exit 2
fi

# Stage next to the target. A failed decode or digest check leaves it intact.
tmp=$(mktemp .source.XXXXXX)
trap 'rm -f "$tmp"' EXIT
case "$action" in
    capture)
        [ -f "$name" ] || exit 3
        head -c 16385 "$name" > "$tmp"
        ;;
    recover|restore)
        printf '%s' "$4" | base64 -d > "$tmp"
        ;;
    *) exit 1;;
esac
size=$(wc -c < "$tmp")
[ "$size" -gt 0 ] && [ "$size" -le 16384 ] || exit 4
digest=$(sha256sum "$tmp")
digest=${digest%% *}
if [ "$action" = capture ]; then
    printf 'source %s ' "$digest"
    base64 "$tmp" | tr -d '\n'
else
    [ "$digest" = "$3" ] || exit 5
    mv -fT "$tmp" "$name"
    printf 'stored'
fi
