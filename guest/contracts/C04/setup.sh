cd /work
command -v cc
[ ! -L /work ]
if [ "$1" = reset ]; then rm -f copy.c; fi
[ ! -L copy.c ]
if [ ! -e copy.c ]; then cp /C04-starter.c copy.c; fi
printf 'Dock 7\000West\377\n' > sample.bin
rm -f copy trial.bin
