. /C05-state.sh
read -r pid born mount_id < /run/C05-state
same_logger || exit 23
[ "$(spool_mount)" = "$mount_id" ] || exit 24
free=$(free_kib)
[ -n "$free" ] || exit 24
[ "$free" -ge 3584 ] || exit 25

# Require a fresh write through the original logger's open descriptor.
read -r fd < /run/C05-fd
file=/proc/$pid/fd/$fd
[ -f "$file" ] || exit 26
grep -Eq "^mnt_id:[[:space:]]+$mount_id$" /proc/"$pid"/fdinfo/"$fd" || exit 24
ticket=$(cat /proc/sys/kernel/random/uuid)
[ -n "$ticket" ]
echo "$ticket" > /run/C05-ticket
kill -USR1 "$pid" || exit 23
for i in $(seq 1 30); do
    if [ "$(tail -c 37 "$file")" = "$ticket" ]; then
        same_logger || exit 23
        [ "$(free_kib)" -ge 3584 ] || exit 25
        exit 0
    fi
    usleep 20000
done
exit 26
