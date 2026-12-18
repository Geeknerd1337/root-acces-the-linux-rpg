f=/work/out/invoice.txt
[ -f "$f" ] || exit 10
cmp -s /run/invoice "$f" || exit 11
