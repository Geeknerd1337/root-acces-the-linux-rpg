#include <fcntl.h>
#include <unistd.h>

/* The caller lends you a seekable input descriptor. It owns the offset.
 * Create a NEW private file containing every byte, even before that offset.
 * Return 0 on success. On failure return nonzero and remove partial output.
 * See SPEC for the full contract. */
int archive(int source, const char *dest)
{
    char block[4096];
    /* TODO: create safely, copy, close, handle failure. */
    return 1;
}
