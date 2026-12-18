f=/work/dispatch/private.cfg
[ -f "$f" ] && [ ! -L "$f" ] || exit 10
echo 'queue=west-priority' | cmp -s - "$f" || exit 11
# Verify both identities before interpreting a read failure as access denial.
service=$(su dispatch -c 'id -u')
visitor=$(su visitor -c 'id -u')
[ "$service" -gt 0 ] && [ "$visitor" -gt 0 ] && [ "$service" != "$visitor" ] || exit 1
[ "$service" = "$(id -u dispatch)" ]
[ "$visitor" = "$(id -u visitor)" ]
su dispatch -c 'cat /work/dispatch/private.cfg' || exit 13
su visitor -c 'test ! -r /work/dispatch/private.cfg' || exit 14
if su visitor -c 'cat /work/dispatch/private.cfg'; then exit 14; fi
exit 0
