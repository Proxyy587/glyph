import { generateText } from "ai";
import { GLYPH_PLAN_MODEL, openrouter } from "../provider";
import type { LogoStyle } from "./prompts";

/**
 * Image models draw literal subjects. One cheap text call (~$0.0003) turns a
 * brand brief into four distinct, drawable logo concepts. Failure falls back
 * to generic framings so generation still works.
 */

const SYSTEM = `You are a senior brand identity designer briefing an illustrator who draws flat vector logo marks.
Given a brand brief, write 4 clearly different logo mark concepts.
Rules:
- 10 to 24 words each. Concrete shapes and symbols only: what is drawn and how the shapes are arranged.
- Each concept uses a different central idea or metaphor, not four variations of one shape.
- Mention no colours, no fonts, no text or letters (unless a monogram is requested), no style adjectives.
- Keep every mark simple enough to read at 32px.
Return JSON only: {"items": ["...", "...", "...", "..."]}`;

export async function describeLogoConcepts(
  subject: string,
  style: LogoStyle,
): Promise<string[]> {
  try {
    const { text } = await generateText({
      model: openrouter.chat(GLYPH_PLAN_MODEL),
      system: SYSTEM,
      prompt: `Brand brief: ${JSON.stringify(subject)}\nLogo style: ${style}`,
      temperature: 0.7,
      maxOutputTokens: 500,
      abortSignal: AbortSignal.timeout(10_000),
    });
    const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
    const items = (JSON.parse(json) as { items?: unknown }).items;
    if (Array.isArray(items) && items.length === 4) {
      const cleaned = items.map((i) =>
        typeof i === "string"
          ? i.replace(/\s+/g, " ").trim().slice(0, 220)
          : "",
      );
      if (cleaned.every(Boolean)) return cleaned;
    }
  } catch (error) {
    console.warn(
      "[glyph-logo] describe failed, using generic concepts:",
      error,
    );
  }
  return [
    `a bold symbol that represents ${subject}, drawn as one simple centered shape`,
    `an abstract mark suggesting the idea behind ${subject}, made of two or three bold shapes`,
    `a contained badge shape holding a small simple symbol for ${subject}`,
    `a geometric, symmetrical mark inspired by ${subject}`,
  ];
}
