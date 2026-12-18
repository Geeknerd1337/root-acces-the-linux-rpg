// Original line drawings for the ATLAS field edition.
export function WorkstationPlate() {
  return (
    <svg
      viewBox="0 0 360 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      role="img"
      aria-label="ATLAS workstation, front elevation"
    >
      <g strokeWidth=".8" strokeDasharray="4 3">
        <path d="M4 14H353M4 124H354M70 0V154M290 0V154M180 0V160" />
      </g>
      <rect x="107" y="4" width="146" height="94" rx="7" />
      <rect x="116" y="11" width="128" height="72" rx="7" />
      <rect x="121" y="15" width="118" height="64" rx="9" />
      <path d="M126 89h20m76 0h12M129 98v5h102v-5M143 103v5m75-5v5M133 49l14-14M133 39l6-6M212 61l14-14M215 66l11-11" />
      <rect x="70" y="108" width="220" height="22" rx="2" />
      <path d="M89 130l-16 23h213l-16-23M79 114h53m-53 5h53m-53 5h53m89-8h59m-59 4h59M82 149h196M90 143h180M95 137h170" />
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} strokeWidth="1" d={'M' + (99 + i * 10) + ' 134l' + (i - 8) * 0.7 + ' 13'} />
      ))}
      <path
        d="M73 90H19V32h81M255 43h84v68h-43M40 32v58m-4-52 4-6 4 6m-8 46 4 6 4-6"
        strokeWidth="1"
      />
      <circle cx="39" cy="60" r="12" fill="var(--stock)" />
      <circle cx="320" cy="43" r="12" fill="var(--stock)" />
      <g fontFamily="monospace" fontSize="12" fill="currentColor" stroke="none">
        <text x="32" y="64">
          01
        </text>
        <text x="313" y="47">
          02
        </text>
      </g>
    </svg>
  )
}
export function PathPlate() {
  return (
    <figure>
      <svg
        viewBox="0 0 320 102"
        role="img"
        aria-label="From root to work to dispatch and config.ini"
      >
        <g fill="none" stroke="currentColor">
          <path d="M24 23V45H50M64 54V70H100M115 79V92H149" />
          <rect x="7" y="3" width="34" height="20" />
          <rect x="50" y="34" width="54" height="20" />
          <rect x="100" y="59" width="85" height="20" />
        </g>
        <g fontFamily="monospace" fill="currentColor" fontSize="14">
          <text x="20" y="18">
            /
          </text>
          <text x="59" y="49">
            work
          </text>
          <text x="108" y="74">
            dispatch
          </text>
          <text x="155" y="97">
            config.ini
          </text>
        </g>
      </svg>
      <figcaption>Fig. 2 · Resolving an absolute path</figcaption>
    </figure>
  )
}
