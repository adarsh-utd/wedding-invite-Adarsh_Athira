import { useEffect, useRef, useState } from "react";

// Classic smooth heart (viewBox 100 x 90): two round lobes meeting in a dip, tapering to a point.
const HEART =
  "M50 85 C22 64 4 46 4 28 C4 14 15 4 28 4 C38 4 46 9 50 17 " +
  "C54 9 62 4 72 4 C85 4 96 14 96 28 C96 46 78 64 50 85 Z";
const W = 300, H = 270;
const K = W / 100; // heart path units -> canvas px
const BRUSH = 40;
const rnd = (a, b) => a + Math.random() * (b - a);

// Shiny pink gradient heart that floats up and about (glossy highlight + twinkle sparkle).
function FlyingHeart({ b }) {
  const gid = `fh${b.id}`;
  return (
    <span
      className="bfly"
      aria-hidden="true"
      style={{
        width: b.size,
        "--x0": `${b.x0}px`, "--y0": `${b.y0}px`,
        "--x1": `${b.x1}px`, "--y1": `${b.y1}px`, "--x2": `${b.x2}px`, "--y2": `${b.y2}px`, "--x3": `${b.x3}px`, "--y3": `${b.y3}px`,
        "--dur": `${b.dur}s`, "--delay": `${b.delay}s`,
      }}
    >
      <svg viewBox="0 0 100 90" className="hrt" style={{ "--beat": `${b.beat}s` }}>
        <defs>
          <linearGradient id={`${gid}b`} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor={b.tones[0]} />
            <stop offset="0.5" stopColor={b.tones[1]} />
            <stop offset="1" stopColor={b.tones[2]} />
          </linearGradient>
          <radialGradient id={`${gid}g`} cx="30%" cy="22%" r="45%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={HEART} fill={`url(#${gid}b)`} stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeLinejoin="round" />
        <path d={HEART} fill={`url(#${gid}g)`} />
        <path d="M14 22 C14 15 20 11 27 11" stroke="#fff" strokeOpacity="0.9" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <g className="twinkle" fill="#fff">
          <path d="M74 22 L76 28 L82 30 L76 32 L74 38 L72 32 L66 30 L72 28 Z" />
        </g>
      </svg>
    </span>
  );
}

const HEART_TONES = [
  ["#ffd6e4", "#ff8fb4", "#e8457f"],
  ["#ffe0ea", "#ff9fc0", "#f0568c"],
  ["#ffc9dc", "#f7739f", "#d62f6f"],
];

// Points (heart-space grid) used to measure how much of the heart is scratched.
function heartSamples() {
  const ctx = document.createElement("canvas").getContext("2d");
  const path = new Path2D(HEART);
  const pts = [];
  for (let y = 2; y < 88; y += 2.2) {
    for (let x = 2; x < 98; x += 2.2) {
      if (ctx.isPointInPath(path, x, y)) pts.push([x * K, y * K]);
    }
  }
  return pts;
}

// Foil colours follow the page theme so the cover blends with the background.
const FOIL = {
  ruby: {
    stops: ["#fdeaef", "#f5c0cf", "#e596ad"],
    shade: "rgba(190,90,125,0.30)",
    hi: "rgba(255,255,255,0.85)",
    border: "rgba(179,18,63,0.55)",
    text: "#8d0f33",
  },
  moon: {
    stops: ["#7e97e0", "#4a65bd", "#2b4290"],
    shade: "rgba(10,20,70,0.35)",
    hi: "rgba(255,255,255,0.4)",
    border: "rgba(201,214,255,0.75)",
    text: "#f2f5ff",
  },
};
const foil = () => FOIL[document.documentElement.dataset.theme] || FOIL.ruby;

function paintCover(canvas, dpr) {
  const ctx = canvas.getContext("2d");
  const pal = foil();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, W, H);
  const path = new Path2D(HEART);

  ctx.save();
  ctx.scale(K, K);
  // themed cloud foil
  const g = ctx.createLinearGradient(0, 0, 100, 90);
  g.addColorStop(0, pal.stops[0]);
  g.addColorStop(0.5, pal.stops[1]);
  g.addColorStop(1, pal.stops[2]);
  ctx.fillStyle = g;
  ctx.fill(path);
  ctx.clip(path);
  // gentle gloss on each lobe plus a soft shade towards the point
  [[30, 22, 20], [70, 22, 20]].forEach(([x, y, r]) => {
    const hi = ctx.createRadialGradient(x, y, 0, x, y, r);
    hi.addColorStop(0, pal.hi);
    hi.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hi;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  const sh = ctx.createRadialGradient(50, 80, 0, 50, 80, 30);
  sh.addColorStop(0, pal.shade);
  sh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sh;
  ctx.fillRect(0, 0, 100, 90);
  ctx.restore();

  // sparkles
  const dots = [[70, 60, 2], [200, 50, 2.4], [150, 120, 1.8], [90, 150, 2.2], [225, 125, 1.8], [150, 200, 2]];
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  dots.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2); ctx.lineTo(x + r * 0.6, y - r * 0.6); ctx.lineTo(x + r * 2, y);
    ctx.lineTo(x + r * 0.6, y + r * 0.6); ctx.lineTo(x, y + r * 2); ctx.lineTo(x - r * 0.6, y + r * 0.6);
    ctx.lineTo(x - r * 2, y); ctx.lineTo(x - r * 0.6, y - r * 0.6); ctx.closePath();
    ctx.fill();
  });

  // label
  ctx.fillStyle = pal.text;
  ctx.textAlign = "center";
  ctx.font = "600 23px 'Cormorant Garamond', serif";
  ctx.fillText("Scratch the heart", W / 2, H / 2 - 14);
  ctx.font = "300 14px Jost, sans-serif";
  ctx.fillText("to see our date", W / 2, H / 2 + 8);
}

