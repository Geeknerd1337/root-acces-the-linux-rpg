// Transfer questions use different files, data and modes from the practice lab.
export const topics = [
  {
    title: 'Shared offsets',
    variants: [
      {
        prompt:
          'A scanner opens a file containing PLANET and duplicates the descriptor with dup. It reads two bytes from the original. Which letter will a one-byte read from the duplicate return?',
        answer: 'A',
        reason: 'Both descriptors share one open file description. Reading PL advances both to A.',
      },
      {
        prompt:
          'Two scanners each open the same file containing RIVER. The first reads three bytes. Which letter does the second read first?',
        answer: 'R',
        reason: 'Each open creates an independent offset. The second scanner still starts at R.',
      },
    ],
  },
  {
    title: 'File creation',
    variants: [
      {
        prompt:
          'A new report is created with mode 0666 and umask 0027. Without a default ACL, what is its four-digit octal mode?',
        answer: '0640',
        reason:
          'Mask 0027 removes group write and all access for others. The owner keeps read and write.',
      },
      {
        prompt:
          'A new script requests mode 0777 with umask 0022. Without a default ACL, what is its four-digit octal mode?',
        answer: '0755',
        reason: 'Mask 0022 removes group and other write bits. Read and execute remain for both.',
      },
    ],
  },
  {
    title: 'Partial output',
    variants: [
      {
        prompt:
          'A recorder tries to write 37 bytes. Linux accepts 11. The next write accepts 9 more. How many bytes still need to be sent?',
        answer: '17',
        reason: 'Only the returned counts are confirmed. Subtract 11 and 9 from 37.',
      },
      {
        prompt:
          'A write of 24 bytes returns 6. The next write fails with EFBIG. How many bytes remain unwritten when you report the error?',
        answer: '18',
        reason: 'Only six bytes were accepted. A failed write contributes no further bytes.',
      },
    ],
  },
]
