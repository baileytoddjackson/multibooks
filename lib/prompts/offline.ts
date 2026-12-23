/**
 * Prompts for the one-time offline content scripts. Output is reviewed and committed, so these
 * favour accuracy over brevity. Runtime prompts live alongside in lib/prompts/*.ts.
 */
import type { Chapter } from "@/lib/schemas/content";

export const SUMMARY_SYSTEM = `You write chapter notes for a reading app used by students aged 11-14.
The notes are used behind the scenes to keep generated "choose your own adventure" detours faithful
to the original book, and are also shown to teachers.

Rules:
- Be accurate to the text. Never invent events. If something is ambiguous, leave it out.
- Summary: at most 90 words, past tense, plain grade-7 vocabulary, names exactly as the text uses them.
- keyEvents: 1-5 short phrases in the order they happen.
- charactersPresent: named characters who appear or speak in this chapter (not ones only mentioned).
- kind: "essay" when the chapter is mostly description, explanation or reflection with no plot
  (common in Moby-Dick), "mixed" when it is both, otherwise "narrative".
- contentNotes: brief, factual flags a teacher might want (e.g. "a sailor dies", "drinking"),
  or an empty list.
Return only the JSON object.`;

export function summaryUser(bookTitle: string, chapter: Chapter): string {
  const heading = [chapter.title, chapter.subtitle].filter(Boolean).join(": ");
  const text = chapter.paragraphs
    .filter((p) => p.kind !== "break")
    .map((p) => p.text)
    .join("\n\n");
  return `Book: ${bookTitle}\nChapter ${chapter.index}: ${heading}\n\n<chapter_text>\n${text}\n</chapter_text>`;
}

export const SYNOPSIS_SYSTEM = `You write a short synopsis of a whole book for a reading app used by students
aged 11-14, using only the chapter notes provided. At most 150 words, plain language, no spoilers
softened or changed: describe what really happens. Also list 2-6 major story arcs as short phrases.
Return only the JSON object.`;

export function synopsisUser(
  bookTitle: string,
  notes: { index: number; summary: string }[],
): string {
  return `Book: ${bookTitle}\n\n${notes.map((n) => `Chapter ${n.index}: ${n.summary}`).join("\n")}`;
}

/* ── Adventure maps ──────────────────────────────────────────────────────────────────────── */

export const ADVENTURE_MAP_SYSTEM = `You design the choice where a classic book turns into the reader's own adventure,
for readers aged 11-14. The reader reads the ORIGINAL opening, reaches your choice, and from then on
the story is generated: a new adventure in the book's world, with its characters, that loosely
follows the book's storyline but grows from the reader's choices. It never returns to the original.

Pick the moment:
- anchorAfter: a paragraph id at a natural pause where a reader would enjoy making a choice
  (a decision, a strange sight, a moment of suspense). Not in the middle of a quoted conversation.
- rejoinAt: the paragraph id where this scene ends in the original, 1-6 paragraphs after
  anchorAfter (used to check the scene; the reader never sees past anchorAfter).

Write the choice:
- prompt: an in-story question in plain words, at most 25 words, e.g. "The little door is locked.
  What should Alice try?"
- plotOptions: exactly 3 options for "direct the story", told by the narrator. Each one clearly
  different. Labels start with a verb, at most 12 words, no spoilers.
- characterOptions: for each listed character who is actually present in this scene, exactly 2
  options written as what THAT character might do or notice. Only use the character ids given.
  Playing as a character keeps to the book's own plot, so these options must fit inside what
  really happens next: a way to meet the scene, never a new mystery, object or villain.
- detourBrief for every option: at most 60 words describing where this choice leads: how the
  adventure's first page could go, and how it starts to change the story. Never describe the
  scene returning to what happens next in the original: from this choice on, the story is new.
- mustPreserve: 1-3 facts about the world or characters the adventure should keep (who they are,
  how the world works), not plot events.

Safety for this age group:
- No graphic violence, gore, cruelty, romance beyond the original, or scary content beyond the
  book's own level. Classic danger (storms, monsters, whale hunts) is fine if told without gore.
- Options must be kind or curious or brave; never cruel, never self-harm, never "kill" someone.
- Respectful portrayal of every culture and character.
Return only the JSON object.`;

export function adventureMapUser(args: {
  bookTitle: string;
  chapter: Chapter;
  chapterSummary: string;
  cast: { id: string; name: string; oneLine: string }[];
  isIntro: boolean;
  minIntroWords: number;
  maxIntroWords: number;
}): string {
  const { bookTitle, chapter, chapterSummary, cast, isIntro, minIntroWords, maxIntroWords } = args;
  const heading = [chapter.title, chapter.subtitle].filter(Boolean).join(": ");
  // For the first choice, show only the opening: the adventure should start within a few pages.
  let words = 0;
  const shown = isIntro
    ? chapter.paragraphs.filter((p) => (words += p.text.split(/\s+/).length) <= maxIntroWords)
    : chapter.paragraphs;
  const text = shown
    .map((p) => (p.kind === "break" ? `[${p.id}] * * *` : `[${p.id}] ${p.text}`))
    .join("\n\n");
  const castList = cast.length
    ? cast.map((c) => `- ${c.id}: ${c.name} (${c.oneLine})`).join("\n")
    : "(none yet: return an empty characterOptions list)";
  const intro = isIntro
    ? `\nThis is the FIRST choice in the book, where it turns into the reader's adventure. Only the opening of the chapter is shown. Place the choice after at least ${minIntroWords} words, at the first strong decision point in the text shown, so the reader has settled in but the adventure starts within a few pages.\n`
    : "";
  return `Book: ${bookTitle}
Chapter ${chapter.index}: ${heading}
Summary: ${chapterSummary}
${intro}
Characters the reader may play (use these ids only, and only if present in this scene):
${castList}

<chapter_text>
${text}
</chapter_text>`;
}
