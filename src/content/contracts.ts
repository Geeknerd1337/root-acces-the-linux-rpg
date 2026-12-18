import type { ContractId } from '@/runtime/GuestRuntime'
interface Contract {
  id: ContractId
  title: string
  reward: number
  reputation: number
  objective: string
  message: string
  tasks: string[]
  reference: string
  hints: [string, string, string, string]
}
export const contracts: Contract[] = [
  {
    id: 'C01',
    title: 'Lost paperwork',
    reward: 40,
    reputation: 1,
    objective: 'FS.PATHS',
    message:
      'Our westbound truck is stuck at the gate. The driver has the switchboards, but nobody can find the invoice for Route 42. Can you dig it out?',
    tasks: [
      'Find the Route 42 invoice ID under /work/records.',
      'Write only the ID to /work/out/invoice.txt with one trailing newline.',
    ],
    reference: 'search',
    hints: [
      'Look for the route before looking for an invoice. Old records can be misleading.',
      'Try grep -r "Route 42" /work/records to see which file mentions it.',
      'Read the matching file with cat. The shell can send a command’s output to a file with >.',
      "Run this in the shell.\n\nawk '/^Invoice:/ {print $2}' /work/records/dispatch/west/run-42 > /work/out/invoice.txt",
    ],
  },
  {
    id: 'C02',
    title: 'Change of address',
    reward: 60,
    reputation: 1,
    objective: 'FS.EDIT',
    message:
      'Dispatch is moving to a new port tonight. Last time someone edited the sample and we spent two hours blaming the modem.',
    tasks: [
      'Set port to 8081 in /work/dispatch/config.ini.',
      'Keep depot and retry intact. Use one key=value per line, with no extra keys.',
    ],
    reference: 'vi',
    hints: [
      'Check the full path. A sample file is not the live configuration.',
      'Read the file with cat and find the old value 8080.',
      'Use the vi guide, or use sed -i to replace a pattern in place.',
      "Run this in the shell.\n\nsed -i 's/^port=8080$/port=8081/' /work/dispatch/config.ini",
    ],
  },
  {
    id: 'C03',
    title: 'Access denied',
    reward: 80,
    reputation: 1,
    objective: 'FS.ACCESS',
    message:
      'The night shift can’t start its queue. Please let the dispatch account read the private settings. Our visitor badge shouldn’t open that door.',
    tasks: [
      'Give dispatch read access to /work/dispatch/private.cfg.',
      'Keep visitor locked out and the original file contents intact.',
    ],
    reference: 'access',
    hints: [
      'Your root shell has more privileges than either account.',
      'Inspect the owner and group with ls -l /work/dispatch/private.cfg. Check id dispatch.',
      'Give just the dispatch group read access. Keep the other bits clear.',
      'Run these lines in the shell.\n\nchgrp dispatch /work/dispatch/private.cfg\nchmod 640 /work/dispatch/private.cfg',
    ],
  },
  {
    id: 'C04',
    title: 'A simple request',
    reward: 120,
    reputation: 2,
    objective: 'IO.COPY',
    reference: 'copy',
    message:
      'Our backup tool stops at the first zero byte. The route maps look fine until the road disappears. Can you write a reliable copier?',
    tasks: [
      'Finish /work/copy.c using open, read, write and close. Submit the saved C source.',
      'Copy SOURCE to DEST byte for byte. Handle short writes and empty files. Exit nonzero on errors.',
    ],
    hints: [
      'A zero byte is data. Only a read count of zero means end of file.',
      'Try cc -Wall -o copy copy.c and ./copy sample.bin trial.bin in /work. Check echo $? immediately, then cmp sample.bin trial.bin.',
      'Use ssize_t for counts. A read of 19 bytes followed by a write of 3 leaves 16 bytes starting at buf + 3.',
      'In transfer, repeat read until it returns zero (success) or a negative number (error). For each block start an offset at zero. Write from buf + offset for count minus offset bytes. Fail on a nonpositive result. Advance by the actual write count until the whole block is sent.',
    ],
  },
  {
    id: 'C05',
    title: 'Ghost in the filesystem',
    reward: 150,
    reputation: 2,
    objective: 'FS.UNLINK',
    reference: 'unlink',
    message:
      'We deleted the old route log, but the spool is still full of yesterday’s miles. Keep dispatch running while you free the space.',
    tasks: [
      'Restore at least 3,584 KiB free on the original 4 MiB /work/spool mount.',
      'Keep the same dispatchd process writing tickets. Its PID is in /work/dispatch.pid.',
    ],
    hints: [
      'A directory entry and an open file have different lifetimes. Which one does rm remove?',
      'Compare df -k /work/spool and du -k /work/spool. Run p=$(cat /work/dispatch.pid) then ls -l /proc/$p/fd.',
      'Look for routes.log (deleted). This logger handles SIGHUP by opening a new log and closing its old descriptor.',
      'In the guest shell, run these lines.\n\np=$(cat /work/dispatch.pid)\nkill -HUP "$p"\ndf -k /work/spool\nls -l /proc/$p/fd\n\nSubmit when the space returns.',
    ],
  },
  {
    id: 'C06',
    title: 'Missing transactions',
    reward: 180,
    reputation: 2,
    objective: 'IO.STDIO',
    reference: 'stdio',
    message:
      'A driver got a receipt, then the till crashed. The delivery is missing from our ledger. Can you make sure every receipt has an entry?',
    tasks: [
      'Fix /work/ledger/record.c. Append each transaction with one newline and keep the stream open.',
      'Return zero only when the entry will survive process termination. Report output errors.',
    ],
    hints: [
      'A newline ends the entry. Does it also make a fully buffered file visible to another process?',
      'Run cd /work/ledger then ./demo. Compare normal.log, killed.log and flushed.log. Run sh check.sh to test your code.',
      'fprintf can succeed while bytes are still in memory. fflush(ledger) attempts to send them to Linux. Watch for EOF on failure.',
      'In /work/ledger, open vi record.c. Keep the fprintf error check. Replace the final return with return fflush(ledger); then save and run sh check.sh.',
    ],
  },
  {
    id: 'C07',
    title: 'The Archivist',
    reward: 270,
    reputation: 3,
    objective: 'IO.ARCHIVE',
    reference: 'archive',
    message:
      'The audit starts at dawn. Back up each manifest while our scanner has it open. Keep the copies private and leave the scanner right where it was.',
    tasks: [
      'Read /work/archive/SPEC. Complete archive.c in that directory.',
      'Copy every byte to a new private file. Preserve the caller’s offset and clean up failed copies.',
    ],
    hints: [
      'The scanner already read part of the file. What happens to its next read if you rewind a duplicate?',
      'Run cd /work/archive then cat offsets.c and ./offsets. Compare dup, open and pread.',
      'See “Private backups”. Use pread with a local position. Create with O_WRONLY | O_CREAT | O_EXCL and mode 0600.',
      'Open the output first. If that fails, return 1. Start at position 0. For each positive pread count, loop over write until every byte is sent, advancing by the actual count. Advance position by the read count. A negative read or nonpositive write means failure. At EOF or failure, close the output. On any failure, including close, unlink the new path and return 1. Otherwise return 0.',
    ],
  },
]
