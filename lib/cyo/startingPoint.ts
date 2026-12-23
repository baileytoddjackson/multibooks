import "server-only";
import { getBook } from "@/lib/content/books";
import { loadCharacters, loadSummaries } from "@/lib/content/load";
import type { StartingPoint } from "@/lib/prompts/startingPoint";
import type { StoryStart } from "./start";
import { getWorld } from "./worlds";

/** What the story prompts need for a genre or a book's world, read from committed content. */
export async function loadStartingPoint(start: StoryStart): Promise<StartingPoint> {
  if (!start.world) return { genre: start.genre! };
  const book = getBook(start.world);
  const world = getWorld(start.world);
  if (!book || !world) throw new Error(`No world for book ${start.world}`);
  const [summaries, characters] = await Promise.all([
    loadSummaries(book.id),
    loadCharacters(book.id),
  ]);
  return { world: { book, world, synopsis: summaries.synopsis, cast: characters.characters } };
}
