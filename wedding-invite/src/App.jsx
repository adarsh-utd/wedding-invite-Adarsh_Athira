import { useEffect, useRef, useState } from "react";
import { wedding as w } from "./config.js";
import Door from "./Door.jsx";
import FloralCorner from "./Flowers.jsx";
import Petals from "./Petals.jsx";
import ScratchHeart from "./ScratchHeart.jsx";
import MemoryGame from "./MemoryGame.jsx";
import VenueMap from "./VenueMap.jsx";
import Illustration from "./Illustrations.jsx";
import { RsvpForm } from "./Forms.jsx";

function useCountdown(target) {
  const calc = () => {
    const diff = Math.max(0, new Date(target).getTime() - Date.now());
    return {
      done: diff === 0,
      days: Math.floor(diff / 86400000),
      hours: Math.floor(diff / 3600000) % 24,
      minutes: Math.floor(diff / 60000) % 60,
      seconds: Math.floor(diff / 1000) % 60,
    };
  };
  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(id);
  }, [target]);
  return t;
}

// Wave text: each letter drops in from above into its place, one after another.
// Starts when the text scrolls into view (and only when `active`).
const WAVE_SLOWDOWN = 2; // >1 = letters appear more slowly
const MUSIC_START = 14; // seconds into the song where playback begins (and loops back to)
// Hero order (before WAVE_SLOWDOWN): blessing -> headline -> welcome lines -> everything else
const HERO_SLOW = 1.2; // faster pace for the blessing, headline and welcome lines
const REST_START = 3.0;
function Wave({
  text,
  start = 0,
  step = 0.03,
  active = true,
  eager = false,
  slow = WAVE_SLOWDOWN,
}) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!active || on) return;
    const el = ref.current;
    if (eager || !el || !("IntersectionObserver" in window)) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [active, on]);

  let n = 0;
  return (
    <span ref={ref} className={`wave ${on ? "in" : ""}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, wi) => (
          <span key={wi}>
            <span className="word">
              {word.split("").map((ch, ci) => (
                <span
                  className="ch"
                  key={ci}
                  style={{
                    animationDelay: `${(start + step * n++) * slow}s`,
                    animationDuration: `${(2.2 * slow) / WAVE_SLOWDOWN}s`,
                  }}
                >
                  {ch}
                </span>
              ))}
            </span>{" "}
          </span>
        ))}
      </span>
    </span>
  );
}

const REVEAL_SELECTOR = ".form, .map, .moments, .reception-card, .tl-item";

const receptionMapUrl = w.reception.mapUrl;

function ReceptionQr() {
  return (
    <a
      className="rc-qr"
      href={receptionMapUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Open reception venue in Google Maps"
    >
      <img
        src="/reception-qr.png"
        alt="QR code for the reception venue location"
      />
      <span>Scan or click for location</span>
    </a>
  );
}

const iconProps = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

function ClockIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

function Unit({ value, label }) {
  return (
    <div className="unit">
      <span className="unit-num">{String(value).padStart(2, "0")}</span>
      <span className="unit-label">{label}</span>
    </div>
  );
}

// Polaroid clipped to a rope. Each slide draws one swag of rope; neighbours join into a continuous line.
function Photo({ src, index }) {
  const [failed, setFailed] = useState(false);
  return (
    <li
      className="slide"
      style={{
        "--tilt": `${[-4, 3, -2, 4][index % 4]}deg`,
        "--swing-d": `${(index % 3) * 0.6}s`,
      }}
    >
      <svg
        className="rope"
        viewBox="0 0 260 44"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 6 Q130 38 260 6"
          fill="none"
          stroke="#c4607a"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M0 6 Q130 38 260 6"
          fill="none"
          stroke="#f4c6d2"
          strokeWidth="5"
          strokeDasharray="2 5"
          strokeLinecap="round"
        />
      </svg>
      <div className="hang">
        <span className="clip" aria-hidden="true" />
        <figure className="polaroid">
          {failed ? (
            <div className="photo-empty">Add {src} to public/photos</div>
          ) : (
            <img
              src={`/photos/${src}`}
              alt={`${w.partner1} and ${w.partner2}, photo ${index + 1}`}
              loading="lazy"
              onError={() => setFailed(true)}
            />
          )}
        </figure>
      </div>
    </li>
  );
}

// Swipeable slider of hanging polaroids with previous / next buttons.
function Moments() {
  const track = useRef(null);
  const [edge, setEdge] = useState({ atStart: false, atEnd: false });
  const updateEdge = () => {
    const el = track.current;
    if (!el) return;
    const atStart = el.scrollLeft <= 2;
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
    setEdge((prev) =>
      prev.atStart === atStart && prev.atEnd === atEnd
        ? prev
        : { atStart, atEnd },
    );
  };
  // Start on the second photo so the user can go both back and forward.
  useEffect(() => {
    const el = track.current;
    const slide = el && el.querySelectorAll(".slide")[1];
    if (slide) {
      const offset =
        slide.getBoundingClientRect().left - el.getBoundingClientRect().left;
      el.scrollLeft += offset - (el.clientWidth - slide.offsetWidth) / 2;
    }
    updateEdge();
    window.addEventListener("resize", updateEdge);
    return () => window.removeEventListener("resize", updateEdge);
  }, []);
  const go = (dir) => {
    const el = track.current;
    if (!el) return;
    const slide = el.querySelector(".slide");
    el.scrollBy({
      left: dir * (slide ? slide.offsetWidth : 260),
      behavior: "smooth",
    });
  };
  return (
    <div className="moments">
      <ul
        className="track"
        ref={track}
        tabIndex={0}
        aria-label="Photo slider"
        onScroll={updateEdge}
      >
        {w.photos.map((p, i) => (
          <Photo key={p} src={p} index={i} />
        ))}
      </ul>
      <div className="slider-nav">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous photo"
          disabled={edge.atStart}
        >
          &#8249;
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next photo"
          disabled={edge.atEnd}
        >
          &#8250;
        </button>
      </div>
    </div>
  );
}

const calendarUrl =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(`${w.partner1} & ${w.partner2} - Wedding`)}` +
  `&dates=${w.calStart}/${w.calEnd}&ctz=Asia/Kolkata` +
  `&details=${encodeURIComponent("You are invited to our wedding. We would love to see you there.")}` +
  `&location=${encodeURIComponent(`${w.venueName}, ${w.venueAddress}`)}`;

export default function App() {
  const t = useCountdown(w.dateTime);
  const [doorOpen, setDoorOpen] = useState(false);
  const audioRef = useRef(null);
  const restartMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = MUSIC_START;
    a.play().catch((err) => console.warn("Music could not start:", err));
  };
  const [muted, setMuted] = useState(false);
  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
  };
  const dayText = new Date(w.dateTime).toLocaleDateString("en-IN", {
    weekday: "long",
    timeZone: "Asia/Kolkata",
  });

  useEffect(() => {
    document.documentElement.dataset.theme = "ruby";
  }, []);

  // Always start from the top: stop the browser restoring the last scroll
  // position on reload / back-forward cache restores.
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const toTop = () =>
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    toTop();
    window.addEventListener("pageshow", toTop);
    return () => window.removeEventListener("pageshow", toTop);
  }, []);

  useEffect(() => {
    document.body.style.overflow = doorOpen ? "" : "hidden";
  }, [doorOpen]);

  // Text animation: fade and rise each text block as it scrolls into view.
  useEffect(() => {
    if (!doorOpen) return;
    const els = document.querySelectorAll(REVEAL_SELECTOR);
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.15 },
    );
    els.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--rd", `${(i % 4) * 0.08}s`);
      io.observe(el);
    });
    return () => io.disconnect();
  }, [doorOpen]);

  // If the guest starts scrolling while the hero text is still arriving, finish it right away.
  useEffect(() => {
    if (!doorOpen) return;
    const finishHero = () => {
      if (window.scrollY < 8) return;
      document.querySelector(".hero")?.classList.add("skip-wave");
      window.removeEventListener("scroll", finishHero);
    };
    window.addEventListener("scroll", finishHero, { passive: true });
    return () => window.removeEventListener("scroll", finishHero);
  }, [doorOpen]);

  return (
    <>
      <audio
        ref={audioRef}
        src="/music.m4a"
        preload="auto"
        onEnded={restartMusic}
      />
      <button
        type="button"
        className="music-btn"
        onClick={toggleMute}
        aria-label={muted ? "Unmute music" : "Mute music"}
        aria-pressed={muted}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" />
          {muted ? (
            <>
              <line x1="16" y1="9" x2="22" y2="15" />
              <line x1="22" y1="9" x2="16" y2="15" />
            </>
          ) : (
            <>
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M18.5 5.5a9 9 0 0 1 0 13" />
            </>
          )}
        </svg>
      </button>
      {!doorOpen && (
        <Door
          partner1={w.partner1}
          partner2={w.partner2}
          onOpen={restartMusic}
          onOpened={() => {
            setDoorOpen(true);
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
          }}
        />
      )}

      {doorOpen && <Petals />}

      <header className="hero">
        <FloralCorner
          className="fl fl-top"
          garland
          active={doorOpen}
          lead={0.15}
        />
        <FloralCorner className="fl fl-tl" active={doorOpen} />
        <FloralCorner className="fl fl-tr" active={doorOpen} lead={0.3} />
        <FloralCorner className="fl fl-bl" active={doorOpen} lead={0.6} />
        <FloralCorner className="fl fl-br" active={doorOpen} lead={0.9} />
        <div className="blessing-group">
          <p className="blessing">
            <Wave
              text={w.blessing}
              active={doorOpen}
              eager
              start={0.1}
              step={0.03}
              slow={HERO_SLOW}
            />
          </p>
          <FloralCorner
            className="fl fl-divider"
            divider
            active={doorOpen}
            lead={1}
          />
        </div>
        <h1>
          <Wave
            text={w.headline}
            active={doorOpen}
            eager
            start={1.0}
            step={0.05}
            slow={HERO_SLOW}
          />
        </h1>

        <p className="welcome-note">
          {w.welcomeLines.map((line, i) => (
            <span key={i} className="note-line">
              <Wave
                text={line}
                active={doorOpen}
                eager
                start={[2.0, 2.9, 3.5][i] ?? 3.5}
                step={0.02}
                slow={HERO_SLOW}
              />
            </span>
          ))}
        </p>
        <div className="couple-names">
          <span className="role-label">
            <Wave
              text="The Bride"
              active={doorOpen}
              eager
              start={REST_START}
              step={0.04}
            />
          </span>
          <span className="name-line">
            <Wave
              text={w.bride}
              active={doorOpen}
              eager
              start={REST_START}
              step={0.05}
            />
          </span>
          <span className="parents-line">
            <Wave
              text={w.brideParents}
              active={doorOpen}
              eager
              start={REST_START}
              step={0.025}
            />
          </span>
          <span className="name-amp">
            <Wave text="&" active={doorOpen} eager start={REST_START} />
          </span>
          <span className="role-label">
            <Wave
              text="The Groom"
              active={doorOpen}
              eager
              start={REST_START}
              step={0.04}
            />
          </span>
          <span className="name-line">
            <Wave
              text={w.groom}
              active={doorOpen}
              eager
              start={REST_START}
              step={0.05}
            />
          </span>
          <span className="parents-line">
            <Wave
              text={w.groomParents}
              active={doorOpen}
              eager
              start={REST_START}
              step={0.025}
            />
          </span>
        </div>
        <p className="invite-line">
          <Wave
            text={w.inviteLine}
            active={doorOpen}
            eager
            start={REST_START}
            step={0.03}
          />
        </p>
        <p className="kicker">
          <Wave text={w.welcome} active={doorOpen} eager start={REST_START} />
        </p>
        <p className="hero-quote">
          <Wave
            text={w.quote}
            active={doorOpen}
            eager
            start={REST_START}
            step={0.02}
          />
        </p>
      </header>

      <section id="save" className="section save">
        <h2>
          <Wave text="Save our date" />
        </h2>
        <FloralCorner className="fl fl-divider" divider />
        <ScratchHeart
          dateText={w.dateText}
          dayText={dayText}
          timeText={w.timeText}
        />
        <a className="btn" target="_blank" rel="noreferrer" href={calendarUrl}>
          <Wave text="Save the date" step={0.04} />
        </a>
        <p className="small">
          <Wave text="Adds a reminder to your Google Calendar" step={0.02} />
        </p>
        <h3 className="count-title">
          <Wave text="Counting down to our big day" />
        </h3>
        <p className="count-sub">
          <Wave text="Forever begins in" step={0.04} />
        </p>
        {t.done ? (
          <p className="today">Today is the day. Thank you for being here.</p>
        ) : (
          <div
            className="count-card"
            role="timer"
            aria-label="Time until the wedding"
            style={{ "--painting": "url(/photos/painting.jpg)" }}
          >
            <div className="cc-top">
              <div className="cc-hms">
                <Unit value={t.days} label="Days" />
                <Unit value={t.hours} label="Hours" />
                <Unit value={t.minutes} label="Minutes" />
                <Unit value={t.seconds} label="Seconds" />
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="section location">
        <h2>
          <Wave text="Venue and location" />
        </h2>
        <FloralCorner className="fl fl-divider" divider />
        <p className="lead">
          <Wave text={w.invite} step={0.015} />
        </p>
        <ol className="events timeline">
          {w.events.map((e, i) => (
            <li key={e.title} className={`tl-item ${i % 2 ? "flip" : ""}`}>
              <div className="tl-text">
                <span className="ev-date">
                  <Wave text={e.date} />
                </span>
                <span className="ev-time">
                  <Wave text={e.time} />
                </span>
                <span className="ev-title">
                  <Wave text={e.title} />
                </span>
                <span className="ev-note">
                  <Wave text={e.note} step={0.02} />
                </span>
              </div>
              <span className="tl-heart" aria-hidden="true">
                <svg viewBox="0 0 24 22">
                  <path d="M12 21C5 15 1 11.5 1 7a5.5 5.5 0 0 1 11-1.5A5.5 5.5 0 0 1 23 7c0 4.500-4 8-11 14z" />
                </svg>
              </span>
              <div className="tl-art">
                <Illustration name={e.icon} />
              </div>
            </li>
          ))}
        </ol>
        <div className="map">
          <VenueMap
            start={w.mapStart}
            name={w.mapVenue}
            label="Lunch venue"
            startHref={w.mapStartUrl}
            endHref={w.mapVenueUrl}
          />
        </div>
        <p className="small cap-note">
          <Wave
            text="Illustrated map, not to scale. Use the button for live directions."
            step={0.015}
          />
        </p>
        <a
          className="btn"
          target="_blank"
          rel="noreferrer"
          href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(w.mapOrigin)}&destination=${encodeURIComponent(w.mapQuery)}`}
        >
          <Wave text="Open in Google Maps" step={0.03} />
        </a>
      </section>

      <section id="reception" className="section">
        <h2>
          <Wave text="Wedding Reception" />
        </h2>
        <FloralCorner className="fl fl-divider" divider />
        <div className="reception-card">
          <div className="rc-row">
            <span className="rc-label">
              <PinIcon /> Venue
            </span>
            <span className="rc-value">{w.reception.venue}</span>
            <ReceptionQr />
          </div>
          <div className="rc-row">
            <span className="rc-label">
              <CalendarIcon /> Date
            </span>
            <span className="rc-value">{w.reception.date}</span>
          </div>
          <div className="rc-row">
            <span className="rc-label">
              <ClockIcon /> Time
            </span>
            <span className="rc-value">{w.reception.time}</span>
          </div>
        </div>
      </section>

      <section id="photos" className="section">
        <h2>
          <Wave text="Our moments" />
        </h2>
        <FloralCorner className="fl fl-divider" divider />
        <Moments />
      </section>

      <section id="rsvp" className="section narrow rsvp">
        <h2>
          <Wave text="Will you be joining us for the celebration?" />
        </h2>
        <p className="lead">
          <Wave
            text="We'd love to know if you'll be there to celebrate this special day with us. Let us know so we can save a place for you!"
            step={0.015}
          />
        </p>
        <RsvpForm />
      </section>

      <section id="game" className="section">
        <h2>
          <Wave text="Find our pairs" />
        </h2>
        <FloralCorner className="fl fl-divider" divider />
        <p className="lead">
          <Wave
            text="Flip two cards at a time and match all eight pairs. How quickly can you do it?"
            step={0.015}
          />
        </p>
        <MemoryGame />
      </section>

      <footer>
        <p className="compliments">
          <Wave text={w.compliments[0]} step={0.03} />
          <br />
          <Wave text={w.compliments[1]} step={0.03} />
        </p>
        <p className="copyright">
          © 2026 {w.partner1} &amp; {w.partner2}
        </p>
      </footer>
    </>
  );
}
