import { useState } from "react";

const encode = (data) => new URLSearchParams(data).toString();
const SPARKS = ["🎉", "💖", "✨", "🎊", "💐", "✨"];

function EmojiStage({ attending }) {
  if (!attending) return null;
  if (attending === "yes")
    return (
      <div className="emoji-stage" key="yes" aria-live="polite">
        {SPARKS.map((s, i) => (
          <span
            key={i}
            className="spark"
            style={{ "--dx": `${(i - 2.5) * 34}px`, "--d": `${i * 0.12}s` }}
            aria-hidden="true"
          >
            {s}
          </span>
        ))}
        <span className="face smile" aria-hidden="true">
          😊
        </span>
        <span className="emoji-cap">Yay! We can't wait to see you.</span>
      </div>
    );
  return (
    <div className="emoji-stage" key="no" aria-live="polite">
      <span className="face sad" aria-hidden="true">
        😢
      </span>
      <span className="tear" aria-hidden="true">
        💧
      </span>
      <span className="emoji-cap">
        We'll miss you, but you'll be in our hearts.
      </span>
    </div>
  );
}

export function RsvpForm() {
  const [state, setState] = useState("idle");
  const [attending, setAttending] = useState("");
  const [events, setEvents] = useState([]);
  const [eventsErr, setEventsErr] = useState(false);

  const toggleEvent = (v) => {
    setEventsErr(false);
    setEvents((cur) =>
      cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v],
    );
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (attending === "yes" && events.length === 0) {
      setEventsErr(true);
      return;
    }
    const f = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encode({
          "form-name": "rsvp",
          "bot-field": f.get("bot-field") || "",
          name: f.get("name"),
          attending: f.get("attending"),
          guests: attending === "yes" ? f.get("guests") : "0",
          events: attending === "yes" ? events.join(", ") : "",
          fact: f.get("fact") || "",
        }),
      });
      if (!res.ok) throw new Error("failed");
      setState("done");
    } catch {
      setState("error");
    }
  };

  if (state === "done")
    return (
      <div className="form done">
        <EmojiStage attending={attending} />
        <p className="form-msg ok" role="status">
          Thank you! Your reply has reached us.
        </p>
      </div>
    );

  return (
    <form className="form rsvp-form" name="rsvp" onSubmit={onSubmit}>
      <div className="form-orn" aria-hidden="true">
        <span />
        <i>&#10084;</i>
        <span />
      </div>
      <p className="hp" aria-hidden="true">
        <label>
          Leave empty{" "}
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <label className="field">
        <span className="field-label">Your Name</span>
        <input
          name="name"
          required
          maxLength={80}
          autoComplete="name"
          placeholder="Write your name here"
        />
      </label>
      <fieldset className="choices">
        <legend>Will you join us for our special day?</legend>
        <label className={`choice ${attending === "yes" ? "on" : ""}`}>
          <input
            type="radio"
            name="attending"
            value="yes"
            required
            checked={attending === "yes"}
            onChange={() => setAttending("yes")}
          />
          <span className="choice-dot" aria-hidden="true" />
          <span className="choice-text">
            Yes, we'd love to celebrate with you!
          </span>
        </label>
        <label className={`choice ${attending === "no" ? "on" : ""}`}>
          <input
            type="radio"
            name="attending"
            value="no"
            checked={attending === "no"}
            onChange={() => setAttending("no")}
          />
          <span className="choice-dot" aria-hidden="true" />
          <span className="choice-text">
            Sending our love, but unable to make it.
          </span>
        </label>
      </fieldset>
      <EmojiStage attending={attending} />
      {attending === "yes" && (
        <fieldset className="choices">
          <legend>Which celebration will you attend?</legend>
          {[
            ["Wedding", "Wedding · 27 January 2027"],
            ["Reception", "Reception · 30 January 2027"],
          ].map(([value, text]) => (
            <label
              key={value}
              className={`choice ${events.includes(value) ? "on" : ""}`}
            >
              <input
                type="checkbox"
                name="events"
                value={value}
                checked={events.includes(value)}
                onChange={() => toggleEvent(value)}
              />
              <span className="choice-dot" aria-hidden="true" />
              <span className="choice-text">{text}</span>
            </label>
          ))}
          {eventsErr && (
            <p className="form-msg err" role="alert">
              Please choose at least one.
            </p>
          )}
        </fieldset>
      )}
      {attending === "yes" && (
        <label className="field guests">
          <span className="field-label">Number of guests (including you)</span>
          <input
            name="guests"
            type="number"
            min="1"
            max="10"
            defaultValue="1"
            inputMode="numeric"
            required
          />
        </label>
      )}
      <label className="field">
        <span className="field-label">A little note for the happy couple</span>
        <textarea
          name="fact"
          rows="4"
          maxLength={600}
          placeholder="A sweet memory, a heartfelt wish, or a few words of love — we'd love to read your message!"
        />
      </label>
      <button className="btn send" type="submit" disabled={state === "sending"}>
        {state === "sending" ? (
          "Sending..."
        ) : (
          <>
            Send my reply <span aria-hidden="true">&#10084;</span>
          </>
        )}
      </button>
      {state === "error" && (
        <p className="form-msg err" role="alert">
          Could not send right now. Forms only work on the deployed Netlify
          site. Please try again there.
        </p>
      )}
    </form>
  );
}
