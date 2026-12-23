const NOEUDS = [
  [40, 190], [110, 150], [160, 230], [70, 300],
  [520, 120], [600, 160], [640, 240], [560, 250],
];
const LIENS = [
  [0, 1], [1, 2], [0, 3], [3, 2],
  [4, 5], [5, 6], [4, 7], [7, 6],
];

export default function DecorFond({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      viewBox="0 0 680 420"
      preserveAspectRatio="none"
    >
      <path id="orbite-1" d="M10,230 a330,150 0 1,0 660,0 a330,150 0 1,0 -660,0" fill="none" stroke="rgba(255,255,255,.12)" />
      <path id="orbite-2" d="M120,250 a260,190 0 1,0 520,0 a260,190 0 1,0 -520,0" fill="none" stroke="rgba(255,255,255,.08)" />

      <circle r="5" fill="#7CF29A" className="motion-reduce:hidden">
        <animateMotion dur="16s" repeatCount="indefinite">
          <mpath href="#orbite-1" />
        </animateMotion>
      </circle>
      <circle r="4" fill="#A5D8FF" className="motion-reduce:hidden">
        <animateMotion dur="22s" repeatCount="indefinite" begin="-8s">
          <mpath href="#orbite-2" />
        </animateMotion>
      </circle>

      <g stroke="rgba(255,255,255,.2)" strokeWidth=".8">
        {LIENS.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={NOEUDS[a][0]} y1={NOEUDS[a][1]} x2={NOEUDS[b][0]} y2={NOEUDS[b][1]} />
        ))}
      </g>
      <g fill="#C2FFD0">
        {NOEUDS.map(([x, y], index) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="2.5"
            className="animate-pulse"
            style={{ animationDelay: `${-index * 0.4}s` }}
          />
        ))}
      </g>
    </svg>
  );
}