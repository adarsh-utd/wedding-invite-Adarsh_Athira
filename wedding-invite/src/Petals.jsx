// A few soft petals drifting down the screen (kept sparse on purpose).
// Values are fixed (not random) so the layout is stable across re-renders.
const PETALS = [
  { x: 8,  s: 16, dur: 16, delay: 0,   sw: 34, v: 0 },
  { x: 22, s: 12, dur: 19, delay: 5,   sw: 26, v: 1 },
  { x: 36, s: 18, dur: 17, delay: 10,  sw: 40, v: 2 },
  { x: 50, s: 11, dur: 21, delay: 2.5, sw: 22, v: 1 },
  { x: 63, s: 17, dur: 18, delay: 7.5, sw: 36, v: 0 },
  { x: 76, s: 13, dur: 20, delay: 12,  sw: 28, v: 2 },
  { x: 88, s: 15, dur: 17, delay: 3.5, sw: 32, v: 1 },
  { x: 94, s: 10, dur: 22, delay: 14,  sw: 20, v: 0 },
];

export default function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className={`petal pv${p.v}`}
          style={{ left: `${p.x}%`, "--s": `${p.s}px`, "--dur": `${p.dur}s`, "--delay": `${p.delay}s`, "--sw": `${p.sw}px` }}
        >
          <i />
        </span>
      ))}
    </div>
  );
}
