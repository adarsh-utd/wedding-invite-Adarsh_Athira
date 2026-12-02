import { useEffect, useRef, useState } from "react";

// Elegant floral corner (SVG): soft peonies, blossoms and sage eucalyptus branches with gold accents.
// Drawn from the top-left; CSS flips it for the other corners.
// Each part carries a `--d` delay (seconds) and the CSS "bloom" animation plays once the corner
// is visible: stems draw in, leaves unfurl, peony petals open from the centre outwards.

const SAGE = ["#7f9f86", "#a3bda0", "#6b8e78", "#92b196"];

// Points and tangent angles along a quadratic bezier.
function along(p0, p1, p2, n) {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.6) / (n + 0.2);
    const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
    const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
    const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    return { x, y, a: (Math.atan2(dy, dx) * 180) / Math.PI, t };
  });
}

function Branch({ p0, p1, p2, n, size = 1, d = 0 }) {
  const stem = `M${p0[0]} ${p0[1]} Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`;
  return (
    <g>
      <path className="stem" pathLength="1" style={{ "--d": `${d}s` }} d={stem} stroke="#7d9a80" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {along(p0, p1, p2, n).flatMap((p, i) => {
        const s = (1.05 - p.t * 0.45) * size;
        return [-1, 1].map((side) => (
          <g key={`${i}${side}`} transform={`translate(${p.x} ${p.y}) rotate(${p.a + side * (48 + (i % 3) * 6)}) scale(${s})`}>
            <g className="bl leaf" style={{ "--d": `${d + 0.2 + p.t * 1.5 + (side > 0 ? 0.08 : 0)}s` }}>
              <ellipse cx="8" rx="8.5" ry="3.3" fill={SAGE[(i + (side > 0 ? 1 : 0)) % SAGE.length]} opacity="0.95" />
              <path d="M0 0 L15 0" stroke="#fff" strokeWidth="0.5" opacity="0.5" />
            </g>
          </g>
        ));
      })}
    </g>
  );
}

// Layered peony: three rings of soft petals that open one after another, plus a small gold heart.
function Peony({ x, y, R, rot = 0, light = "#fff6f2", mid = "#f6c3cf", deep = "#e08aa3", id, d = 0 }) {
  const ring = (count, scale, offset, opacity) =>
    Array.from({ length: count }, (_, i) => (
      <ellipse
        key={`${scale}-${i}`}
        cx="0" cy={-R * 0.55 * scale} rx={R * 0.44 * scale} ry={R * 0.62 * scale}
        fill={`url(#${id})`} stroke={deep} strokeOpacity="0.28" strokeWidth="0.6" opacity={opacity}
        transform={`rotate(${offset + (i * 360) / count})`}
      />
    ));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs>
        <radialGradient id={id} cx="50%" cy="85%" r="95%">
          <stop offset="0%" stopColor={deep} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={light} />
        </radialGradient>
      </defs>
      <g className="bl ring" style={{ "--d": `${d + 0.55}s` }}>{ring(8, 1, 0, 0.95)}</g>
      <g className="bl ring" style={{ "--d": `${d + 0.3}s` }}>{ring(6, 0.72, 22, 0.97)}</g>
      <g className="bl ring" style={{ "--d": `${d}s` }}>
        {ring(5, 0.46, 11, 1)}
        <circle r={R * 0.13} fill="#e8c27a" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={Math.cos((a * Math.PI) / 180) * R * 0.2} cy={Math.sin((a * Math.PI) / 180) * R * 0.2} r={R * 0.04} fill="#b98a3a" />
        ))}
      </g>
    </g>
  );
}

// Simple five-petal blossom.
function Blossom({ x, y, R, rot = 0, fill = "#fffaf5", stroke = "#e7b9c3", d = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <g className="bl ring" style={{ "--d": `${d}s` }}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy={-R * 0.55} rx={R * 0.4} ry={R * 0.55} fill={fill} stroke={stroke} strokeWidth="0.6" transform={`rotate(${a})`} />
        ))}
        <circle r={R * 0.16} fill="#e8c27a" />
      </g>
    </g>
  );
}

