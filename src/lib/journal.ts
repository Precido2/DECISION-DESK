"use client";

import { useSyncExternalStore } from "react";

/**
 * The Decision Journal lives in this browser's localStorage. Sealing a decision writes an entry;
 * the /journal screen asks you to come back and say how it turned out, then scores how well your
 * confidence matched reality.
 */
export type Outcome = "worked" | "meh" | "regret";

export interface JournalEntry {
  id: string;
  decision: string;
  pick: string;
  why: string;
  tripwire: string;
  confidence: number; // 50..95 (%)
  sealedAt: number;
  reviewAt: number;
  outcome?: Outcome;
  reviewedAt?: number;
  note?: string;
}

const KEY = "decision-desk:journal:v1";
const EMPTY: JournalEntry[] = [];
let cache: JournalEntry[] | null = null;
const listeners = new Set<() => void>();

function read(): JournalEntry[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as JournalEntry[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: JournalEntry[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be disabled; the in-memory copy still works for this session.
  }
  listeners.forEach((l) => l());
}

export function addEntry(
  input: Omit<JournalEntry, "id" | "sealedAt" | "reviewAt"> & { reviewInDays: number },
): JournalEntry {
  const now = Date.now();
  const { reviewInDays, ...rest } = input;
  const entry: JournalEntry = {
    ...rest,
    id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    sealedAt: now,
    reviewAt: now + reviewInDays * 86_400_000,
  };
  write([entry, ...read()]);
  return entry;
}

export function setOutcome(id: string, outcome: Outcome, note?: string) {
  write(
    read().map((e) =>
      e.id === id ? { ...e, outcome, note: note?.trim() || undefined, reviewedAt: Date.now() } : e,
    ),
  );
}

export function removeEntry(id: string) {
  write(read().filter((e) => e.id !== id));
}

export function reopenEntry(id: string) {
  write(read().map((e) => (e.id === id ? { ...e, outcome: undefined, reviewedAt: undefined } : e)));
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useJournal(): JournalEntry[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function isDue(e: JournalEntry, now = Date.now()) {
  return !e.outcome && e.reviewAt <= now;
}

const noop = () => () => {};
const minuteNow = () => Math.floor(Date.now() / 60_000) * 60_000;

/** The current time, stable within a minute so it is safe to read while rendering. */
export function useNow(): number {
  return useSyncExternalStore(noop, minuteNow, () => 0);
}

export function useDueCount(): number {
  const entries = useJournal();
  const now = useNow();
  return entries.filter((e) => isDue(e, now)).length;
}

/** "worked" counts as a hit; "meh" is half; "regret" is a miss. */
const SCORE: Record<Outcome, number> = { worked: 1, meh: 0.5, regret: 0 };

export interface Calibration {
  reviewed: number;
  hitRate: number; // 0..100
  avgConfidence: number; // 0..100
  gap: number; // avgConfidence - hitRate (positive = overconfident)
  buckets: { label: string; n: number; hit: number; conf: number }[];
  verdict: string;
}

export function calibration(entries: JournalEntry[]): Calibration | null {
  const done = entries.filter((e) => e.outcome);
  if (done.length === 0) return null;
  const hit = (done.reduce((s, e) => s + SCORE[e.outcome!], 0) / done.length) * 100;
  const conf = done.reduce((s, e) => s + e.confidence, 0) / done.length;
  const defs = [
    { label: "50–64%", lo: 50, hi: 64 },
    { label: "65–79%", lo: 65, hi: 79 },
    { label: "80–95%", lo: 80, hi: 100 },
  ];
  const buckets = defs
    .map((d) => {
      const inB = done.filter((e) => e.confidence >= d.lo && e.confidence <= d.hi);
      return {
        label: d.label,
        n: inB.length,
        hit: inB.length ? (inB.reduce((s, e) => s + SCORE[e.outcome!], 0) / inB.length) * 100 : 0,
        conf: inB.length ? inB.reduce((s, e) => s + e.confidence, 0) / inB.length : 0,
      };
    })
    .filter((b) => b.n > 0);
  const gap = conf - hit;
  let verdict = "Your gut and reality are in step. Keep sealing and reviewing.";
  if (done.length < 3) verdict = "Early days. Review a few more to see your pattern.";
  else if (gap > 12) verdict = "You run overconfident. Trust your next 90% a little less.";
  else if (gap < -12) verdict = "You run underconfident. Your calls land better than you think.";
  return { reviewed: done.length, hitRate: hit, avgConfidence: conf, gap, buckets, verdict };
}
