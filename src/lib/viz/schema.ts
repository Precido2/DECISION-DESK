import { z } from "zod/v4";

export const VerdictHeroSchema = z.object({
  label: z.string().optional().describe("Small eyebrow, e.g. 'Best fit right now'."),
  pick: z.string().describe("Name of the winning option, computed from the $variables so it changes live."),
  score: z.number().describe("Winner's score from 0 to 100, computed live. Drives the ring."),
  why: z.string().optional().describe("One short line on why it wins."),
  options: z
    .array(z.object({ name: z.string(), score: z.number() }))
    .describe("Every option with its live 0 to 100 score, e.g. the ranked list. Drawn as a bar race."),
});

export const OptionRadarSchema = z.object({
  axes: z.array(z.string()).describe("3 to 6 criteria names, one per spoke."),
  options: z
    .array(z.object({ name: z.string(), values: z.array(z.number()) }))
    .describe("Up to 4 options. values has one 0 to 10 number per axis, in the same order as axes."),
});
