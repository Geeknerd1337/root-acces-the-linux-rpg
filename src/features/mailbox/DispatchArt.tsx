// Original 144 x 60 pixel dispatch postcard. Layers run from sky to roadside.
const ridges = [
  {
    fill: '#bd7352',
    points:
      '0,25 9,23 18,18 22,20 28,16 44,24 60,15 67,18 78,10 82,9 96,20 102,19 120,30 144,18 144,46 0,46',
  },
  {
    fill: '#885043',
    points:
      '0,19 11,25 21,21 34,28 47,22 52,23 56,20 76,30 93,18 99,22 109,16 114,19 125,13 135,20 144,15 144,46 0,46',
  },
  {
    fill: '#4b4140',
    points: '0,27 12,25 25,30 35,29 54,36 85,31 97,33 112,24 125,27 144,20 144,47 0,47',
  },
]
export function DispatchArt() {
  return (
    <svg
      viewBox="0 0 144 60"
      className="w-full"
      role="img"
      aria-label="Northstar freight truck crossing the mountains at sunset"
      shapeRendering="crispEdges"
    >
      <defs>
        <linearGradient id="sunset" x2="0" y2="1">
          <stop stopColor="#ea8960" />
          <stop offset=".7" stopColor="#ffce76" />
        </linearGradient>
      </defs>
      <path fill="url(#sunset)" d="M0 0h144v60H0z" />
      <circle cx="43" cy="18" r="13" fill="#ffedaa" />
      <path
        fill="#ffbc79"
        d="M0 9h23v1H0zm15 2h21v1H15zm33 4h26v1H48zm12-2h19v1H60zm48-8h18v1h-18zM14 18h36v1H14z"
      />
      {ridges.map((r) => (
        <polygon key={r.fill} {...r} />
      ))}
      <g fill="#252d2b">
        {Array.from({ length: 54 }, (_, i) => {
          const x = i * 3 - 5,
            h = 6 + ((i * 47) % 11) + Math.round(Math.abs(x - 70) / 6)
          return (
            <path
              key={i}
              transform={`translate(${x} 44) scale(1 ${h / 20})`}
              d="M0-20l-3 10h1l-3 6h2l-3 5H6L3-4h2l-3-6h1Z"
            />
          )
        })}
        <path d="M14 6h2v40h-2zM9 8h12v2H9zm117 6h1v29h-1zm-3 2h7v1h-7z" />
        <path
          d="M-2 11L15 8Q67 28 126 16l20 3M-2 13L12 9Q67 32 129 17l18 4"
          stroke="#252d2b"
          strokeWidth=".7"
          fill="none"
        />
        <path d="M0 43h144v17H0z" />
      </g>
      <path fill="#67554b" d="M0 45h144v10H0z" />
      <path stroke="#f4b961" d="M0 45h144M0 52h20m16 0h24m16 0h24m16 0h24" />
      <path fill="#181e22" d="M31 45h81v3H31zm7-22h48v19H38zm49 3h10l5 9h6v10H87z" />
      <path fill="#ffe0a0" d="M39 24h46v15H39z" />
      <path fill="#d46a33" d="M39 36h46v3H39zm48-8h10l4 8h6v7H87z" />
      <path fill="#36383a" d="M90 30h6l3 6h-9zm-2 9h4v1h-4z" />
      <path fill="#ffe596" d="M104 38h4v3h-4zm-17-12h10v2H87z" />
      <path fill="#423e32" d="M62 25l1 4 5 1-5 1-1 4-1-4-5-1 5-1zM48 30h7v1h-7zm21 0h7v1h-7z" />
      {[45, 53, 81, 99].map((x) => (
        <g key={x}>
          <circle cx={x} cy="44" r="4" fill="#161c1c" />
          <circle cx={x} cy="44" r="2" fill="#a99b80" />
        </g>
      ))}
    </svg>
  )
}
