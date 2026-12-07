"use client";

import { AlertTriangle } from "lucide-react";

export default function ErrorPage({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="surface rounded-2xl border-destructive/25 p-7 sm:p-10">
        <AlertTriangle className="size-8 text-destructive" aria-hidden="true" />
        <p className="eyebrow mt-5 text-destructive">Unexpected error</p>
        <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Something went wrong</h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
          The page could not be displayed. Retry the request to continue.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-7 min-h-11 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-[#ffb15e]"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
