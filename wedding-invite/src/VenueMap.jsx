// Simple illustrated map in the invite's blush/rose palette: soft streets, pale blocks,
// one clear route and two large labels. Text is sized for phone screens.
const XS = [0, 80, 240, 400, 480]; // vertical street centres (first/last = map edge)
const YS = [0, 70, 160, 250, 320]; // horizontal street centres
const HALF = 9; // half street width
const BUILD = ["#f6d5de", "#f3e3b4", "#ecc0cf"];

const blocks = [];
for (let i = 0; i < XS.length - 1; i++) {
  for (let j = 0; j < YS.length - 1; j++) {
    const x0 = i === 0 ? 0 : XS[i] + HALF;
    const x1 = i === XS.length - 2 ? 480 : XS[i + 1] - HALF;
    const y0 = j === 0 ? 0 : YS[j] + HALF;
    const y1 = j === YS.length - 2 ? 320 : YS[j + 1] - HALF;
    const seed = i * 5 + j * 3;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const items = [
      [cx - 22 + (seed % 3) * 6, cy - 14 + (seed % 2) * 8, 18, 14, BUILD[seed % 3]],
      [cx + 4 + (seed % 2) * 6, cy + 2, 14, 12, BUILD[(seed + 1) % 3]],
    ];
    blocks.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, items });
  }
}

const START = [80, 70];
const END = [400, 250];
const ROUTE = `M${START[0]} ${START[1]} H240 V160 H${END[0]} V${END[1]}`;

function Pill({ x, y, text, size = 15 }) {
  const w = Math.round(text.length * size * 0.56 + 28);
  return (
    <g>
      <rect x={x} y={y} width={w} height="30" rx="15" fill="#fff" stroke="#b3123f" strokeWidth="1.5" />
      <text x={x + w / 2} y={y + 20.5} textAnchor="middle" fontFamily="Jost, sans-serif" fontSize={size} fontWeight="600" fill="#4d061b">
        {text}
      </text>
    </g>
  );
}

function Link({ href, label, children }) {
  if (!href) return <g>{children}</g>;
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} style={{ cursor: "pointer" }}>
      {children}
    </a>
  );
}

export default function VenueMap({ start, name, label = "Wedding venue", startHref, endHref }) {
  return (
    <svg className="venue-map" viewBox="0 0 480 320" role="group" aria-label={`Illustrated map from ${start} to the ${label.toLowerCase()}, ${name}`}>
      <rect width="480" height="320" fill="#f2c6d3" />
      {blocks.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="8" fill="#fff5f7" />
          {b.items.map(([x, y, w, h, c], k) => (
            <rect key={k} x={x} y={y} width={w} height={h} rx="2" fill={c} />
          ))}
        </g>
      ))}

      {/* route */}
      <path d={ROUTE} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <path d={ROUTE} fill="none" stroke="#b3123f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

      {/* start */}
      <Link href={startHref} label={`Open ${start} in Google Maps`}>
        <circle cx={START[0]} cy={START[1]} r="11" fill="#fff" stroke="#b3123f" strokeWidth="5" />
        <Pill x={28} y={20} text={start} />
      </Link>

      {/* end */}
      <Link href={endHref} label={`Open ${name} in Google Maps`}>
        <ellipse className="pulse" cx={END[0]} cy={END[1]} rx="14" ry="5" fill="#4d061b" opacity=".2" />
        <path
          d={`M${END[0]} ${END[1]} C${END[0] - 12} ${END[1] - 16} ${END[0] - 20} ${END[1] - 24} ${END[0] - 20} ${END[1] - 34} A20 20 0 1 1 ${END[0] + 20} ${END[1] - 34} C${END[0] + 20} ${END[1] - 24} ${END[0] + 12} ${END[1] - 16} ${END[0]} ${END[1]} Z`}
          fill="#b3123f"
          stroke="#fff"
          strokeWidth="3"
        />
        <circle cx={END[0]} cy={END[1] - 34} r="7" fill="#fff" />
        <Pill x={464 - Math.round(name.length * 15 * 0.56 + 28)} y={274} text={name} />
      </Link>
    </svg>
  );
}
