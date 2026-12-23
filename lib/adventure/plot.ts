import type { Character, Summaries } from "@/lib/schemas/content";

/**
 * The book's own plot, page by page, for readers who play as a character.
 *
 * "Direct the story" adventures branch freely and only borrow from the book (outline.ts). Playing
 * as a character is different: the reader lives through the book's real events, so every page is
 * given the part of the plot it must tell, with the full chapter summaries rather than a few hints.
 */
export interface PlotPart {
  /** First and last book chapters this part covers. */
  chapters: [number, number];
  /** What happens, one line per chapter, with where it is and who is there. */
  events: string;
}

export interface Plot {
  parts: PlotPart[];
  /** Pages the whole plot is spread over. */
  pages: number;
}

/** Where one page falls in the plot. */
export interface PlotPosition {
  part: PlotPart;
  /** The part after this one, so a page can lead into it without telling it early. */
  next?: PlotPart;
  /** This page's place within the part, from 1 (e.g. page 1 of 2). */
  step: number;
  steps: number;
  /** True once the plan has run out: the plot has been told and only the ending is left. */
  isPastPlan: boolean;
}

/** A short plot isn't stretched further than this. */
const MAX_PAGES_PER_CHAPTER = 6;

export function buildPlot(
  summaries: Pick<Summaries, "chapters">,
  opts: {
    fromChapter: number;
    /** Pages in a full-length adventure (its soft cap). */
    pages: number;
    /** Chapters left out for this age group. */
    excluded?: Record<number, string>;
    character?: Pick<Character, "lastAppearsChapter">;
  },
): Plot {
  const { fromChapter, excluded = {}, character } = opts;
  const lastChapter = character?.lastAppearsChapter ?? Infinity;
  const ahead = summaries.chapters
    .filter((c) => c.index >= fromChapter && c.index <= lastChapter && !(c.index in excluded))
    .sort((a, b) => a.index - b.index);
  // Essay chapters (whale anatomy, history) have no events to live through.
  const story = ahead.filter((c) => c.kind !== "essay");
  const chapters = story.length ? story : ahead;
  const pages = Math.max(1, Math.min(opts.pages, chapters.length * MAX_PAGES_PER_CHAPTER));
  const n = Math.min(pages, chapters.length);
  const parts = Array.from({ length: n }, (_, i): PlotPart => {
    const group = chapters.slice(
      Math.floor((i * chapters.length) / n),
      Math.floor(((i + 1) * chapters.length) / n),
    );
    return {
      chapters: [group[0].index, group[group.length - 1].index],
      events: group
        .map(
          (c) =>
            `Chapter ${c.index} (${c.setting}; present: ${c.charactersPresent.join(", ") || "not listed"}): ${c.summary}`,
        )
        .join("\n"),
    };
  });
  return { parts, pages };
}

/** The part of the plot a page tells. Page 1 is the opening. */
export function plotPosition(plot: Plot, page: number): PlotPosition | undefined {
  const { parts, pages } = plot;
  const n = parts.length;
  if (!n) return undefined;
  const p = Math.min(Math.max(page, 1), pages) - 1;
  const i = Math.floor((p * n) / pages);
  const first = Math.ceil((i * pages) / n);
  const end = Math.ceil(((i + 1) * pages) / n);
  return {
    part: parts[i],
    next: parts[i + 1],
    step: p - first + 1,
    steps: end - first,
    isPastPlan: page > pages,
  };
}
