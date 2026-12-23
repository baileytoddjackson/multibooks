"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { getStore, signOut, useStoreStatus } from "@/lib/client-store";

/**
 * "Account" dropdown for page headers: the signed-in email, My library (on phones, where the
 * header has no room for it) and a sign-out button. A disclosure
 * (button + panel): Escape or a click outside closes it and returns focus to the button.
 */
export function AccountMenu() {
  const status = useStoreStatus();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const email = status === "ready" ? getStore().account()?.email : undefined;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        // Same accessible name at every size: the visible word is hidden on phones.
        aria-label="Account"
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full font-semibold ring-2 ring-line hover:bg-paper-deep sm:px-4"
      >
        {/* Phones: a menu icon. */}
        <svg viewBox="0 0 20 20" className="h-5 w-5 sm:hidden" aria-hidden="true">
          <path
            d="M3 5.5h14M3 10h14M3 14.5h14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        {/* Wider screens: "Account" and an arrow. */}
        <span className="hidden sm:inline" aria-hidden="true">
          Account
        </span>
        <svg
          viewBox="0 0 12 12"
          className={`hidden h-3 w-3 transition-transform motion-reduce:transition-none sm:block ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path
            d="M2 4.5 6 8.5 10 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute right-0 z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-card p-4 shadow-[var(--shadow-page)] ring-1 ring-line"
        >
          <p className="text-sm text-ink-soft">Signed in as</p>
          <p className="truncate font-semibold" title={email}>
            {email ?? "…"}
          </p>
          <Link
            href="/library"
            onClick={() => setOpen(false)}
            className="mt-4 flex min-h-11 items-center justify-center rounded-full px-4 font-semibold ring-2 ring-line hover:bg-paper-deep sm:hidden"
          >
            My library
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              void signOut();
            }}
            className="mt-3 min-h-11 w-full rounded-full px-4 font-semibold ring-2 ring-line hover:bg-paper-deep disabled:opacity-50 sm:mt-4"
          >
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
