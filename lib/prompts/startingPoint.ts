import type { World } from "@/lib/cyo/worlds";
import type { BookMeta, Character } from "@/lib/schemas/content";

/**
 * Create Your Own: what the student started from, as the first lines of the opening and
 * continuation prompts. Either a genre, or the world of one of the books in the library.
 */
export const GENRE_GUIDE: Record<string, string> = {
  fantasy: "Fantasy: magic, wonder, enchanted places and creatures.",
  "sci-fi": "Science fiction: technology, space, the future, curious science.",
  mystery:
    "Mystery: clues, suspects, secrets and a puzzle to solve. Keep it non-violent: thefts, disappearances, pranks, secrets.",
  adventure: "Adventure: a journey, a goal, obstacles, courage and teamwork.",
  spooky:
    "Spooky but kid-friendly: shivers, mystery and atmosphere; ghosts and monsters may turn out kind or misunderstood. Never gory or truly frightening.",
  realistic: "Realistic fiction: everyday life, school, friends, family and feelings, told warmly.",
  humor: "Humor: silly situations, funny characters, wordplay and harmless chaos.",
  quest:
    "A tabletop-style fantasy quest: a small party of heroes with different skills (e.g. a fighter, a wizard, a rogue, a healer), a clear quest goal, puzzles, traps and friendly or tricky creatures. Battles are quick and bloodless (foes flee, surrender or are outwitted).",
};

/** A book's world as the prompts see it (loaded by lib/cyo/startingPoint.ts). */
export interface WorldContext {
  book: BookMeta;
  world: World;
  synopsis: string;
  cast: Character[];
}

export type StartingPoint = { genre: string } | { world: WorldContext };

export function startingPointBlock(start: StartingPoint): string {
  if ("genre" in start) return `Genre: ${GENRE_GUIDE[start.genre] ?? start.genre}`;
  const { book, world, synopsis, cast } = start.world;
  return `World: ${world.name}, from ${book.title} by ${book.author}
<how_this_world_works>${world.guide}</how_this_world_works>
<characters_who_live_here>
${cast.map((c) => `- ${c.name}: ${c.oneLine}`).join("\n")}
</characters_who_live_here>
<original_book_story>${synopsis}</original_book_story>
This is a brand-new story set in that world, not a retelling:
- The hero is a new, made-up character, unless the student asks for one of the book's characters.
- The book's plot is background only. Don't repeat it, and don't assume its events have happened.
- One or two of the book's characters may appear when it suits the story. They keep their
  personalities and ways of speaking, and none of them dies.
- Keep the world's rules, places and time period, and never copy sentences from the book.`;
}
