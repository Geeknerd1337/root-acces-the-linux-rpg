#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>

/* Return 0 at EOF or 1 on error. Keep bytes after a short write. */
static int transfer(int in, int out)
{
    char buf[1024];
    /* TODO: replace the next line with your copy loop. */
    return 1;
}

int main(int argc, char **argv)
{
    if (argc != 3) {
        fprintf(stderr, "usage: copy SOURCE DEST\n");
        return 2;
    }
    int in = open(argv[1], O_RDONLY);
    if (in < 0) {
        perror(argv[1]);
        return 1;
    }
    int out = open(argv[2], O_WRONLY | O_CREAT | O_TRUNC, 0644);
    if (out < 0) {
        perror(argv[2]);
        close(in);
        return 1;
    }
    int status = transfer(in, out);
    if (close(in) < 0) status = 1;
    if (close(out) < 0) status = 1;
    return status;
}
