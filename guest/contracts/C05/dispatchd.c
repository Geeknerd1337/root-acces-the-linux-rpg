/* A foreground logger inside Linux. Block signals before publishing readiness.
 * SIGHUP reopens the log, SIGUSR1 logs one dispatch ticket. */
#include <fcntl.h>
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

static const char path[] = "/work/spool/routes.log";

static int open_log(void)
{
    return open(path, O_WRONLY | O_CREAT | O_APPEND | O_NOFOLLOW | O_NONBLOCK, 0640);
}

static int log_ticket(int fd)
{
    char ticket[64];
    FILE *request = fopen("/run/C05-ticket", "r");
    if (!request) return -1;
    char *line = fgets(ticket, sizeof ticket, request);
    fclose(request);
    if (!line) return -1;
    size_t len = strlen(ticket);
    return write(fd, ticket, len) == (ssize_t)len ? 0 : -1;
}

int main(void)
{
    sigset_t signals;
    sigemptyset(&signals);
    sigaddset(&signals, SIGHUP);
    sigaddset(&signals, SIGUSR1);
    if (sigprocmask(SIG_BLOCK, &signals, NULL)) return 1;

    int log = open_log();
    if (log < 0) return 1;
    char block[4096];
    memset(block, ' ', sizeof block);
    memcpy(block, "Westbound | received", 20);
    block[sizeof block - 1] = '\n';
    for (int i = 0; i < 768; i++)
        if (write(log, block, sizeof block) != sizeof block) return 1;

    struct stat info;
    if (unlink(path) || fstat(log, &info) || info.st_nlink != 0 ||
        info.st_size != 3 * 1024 * 1024) return 1;
    FILE *ready = fopen("/run/C05-fd", "w");
    if (!ready) return 1;
    fprintf(ready, "%d\n", log);
    if (fclose(ready)) return 1;

    for (;;) {
        int event;
        if (sigwait(&signals, &event)) return 1;
        if (event == SIGHUP) {
            int next = open_log();
            if (next < 0) continue;
            /* Keep the same fd number while dropping the old inode. */
            dup2(next, log);
            close(next);
        } else {
            log_ticket(log);
        }
    }
}
