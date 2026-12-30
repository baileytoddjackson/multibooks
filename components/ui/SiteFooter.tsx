import Link from "next/link";
import { FeedbackLink } from "./FeedbackLink";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line px-4 py-6 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-ink-soft">
        <Link
          href="/terms"
          className="inline-flex min-h-11 items-center rounded-lg px-2 underline-offset-4 hover:underline"
        >
          Terms and conditions
        </Link>
        <FeedbackLink />
      </div>
    </footer>
  );
}
