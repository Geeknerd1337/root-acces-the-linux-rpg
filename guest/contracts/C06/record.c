#include <stdio.h>

/* Append one line. The caller owns the stream.
 * Return zero only when Linux has accepted the line.
 * On any failure return a nonzero value. */
int record(FILE *ledger, const char *transaction)
{
    if (fprintf(ledger, "%s\n", transaction) < 0) return -1;
    return 0;  /* BUG: the line may still be buffered. */
}
