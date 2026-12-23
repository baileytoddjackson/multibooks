"use client";

import Link from "next/link";
import { getStore, useStoreStatus, useStoreVersion } from "@/lib/client-store";
import { getBook } from "@/lib/content/books";
import {
  libraryEntries,
  MODE_LABELS,
  progressLabel,
  updatedLabel,
  type LibraryMode,
} from "@/lib/library/entries";
import { CoverArt } from "./CoverArt";

const MODE_BADGE: Record<LibraryMode, string> = {
  canon: "bg-[#DDF0EC] text-teal-strong",
  adventure: "bg-[#FBE3DD] text-coral-strong",
  create: "bg-[#EDE4F6] text-plum",
};

/**
 * "Continue reading": the reader's single most recent book, adventure or story, with a button
 * to jump straight back in. Everything else is in My library (linked from the header). Hidden
 * until there's something to continue.
 */
export function ContinueCard() {
  useStoreVersion(); // re-render on changes
  const status = useStoreStatus();
  if (status !== "ready") return null; // server render, or still loading the reader's library

  const store = getStore();
  const [latest] = libraryEntries(store.listBookProgress(), store.listStories()).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );
  if (!latest) return null;
  const book = latest.bookId ? getBook(latest.bookId) : undefined;
  const pct = Math.round((latest.fraction ?? 0) * 100);

  return (
    <section aria-labelledby="continue-heading" className="mb-12">
      <h2 id="continue-heading" className="mb-4 font-display text-2xl font-semibold">
        Continue reading
      </h2>
      {/* The whole card is the link, like the Create your own story card. */}
      <Link
        href={latest.href}
        aria-label={`Jump back in to ${latest.title}`}
        aria-describedby="continue-kind continue-details"
        className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-card shadow-[var(--shadow-page)] ring-1 ring-line transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 sm:flex-row"
      >
        <CoverArt
          id="continue-latest"
          from={book?.cover.from ?? "#6B4C9A"}
          to={book?.cover.to ?? "#C2412D"}
          motif={book?.cover.motif ?? "quill"}
          className="aspect-[5/2] w-full sm:aspect-auto sm:w-64 sm:shrink-0"
        />
        <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
          <h3 className="font-display text-2xl leading-tight font-semibold">{latest.title}</h3>
          <p id="continue-kind" className="flex flex-wrap items-center gap-2 text-sm">
            <span className={`rounded-full px-2.5 py-0.5 font-semibold ${MODE_BADGE[latest.mode]}`}>
              {MODE_LABELS[latest.mode]}
            </span>
            <span className="text-ink-soft">{latest.source}</span>
          </p>
          <p id="continue-details" className="text-sm text-ink-soft">
            {progressLabel(latest)} · Updated {updatedLabel(latest.updatedAt)}
          </p>
          {latest.mode === "canon" && (
            <span
              className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-paper-deep"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${latest.source} progress`}
            >
              <span className="block h-full bg-teal" style={{ width: `${pct}%` }} />
            </span>
          )}
          <div className="mt-auto flex justify-end pt-3">
            <span className="text-base font-semibold text-teal-strong" aria-hidden="true">
              Jump back in →
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
}
