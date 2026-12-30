import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { SiteFooter } from "@/components/ui/SiteFooter";

export const metadata: Metadata = { title: "Terms and conditions" };

/**
 * Facts only the site's owner can supply. While any is empty, the page shows a highlighted blank
 * in its place and a "Draft" notice at the top; fill them all in and both disappear.
 */
const DETAILS = {
  /** Legal name of the person or company that runs MultiBooks. */
  operator: "",
  /** Email address for questions, account closure and copyright notices. */
  contactEmail: "",
  /** Postal address for legal notices. */
  postalAddress: "",
  /** The date these terms take effect, e.g. "March 1, 2027". */
  effectiveDate: "",
  /** The state whose law applies. */
  governingState: "",
};

const isDraft = Object.values(DETAILS).some((v) => !v);

/** A detail from the list above, or a highlighted blank naming what's missing. */
function Detail({ name, missing }: { name: keyof typeof DETAILS; missing: string }) {
  return DETAILS[name] || <mark className="rounded bg-marigold px-1 text-ink">[{missing}]</mark>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 leading-relaxed">{children}</div>
    </section>
  );
}

const LIST = "flex list-disc flex-col gap-2 pl-6";

/**
 * Terms and conditions. Public (see PUBLIC_PATHS), so they can be read before signing up; that's
 * why the header has only the logo, not the Account menu. Everything here describes what the
 * site does today: update it when accounts, saved data, AI features or the books change.
 */
