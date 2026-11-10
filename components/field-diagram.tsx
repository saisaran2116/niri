export function FieldDiagram() {
  return (
    <svg viewBox="0 0 480 260" role="img" aria-labelledby="pitch-title pitch-desc" className="w-full">
      <title id="pitch-title">Where to place the camera</title>
      <desc id="pitch-desc">Top view of the pitch. Place the camera at the side, facing across the crease from the bowling-arm side.</desc>
      <g fill="none" stroke="currentColor">
        <rect x="36" y="48" width="408" height="95" rx="6" strokeOpacity=".23" />
        <rect x="110" y="64" width="260" height="64" rx="2" strokeOpacity=".55" />
        <path d="M140 65v62m200-62v62M121 86v22m238-22v22" strokeOpacity=".68" />
        <path d="M53 96h345m-10-8 10 8-10 8" strokeOpacity=".4" strokeDasharray="5 5" />
      </g>
      <path d="M140 194v-68" fill="none" stroke="var(--color-accent)" strokeDasharray="4 5" strokeWidth="2" />
      <circle cx="140" cy="97" r="6" fill="var(--color-accent)" />
      <g fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinejoin="round">
        <rect x="122" y="194" width="27" height="19" rx="2" />
        <path d="m149 199 9-4v17l-9-4" />
      </g>
      <g fill="currentColor" fontSize="15" fontFamily="monospace">
        <text x="165" y="33">DIRECTION OF DELIVERY</text>
        <text x="175" y="209">SIDE-ON CAMERA</text>
        <text x="175" y="233" opacity=".67">Bowling-arm side</text>
      </g>
    </svg>
  );
}
