import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CoverArt } from "@/components/dashboard/CoverArt";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { Logo } from "@/components/ui/Logo";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { BOOKS, getBook, readingTimeLabel } from "@/lib/content/books";
import { loadAdventureMap, loadSummaries } from "@/lib/content/load";
import { adventureAvailable } from "@/lib/engine/bookAdventure";

export function generateStaticParams() {
  return BOOKS.map((b) => ({ bookId: b.id }));
}

export async function generateMetadata(props: PageProps<"/book/[bookId]">): Promise<Metadata> {
  const { bookId } = await props.params;
  return { title: getBook(bookId)?.title };
}

export default function BookPage(props: PageProps<"/book/[bookId]">) {
  return (
    <>
      <header className="px-4 pt-6 sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Logo />
          <Link href="/" className="min-h-11 content-center rounded-lg px-2 font-semibold">
            ← Library
          </Link>
        </div>
      </header>

      <main id="main" className="px-4 py-8 sm:px-8">
        <Suspense fallback={<div className="mx-auto h-96 max-w-4xl" aria-busy="true" />}>
          <BookDetails params={props.params} />
        </Suspense>
      </main>

      <SiteFooter />
    </>
  );
}

async function BookDetails({ params }: { params: PageProps<"/book/[bookId]">["params"] }) {
  const { bookId } = await params;
  const book = getBook(bookId);
  if (!book) notFound();
  const [map, summaries] = await Promise.all([loadAdventureMap(book.id), loadSummaries(book.id)]);
  const canAdventure = adventureAvailable(map, summaries);
  return (
    <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-[2fr_3fr] md:items-start">
      <CoverArt
        art={book.id}
        sizes="(min-width: 768px) 36rem, 100vw"
        className="aspect-[3/2] w-full rounded-[var(--radius-card)] shadow-[var(--shadow-page)] md:aspect-square"
      />

      <div>
        <h1 className="font-display text-4xl leading-tight font-semibold">{book.title}</h1>
        <p className="mt-1 text-ink-soft">
          {book.author}
          {book.translator ? `, translated by ${book.translator}` : ""} ·{" "}
          {readingTimeLabel(book.estMinutes)}
        </p>
        <p className="mt-4 text-lg">{book.hook}</p>

        <h2 className="mt-8 mb-3 font-display text-xl font-semibold">How do you want to read?</h2>
        <ul className="flex flex-col gap-4">
          <li>
            <TrackedLink
              event="mode_chosen"
              eventProps={{ bookId: book.id, mode: "canon" }}
              href={`/read/${book.id}?mode=canon`}
              className="flex flex-col gap-1 rounded-2xl bg-card p-5 ring-2 ring-line transition-colors hover:ring-teal"
              data-testid="mode-canon"
            >
              <span className="font-display text-xl font-semibold">Read it as written</span>
              <span className="text-ink-soft">
                The original story, just as {book.author} wrote it.
              </span>
            </TrackedLink>
          </li>
          <li>
            {canAdventure ? (
              <TrackedLink
                event="mode_chosen"
                eventProps={{ bookId: book.id, mode: "adventure" }}
                href={`/read/${book.id}?mode=adventure`}
                className="flex flex-col gap-1 rounded-2xl bg-card p-5 ring-2 ring-coral/40 transition-colors hover:ring-coral-strong"
                data-testid="mode-adventure"
              >
                <span className="font-display text-xl font-semibold">
                  Adventure Mode <span aria-hidden="true">✦</span>
                </span>
                <span className="text-ink-soft">
                  Start with the real opening, then jump in: live the book&apos;s story as one of
                  its characters, or direct a new adventure shaped by every choice you make.
                </span>
                <span className="mt-1 text-sm font-semibold">
                  After your first choice, the pages are written by AI, not by {book.author}.
                </span>
              </TrackedLink>
            ) : (
              <div
                className="flex flex-col gap-1 rounded-2xl bg-paper-deep p-5 ring-2 ring-line"
                data-testid="mode-adventure-soon"
              >
                <span className="font-display text-xl font-semibold">
                  Adventure Mode <span aria-hidden="true">✦</span>
                </span>
                <span className="text-ink-soft">
                  Coming soon for this book. For now, enjoy the original story!
                </span>
              </div>
            )}
          </li>
        </ul>
      </div>
    </div>
  );
}
