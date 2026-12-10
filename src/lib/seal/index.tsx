"use client";

import { defineComponent, useIsStreaming } from "@openuidev/react-lang";
import { useState } from "react";
import { addEntry, useJournal } from "../journal";
import { DecisionSealSchema } from "./schema";

const REVIEW_CHOICES = [
  { days: 3, label: "3 days" },
  { days: 7, label: "1 week" },
  { days: 30, label: "1 month" },
  { days: 90, label: "3 months" },
];

function SealBody({
  decision,
  pick,
  why,
  tripwire,
  reviewInDays,
}: {
  decision: string;
  pick: string;
  why?: string;
  tripwire?: string;
  reviewInDays?: number;
}) {
  const streaming = useIsStreaming();
  const entries = useJournal();
  const [confidence, setConfidence] = useState(75);
  const [days, setDays] = useState(
    REVIEW_CHOICES.reduce((a, b) =>
      Math.abs(b.days - (reviewInDays ?? 7)) < Math.abs(a.days - (reviewInDays ?? 7)) ? b : a,
    ).days,
  );
  const [sealedId, setSealedId] = useState<string | null>(null);
  const sealed = sealedId ? entries.some((e) => e.id === sealedId) : false;

  const seal = () => {
    const e = addEntry({
      decision,
      pick,
      why: why ?? "",
      tripwire: tripwire ?? "",
      confidence,
      reviewInDays: days,
    });
    setSealedId(e.id);
  };

  return (
    <div className="dd-seal" data-sealed={sealed || undefined}>
      <div className="dd-seal__head">
        <span className="dd-seal__stamp" aria-hidden>
          {sealed ? "SEALED" : "OPEN"}
        </span>
        <div>
          <div className="dd-seal__eyebrow">Decision Seal</div>
          <div className="dd-seal__title">{decision}</div>
        </div>
      </div>
      <div className="dd-seal__pick">
        <span>You are going with</span>
        <strong>{pick}</strong>
      </div>
      {tripwire ? (
        <div className="dd-seal__tripwire">
          <span>Change my mind if</span> {tripwire}
        </div>
      ) : null}

      {sealed ? (
        <div className="dd-seal__done">
          <p>
            Locked at {confidence}% confidence. We will ask how it went in{" "}
            {REVIEW_CHOICES.find((c) => c.days === days)?.label}.
          </p>
          <a className="dd-btn dd-btn--ghost" href="/journal">
            Open my journal
          </a>
        </div>
      ) : (
        <>
          <label className="dd-seal__row">
            <span>
              How sure are you? <b>{confidence}%</b>
            </span>
            <input
              type="range"
              min={50}
              max={95}
              step={5}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              aria-label="Confidence"
            />
          </label>
          <div className="dd-seal__row">
            <span>Ask me how it went in</span>
            <div className="dd-chips" role="radiogroup" aria-label="Review in">
              {REVIEW_CHOICES.map((c) => (
                <button
                  key={c.days}
                  type="button"
                  role="radio"
                  aria-checked={days === c.days}
                  className="dd-chip"
                  data-on={days === c.days || undefined}
                  onClick={() => setDays(c.days)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="dd-btn"
            disabled={streaming || !pick}
            onClick={seal}
          >
            Seal this decision
          </button>
        </>
      )}
    </div>
  );
}

export const DecisionSeal = defineComponent({
  name: "DecisionSeal",
  props: DecisionSealSchema,
  description:
    "A commit card that locks the current pick into the user's Decision Journal with a confidence level, a review date and a change-my-mind tripwire. Put it last on every decision screen, after the follow-up Buttons. Example: DecisionSeal(\"Which laptop?\", ranked[0].name, \"Best battery for your priorities\", \"Price rises above $1,200\", 14).",
  component: function DecisionSealBinding({ props }) {
    return (
      <SealBody
        decision={String(props.decision ?? "")}
        pick={String(props.pick ?? "")}
        why={props.why ? String(props.why) : undefined}
        tripwire={props.tripwire ? String(props.tripwire) : undefined}
        reviewInDays={typeof props.reviewInDays === "number" ? props.reviewInDays : undefined}
      />
    );
  },
});
