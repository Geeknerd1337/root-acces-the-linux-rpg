[ ! -L /work ]
[ ! -L /work/archive ]
mkdir -p /work/archive
cd /work/archive
if [ "$1" = reset ]; then rm -f archive.c; fi
[ ! -L archive.c ]
if [ ! -e archive.c ]; then cp /C07-archive.c archive.c; fi
for file in main.c offsets.c SPEC; do
    cp "/C07-$file" "$file"
done
printf 'ABCDEF' > letters
printf 'NS7\000Manifest\377\nBay 18\n' > sample.bin
cc -Wall offsets.c -o offsets
rm -f build.log
