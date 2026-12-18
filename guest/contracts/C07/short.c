/* Deterministic short writes with real Linux file output. */
#include <errno.h>
#include <fcntl.h>
#include <stdlib.h>
#include <unistd.h>
ssize_t short_write(int fd, const void *buf, size_t count)
{
    return write(fd, buf, count > 7 ? 7 : count);
}

/* Simulate delayed EIO only after Linux actually closes the output. */
int checked_close(int fd)
{
    int flags = fcntl(fd, F_GETFL);
    int result = close(fd);
    if (result == 0 && flags >= 0 && (flags & O_ACCMODE) != O_RDONLY &&
        getenv("ARCHIVE_CLOSE_ERROR")) {
        errno = EIO;
        return -1;
    }
    return result;
}
