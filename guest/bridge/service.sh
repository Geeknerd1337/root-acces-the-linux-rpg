stty raw -echo || exit 1
while [ ! -f /run/console-ready ]; do usleep 10000; done
echo '1 0 ready'
while read -r version key action target extra; do
  [ "$version" = 1 ] || continue
  case "$key" in ''|*[!0-9]*) continue;; esac
  result=error
  case "$action:$target" in
    exercise:location)
      result=missing
      if [ ! -L /work/location ] && [ -f /work/location ] &&
         [ "$(head -c 64 /work/location)" = /work ]; then result=ok; fi
      ;;
    resize:*)
      case "$target:$extra" in *[!0-9:]*) continue;; esac
      stty rows "$target" cols "$extra" </dev/ttyS0 2>/dev/null && result=ok
      ;;
    begin:C0[467])
      staged=$target
      payload=
      result=received
      ;;
    chunk:C0[467])
      case "$extra" in ''|*[!a-zA-Z0-9+/=]*) continue;; esac
      if [ "$target" = "$staged" ] && [ "${#extra}" -le 1024 ] &&
         [ $((${#payload} + ${#extra})) -le 21848 ]; then
        payload=$payload$extra
        result=received
      fi
      ;;
    capture:C0[467]|restore:C0[467]|recover:C0[467])
      if [ "$action" != capture ]; then
        [ "$staged" = "$target" ] && [ "${#extra}" = 64 ] || continue
        staged=
      fi
      result=$(/bin/sh -e /source.sh "$action" "$target" "$extra" "$payload" </dev/null 2>/dev/null)
      case $? in
        0) ;;
        2) result=unsafe;;
        3) result=absent;;
        4) result=length;;
        5) result=corrupt;;
        *) result=fileerror;;
      esac
      payload=
      ;;
    setup:C0[1234567]|validate:C0[1234567])
      # Do not let a subprocess consume the next request or write protocol frames.
      /bin/sh -e "/$target-$action.sh" "$extra" </dev/null >/dev/null 2>&1
      case $? in
        0) result=ok;;
        10) result=missing;;
        11) result=contents;;
        12) result=settings;;
        13) result=denied;;
        14) result=exposed;;
        15) result=compile;;
        16) result=empty;;
        17) result=binary;;
        18) result=large;;
        19) result=ioerror;;
        20) result=partial;;
        21) result=aborted;;
        22) result=descriptors;;
        23) result=logger;;
        24) result=volume;;
        25) result=space;;
        26) result=stalled;;
        27) result=ledgerbuild;;
        28) result=records;;
        29) result=buffered;;
        30) result=unreported;;
        31) result=archivebuild;;
        32) result=backup;;
        33) result=offset;;
        34) result=leak;;
        35) result=privacy;;
        36) result=collision;;
        37) result=cleanup;;
      esac
      ;;
  esac
  printf '1 %s %s\n' "$key" "$result"
done
