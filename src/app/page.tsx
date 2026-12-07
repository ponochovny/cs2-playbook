import Link from "next/link";
import Image from "next/image";

import { getActiveMaps } from "@/sanity/lib/fetch";

export default async function Home() {
  let maps;

  try {
    maps = await getActiveMaps();
  } catch (error) {
    console.error("Failed to load published Sanity maps", error);

    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-16">
        <div className="rounded-xl border border-destructive/40 bg-card p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-destructive">
            Sanity unavailable
          </p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            The map catalog could not be loaded
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Check the connection and retry. Published content is not replaced with demo maps.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            Retry
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-16">
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-400">
            Quick reference
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Choose a map
          </h1>
        </div>
      </div>

      {maps.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-xl font-semibold">No maps published</h2>
          <p className="mt-2 text-muted-foreground">
            Published maps will appear here once they are available in Sanity.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {maps.map((map) => (
            <Link
              key={map._id}
              href={`/map/${map.slug}`}
              className="group min-h-64 overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/60"
            >
              <div className="relative h-44 overflow-hidden bg-muted">
                {map.image?.asset?.url ? (
                  <Image
                    src={map.image.asset.url}
                    alt={map.image.alt || `${map.name} map`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(135deg,#1b1d20,#292b2f)]">
                    <span className="text-5xl font-black text-white/10" aria-hidden="true">
                      {map.name.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/90 to-transparent" />
              </div>
              <div className="flex items-end justify-between gap-4 p-5">
                <h2 className="text-2xl font-bold">
                  {map.name}
                </h2>
                <span className="shrink-0 text-sm text-muted-foreground">
                  {map.strategyCount + map.grenadePackCount} items
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
