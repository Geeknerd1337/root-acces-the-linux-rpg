export TERM=xterm HOME=/root PS1='\[\033[1;32m\]root@atlas\[\033[0m\]:\[\033[1;34m\]\w\[\033[0m\] # '
hostname atlas
cd /work
printf '\n\033[1;32m'
cat <<'BANNER'
        ▲       A T L A S  /  O S
      ▰   ▰     ───────────────────
    ▰▰▰▰▰▰▰▰▰   UNIX WORKSTATION
    ATLAS COMPUTING SYSTEMS  ·  SERIES 4000
BANNER
printf '\033[0m\n  Linux %s  /  %s\n  %s\n\n' "$(uname -r)" "$(uname -m)" "$(busybox | head -1 | cut -d' ' -f1-2)"
printf '  Operator shell  //  /work  //  ttyS0\n\n'
touch /run/console-ready
exec /bin/sh -i
