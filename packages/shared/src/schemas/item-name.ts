import { z } from 'zod';

// ============================================ SCHEMA ============================================

/** One run of an in-game name in a single style: a whole word, or one letter of a gradient. */
export const nameSegmentSchema = z.object({
  text: z.string().min(1),
  // `#RRGGBB`; named Minecraft colours (`gold`) are converted when the dump is read
  color: z
    .string()
    .regex(/^#[0-9A-F]{6}$/)
    .nullable(),
  bold: z.boolean(),
  italic: z.boolean(),
  underlined: z.boolean(),
  strikethrough: z.boolean(),
});

/** An item's name as the server draws it, colours and gradients kept. Read from the dumps. */
export const nameStyleSchema = z.array(nameSegmentSchema).min(1);

export type TNameSegment = z.infer<typeof nameSegmentSchema>;
export type TNameStyle = z.infer<typeof nameStyleSchema>;