export default function TermsPage() {
  const contact = <Detail name="contactEmail" missing="contact email" />;
  return (
    <>
      <header className="px-4 pt-6 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Logo />
        </div>
      </header>

      <main id="main" className="flex-1 px-4 pt-8 pb-16 sm:px-8">
        <div className="mx-auto max-w-3xl">
          {isDraft && (
            <p
              role="note"
              className="mb-6 rounded-2xl bg-card px-5 py-4 font-semibold ring-2 ring-marigold"
            >
              Draft. These terms aren&apos;t final and aren&apos;t in effect yet.
            </p>
          )}
          <h1 className="font-display text-4xl font-semibold">Terms and conditions</h1>
          <p className="mt-2 text-ink-soft">
            Effective <Detail name="effectiveDate" missing="effective date" />
          </p>
          <p className="mt-6 leading-relaxed">
            MultiBooks is a reading website run by{" "}
            <Detail name="operator" missing="legal name of the business" /> (&ldquo;we&rdquo; and
            &ldquo;us&rdquo;). These terms are the agreement between you and us. By using
            MultiBooks, you agree to them. If you don&apos;t agree, please don&apos;t use the site.
          </p>

          <Section title="Who can use MultiBooks">
            <p>
              MultiBooks is made for middle school readers. If you&apos;re under 18, ask a parent or
              guardian to read these terms with you and agree to them for you. If you&apos;re under
              13, a parent or guardian must give permission before you make an account or use the
              site.
            </p>
            <p>
              MultiBooks is invite-only for now, so you need an access code to make an account.
              There&apos;s no charge to use it.
            </p>
          </Section>

          <Section title="Your account">
            <ul className={LIST}>
              <li>Use an email address that belongs to you or your parent or guardian.</li>
              <li>Keep your password private, and sign out on devices you share.</li>
              <li>
                Tell us at {contact} if you think someone else has used your account, or if you want
                your account closed.
              </li>
            </ul>
          </Section>

          <Section title="The books">
            <p>
              The books on MultiBooks are older works that we believe are no longer protected by
              copyright in the United States. The rules can be different in other countries. If you
              use MultiBooks somewhere else, check the law there.
            </p>
            <p>
              &ldquo;Read as written&rdquo; shows the text of the book, set up for reading on a
              screen. Some front matter, prefaces and footnotes are left out, and formatting such as
              page breaks and capital letters may differ from printed editions. The Odyssey is
              Samuel Butler&apos;s English prose translation. We try to copy each text accurately,
              but there may be mistakes, so check a printed edition if you need exact wording.
            </p>
            <p>
              The cover pictures, summaries and character descriptions were made for MultiBooks.
              They aren&apos;t from the original books.
            </p>
            <p>
              MultiBooks is independent. No author, translator, publisher or estate connected with
              these books has sponsored, approved or endorsed it. We name authors and translators
              only to say who wrote or translated each book.
            </p>
          </Section>

          <Section title="Adventures and stories written by AI">
            <p>
              Adventure Mode starts with the book&apos;s own opening. After your first choice, every
              page is new text written by artificial intelligence (AI). Create your own story is
              written by AI from the start. The original author did not write these pages, even when
              they use the book&apos;s characters, places or events.
            </p>
            <ul className={LIST}>
              <li>
                AI can make mistakes. It may get facts or details of a book wrong, so don&apos;t
                quote an AI page as if it came from the book, and don&apos;t rely on it for
                schoolwork.
              </li>
              <li>
                We check story ideas and AI pages for unsafe content, but no check catches
                everything. If something upsets you, stop reading, tell an adult you trust and let
                us know at {contact}.
              </li>
              <li>
                Other readers may get stories like yours. We limit how many pages can be written
                each day, so stories may pause at busy times.
              </li>
            </ul>
          </Section>

          <Section title="Your ideas and your stories">
            <p>
              The ideas you type in are still yours. You give us permission to store them, check
              them, and send them to our AI provider, only so we can run MultiBooks and make your
              story. We don&apos;t claim to own the stories made for you, and you may save and share
              them for personal and school use. The law may not give anyone copyright in text
              written by AI.
            </p>
            <p>
              Don&apos;t type in your full name, address, phone number, school or other personal
              details, or anyone else&apos;s.
            </p>
          </Section>

          <Section title="Using the site fairly">
            <p>When you use MultiBooks, please don&apos;t:</p>
            <ul className={LIST}>
              <li>try to make stories that are hateful, sexual, cruel or meant to hurt someone;</li>
              <li>write about real people in a way that could embarrass or harm them;</li>
              <li>use another person&apos;s account without their permission;</li>
              <li>try to get around our safety checks, limits or security;</li>
              <li>use programs to collect content from the site or overload it; or</li>
              <li>break the law.</li>
            </ul>
            <p>We may pause or close an account that breaks these rules.</p>
          </Section>

          <Section title="What belongs to us">
            <p>
              The MultiBooks name, logo, design, cover pictures and software belong to us or to
              people who let us use them. Please don&apos;t copy or sell them without permission. We
              don&apos;t claim any rights in the original text of the books.
            </p>
          </Section>

          <Section title="Information we keep">
            <p>
              For your account, we store your email address, a scrambled (hashed) version of your
              password, your place in each book, and your stories, including the ideas you typed in.
              You can delete a story or your place in a book from My library.
            </p>
            <p>
              We also record how the site is used, such as which books are opened, time spent
              reading and choices made. Those records use a random ID kept on your device, not your
              name or email. To prevent abuse, we briefly keep a scrambled form of your internet
              (IP) address, never the address itself.
            </p>
            <p>
              When you use an AI feature, your story so far, your choices and any ideas you typed in
              are sent to our AI provider, Anthropic, to write the next page. We don&apos;t send
              your email address or password.
            </p>
          </Section>

          <Section title="Copyright concerns">
            <p>
              If you believe something on MultiBooks uses your work without permission, write to{" "}
              {contact}. Tell us what the work is, where it appears on the site, how to reach you,
              and why you believe the use isn&apos;t allowed. We&apos;ll look into it and take down
              anything that shouldn&apos;t be there.
            </p>
          </Section>

          <Section title="Changes to the site and these terms">
            <p>
              We may add, change or remove books and features, or stop running MultiBooks. We may
              also update these terms. When we do, we&apos;ll post the new version here with a new
              effective date. If you keep using MultiBooks after that date, the new terms apply.
            </p>
          </Section>

          <Section title="No guarantees, and limits on responsibility">
            <p>
              MultiBooks is provided &ldquo;as is&rdquo; and &ldquo;as available.&rdquo; As far as
              the law allows, we make no warranties, including any implied warranties of
              merchantability, fitness for a particular purpose or non-infringement. We don&apos;t
              promise that the site will always work, that it will be free of mistakes or that saved
              stories will never be lost.
            </p>
            <p>
              As far as the law allows, we aren&apos;t responsible for indirect or unexpected losses
              that come from using MultiBooks. Some places don&apos;t allow these limits, so they
              may not all apply to you. Nothing in these terms takes away rights that the law says
              can&apos;t be given up.
            </p>
          </Section>

          <Section title="The law that applies">
            <p>
              These terms follow the laws of{" "}
              <Detail name="governingState" missing="state whose law applies" />, in the United
              States. If a court finds that one part of these terms can&apos;t be enforced, the rest
              still applies.
            </p>
          </Section>

          <Section title="Contact us">
            <p>
              Email {contact} or write to{" "}
              <Detail name="operator" missing="legal name of the business" />,{" "}
              <Detail name="postalAddress" missing="mailing address" />.
            </p>
          </Section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
