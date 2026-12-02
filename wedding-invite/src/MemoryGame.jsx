import { useEffect, useRef, useState } from "react";
import { wedding as w } from "./config.js";

// Same heart outline and tones used on the scratch card.
const HEART =
  "M50 85 C22 64 4 46 4 28 C4 14 15 4 28 4 C38 4 46 9 50 17 " +
  "C54 9 62 4 72 4 C85 4 96 14 96 28 C96 46 78 64 50 85 Z";
const HEART_TONES = [
  ["#ffd6e4", "#ff8fb4", "#e8457f"],
  ["#ffe0ea", "#ff9fc0", "#f0568c"],
  ["#ffc9dc", "#f7739f", "#d62f6f"],
  ["#fbd3da", "#f3a9b8", "#e5809a"],
];
const BEST_KEY = "memory-best";

// 8 faces: every photo that exists, topped up with hearts to reach 8 pairs.
const FACES = Array.from({ length: 8 }, (_, i) =>
  i < w.gamePhotos.length
    ? { id: i, photo: w.gamePhotos[i] }
    : { id: i, tones: HEART_TONES[(i - w.gamePhotos.length) % HEART_TONES.length] },
);

function deal() {
  const cards = FACES.flatMap((f) => [f, f]).map((f, i) => ({ ...f, key: i }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function Face({ card }) {
  if (card.photo) {
    return <img src={`/photos/${card.photo}`} alt="" draggable="false" />;
  }
  const gid = `mg${card.id}`;
  return (
    <svg viewBox="0 0 100 90" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={card.tones[0]} />
          <stop offset="0.5" stopColor={card.tones[1]} />
          <stop offset="1" stopColor={card.tones[2]} />
        </linearGradient>
      </defs>
      <path d={HEART} fill={`url(#${gid})`} stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
    </svg>
  );
}

export default function MemoryGame() {
  const [cards, setCards] = useState(deal);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | playing | won
  const [best, setBest] = useState(() => {
    try { return JSON.parse(localStorage.getItem(BEST_KEY)); } catch { return null; }
  });
  const timeout = useRef(null);

  useEffect(() => () => clearTimeout(timeout.current), []);

  useEffect(() => {
    if (status !== "playing") return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  const reset = (shuffle, nextStatus) => {
    clearTimeout(timeout.current);
    if (shuffle) setCards(deal());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setSeconds(0);
    setStatus(nextStatus);
  };

  const flip = (i) => {
    if (status !== "playing" || flipped.length === 2) return;
    if (flipped.includes(i) || matched.includes(cards[i].id)) return;
    const next = [...flipped, i];
    setFlipped(next);
    if (next.length < 2) return;

    setMoves((m) => m + 1);
    const [a, b] = next;
    if (cards[a].id === cards[b].id) {
      const done = [...matched, cards[a].id];
      setMatched(done);
      setFlipped([]);
      if (done.length === FACES.length) {
        setStatus("won");
        const score = { time: seconds, moves: moves + 1 };
        if (!best || score.time < best.time || (score.time === best.time && score.moves < best.moves)) {
          setBest(score);
          try { localStorage.setItem(BEST_KEY, JSON.stringify(score)); } catch { /* ignore */ }
        }
      }
    } else {
      timeout.current = setTimeout(() => setFlipped([]), 800);
    }
  };

  return (
    <div className="memory">
      <p className="mg-msg" aria-live="polite">
        {status === "idle" && "Press Start, then flip two cards at a time to match all 8 pairs."}
        {status === "won" && `Matched all pairs in ${fmt(seconds)} with ${moves} moves!`}
      </p>

      <div className="mg-actions">
        <button
          type="button"
          className="btn mg-btn"
          onClick={() => reset(status !== "idle", "playing")}
        >
          {status === "idle" ? "Start" : "Restart"}
        </button>
        <button
          type="button"
          className="btn mg-btn"
          onClick={() => reset(false, "idle")}
          disabled={status !== "playing"}
        >
          Stop
        </button>
        <button type="button" className="btn mg-btn" onClick={() => reset(true, "idle")}>Shuffle</button>
      </div>

      <div className="mg-grid" role="group" aria-label="Memory game, 4 by 4 cards">
        {cards.map((c, i) => {
          const open = flipped.includes(i) || matched.includes(c.id);
          return (
            <button
              key={c.key}
              type="button"
              className={`mg-card ${open ? "open" : ""} ${matched.includes(c.id) ? "done" : ""}`}
              onClick={() => flip(i)}
              disabled={status !== "playing"}
              aria-label={open ? "Matched card" : "Hidden card"}
            >
              <span className="mg-inner">
                <span className="mg-back">&#10084;</span>
                <span className="mg-front"><Face card={c} /></span>
              </span>
            </button>
          );
        })}
      </div>

      <dl className="mg-stats">
        <div><dt>Moves</dt><dd>{moves}</dd></div>
        <div><dt>Time</dt><dd>{fmt(seconds)}</dd></div>
        <div><dt>Pairs</dt><dd>{matched.length}/{FACES.length}</dd></div>
        <div><dt>Best</dt><dd>{best ? fmt(best.time) : "--"}</dd></div>
      </dl>
    </div>
  );
}
