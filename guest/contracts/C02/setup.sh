mkdir -p /work/dispatch /work/examples
printf 'port=8080\ndepot=west\nretry=3\n' > /work/dispatch/config.ini
printf 'port=8081\ndepot=sample\nretry=1\n' > /work/examples/config.ini
