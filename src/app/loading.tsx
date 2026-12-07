export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16" aria-live="polite" role="status">
      <span className="eyebrow">Loading playbook</span>
      <div className="mt-4 h-10 w-64 animate-pulse rounded-lg bg-white/[0.07]" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="surface h-64 animate-pulse rounded-2xl bg-white/[0.02]" />
        ))}
      </div>
      <span className="sr-only">Loading map data</span>
    </div>
  );
}
