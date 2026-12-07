export default function Home() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm font-medium text-muted-foreground">Stage 0</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Application scaffold ready</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          The Next.js, Tailwind CSS, shadcn/ui, and validation foundation is available.
          The published Sanity catalog will be connected in the next stage.
        </p>
      </div>
    </section>
  );
}
