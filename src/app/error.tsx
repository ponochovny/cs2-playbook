"use client";

export default function ErrorPage({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="rounded-xl border border-destructive/40 p-6">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <button
          type="button"
          onClick={reset}
          className="mt-4 min-h-11 rounded-md border border-border px-4"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
