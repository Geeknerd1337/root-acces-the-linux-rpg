/* Run inside Linux. Only the child opens the fully buffered file. */
#include <stdio.h>
#include <signal.h>
#include <stdlib.h>
#include <sys/stat.h>
#include <sys/wait.h>
#include <unistd.h>

static int experiment(const char *path, int abrupt, int flush)
{
    pid_t child = fork();
    if (child < 0) return 1;
    if (child == 0) {
        static char buffer[4096];
        FILE *file = fopen(path, "w");
        if (!file || setvbuf(file, buffer, _IOFBF, sizeof buffer)) _exit(2);
        if (fputs("TX-42\n", file) == EOF) _exit(3);
        if (flush && fflush(file) == EOF) _exit(4);
        if (abrupt) {
            kill(getpid(), SIGKILL);
            _exit(5);
        }
        exit(0);
    }

    int status;
    struct stat info;
    if (waitpid(child, &status, 0) != child || stat(path, &info)) return 1;
    if (abrupt ? (!WIFSIGNALED(status) || WTERMSIG(status) != SIGKILL)
               : (!WIFEXITED(status) || WEXITSTATUS(status) != 0)) return 1;
    printf("%s  %s  %ld bytes  %s\n", abrupt ? "SIGKILL" : "exit(0)",
           flush ? "fflush  " : "buffered", (long)info.st_size, path);
    fflush(stdout);
    return 0;
}

int main(void)
{
    return experiment("normal.log", 0, 0) ||
           experiment("killed.log", 1, 0) ||
           experiment("flushed.log", 1, 1);
}
