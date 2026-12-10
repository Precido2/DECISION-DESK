"use client";

import {
  calibration,
  isDue,
  removeEntry,
  reopenEntry,
  setOutcome,
  useJournal,
  useNow,
  type JournalEntry,
  type Outcome,
} from "@/lib/journal";
import Link from "next/link";
import { useState } from "react";

const OUTCOMES: { id: Outcome; label: string; hint: string }[] = [
  { id: "worked", label: "Worked", hint: "Glad I chose it" },
  { id: "meh", label: "Mixed", hint: "Fine, not great" },
  { id: "regret", label: "Regret", hint: "I'd choose differently" },
];

const fmt = (t: number) =>
  new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

function daysLeft(e: JournalEntry, now: number) {
  return Math.max(0, Math.ceil((e.reviewAt - now) / 86_400_000));
}

function ReviewCard({ e }: { e: JournalEntry }) {
  const [note, setNote] = useState("");
  return (
    <article id={e.id} className="dd-jcard dd-jcard--due">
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
  const left = daysLeft(e, useNow());
  const o = OUTCOMES.find((x) => x.id === e.outcome);
  return (
    <article id={e.id} className="dd-jcard">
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


const TONE: Record<Outcome, string> = { worked: "var(--dd-good)", meh: "var(--dd-warn)", regret: "var(--dd-seal)" };

function Tiles({ entries, hit }: { entries: JournalEntry[]; hit: number | null }) {
  const reviewed = entries.filter((e) => e.outcome).sort((a, b) => (b.reviewedAt ?? 0) - (a.reviewedAt ?? 0));
  let streak = 0;
  for (const e of reviewed) {
    if (e.outcome === "regret") break;
    streak += 1;
  }
  const tiles = [
    { n: entries.length, l: "Sealed", c: "var(--dd-c4)" },
    { n: reviewed.length, l: "Reviewed", c: "var(--dd-c2)" },
    { n: hit === null ? "–" : `${Math.round(hit)}%`, l: "Worked out", c: "var(--dd-good)" },
    { n: streak, l: "No-regret streak", c: "var(--dd-c3)" },
  ];
  return (
    <div className="dd-tiles">
      {tiles.map((t) => (
        <div key={t.l} className="dd-tile" style={{ ["--tint" as string]: t.c }}>
          <b>{t.n}</b>
          <span>{t.l}</span>
        </div>
      ))}
    </div>
  );
}

function Timeline({ entries }: { entries: JournalEntry[] }) {
  const now = useNow();
  const list = [...entries].sort((a, b) => a.sealedAt - b.sealedAt).slice(-24);
  if (list.length === 0) return null;
  return (
    <section aria-label="Decision timeline">
      <h2>Your decisions over time</h2>
      <div className="dd-timeline">
        {list.map((e) => {
          const due = isDue(e, now);
          const color = e.outcome ? TONE[e.outcome] : "var(--dd-muted)";
          return (
            <a key={e.id} href={"#" + e.id} className="dd-dot" data-due={due || undefined} data-open={!e.outcome || undefined}>
              <i style={{ background: e.outcome ? color : "transparent", borderColor: due ? "var(--dd-seal)" : color }} />
              <span>{e.decision}</span>
            </a>
          );
        })}
      </div>
      <div className="dd-legend">
        <span><i style={{ background: TONE.worked }} />Worked</span>
        <span><i style={{ background: TONE.meh }} />Mixed</span>
        <span><i style={{ background: TONE.regret }} />Regret</span>
        <span><i className="dd-legend__open" />Waiting</span>
      </div>
    </section>
  );
}

function Reliability({ cal }: { cal: NonNullable<ReturnType<typeof calibration>> }) {
  const W = 300;
  const pad = 34;
  const x = (v: number) => pad + ((v - 50) / 50) * (W - pad - 12);
  const y = (v: number) => W - pad - (v / 100) * (W - pad - 12);
  return (
    <figure className="dd-rel">
      <svg viewBox={`0 0 ${W} ${W}`} role="img" aria-label="Stated confidence versus how often it worked">
        {[50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={pad} x2={W - 12} y1={y(v)} y2={y(v)} className="dd-rel__grid" />
            <text x={pad - 6} y={y(v) + 4} textAnchor="end" className="dd-rel__t">{v}%</text>
            <text x={x(v)} y={W - pad + 16} textAnchor="middle" className="dd-rel__t">{v}%</text>
          </g>
        ))}
        <line x1={x(50)} y1={y(50)} x2={x(100)} y2={y(100)} className="dd-rel__diag" />
        {cal.buckets.map((b) => (
          <circle key={b.label} cx={x(b.conf)} cy={y(b.hit)} r={7 + b.n * 2} className="dd-rel__pt" fill={b.hit >= b.conf - 5 ? "var(--dd-good)" : "var(--dd-seal)"}>
            <title>{`${b.label}: said ${Math.round(b.conf)}%, worked ${Math.round(b.hit)}% (${b.n})`}</title>
          </circle>
        ))}
        <text x={(W + pad) / 2} y={W - 2} textAnchor="middle" className="dd-rel__t">How sure you said you were</text>
        <text transform={`translate(10 ${W / 2}) rotate(-90)`} textAnchor="middle" className="dd-rel__t">Actually worked</text>
      </svg>
      <figcaption>Dots above the dashed line mean you were underconfident; below means overconfident.</figcaption>
    </figure>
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
  const now = useNow();
  const due = entries.filter((e) => isDue(e, now));
  const waiting = entries.filter((e) => !e.outcome && !isDue(e, now));
  const done = entries.filter((e) => e.outcome);
  const cal = calibration(entries);

  return (
    <main className="dd-journal">
      <nav className="dd-journal__nav">
        <Link href="/" className="dd-link">
          ← Back to the desk
        </Link>
      </nav>
      <h1>Decision Journal</h1>
      <p className="dd-journal__lede">
        Most people never learn whether their decisions were good. Seal a pick, come back, say how
        it went, and see how well your confidence matches reality.
      </p>

      {entries.length > 0 ? <Tiles entries={entries} hit={cal ? cal.hitRate : null} /> : null}
      <Timeline entries={entries} />

      {cal ? (
        <section className="dd-cal" aria-label="Calibration">
          <h2>Your calibration</h2>
          <Gauge label="How sure you said you were" value={cal.avgConfidence} tone="ink" />
          <Gauge label="How often it actually worked" value={cal.hitRate} tone="good" />
          <p className="dd-cal__verdict">{cal.verdict}</p>
          <Reliability cal={cal} />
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
          <Link className="dd-btn" href="/">
            Go decide something
          </Link>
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
