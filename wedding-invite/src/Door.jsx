import { useState } from "react";
import FloralCorner from "./Flowers.jsx";

// Envelope entrance: tap to open the flap, the card slides out, then the site appears.
export default function Door({ onOpen, onOpened, partner1, partner2 }) {
  const [phase, setPhase] = useState("closed"); // closed | opening | leaving

  // Flap opens (1.2s), card slides out (1.8s after a 0.6s delay = done at 2.4s), then a short hold before the site fades in.
  const SLIDE_MS = 2400;
  const READ_MS = 600;
  const open = () => {
    if (phase !== "closed") return;
    onOpen?.();
    setPhase("opening");
    setTimeout(() => setPhase("leaving"), SLIDE_MS + READ_MS);
    setTimeout(onOpened, SLIDE_MS + READ_MS + 800);
  };

  return (
    <div className={`env-screen ${phase}`} role="dialog" aria-label="Wedding invitation envelope">
      <div className="env-wrap">
        <p className="env-kicker">You are invited</p>

        <div className="envelope" onClick={open}>
          <div className="env-back" />
          <div className="env-card">
            <FloralCorner className="fl fl-tl card-fl" active={phase !== "closed"} lead={0.5} />
            <FloralCorner className="fl fl-br card-fl" active={phase !== "closed"} lead={0.9} />
            <span className="card-script">Save</span>
            <span className="card-the-date">the date</span>
            <span className="card-couple">{partner1} &amp; {partner2}</span>
          </div>
          <div className="env-front" />
          <div className="env-flap" />
          <span className="env-seal" aria-hidden="true">&#9829;</span>
        </div>

        <button className="env-btn" onClick={open}>Open the invitation</button>
        <p className="env-tagline">Best experienced with music &#9835;</p>
      </div>
    </div>
  );
}
