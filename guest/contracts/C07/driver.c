/* Guest-only harness. The shell owns the fixtures and compares their bytes. */
#include <dirent.h>
#include <errno.h>
#include <fcntl.h>
#include <signal.h>
#include <stdlib.h>
#include <string.h>
#include <sys/resource.h>
#include <sys/stat.h>
#include <unistd.h>

int archive(int source, const char *dest);

/* A submission calling exit(0) must not skip the checks after archive. */
enum { VERIFIED = 40, HARNESS_ERROR = 41 };

static int descriptor_count(void)
{
    DIR *dir = opendir("/proc/self/fd");
    if (!dir) return -1;
    int n = 0;
    while (readdir(dir)) n++;
    closedir(dir);
    return n;
}

int main(int argc, char **argv)
{
    if (argc != 5) return HARNESS_ERROR;
    const char *kind = argv[1], *dest = argv[3];
    int fd = open(argv[2], O_RDONLY);
    int alias = dup(fd);
    off_t start = atol(argv[4]);
    struct stat before, after, out;
    if (fd < 0 || alias < 0 || fstat(fd, &before) ||
        lseek(fd, start, SEEK_SET) != start) return HARNESS_ERROR;
    int count = descriptor_count();
    if (count < 0) return HARNESS_ERROR;

    if (!strcmp(kind, "limit")) {
        /* Crossing this Linux file-size limit causes a short write,
         * then EFBIG. Ignore SIGXFSZ so the utility can handle the error. */
        struct rlimit limits = { 1019, 1019 };
        if (signal(SIGXFSZ, SIG_IGN) == SIG_ERR ||
            setrlimit(RLIMIT_FSIZE, &limits)) return HARNESS_ERROR;
    }
    int result = archive(fd, dest);
    if (fstat(fd, &after) || after.st_dev != before.st_dev ||
        after.st_ino != before.st_ino || lseek(fd, 0, SEEK_CUR) != start ||
        lseek(alias, 0, SEEK_CUR) != start) return 33;
    if (descriptor_count() != count) return 34;

    if (!strcmp(kind, "exists")) return result ? VERIFIED : 36;
    if (!strcmp(kind, "limit") || !strcmp(kind, "readerr") || !strcmp(kind, "closeerr")) {
        if (!result || !lstat(dest, &out) || errno != ENOENT) return 37;
        return VERIFIED;
    }
    if (result && !strcmp(kind, "short")) return 20;
    if (result || lstat(dest, &out) || !S_ISREG(out.st_mode) ||
        out.st_nlink != 1 || (out.st_dev == before.st_dev && out.st_ino == before.st_ino))
        return 32;
    if ((out.st_mode & 07777) != 0600) return 35;
    return VERIFIED;
}
