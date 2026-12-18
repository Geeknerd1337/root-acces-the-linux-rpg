/* Real process termination, separate from the terminal and game channel. */
#include <fcntl.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

int record(FILE *ledger, const char *transaction);

static void writer(const char *mode, const char *path, char **rows)
{
    alarm(3);
    static char buf[4096];
    FILE *ledger = fopen(path, "a");
    if (!ledger || setvbuf(ledger, buf, _IOFBF, sizeof buf)) _exit(2);
    if (!strcmp(mode, "full")) {
        /* Short rows can fail on flush. Large ones can fail during fprintf. */
        char large[8193];
        memset(large, 'X', sizeof large - 1);
        large[sizeof large - 1] = 0;
        const char *row = !strcmp(rows[0], "large") ? large : rows[0];
        _exit(record(ledger, row) != 0 ? 0 : 30);
    }
    int fd = fileno(ledger);
    for (; *rows; rows++) {
        if (record(ledger, *rows) != 0 || fcntl(fd, F_GETFD) < 0) _exit(28);
    }
    if (!strcmp(mode, "kill")) {
        kill(getpid(), SIGKILL);
        _exit(2);
    }
    exit(0);
}

int main(int argc, char **argv)
{
    if (argc < 4) return 2;
    pid_t child = fork();
    if (child < 0) return 2;
    if (child == 0) writer(argv[1], argv[2], argv + 3);
    int status;
    if (waitpid(child, &status, 0) != child) return 2;
    if (WIFSIGNALED(status)) {
        if (!strcmp(argv[1], "kill") && WTERMSIG(status) == SIGKILL) return 0;
        return 21;
    }
    if (!WIFEXITED(status)) return 21;
    int code = WEXITSTATUS(status);
    if (!code && !strcmp(argv[1], "kill")) return 21;
    return code;
}