function Sprig({ x, y, rot = 0, d = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <g className="bl leaf" style={{ "--d": `${d}s` }}>
        <path d="M0 0 Q6 -10 4 -20 M2 -9 Q-5 -14 -7 -22 M4 -14 Q12 -18 14 -26" stroke="#b9a37a" strokeWidth="0.8" fill="none" strokeLinecap="round" />
        {[[4, -20], [-7, -22], [14, -26], [0, -12], [9, -16]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i % 2 ? 1.8 : 2.4} fill="#fffaf2" stroke="#e3cfa0" strokeWidth="0.5" />
        ))}
      </g>
    </g>
  );
}

const DOTS = [[12, 52], [84, 12], [112, 66], [46, 100], [190, 24], [20, 176]];

// Gentle swag that links the two top corner bouquets (viewBox 800 x 120).
// Left half spine runs from behind the corner flowers, dips slightly, then rises to the centre.
const ARCH = { p0: [90, 22], p1: [250, 78], p2: [400, 34] };

// Point on the swag at t, pushed `o` units along the normal.
function onArch(t, o = 0) {
  const { p0, p1, p2 } = ARCH;
  const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
  const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  return { x: x + nx * o, y: y + ny * o, nx, ny };
}

const PINK = { light: "#fff3f4", mid: "#f2b8c6", deep: "#d9738f" };
const PEACH = { light: "#fffaf3", mid: "#f8dccb", deep: "#e9a98f" };

// [t along swag, offset, radius, rotation, palette]
const ARCH_PEONIES = [
  [0.3, 4, 15, -10, PINK],
  [0.62, -4, 13, 14, PEACH],
];
const ARCH_BLOSSOMS = [
  [0.12, -10, 8, 10], [0.2, 11, 8, 30], [0.45, -12, 9, -10],
  [0.5, 12, 7, 25], [0.75, 11, 8, 15], [0.85, -10, 7, -20],
];
const ARCH_SPRIGS = [0.18, 0.4, 0.58, 0.8];
const ARCH_DOTS = [0.1, 0.25, 0.37, 0.52, 0.68, 0.9];

function ArchHalf({ s }) {
  const { p0, p1, p2 } = ARCH;
  return (
    <>
      <Branch p0={p0} p1={p1} p2={p2} n={13} size={1} d={0.2} />

      {ARCH_SPRIGS.map((t, i) => {
        const side = i % 2 ? 1 : -1;
        const p = onArch(t, side * 14);
        const rot = (Math.atan2(p.nx * side, -p.ny * side) * 180) / Math.PI;
        return <Sprig key={`sp${i}`} x={p.x} y={p.y} rot={rot} d={1.6 + t * 1.2} />;
      })}

      {ARCH_BLOSSOMS.map(([t, o, R, rot], i) => {
        const p = onArch(t, o);
        return <Blossom key={`bs${i}`} x={p.x} y={p.y} R={R} rot={rot} d={1.4 + t * 1.5} />;
      })}

      {ARCH_PEONIES.map(([t, o, R, rot, c], i) => {
        const p = onArch(t, o);
        return <Peony key={`pn${i}`} id={`pnArch${s}${i}`} x={p.x} y={p.y} R={R} rot={rot} {...c} d={0.8 + t * 1.4} />;
      })}

      {ARCH_DOTS.map((t, i) => {
        const p = onArch(t, (i % 2 ? 1 : -1) * (8 + (i % 3) * 4));
        return <circle key={`dt${i}`} className="bl dot" style={{ "--d": `${2.3 + t * 0.8}s` }} cx={p.x} cy={p.y} r={i % 2 ? 1.6 : 2.2} fill="#d9b26f" />;
      })}
    </>
  );
}

// Swag of flowers between the two top corners; the halves meet at a peony in the centre.
function Garland() {
  return (
    <>
      <ArchHalf s="l" />
      <g transform="translate(800 0) scale(-1 1)">
        <ArchHalf s="r" />
      </g>
      <Blossom x={368} y={40} R={7} rot={10} d={2.6} />
      <Blossom x={432} y={40} R={7} rot={-10} d={2.6} />
      <Peony id="pnTop" x={400} y={34} R={20} rot={12} d={2.2} />
    </>
  );
}

