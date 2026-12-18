export const articles = [
  {
    id: 'commands',
    title: 'Command cheat sheet',
    body: `pwd       print working directory
ls -la    list all names and modes
cd /work  return to your work area
cat FILE  display a text file
find .    list paths below here
grep -r WORD .   search file contents
id USER   inspect groups
cc x.c -o x      compile C
./x       run the program
echo $?   inspect exit status

Try pwd > /work/location and cat /work/location. The shell opens the destination before starting pwd. See Pipes & redirection before overwriting a file.`,
  },
  {
    id: 'paths',
    title: 'Paths & navigation',
    body: `Start with pwd to print your working directory. ls -la includes hidden names and shows permissions. cd /work takes you to the jobs directory.

A leading / starts at the filesystem root. Relative paths start where you stand. In /work, cat dispatch/config.ini opens the same file as cat /work/dispatch/config.ini. A dot means here and .. means the parent.`,
  },
  {
    id: 'search',
    title: 'Finding files & text',
    body: `Use find for names and grep for contents. Search nested directories with -r in this BusyBox guest.

find /work -name '*.txt'
grep -r "Route" /work/records

Read the path before the colon. Type cat followed by that path to see the whole record. Match the requested route, not just the first invoice.

See also “Pipes & redirection” for writing your answer.`,
  },
  {
    id: 'output',
    title: 'Pipes & redirection',
    body: `A command normally sends standard output to the terminal. The shell opens a new destination before starting the command.

echo test > /tmp/note
cat /tmp/note

> creates or empties a file. >> appends. echo adds a newline. For precise output try printf '%s\\n' 'example' > /tmp/note.

A pipe passes output to another command as input. Try cat /tmp/note | grep test. Errors normally use a separate stream.`,
  },
  {
    id: 'vi',
    title: 'Editing with vi',
    body: `This guest has BusyBox vi, a smaller editor than Vim. Open a file with vi /work/dispatch/config.ini. Start in normal mode.

h j k l   left, down, up, right
/text     search, then Enter
i         enter insert mode
Esc       return to normal
x         delete a character
u         undo a change
:wq       save and quit, then Enter
:q!       discard and quit, then Enter

Press Esc before typing a colon command. Prefer the shell? sed -i 's/old/new/' file replaces the first match on each line in place. Check with cat.`,
  },
  {
    id: 'access',
    title: 'Users & permissions',
    body: `Run id to see who you are. ls -l lists the owner and group. After the file type, read the mode in three groups of rwx bits. Linux uses the owner class first, then a matching group, then other. Directory traversal also needs x.

Read is 4, write 2 and execute 1. chmod 640 file gives owner read/write, group read and everyone else nothing. chgrp team file changes the group. Test as another account with su dispatch -c 'cat /work/dispatch/private.cfg'.`,
  },
  {
    id: 'copy',
    title: 'C file copying',
    body: `In /work, edit the transfer function in copy.c. Keep the starter’s main or write your own. Save in vi with Esc then :wq and Enter.

cd /work
cc -Wall -o copy copy.c
./copy sample.bin trial.bin
echo $?
cmp sample.bin trial.bin

cc runs TinyCC here. -o names the program. Fix the first compiler error and rebuild. ./ runs a file in this directory. A zero exit status means success. cmp is silent for equal files.

The checker rebuilds copy.c. It tests distinct paths, existing and new destinations, binary data, short I/O and failures. Try ./copy sample.bin /dev/full to provoke a Linux write error. Use a spare destination because opening with O_TRUNC empties it.

See “File descriptors” for the POSIX calls. Use Backups to save copy.c before reloading or resetting.`,
  },
  {
    id: 'descriptors',
    title: 'File descriptors',
    body: `A file descriptor is an integer naming an open resource in this process. Include <fcntl.h> for open flags and <unistd.h> for read, write and close.

open(path, O_RDONLY) returns a descriptor or -1. For output, combine O_WRONLY | O_CREAT | O_TRUNC and supply a creation mode such as 0644. Call close on both descriptors and check for errors.

char buf[1024] holds bytes. read(in, buf, sizeof buf) returns a signed ssize_t count. Negative means error, zero means EOF and positive means that many bytes are ready. A small positive result is still data.

write(out, buf, n) returns how many bytes it accepted. If only k bytes went through, the next byte is at buf + k. Keep the buffer until you finish the block. Never use strlen to measure binary data.`,
  },
  {
    id: 'unlink',
    title: 'Open but deleted',
    body: `Removing the last name with unlink (or rm) leaves an inode alive while a process has the file open. The kernel can release its storage once the last reference is gone.

du walks names that still exist. df reports space across the filesystem. A missing file can explain a big difference.

df -k /work/spool
du -k /work/spool
p=$(cat /work/dispatch.pid)
ls -l /proc/$p/fd

Linux shows open descriptors under /proc. A target ending in (deleted) points to a file that lost its name. A new file at that path has a different inode.

Our dispatchd handles SIGHUP by reopening routes.log without restarting. Use kill -HUP "$p" only for this logger. Other programs may exit on that signal.

Truncating an open log can also release blocks, but loses the data and leaves future writes hidden. Reopening is the durable repair. If a second reader still holds the old log, it must close it too.`,
  },
  {
    id: 'stdio',
    title: 'Buffered transactions',
    body: `Run this experiment inside the guest after accepting C06.

cd /work/ledger
./demo
cat flushed.log

The demo writes one line to each fully buffered file. A normal exit flushes pending output. SIGKILL ends the writer immediately, so bytes still in its C library buffer vanish. A newline alone does not flush this stream.

fflush(ledger) asks stdio to write its pending output. It returns zero on success or EOF on failure. Check fprintf too. The caller owns the FILE and will reuse it.

vi record.c
sh check.sh

The check rebuilds your function and compares whole ledgers. Linux’s /dev/full rejects writes. Buffering can delay that error until the stream drains.

A successful flush lets the kernel accept the bytes. A power failure is a different problem. See “Flush and durability”.`,
  },
  {
    id: 'durability',
    title: 'Flush and durability',
    body: `A process has its own stream buffer. The OS manages file data separately. Killing just the process leaves the OS running.

To request synchronization on a persistent filesystem, first check fflush(stream), then check fsync(fileno(stream)). The first moves pending output out of stdio. The second asks the OS to sync the file to storage. Calling fsync first misses bytes still waiting in stdio.

Creating or renaming files can require additional steps such as syncing their directory on Linux. Neither call makes a collection of writes atomic.

This guest uses RAM. The exercise measures visibility after process death. It cannot demonstrate recovery after power loss or preserve Linux files across a browser reload.`,
  },
  {
    id: 'archive',
    title: 'Private backups',
    body: `In C07, run cd /work/archive and cat SPEC. Keep the supplied main.c for local trials. Submit work compiles archive.c with a different caller and fresh files.

int out = open(dest, O_WRONLY | O_CREAT | O_EXCL, 0600)

With O_CREAT and O_EXCL together, open fails if the name already exists, even for a dangling symlink. Check for a negative result before doing anything else. Testing existence first leaves a gap where someone else could create the file.

Mode 0600 requests read and write for the owner only. The umask removes requested permissions. With mask 0022, a request for 0666 yields 0644. With mask 0000 it yields 0666. Use a leading zero in C for octal.

See “Borrowed descriptors” for reading from byte zero. Write each block in a loop. If write accepts 3 of 10 bytes, send the remaining 7 starting at block + 3. Treat a zero write with data pending as a failure to make progress.

Close your output even after an error. Check close itself before reporting success. If a copy fails, remove only a file you created. This exercise assumes stable paths and tests process-visible data in RAM.`,
  },
  {
    id: 'offsets',
    title: 'Borrowed descriptors',
    body: `A descriptor is a number in a process. The open file description it refers to holds the current offset. dup returns a different number pointing at that same description. A separate open of the same file starts with its own offset.

After accepting C07, try the Linux experiment.

cd /work/archive
cat letters
cat offsets.c
./offsets

Predict what happens if you change dup(a) to open("letters", O_RDONLY). Rebuild with cc offsets.c -o trial and run ./trial.

pread(source, block, sizeof block, pos) reads at an explicit position without moving the shared offset. Start pos at zero for a whole-file copy. Add each positive return value to pos. Zero signals EOF and a negative result indicates an error. Keep the borrowed descriptor open for its owner.`,
  },
  {
    id: 'sources',
    title: 'Saving source code',
    body: `Write your changes to disk first. In vi use Esc, :wq and Enter. Open Backups and choose Back up beside the file. Wait for the saved message before leaving.

C04  /work/copy.c
C06  /work/ledger/record.c
C07  /work/archive/archive.c

One version per path is free in this browser. Use regular UTF-8 text files without links from 1 byte to 16 KiB. Each new backup replaces the previous one after confirmation. Clearing site data or resetting your profile deletes the backups.

Reload and reboot restore the saved versions to their original paths. Reaccept interrupted jobs to rebuild their fixtures. Reset contract restores the starter instead. To undo that reset, exit your editor and choose Restore in Backups. Recompile any programs you need. Executables, running processes and other files are temporary.`,
  },
  {
    id: 'help',
    title: 'Recovery & shortcuts',
    body: `Ctrl+C usually interrupts a foreground command. For vi use Esc then :q! and Enter. Type clear to clear your display.

Reset the active job to restore its fixtures. Leave an editor before resetting. Reboot from Settings to start fresh if Linux stops responding. Reload and reboot clear guest files, then restore your saved sources. Accept the interrupted job again for its fixtures. Your profile and notebook also stay in this browser when storage is available.`,
  },
]
export const search = (query: string) =>
  articles.filter((a) =>
    (a.title + ' ' + a.body).toLowerCase().includes(query.trim().toLowerCase()),
  )
