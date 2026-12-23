import type { Metadata } from "next";
import Link from "next/link";
import { CoverArt } from "@/components/dashboard/CoverArt";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { BOOKS, difficultyLabel, lengthLabel, readingTimeLabel } from "@/lib/content/books";

export const metadata: Metadata = { title: "All books" };

/** Every book in the collection, A–Z, each leading to its page to read as written or as an adventure. */
export default function AllBooksPage() {
  const books = [...BOOKS].sort((a, b) =>
    a.title.replace(/^The /, "").localeCompare(b.title.replace(/^The /, "")),
  );
  return (
    <>
      <SiteHeader width="max-w-4xl" />

      <main id="main" className="px-4 pt-8 pb-12 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <Link href="/" className="inline-flex min-h-11 items-center font-semibold">
            ← Home
          </Link>
          <h1 className="mt-2 font-display text-4xl font-semibold">All books</h1>
          <p className="mt-2 mb-6 text-ink-soft">
            {books.length} classics to read as written or play as an adventure.
          </p>

          <ul className="flex flex-col gap-4">
            {books.map((book) => (
              <li key={book.id}>
                <TrackedLink
                  event="book_selected"
                  eventProps={{ bookId: book.id }}
                  href={`/book/${book.id}`}
                  className="flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-card ring-1 ring-line transition-shadow hover:shadow-[var(--shadow-page)] sm:flex-row"
                  data-testid={`book-row-${book.id}`}
                >
                  <CoverArt
                    id={`all-${book.id}`}
                    from={book.cover.from}
                    to={book.cover.to}
                    motif={book.cover.motif}
                    className="aspect-[5/2] w-full sm:aspect-auto sm:w-48 sm:shrink-0"
                  />
                  <div className="flex flex-1 flex-col gap-1.5 p-5">
                    <h2 className="font-display text-xl leading-tight font-semibold">
                      {book.title}
                    </h2>
                    <p className="text-sm text-ink-soft">
                      {book.author}
                      {book.translator ? `, translated by ${book.translator}` : ""}
                    </p>
                    <p>{book.hook}</p>
                    <p className="pt-1 text-sm font-semibold text-ink-soft">
                      {difficultyLabel(book)} · {lengthLabel(book)} ·{" "}
                      {readingTimeLabel(book.estMinutes)}
                    </p>
                  </div>
                </TrackedLink>
              </li>
            ))}
          </ul>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
