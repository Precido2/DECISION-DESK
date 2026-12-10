"use client";

import { defineComponent } from "@openuidev/react-lang";
import { useEffect, useState } from "react";
import { OptionRadarSchema, VerdictHeroSchema } from "./schema";

const PALETTE = ["var(--dd-c1)", "var(--dd-c2)", "var(--dd-c3)", "var(--dd-c4)", "var(--dd-c5)", "var(--dd-c6)"];
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Number.isFinite(n) ? n : 0));

function useMounted() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return on;
}

function Hero({
  label,
  pick,
  score,
  why,
  options,
}: {
  label?: string;
  pick: string;
  score: number;
  why?: string;
  options: { name: string; score: number }[];
}) {
  const on = useMounted();
  const s = clamp(score, 0, 100);
  const R = 54;
  const C = 2 * Math.PI * R;
  const tone = s >= 70 ? "good" : s >= 45 ? "warn" : "bad";
  const rows = [...options].sort((a, b) => b.score - a.score).slice(0, 6);
  return (
    <section className="dd-hero" data-tone={tone}>
      <div className="dd-hero__ring">
        <svg viewBox="0 0 140 140" role="img" aria-label={`${pick} scores ${Math.round(s)} out of 100`}>
          <circle cx="70" cy="70" r={R} className="dd-hero__track" />
          <circle
            cx="70"
            cy="70"
            r={R}
            className="dd-hero__arc"
            strokeDasharray={C}
            strokeDashoffset={on ? C * (1 - s / 100) : C}
            transform="rotate(-90 70 70)"
          />
        </svg>
        <div className="dd-hero__num">
          <b>{Math.round(s)}</b>
          <span>/ 100</span>
        </div>
      </div>
      <div className="dd-hero__body">
        <div className="dd-hero__eyebrow">{label || "Best fit right now"}</div>
        <div className="dd-hero__pick">{pick}</div>
        {why ? <p className="dd-hero__why">{why}</p> : null}
      </div>
      {rows.length > 1 ? (
        <ol className="dd-race" aria-label="All options ranked">
          {rows.map((r, i) => (
            <li key={r.name} className="dd-race__row" data-win={i === 0 || undefined}>
              <span className="dd-race__name">{r.name}</span>
              <span className="dd-race__track">
                <i
                  style={{ width: on ? `${clamp(r.score, 0, 100)}%` : "0%", background: PALETTE[i % PALETTE.length] }}
                />
              </span>
              <b>{Math.round(clamp(r.score, 0, 100))}</b>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

function Radar({ axes, options }: { axes: string[]; options: { name: string; values: number[] }[] }) {
  const on = useMounted();
  const n = axes.length;
  if (n < 3 || options.length === 0) return null;
  const W = 340;
  const cx = W / 2;
  const cy = 150;
  const R = 96;
  const max = Math.max(10, ...options.flatMap((o) => o.values.map((v) => Number(v) || 0)));
  const pt = (i: number, v: number, r = R) => {
    const a = (-90 + (360 / n) * i) * (Math.PI / 180);
    const k = (clamp(v, 0, max) / max) * r;
    return [cx + Math.cos(a) * k, cy + Math.sin(a) * k] as const;
  };
  const ring = (f: number) => axes.map((_, i) => pt(i, max * f).join(",")).join(" ");
  return (
    <figure className="dd-radar">
      <svg viewBox={`0 0 ${W} 300`} role="img" aria-label="Options compared across criteria">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <polygon key={f} points={ring(f)} className="dd-radar__ring" />
        ))}
        {axes.map((a, i) => {
          const [x, y] = pt(i, max);
          const [lx, ly] = pt(i, max, R + 20);
          const anchor = Math.abs(lx - cx) < 8 ? "middle" : lx > cx ? "start" : "end";
          return (
            <g key={a}>
              <line x1={cx} y1={cy} x2={x} y2={y} className="dd-radar__spoke" />
              <text x={lx} y={ly + 4} textAnchor={anchor} className="dd-radar__label">
                {a}
              </text>
            </g>
          );
        })}
        {options.slice(0, 4).map((o, k) => (
          <polygon
            key={o.name}
            className="dd-radar__shape"
            points={axes.map((_, i) => pt(i, on ? Number(o.values[i]) || 0 : 0).join(",")).join(" ")}
            style={{ stroke: PALETTE[k], fill: PALETTE[k] }}
          />
        ))}
      </svg>
      <figcaption className="dd-radar__legend">
        {options.slice(0, 4).map((o, k) => (
          <span key={o.name}>
            <i style={{ background: PALETTE[k] }} />
            {o.name}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

const asOptions = (v: unknown) =>
  (Array.isArray(v) ? v : [])
    .filter((o): o is { name: string; score: number } => !!o && typeof o === "object")
    .map((o) => ({ name: String(o.name ?? ""), score: Number(o.score) || 0 }));

export const VerdictHero = defineComponent({
  name: "VerdictHero",
  props: VerdictHeroSchema,
  description:
    'The hero of a decision screen: an animated 0 to 100 score ring for the winner next to a bar race of every option. Always open with it. Example: VerdictHero("Best fit right now", ranked[0].name, ranked[0].score, "Strongest on what you weighted most", ranked).',
  component: function VerdictHeroBinding({ props }) {
    return (
      <Hero
        label={props.label ? String(props.label) : undefined}
        pick={String(props.pick ?? "")}
        score={Number(props.score) || 0}
        why={props.why ? String(props.why) : undefined}
        options={asOptions(props.options)}
      />
    );
  },
});

export const OptionRadar = defineComponent({
  name: "OptionRadar",
  props: OptionRadarSchema,
  description:
    'A radar (spider) chart that shows the shape of each option across 3 to 6 criteria on a 0 to 10 scale. Use it on every choose-between-options screen, under the controls. Example: OptionRadar(["Price", "Battery", "Weight"], @Each(laptops, "o", {name: o.name, values: [o.price, o.battery, o.weight]})).',
  component: function OptionRadarBinding({ props }) {
    const axes = (Array.isArray(props.axes) ? props.axes : []).map(String);
    const options = (Array.isArray(props.options) ? props.options : [])
      .filter((o): o is { name: string; values: number[] } => !!o && typeof o === "object")
      .map((o) => ({
        name: String(o.name ?? ""),
        values: (Array.isArray(o.values) ? o.values : []).map((v) => Number(v) || 0),
      }));
    return <Radar axes={axes} options={options} />;
  },
});
