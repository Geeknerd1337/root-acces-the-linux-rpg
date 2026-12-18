/* Observe a shared open file description alongside a second open. */
#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>

int main(void)
{
    int a = open("letters", O_RDONLY);
    int b = dup(a);
    int c = open("letters", O_RDONLY);
    char first[3] = {0}, shared, independent, at;
    if (a < 0 || b < 0 || c < 0 || read(a, first, 2) != 2 ||
        read(b, &shared, 1) != 1 || read(c, &independent, 1) != 1 ||
        pread(a, &at, 1, 4) != 1) return 1;
    printf("read(a, 2) = %s   read(dup(a), 1) = %c\n", first, shared);
    printf("Separate open reads %c   pread at 4 reads %c\n", independent, at);
    printf("Offsets: a=%lld dup=%lld separate=%lld\n",
           (long long)lseek(a, 0, SEEK_CUR), (long long)lseek(b, 0, SEEK_CUR),
           (long long)lseek(c, 0, SEEK_CUR));
    close(a);
    close(b);
    close(c);
    return 0;
}
