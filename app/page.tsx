import Link from "next/link";
import { BookCard, CreateCard } from "@/components/dashboard/BookCard";
import { ContinueCard } from "@/components/dashboard/ContinueCard";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { BOOKS } from "@/lib/content/books";
import type { BookId } from "@/lib/schemas/content";

/** The books "Start a new story" shows, in order; the rest are on /books. */
const FEATURED: BookId[] = ["alice", "odyssey", "wizard-of-oz", "sherlock"];

export default function Dashboard() {
  return (
    <>
      <SiteHeader />

      <main id="main" className="px-4 pt-8 pb-12 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <section className="mb-10 max-w-2xl">
            <h1 className="font-display text-4xl leading-tight font-semibold sm:text-5xl">
              Pick a book. <span className="text-coral-strong">Choose your path.</span>
            </h1>
            <p className="mt-3 text-lg text-ink-soft">
              Read a classic just as the author wrote it, step inside it as an adventure, or invent
              a brand-new story of your own.
            </p>
          </section>

          <ContinueCard />

          <section aria-labelledby="start-heading" className="mb-12">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="start-heading" className="font-display text-2xl font-semibold">
                Start a new story
              </h2>
              <Link
                href="/books"
                className="min-h-11 content-center font-semibold text-teal-strong underline-offset-4 hover:underline"
              >
                View all<span className="sr-only"> books</span> →
              </Link>
            </div>
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {FEATURED.flatMap((id) => BOOKS.find((b) => b.id === id) ?? []).map((book) => (
                <li key={book.id} className="flex">
                  <BookCard book={book} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Create your own story">
            <CreateCard />
          </section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
