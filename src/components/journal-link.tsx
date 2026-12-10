"use client";

import { useDueCount, useJournal } from "@/lib/journal";

/** Sidebar entry to the journal, with a badge when decisions are ready to review. */
export default function JournalLink() {
  const due = useDueCount();
  const total = useJournal().length;
  return (
    <a className="dd-sidelink" href="/journal">
      <span>Decision Journal</span>
      {due > 0 ? (
        <b className="dd-badge" aria-label={`${due} ready to review`}>
          {due}
        </b>
      ) : (
        <span className="dd-sidelink__count">{total || ""}</span>
      )}
    </a>
  );
}
