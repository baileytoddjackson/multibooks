import { describe, expect, it } from "vitest";
import aliceCast from "@/content/books/alice/characters.json";
import aliceSummaries from "@/content/books/alice/summaries.json";
import { BOOKS, getBook } from "@/lib/content/books";
import { SETTING_MAX } from "@/lib/cyo/genres";
import { startLabel, StoryStartSchema, suggestions, surpriseSetting } from "@/lib/cyo/start";
import { getWorld, WORLDS } from "@/lib/cyo/worlds";
import { buildCyoContinuationPrompt } from "@/lib/prompts/cyoContinuation";
import { buildCyoOpeningPrompt } from "@/lib/prompts/cyoOpening";
import type { StartingPoint } from "@/lib/prompts/startingPoint";
import { findBlocked } from "@/lib/safety/blocklist";
import { findPii } from "@/lib/safety/piiPatterns";
import { CharactersSchema } from "@/lib/schemas/content";
import { CyoStorySchema } from "@/lib/schemas/userData";

describe("worlds", () => {
  it("has exactly one world for every book", () => {
    expect(WORLDS.map((w) => w.id).sort()).toEqual(BOOKS.map((b) => b.id).sort());
  });

  it("offers distinct starting places that pass the app's own input checks", () => {
    for (const w of WORLDS) {
      expect(new Set(w.settings).size, w.id).toBeGreaterThanOrEqual(8);
      for (const s of w.settings) {
        expect(s.length, s).toBeLessThanOrEqual(SETTING_MAX);
        expect(findPii(s), s).toBeUndefined();
        expect(findBlocked(s), s).toBeUndefined();
      }
    }
  });
});

describe("story start", () => {
  it("is a genre or a world, not both or neither", () => {
    expect(StoryStartSchema.safeParse({ genre: "mystery" }).success).toBe(true);
    expect(StoryStartSchema.safeParse({ world: "alice" }).success).toBe(true);
    expect(StoryStartSchema.safeParse({ genre: "mystery", world: "alice" }).success).toBe(false);
    expect(StoryStartSchema.safeParse({}).success).toBe(false);
    expect(StoryStartSchema.safeParse({ world: "dracula" }).success).toBe(false);
  });

  it("surprises and suggests from the chosen world", () => {
    const oz = WORLDS.find((w) => w.id === "wizard-of-oz")!;
    expect(oz.settings).toContain(surpriseSetting({ world: "wizard-of-oz" }));
    const three = suggestions({ world: "wizard-of-oz" });
    expect(new Set(three).size).toBe(3);
    expect(three.every((s) => oz.settings.includes(s))).toBe(true);
    expect(startLabel({ world: "wizard-of-oz" })).toBe("The Land of Oz");
    expect(startLabel({ genre: "mystery" })).toBe("Mystery");
  });

  it("is saved with the story", () => {
    const story = {
      id: "story-0001",
      title: "T",
      segments: [{ text: "t", summary: "s", choices: [] }],
      cast: [],
      status: "active",
      createdAt: 1,
      updatedAt: 1,
      setting: "A teapot",
    };
    expect(CyoStorySchema.parse({ ...story, world: "alice" }).world).toBe("alice");
    expect(CyoStorySchema.parse({ ...story, genre: "humor" }).genre).toBe("humor");
    expect(CyoStorySchema.safeParse(story).success).toBe(false);
  });
});

describe("prompts for a story in a book's world", () => {
  const continuation = {
    summary: "s",
    lastSegment: "l",
    mustOfferChoices: true,
    phase: "continue" as const,
  };

  it("describe the world and ask for a new story, on the first page and every later one", () => {
    const start: StartingPoint = {
      world: {
        book: getBook("alice")!,
        world: getWorld("alice")!,
        synopsis: aliceSummaries.synopsis,
        cast: CharactersSchema.parse(aliceCast).characters,
      },
    };
    for (const { user } of [
      buildCyoOpeningPrompt({ start, setting: "A teapot" }),
      buildCyoContinuationPrompt({ start, ...continuation }),
    ]) {
      expect(user).toContain("World: Wonderland, from Alice's Adventures in Wonderland");
      expect(user).toContain("the Cheshire Cat");
      expect(user).toContain("not a retelling");
      expect(user).not.toContain("Genre:");
    }
  });

  it("leave genre stories as they were", () => {
    const { user } = buildCyoOpeningPrompt({ start: { genre: "mystery" }, setting: "A teapot" });
    expect(user).toMatch(/^Genre: Mystery: clues/);
    expect(user).not.toContain("World:");
  });
});
