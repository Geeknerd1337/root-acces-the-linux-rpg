/* BusyBox here has no timeout applet. The alarm survives exec. */
#include <signal.h>
#include <unistd.h>

int main(int argc, char **argv)
{
    if (argc < 2) return 126;
    signal(SIGALRM, SIG_DFL);
    alarm(3);
    execvp(argv[1], argv + 1);
    return 127;
}
