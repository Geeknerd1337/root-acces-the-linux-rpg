. /C05-state.sh
# On reset, stop only the previously recorded guest process, even if stopped.
if [ -f /run/C05-state ]; then
    read -r pid born mount_id < /run/C05-state
    if same_logger; then
        kill -KILL "$pid"
        for i in $(seq 1 50); do
            same_logger || break
            usleep 20000
        done
    fi
    if [ "$(spool_mount)" = "$mount_id" ]; then
        umount -l /work/spool
    fi
fi

mkdir -p /work/spool
[ ! -L /work/spool ]
[ -z "$(spool_mount)" ]
cc -Wall /C05-dispatchd.c -o /run/dispatchd
mount -t tmpfs -o size=4m dispatch /work/spool
mount_id=$(spool_mount)
[ -n "$mount_id" ]
[ "$(free_kib)" = 4096 ]
rm -f /run/C05-fd /run/C05-ticket
/run/dispatchd </dev/null >/dev/null 2>&1 &
pid=$!
for i in $(seq 1 100); do
    [ -s /run/C05-fd ] && break
    kill -0 "$pid"
    usleep 20000
done
read -r fd < /run/C05-fd
born=$(awk '{print $22}' /proc/"$pid"/stat)
same_logger
[ "$(readlink /proc/"$pid"/fd/"$fd")" = '/work/spool/routes.log (deleted)' ]
[ "$(free_kib)" = 1024 ]
echo "$pid $born $mount_id" > /run/C05-state
echo "$pid" > /work/dispatch.pid
