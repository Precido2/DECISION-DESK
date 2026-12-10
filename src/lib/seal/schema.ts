import { z } from "zod/v4";

export const DecisionSealSchema = z.object({
  decision: z.string().describe("The question being decided, short, e.g. 'Which laptop?'"),
  pick: z.string().describe("The option the screen currently recommends. Use a $variable-driven expression so it follows the user's controls."),
  why: z.string().optional().describe("One short line on why this is the pick."),
  tripwire: z
    .string()
    .optional()
    .describe("A concrete fact that would make the user change their mind, e.g. 'Price rises above $1,200'."),
  reviewInDays: z.number().optional().describe("Default days until the user is asked how it went. 7 for small choices, 30 or more for big ones."),
});
