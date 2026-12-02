// Refined illustrated map: cream streets, green parks, red route. Edit labels and positions freely.
const blocks = [];
for (let gx = 0; gx < 13; gx++) {
  for (let gy = 0; gy < 9; gy++) {
    const h = (gx * 7 + gy * 13 + gx * gy) % 5;
    const s = 22 + h * 3;
    blocks.push([gx * 40 + 20 - s / 2 + (h % 2) * 3, gy * 40 + 20 - s / 2, s, s - (h % 3) * 3]);
  }
}
const MAIN = "M-10 205 C90 200 170 160 255 148 S400 130 490 118";

export default function VenueMap({ start, name, label = "WEDDING VENUE" }) {
  return (
    <svg className="venue-map" viewBox="0 0 480 320" role="img" aria-label={`Illustrated map with a route to ${name}`}>
      <rect width="480" height="320" fill="#f3eee4" />
      {blocks.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="3" fill="#e9e1d2" />
      ))}
      {/* parks */}
      <path d="M-10 -10 H170 C180 40 140 85 80 95 C30 102 -10 85 -10 60 Z" fill="#cfe3c8" />
      <path d="M300 330 V262 C340 238 410 246 490 228 V330 Z" fill="#c3dcba" />
      <path d="M205 -10 H275 C285 20 262 44 232 40 C206 36 196 14 205 -10 Z" fill="#d6e8cf" />
      {/* river */}
      <path d="M-10 258 C60 236 120 276 195 258 S300 270 322 330 H-10 Z" fill="#d3e4ea" />
      {/* roads */}
      <g fill="none" strokeLinecap="round">
        <path d="M150 -10 C156 100 140 210 152 330" stroke="#e2d9c6" strokeWidth="12" />
        <path d="M-10 100 C120 108 230 86 490 66" stroke="#e2d9c6" strokeWidth="9" />
        <path d="M330 -10 C336 60 326 140 336 330" stroke="#e2d9c6" strokeWidth="11" />
        <path d={MAIN} stroke="#e2d9c6" strokeWidth="17" />
        <path d="M150 -10 C156 100 140 210 152 330" stroke="#fff" strokeWidth="9" />
        <path d="M-10 100 C120 108 230 86 490 66" stroke="#fff" strokeWidth="6" />
        <path d="M330 -10 C336 60 326 140 336 330" stroke="#fff" strokeWidth="8" />
        <path d={MAIN} stroke="#fff" strokeWidth="13" />
        <path d="M60 130 V205 M230 160 V320 M410 125 V320 M236 100 V145" stroke="#fff" strokeWidth="4" />
      </g>
      {/* route */}
      <path d="M44 203 C100 198 170 160 255 148 S320 138 334 130 L334 72" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 203 C100 198 170 160 255 148 S320 138 334 130 L334 72" fill="none" stroke="#c8283f" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="44" cy="203" r="8" fill="#fff" stroke="#c8283f" strokeWidth="4" />
      {/* labels */}
      <g fontFamily="Jost, sans-serif" fontSize="8" letterSpacing="2.2" fontWeight="500">
        <text x="186" y="188" fill="#9a9080" transform="rotate(-14 186 188)">MAIN ROAD</text>
        <text x="38" y="46" fill="#6f9467">GARDEN</text>
        <text x="372" y="290" fill="#5f8a58">PARK</text>
        <text x="96" y="292" fill="#6f93a3" fontStyle="italic">RIVER</text>
        <text x="30" y="227" fill="#c8283f" fontWeight="600">{start.toUpperCase()}</text>
      </g>
      {/* venue */}
      <ellipse className="pulse" cx="334" cy="72" rx="12" ry="5" fill="#c8283f" opacity=".25" />
      <path d="M334 72 C322 56 316 50 316 42 A18 18 0 1 1 352 42 C352 50 346 56 334 72 Z" fill="#c8283f" stroke="#fff" strokeWidth="2.5" />
      <path d="M334 51 c-8 -6 -9 -9 -9 -12 a4.5 4.5 0 0 1 9 -1 a4.5 4.5 0 0 1 9 1 c0 3 -1 6 -9 12 z" fill="#fff" />
      <g textAnchor="end" paintOrder="stroke" stroke="#f3eee4" strokeWidth="5" strokeLinejoin="round">
        <text x="306" y="34" fontFamily="Jost, sans-serif" fontSize="7.5" letterSpacing="2.4" fill="#9a9080">{label.toUpperCase()}</text>
        <text x="306" y="52" fontFamily="'Cormorant Garamond', Georgia, serif" fontSize="19" fontWeight="700" fill="#7a0a2b">{name}</text>
      </g>
      {/* north arrow */}
      <g transform="translate(446 36)">
        <circle r="15" fill="#fff" opacity=".9" />
        <polygon points="0,-9 4,3 0,0 -4,3" fill="#c8283f" />
        <text y="12" textAnchor="middle" fontSize="7" fontFamily="Jost, sans-serif" fill="#7a6f5e">N</text>
      </g>
    </svg>
  );
}
