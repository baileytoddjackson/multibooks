import { z } from "zod";
import { BookIdSchema, type BookId } from "@/lib/schemas/content";
import { GENRES, genreLabel, SURPRISE_SETTINGS, type GenreId } from "./genres";
import { getWorld } from "./worlds";

/** What a Create Your Own story starts from: a genre, or the world of one of the books. */
export type StoryStart =
  { genre: GenreId; world?: undefined } | { world: BookId; genre?: undefined };

export const StoryStartSchema: z.ZodType<StoryStart> = z.union([
  z.object({
    genre: z.enum(GENRES.map((g) => g.id) as [GenreId, ...GenreId[]]),
    world: z.undefined().optional(),
  }),
  z.object({ world: BookIdSchema, genre: z.undefined().optional() }),
]);

/** "Mystery" or "Wonderland". */
export function startLabel(start: { genre?: string; world?: string }): string {
  if (start.world) return getWorld(start.world)?.name ?? start.world;
  return genreLabel(start.genre ?? "");
}

function settingsFor(start: StoryStart): string[] {
  return start.world ? (getWorld(start.world)?.settings ?? []) : SURPRISE_SETTINGS[start.genre!];
}

/** Free "Surprise Me": a random hand-written setting for the start, avoiding recent picks. */
export function surpriseSetting(
  start: StoryStart,
  avoid: string[] = [],
  random = Math.random,
): string {
  const all = settingsFor(start);
  const pool = all.filter((s) => !avoid.includes(s));
  const list = pool.length ? pool : all;
  return list[Math.floor(random() * list.length)];
}

/** A few settings to suggest when a kid's idea gets redirected. */
export function suggestions(start: StoryStart, n = 3): string[] {
  const out: string[] = [];
  while (out.length < n) out.push(surpriseSetting(start, out));
  return out;
}
