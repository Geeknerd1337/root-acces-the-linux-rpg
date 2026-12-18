// Test submissions travel through the same guest shell as player edits.
export async function writeArchive(command: (line: string) => Promise<void>, seek = false) {
  const source = `#include <unistd.h>
#include <fcntl.h>
int archive(int fd, const char *dest) {
    int out = open(dest, O_CREAT|O_WRONLY|O_EXCL, 0600);
    if (out < 0) return 1;
    char buf[2048];
    ssize_t n = -1;
    ${seek ? 'off_t saved = lseek(fd,0,SEEK_CUR); if (lseek(fd,0,SEEK_SET)<0) goto end;' : 'off_t pos = 0;'}
    while ((n = ${seek ? 'read(fd,buf,sizeof buf)' : 'pread(fd,buf,sizeof buf,pos)'}) > 0) {
        ssize_t i = 0;
        while (i < n) {
            ssize_t k = write(out,buf+i,n-i);
            if (k <= 0) goto end;
            i += k;
        }
        ${seek ? '' : 'pos += n;'}
    }
end:
    ${seek ? 'if (lseek(fd,saved,SEEK_SET)!=saved) n = -1;' : ''}
    if (close(out) || n != 0) {
        unlink(dest);
        return 1;
    }
    return 0;
}`
  for (const [i, line] of source.split('\n').entries()) {
    await command(`echo '${line}' ${i ? '>>' : '>'} archive.c`)
  }
}