export default function ScratchHeart({ dateText, dayText, timeText, onReveal }) {
  const ref = useRef(null);
  const boxRef = useRef(null);
  const drawing = useRef(false);
  const last = useRef(null);
  const moves = useRef(0);
  const started = useRef(false);
  const dprRef = useRef(1);
  const samples = useRef([]);
  const idRef = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [flies, setFlies] = useState([]);

  // Hearts start at the heart and float around the screen (fixed overlay).
  const burst = (n) => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const r = boxRef.current.getBoundingClientRect();
    const x0 = r.left + r.width / 2, y0 = r.top + r.height * 0.4;
    // Short, lazy wander around the heart rather than a dash across the whole screen.
    const px = () => Math.min(vw * 0.95, Math.max(vw * 0.05, x0 + rnd(-vw * 0.4, vw * 0.4)));
    const py = () => Math.min(vh * 0.95, Math.max(vh * 0.05, y0 + rnd(-vh * 0.3, vh * 0.3)));
    const items = Array.from({ length: n }, () => ({
      id: ++idRef.current,
      size: Math.round(rnd(30, 52)),
      beat: rnd(0.5, 0.8),
      tones: HEART_TONES[Math.floor(rnd(0, HEART_TONES.length))],
      x0, y0,
      x1: px(), y1: py(),
      x2: px(), y2: py(),
      x3: px(), y3: py(),
      dur: rnd(2.4, 2.8), delay: rnd(0, 0.2),
    }));
    setFlies((f) => [...f, ...items]);
    setTimeout(() => setFlies((f) => f.filter((x) => !items.includes(x))), 3100);
  };

  const reveal = () => {
    if (revealed) return;
    setRevealed(true);
    burst(16);
    if (onReveal) onReveal();
  };

  useEffect(() => {
    const c = ref.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    dprRef.current = dpr;
    c.width = W * dpr;
    c.height = H * dpr;
    samples.current = heartSamples();
    paintCover(c, dpr);
    // repaint once web fonts are ready so the label uses them (only if not yet scratched)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (!started.current) paintCover(c, dpr); });
    }
    // recolour the cover when the theme is toggled (only if not yet scratched)
    const mo = new MutationObserver(() => { if (!started.current) paintCover(c, dpr); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  const point = (e) => {
    const r = ref.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };

  const checkProgress = () => {
    const c = ref.current;
    const dpr = dprRef.current;
    const data = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let cleared = 0;
    for (const [x, y] of samples.current) {
      if (data[(Math.floor(y * dpr) * c.width + Math.floor(x * dpr)) * 4 + 3] < 40) cleared++;
    }
    if (cleared / samples.current.length > 0.3) reveal();
  };

  const scratch = (e) => {
    if (!drawing.current || revealed) return;
    if (!started.current) { started.current = true; burst(8); }
    const [x, y] = point(e);
    const ctx = ref.current.getContext("2d");
    ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = BRUSH;
    ctx.beginPath();
    const [lx, ly] = last.current || [x, y];
    ctx.moveTo(lx, ly);
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
    last.current = [x, y];
    moves.current += 1;
    if (moves.current % 8 === 0) checkProgress();
  };

  const end = () => {
    if (drawing.current && !revealed) checkProgress();
    drawing.current = false;
    last.current = null;
  };

  return (
    <div className="scratch-wrap">
      <div className="scratch" ref={boxRef}>
        <svg viewBox="0 0 100 90" className="heart-under" aria-hidden="true">
          <defs>
            <linearGradient id="cloudFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fbd3da" />
              <stop offset="0.5" stopColor="#f3a9b8" />
              <stop offset="1" stopColor="#e5809a" />
            </linearGradient>
          </defs>
          <path d={HEART} fill="url(#cloudFill)" />
        </svg>
        <div className="heart-date" aria-live="polite">
          <span className="hd-date">{dateText}</span>
          <span className="hd-day">{dayText}</span>
          <span className="hd-time">{timeText}</span>
        </div>
        <canvas
          ref={ref}
          className={`heart-cover ${revealed ? "gone" : ""}`}
          onPointerDown={(e) => { drawing.current = true; last.current = null; e.currentTarget.setPointerCapture(e.pointerId); scratch(e); }}
          onPointerMove={scratch}
          onPointerUp={end}
          onPointerCancel={end}
        />
      </div>
      {!revealed && (
        <button className="link-btn" onClick={reveal}>Reveal without scratching</button>
      )}
      <div className="flies" aria-hidden="true">
        {flies.map((b) => <FlyingHeart key={b.id} b={b} />)}
      </div>
    </div>
  );
}
