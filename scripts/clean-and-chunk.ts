/**
 * Gutenberg plain text → cleaned chapter JSON + table of contents, committed to content/books.
 *
 *   npm run content:chunk               # all books
 *   npm run content:chunk -- --book odyssey
 *
 * Paragraph ids (c003p017) are stable as long as the source text and these rules don't change.
 * Adventure maps anchor to them, so re-run `npm run content:validate` after any change here.
 */
import fs from "node:fs/promises";
import path from "node:path";
import {
  buildChapter,
  splitByHeadings,
  stripAttachedFootnotes,
  stripGutenbergBoilerplate,
  type ChapterJson,
  type RawChapter,
} from "../lib/content/chunk";
import { bookDir, booksFromArgs, rawPath, writeJson, type ScriptBookId } from "./lib/paths";

const SMALL_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "by",
  "for",
  "from",
  "in",
  "of",
  "on",
  "or",
  "the",
  "to",
  "with",
]);

/** "THE GODS IN COUNCIL—MINERVA’S VISIT" → "The Gods in Council—Minerva’s Visit" */
function titleCase(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+/g, " ")
    .split(/(—|\s)/)
    .map((w, i, arr) => {
      const prev = arr
        .slice(0, i)
        .filter((x) => x.trim())
        .pop();
      const first = i === 0 || prev === "—";
      if (!first && SMALL_WORDS.has(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join("")
    .replace(/\.$/, "");
}

function firstBlock(text: string): { block: string; rest: string } {
  const m = text.match(/^\s*([\s\S]*?)\n\s*\n([\s\S]*)$/);
  return m ? { block: m[1].trim(), rest: m[2] } : { block: text.trim(), rest: "" };
}

/** Lines of the songs in Treasure Island: the only indented blocks there that really are verse. */
const TREASURE_ISLAND_SONG = /Yo-ho-ho|seventy-five/;

/** Ships' names, printed in capitals in Gutenberg's Treasure Island where the book has italics. */
const TREASURE_ISLAND_SHIPS: Record<string, string> = {
  HISPANIOLA: "Hispaniola",
  WALRUS: "Walrus",
  CASSANDRA: "Cassandra",
  "ROYAL FORTUNE": "Royal Fortune",
};

/** Undoes the plain-text conventions of Gutenberg #120 so it reads like the printed book. */
function cleanTreasureIsland(text: string): string {
  return (
    text
      // The heading of the next part sits at the end of the chapter before it.
      .replace(/^PART [A-Z]+--.*$/gm, "")
      .replace(/--/g, "—")
      .replace(
        new RegExp(`\\b(${Object.keys(TREASURE_ISLAND_SHIPS).join("|")})\\b`, "g"),
        (name) => `_${TREASURE_ISLAND_SHIPS[name]}_`,
      )
      // Other capitals are spoken emphasis ("if HE’S not" → "if _he’s_ not").
      .replace(
        /([.!?“]\s*)?\b(I’LL|[A-Z]{2,}(?:’[A-Z]+)?)\b/g,
        (_, start: string | undefined, word: string) => {
          const lower = word.toLowerCase();
          const capital = start !== undefined || word.startsWith("I’");
          return `${start ?? ""}_${capital ? lower[0].toUpperCase() + lower.slice(1) : lower}_`;
        },
      )
      // Letters and the map's notes are indented prose: unindent them, or every wrapped line would
      // be kept as a line of verse. Signatures get a line of their own.
      .split(/\n\s*\n/)
      .map((block) =>
        TREASURE_ISLAND_SONG.test(block)
          ? block
          : block.replace(/^ +/gm, "").replace(/\n(?=(?:J\. ?[FT]\.|John Trelawney)$)/gm, "\n\n"),
      )
      .join("\n\n")
  );
}

const EXTRACTORS: Record<ScriptBookId, (body: string) => RawChapter[]> = {
  alice(body) {
    // Contents lines are indented (" CHAPTER I."); real headings start at column 0.
    return splitByHeadings(body, /^CHAPTER [IVXL]+\.$/m).map(({ text }) => {
      const { block, rest } = firstBlock(text);
      return { title: block, body: rest };
    });
  },

  odyssey(body) {
    // Drop the translator's prefaces (before BOOK I) and the footnotes section at the end.
    const footnotes = body.search(/^FOOTNOTES:\s*$/m);
    const main = stripAttachedFootnotes(footnotes > 0 ? body.slice(0, footnotes) : body);
    return splitByHeadings(main, /^BOOK [IVXL]+$/m).map(({ heading, text }) => {
      const { block, rest } = firstBlock(text);
      return { title: heading.replace(/^BOOK/, "Book"), subtitle: titleCase(block), body: rest };
    });
  },

  sherlock(body) {
    // The contents list is indented; story headings ("I. A SCANDAL IN BOHEMIA") start at column 0.
    // Some stories are split into numbered parts ("I.", "II." on their own line): those become
    // scene breaks (a leading one, right under the heading, is dropped by buildChapter).
    return splitByHeadings(body, /^[IVX]+\. [A-Z].+$/m).map(({ heading, text }) => ({
      // Hyphenated words keep both capitals, as in the book's contents ("The Red-Headed League").
      title: titleCase(heading.replace(/^[IVX]+\. /, "")).replace(
        /-(\p{Ll})/gu,
        (_, c: string) => `-${c.toUpperCase()}`,
      ),
      body: text.replace(/^[ \t]*[IVX]+\.[ \t]*$/gm, "* * *"),
    }));
  },

  "treasure-island"(body) {
    // Headings are a bare numeral with the title on the next line. The numerals aren't used: the
    // source misprints XVII as XXVII. The dedication and opening poem are skipped.
    return splitByHeadings(body, /^[IVXL]+$/m).map(({ text }) => {
      const { block, rest } = firstBlock(text);
      return { title: block.replace(/--/g, "—"), body: cleanTreasureIsland(rest) };
    });
  },

  "wizard-of-oz"(body) {
    // Contents lines are indented and carry the title; real headings are "Chapter I" alone.
    // The author's introduction (before chapter 1) is skipped.
    return splitByHeadings(body, /^Chapter [IVXL]+$/m).map(({ text }) => {
      const { block, rest } = firstBlock(text);
      return { title: block, body: rest };
    });
  },

  "moby-dick"(body) {
    // The contents list repeats every heading at column 0, so start at the *second* "CHAPTER 1.".
    // Etymology / Extracts front matter is intentionally skipped for this audience.
    const firstHeadings = [...body.matchAll(/^CHAPTER 1\. Loomings\.\s*$/gm)];
    if (firstHeadings.length < 2) throw new Error("Moby-Dick: could not find chapter 1 body");
    const start = firstHeadings[1].index!;
    return splitByHeadings(body, /^(CHAPTER \d+\. .+|Epilogue)$/m, { skipUntil: start }).map(
      ({ heading, text }) => {
        const m = /^CHAPTER \d+\. (.+?)\.?$/.exec(heading);
        return { title: m ? m[1] : heading, body: text };
      },
    );
  },
};

export interface TocJson {
  bookId: string;
  totalWords: number;
  chapters: {
    index: number;
    title: string;
    subtitle?: string;
    wordCount: number;
    pages: number;
    /** Cumulative words before this chapter, for whole-book progress. */
    wordsBefore: number;
  }[];
}

async function processBook(id: ScriptBookId) {
  const raw = await fs.readFile(rawPath(id), "utf8").catch(() => {
    throw new Error(`Missing ${rawPath(id)}. Run \`npm run content:fetch\` first.`);
  });
  const chapters: ChapterJson[] = EXTRACTORS[id](stripGutenbergBoilerplate(raw)).map((c, i) =>
    buildChapter(id, i + 1, c),
  );

  const dir = path.join(bookDir(id), "chapters");
  await fs.rm(dir, { recursive: true, force: true });
  let wordsBefore = 0;
  const toc: TocJson = { bookId: id, totalWords: 0, chapters: [] };
  for (const ch of chapters) {
    await writeJson(path.join(dir, `${String(ch.index).padStart(3, "0")}.json`), ch);
    toc.chapters.push({
      index: ch.index,
      title: ch.title,
      ...(ch.subtitle ? { subtitle: ch.subtitle } : {}),
      wordCount: ch.wordCount,
      pages: ch.pageStarts.length,
      wordsBefore,
    });
    wordsBefore += ch.wordCount;
  }
  toc.totalWords = wordsBefore;
  await writeJson(path.join(bookDir(id), "toc.json"), toc);

  const minutes = Math.round(toc.totalWords / 150);
  console.log(
    `${id}: ${chapters.length} chapters, ${toc.totalWords.toLocaleString()} words (~${minutes} min at 150 wpm)`,
  );
}

async function main() {
  for (const id of booksFromArgs()) await processBook(id);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
