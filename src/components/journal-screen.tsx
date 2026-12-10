"use client";

import {
  calibration,
  isDue,
  removeEntry,
  reopenEntry,
  setOutcome,
  useJournal,
  type JournalEntry,
  type Outcome,
} from "@/lib/journal";
import { useState } from "react";

const OUTCOMES: { id: Outcome; label: string; hint: string }[] = [
  { id: "worked", label: "Worked", hint: "Glad I chose it" },
  { id: "meh", label: "Mixed", hint: "Fine, not great" },
  { id: "regret", label: "Regret", hint: "I'd choose differently" },
];

const fmt = (t: number) =>
  new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

function daysLeft(e: JournalEntry) {
  return Math.ceil((e.reviewAt - Date.now()) / 86_400_000);
}

function ReviewCard({ e }: { e: JournalEntry }) {
  const [note, setNote] = useState("");
  return (
    <article className="dd-jcard dd-jcard--due">
      <header>
        <span className="dd-tag dd-tag--due">Time to review</span>
        <h3>{e.decision}</h3>
      </header>
      <p className="dd-jpick">
        You went with <strong>{e.pick}</strong> at {e.confidence}% confidence.
      </p>
      {e.tripwire ? (
        <p className="dd-jtrip">
          You said you would change your mind if: <em>{e.tripwire}</em>
        </p>
      ) : null}
      <div className="dd-outcomes">
        {OUTCOMES.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`dd-outcome dd-outcome--${o.id}`}
            onClick={() => setOutcome(e.id, o.id, note)}
          >
            <b>{o.label}</b>
            <span>{o.hint}</span>
          </button>
        ))}
      </div>
      <input
        className="dd-note"
        placeholder="One line on what you learned (optional)"
        value={note}
        onChange={(ev) => setNote(ev.target.value)}
      />
    </article>
  );
}

function Row({ e }: { e: JournalEntry }) {
  const left = daysLeft(e);
  const o = OUTCOMES.find((x) => x.id === e.outcome);
  return (
    <article className="dd-jcard">
      <header>
        {o ? (
          <span className={`dd-tag dd-tag--${o.id}`}>{o.label}</span>
        ) : (
          <span className="dd-tag">Review in {left} day{left === 1 ? "" : "s"}</span>
        )}
        <h3>{e.decision}</h3>
      </header>
      <p className="dd-jpick">
        <strong>{e.pick}</strong> <span>· {e.confidence}% sure · sealed {fmt(e.sealedAt)}</span>
      </p>
      {e.note ? <p className="dd-jtrip">&ldquo;{e.note}&rdquo;</p> : null}
      <div className="dd-jactions">
        {e.outcome ? (
          <button type="button" className="dd-link" onClick={() => reopenEntry(e.id)}>
            Change my verdict
          </button>
        ) : null}
        <button type="button" className="dd-link dd-link--danger" onClick={() => removeEntry(e.id)}>
          Delete
        </button>
      </div>
    </article>
  );
}

function Gauge({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="dd-gauge">
      <div className="dd-gauge__label">
        <span>{label}</span>
        <b>{Math.round(value)}%</b>
      </div>
      <div className="dd-gauge__bar">
        <i className={`dd-gauge__fill dd-gauge__fill--${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function JournalScreen() {
  const entries = useJournal();
  const now = Date.now();
  const due = entries.filter((e) => isDue(e, now));
  const waiting = entries.filter((e) => !e.outcome && !isDue(e, now));
  const done = entries.filter((e) => e.outcome);
  const cal = calibration(entries);

  return (
    <main className="dd-journal">
      <nav className="dd-journal__nav">
        <a href="/" className="dd-link">
          ← Back to the desk
        </a>
      </nav>
      <h1>Decision Journal</h1>
      <p className="dd-journal__lede">
        Most people never learn whether their decisions were good. Seal a pick, come back, say how
        it went, and see how well your confidence matches reality.
      </p>

      {cal ? (
        <section className="dd-cal" aria-label="Calibration">
          <h2>Your calibration</h2>
          <Gauge label="How sure you said you were" value={cal.avgConfidence} tone="ink" />
          <Gauge label="How often it actually worked" value={cal.hitRate} tone="good" />
          <p className="dd-cal__verdict">{cal.verdict}</p>
          <div className="dd-buckets">
            {cal.buckets.map((b) => (
              <div key={b.label} className="dd-bucket">
                <b>{b.label}</b>
                <span>
                  {Math.round(b.hit)}% worked · {b.n} call{b.n === 1 ? "" : "s"}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {entries.length === 0 ? (
        <section className="dd-empty">
          <h2>Nothing sealed yet</h2>
          <p>
            Ask the desk a decision. At the bottom of the answer, tap <b>Seal this decision</b> and
            it will wait for you here.
          </p>
          <a className="dd-btn" href="/">
            Go decide something
          </a>
        </section>
      ) : null}

      {due.length > 0 ? (
        <section>
          <h2>Ready to review ({due.length})</h2>
          {due.map((e) => (
            <ReviewCard key={e.id} e={e} />
          ))}
        </section>
      ) : null}
      {waiting.length > 0 ? (
        <section>
          <h2>Waiting</h2>
          {waiting.map((e) => (
            <Row key={e.id} e={e} />
          ))}
        </section>
      ) : null}
      {done.length > 0 ? (
        <section>
          <h2>Reviewed</h2>
          {done.map((e) => (
            <Row key={e.id} e={e} />
          ))}
        </section>
      ) : null}
    </main>
  );
}
