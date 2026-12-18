cd /work
mkdir -p out records/yard records/archive records/dispatch/west records/dispatch/east
rm -f out/invoice.txt
code=$(cut -c1-8 /proc/sys/kernel/random/uuid)
[ -n "$code" ]
echo "NS-$code" > /run/invoice
echo 'Forklift 6 | brake inspection due' > records/yard/maintenance.log
echo 'Invoice NS-62018 | closed | cable reels' > records/archive/may.txt
printf 'Route 16 | East\nCargo: paper stock\nInvoice pending\n' > records/dispatch/east/run-16
printf 'Route 42 | West\nCargo: switchboards\nInvoice: %s\n' "$(cat /run/invoice)" > records/dispatch/west/run-42
echo 'Route 19 | West | cancelled' > records/dispatch/west/run-19
