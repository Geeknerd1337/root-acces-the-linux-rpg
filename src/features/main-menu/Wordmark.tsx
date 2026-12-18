// Five-column bitmap lettering, independent of installed fonts.
const glyphs: Record<string, number[]> = {
  R: [30, 17, 17, 30, 20, 18, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  T: [31, 4, 4, 4, 4, 4, 4],
  A: [14, 17, 17, 31, 17, 17, 17],
  C: [15, 16, 16, 16, 16, 16, 15],
  E: [31, 16, 16, 30, 16, 16, 31],
  S: [15, 16, 16, 14, 1, 1, 30],
}
export function Wordmark() {
  return (
    <svg
      viewBox="0 0 71 7"
      role="img"
      aria-label="ROOT ACCESS"
      fill="currentColor"
      shapeRendering="crispEdges"
    >
      {'ROOT ACCESS'
        .split('')
        .map((char, i) =>
          glyphs[char]?.map((row, y) =>
            [0, 1, 2, 3, 4].map((x) =>
              row & (16 >> x) ? <rect key={x} x={i * 6 + x} y={y} width={1} height={0.94} /> : null,
            ),
          ),
        )}
      <path fill="var(--accent)" d="M66 6h5v1h-5z" />
    </svg>
  )
}
