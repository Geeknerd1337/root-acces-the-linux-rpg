[ ! -L /work ]
[ ! -L /work/ledger ]
mkdir -p /work/ledger
cd /work/ledger
if [ "$1" = reset ]; then rm -f record.c; fi
[ ! -L record.c ]
if [ ! -e record.c ]; then cp /C06-record.c record.c; fi
cp /C06-experiment.c experiment.c
cp /C06-driver.c driver.c
cp /C06-validate.sh check.sh
cc -Wall experiment.c -o demo
rm -f normal.log killed.log flushed.log build.log
