/* Linked separately for one probe. Shorten actual Linux reads and writes.
 * Descriptor 3 is a trace file opened by the guest validator. */
#include <fcntl.h>
#include <stdarg.h>
#include <unistd.h>

static int source = -1, dest = -1;

int checked_open(const char *path, int flags, ...)
{
    int mode = 0;
    if (flags & O_CREAT) {
        va_list args;
        va_start(args, flags);
        mode = va_arg(args, int);
        va_end(args);
    }
    int fd = open(path, flags, mode);
    if (fd >= 0) {
        if ((flags & O_ACCMODE) == O_RDONLY) source = fd;
        else dest = fd;
    }
    return fd;
}

ssize_t checked_read(int fd, void *buf, size_t count)
{
    if (fd == source) write(3, "R", 1);
    return read(fd, buf, count > 19 ? 19 : count);
}

ssize_t checked_write(int fd, const void *buf, size_t count)
{
    if (fd == dest) write(3, "W", 1);
    return write(fd, buf, count > 3 ? 3 : count);
}

int checked_close(int fd)
{
    int status = close(fd);
    if (status == 0 && fd == source) write(3, "S", 1);
    if (status == 0 && fd == dest) write(3, "D", 1);
    return status;
}
