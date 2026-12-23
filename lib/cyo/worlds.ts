import worlds from "@/content/worlds.json";
import type { BookId } from "@/lib/schemas/content";

/**
 * Worlds for Create Your Own: each book in the library can be the setting for a brand-new story.
 * Hand-written in content/worlds.json, one per book (tests check that every book has one).
 */
export interface World {
  id: BookId;
  name: string;
  /** One line for the picker. */
  blurb: string;
  /** How this world works, for the story prompts. */
  guide: string;
  /** Places to start, for "Surprise me" and for redirected ideas. */
  settings: string[];
}

export const WORLDS = worlds as World[];

export function getWorld(id: string): World | undefined {
  return WORLDS.find((w) => w.id === id);
}