// Small horizontal flower line used as a separator (viewBox 300 x 40); the right half mirrors the left.
function DividerHalf({ s }) {
  return (
    <>
      <Branch p0={[138, 20]} p1={[90, 30]} p2={[20, 18]} n={7} size={0.7} d={0.2} />
      <Blossom x={96} y={26} R={7} rot={10} d={1.2} />
      <Blossom x={58} y={22} R={6} rot={-15} d={1.5} />
      <Peony id={`pnDiv${s}`} x={118} y={22} R={8} rot={-10} {...PEACH} d={0.9} />
      <circle className="bl dot" style={{ "--d": "2s" }} cx={76} cy={12} r={1.8} fill="#d9b26f" />
      <circle className="bl dot" style={{ "--d": "2.2s" }} cx={38} cy={28} r={1.6} fill="#d9b26f" />
    </>
  );
}

function Divider() {
  return (
    <>
      <DividerHalf s="l" />
      <g transform="translate(300 0) scale(-1 1)">
        <DividerHalf s="r" />
      </g>
      <Peony id="pnDivC" x={150} y={20} R={12} rot={12} d={0.6} />
    </>
  );
}

// `active`: wait for this to be true before blooming (e.g. until the invitation is opened).
// `lead`: extra seconds added to every delay.
// `garland`: draw the top-edge garland that links the two top corners instead of a corner.
// `divider`: draw a small horizontal flower line (in the page flow) to separate text blocks.
export default function FloralCorner({ className = "", active = true, lead = 0, garland = false, divider = false }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!active || seen) return;
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(
      ([en]) => { if (en.isIntersecting) { setSeen(true); io.disconnect(); } },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [active, seen]);

  return (
    <svg
      ref={ref}
      className={`${className}${active && seen ? " play" : ""}`}
      style={{ "--lead": `${lead}s` }}
      viewBox={divider ? "0 0 300 40" : garland ? "0 0 800 120" : "0 0 220 220"}
      aria-hidden="true"
      focusable="false"
    >
      {divider ? <Divider /> : garland ? <Garland /> : <>
      {/* eucalyptus branches */}
      <Branch p0={[-8, 196]} p1={[40, 90]} p2={[176, 28]} n={9} d={0} />
      <Branch p0={[-8, 92]} p1={[16, 30]} p2={[92, -8]} n={6} size={0.85} d={0.3} />
      <Branch p0={[-6, 150]} p1={[10, 120]} p2={[14, 96]} n={3} size={0.7} d={0.5} />

      {/* baby's breath */}
      <Sprig x={92} y={104} rot={150} d={1.7} />
      <Sprig x={30} y={150} rot={-140} d={1.9} />
      <Sprig x={150} y={52} rot={40} d={1.8} />

      {/* flowers */}
      <Peony id="pn1" x={58} y={62} R={34} rot={8} d={0.6} />
      <Peony id="pn2" x={124} y={30} R={20} rot={-14} light="#fffaf3" mid="#f8dccb" deep="#e9a98f" d={1.1} />
      <Peony id="pn3" x={30} y={118} R={17} rot={20} light="#fff3f4" mid="#f2b8c6" deep="#d9738f" d={1.4} />
      <Blossom x={96} y={86} R={11} rot={10} d={1.6} />
      <Blossom x={168} y={60} R={9} rot={30} d={1.9} />
      <Blossom x={64} y={140} R={8} rot={-10} d={2.1} />

      {/* gold accents */}
      {DOTS.map(([cx, cy], i) => (
        <g key={i}>
          <circle className="bl dot" style={{ "--d": `${2.2 + i * 0.12}s` }} cx={cx} cy={cy} r={i % 2 ? 1.6 : 2.2} fill="#d9b26f" />
        </g>
      ))}
      </>}
    </svg>
  );
}
