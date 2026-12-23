import Link from "next/link";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";

/**
 * Header for the home, library and book list pages: logo, My library, and the Account menu
 * (which also holds My library on phones).
 */
export function SiteHeader({ width = "max-w-6xl" }: { width?: string }) {
  return (
    <header className="px-4 pt-6 sm:px-8">
      <div className={`mx-auto flex ${width} items-center justify-between gap-2`}>
        <Logo />
        <nav aria-label="Account and library" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/library"
            // On phones there's no room beside the logo: it's in the Account menu instead.
            className="hidden min-h-11 items-center rounded-full px-4 font-semibold whitespace-nowrap hover:bg-paper-deep sm:inline-flex"
          >
            My library
          </Link>
          <AccountMenu />
        </nav>
      </div>
    </header>
  );
}
