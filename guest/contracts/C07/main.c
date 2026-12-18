#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>

int archive(int source, const char *dest);

int main(int argc, char **argv)
{
    if (argc != 3) {
        fprintf(stderr, "usage: archivist SOURCE NEW_BACKUP\n");
        return 2;
    }
    int fd = open(argv[1], O_RDONLY);
    if (fd < 0) {
        perror(argv[1]);
        return 1;
    }
    /* Simulate a caller that already inspected the header. */
    char header[3];
    if (read(fd, header, sizeof header) < 0) {
        close(fd);
        return 1;
    }
    off_t before = lseek(fd, 0, SEEK_CUR);
    int result = archive(fd, argv[2]);
    off_t after = lseek(fd, 0, SEEK_CUR);
    printf("Caller offset: %lld -> %lld\n", (long long)before, (long long)after);
    if (close(fd) || before != after || result) return 1;
    return 0;
}
