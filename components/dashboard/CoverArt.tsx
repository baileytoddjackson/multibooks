import Image, { type StaticImageData } from "next/image";
import alice from "@/assets/covers/alice.webp";
import mobyDick from "@/assets/covers/moby-dick.webp";
import myStory from "@/assets/covers/my-story.webp";
import newStory from "@/assets/covers/new-story.webp";
import odyssey from "@/assets/covers/odyssey.webp";
import sherlock from "@/assets/covers/sherlock.webp";
import treasureIsland from "@/assets/covers/treasure-island.webp";
import wizardOfOz from "@/assets/covers/wizard-of-oz.webp";
import type { BookId } from "@/lib/schemas/content";

/** A book's cover, the invitation to start a new story, or a story the reader has created. */
export type Art = BookId | "new-story" | "my-story";

const ART: Record<Art, StaticImageData> = {
  alice,
  odyssey,
  "moby-dick": mobyDick,
  sherlock,
  "treasure-island": treasureIsland,
  "wizard-of-oz": wizardOfOz,
  "new-story": newStory,
  "my-story": myStory,
};

/**
 * Layered-paper artwork, drawn for MultiBooks at 3:2. It's cropped to fill its box, so the
 * subject of each picture sits in the middle square. Decorative: the title is always beside it.
 */
export function CoverArt({
  art,
  sizes,
  className = "",
}: {
  art: Art;
  /** How wide the picture is shown, so phones don't download the desktop file. */
  sizes: string;
  className?: string;
}) {
  return (
    <Image
      src={ART[art]}
      alt=""
      sizes={sizes}
      placeholder="blur"
      data-art={art}
      className={`object-cover ${className}`}
    />
  );
}
