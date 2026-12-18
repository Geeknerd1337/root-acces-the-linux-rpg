for account in dispatch visitor; do
  id "$account" || adduser -DH "$account"
done
mkdir -p /work/dispatch
chmod 755 /work /work/dispatch
f=/work/dispatch/private.cfg
rm -f "$f"
echo 'queue=west-priority' > "$f"
chmod 600 "$f"
