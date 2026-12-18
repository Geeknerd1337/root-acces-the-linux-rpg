# The process name has no spaces, so /proc field 22 is its start time.
same_logger() {
    case "$pid" in ''|*[!0-9]*) return 1;; esac
    [ "$(readlink /proc/"$pid"/exe)" = /run/dispatchd ] &&
        [ "$(awk '{print $22}' /proc/"$pid"/stat)" = "$born" ]
}

spool_mount() {
    awk '$5 == "/work/spool" && / - tmpfs dispatch / {print $1}' /proc/self/mountinfo
}

free_kib() {
    df -k /work/spool | awk '$1 == "dispatch" && $2 == 4096 && $6 == "/work/spool" {print $4}'
}
