export const questions = [
  {
    prompt:
      'A file contains one line, red. You run echo blue > colors on that file. What will cat colors show?',
    choices: ['Only blue', 'Red, then blue', 'Only red'],
    answer: 0,
    reason: 'The shell truncates colors before echo writes. The old line is gone.',
  },
  {
    prompt: 'The log has one line, north. After echo south >> log, what does cat log print?',
    choices: ['Only south', 'North, then south', 'Only north'],
    answer: 1,
    reason: 'The double arrow opens the log for appending. The original line stays first.',
  },
  {
    prompt:
      'You want a fresh report containing only the current directory. Which command replaces an old report?',
    choices: ['pwd >> report', 'cat report', 'pwd > report'],
    answer: 2,
    reason:
      'A single > starts with an empty destination. >> keeps old data and cat only displays it.',
  },
]
