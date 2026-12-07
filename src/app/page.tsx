import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, Crosshair, Layers3, Shield } from "lucide-react";

import { getActiveMaps } from "@/sanity/lib/fetch";

export default async function Home() {
  let maps;

  try {
    maps = await getActiveMaps();
  } catch (error) {
    console.error("Failed to load published Sanity maps", error);

    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="surface rounded-2xl p-7 sm:p-10">
          <p className="eyebrow text-destructive">Catalog connection</p>
          <h1 className="display-heading mt-4 text-4xl sm:text-5xl">
            Maps unavailable
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            The map catalog could not be loaded. Check the connection and try
            again; published content is never replaced with demo maps.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-[#ffb15e]"
          >
            Retry catalog <ArrowDownRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div>
      <section className="relative mx-auto w-full max-w-7xl overflow-hidden px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-3 size-80 rounded-full bg-primary/[0.07] blur-[90px]"
        />
        <div className="relative max-w-5xl">
          <p className="eyebrow flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary shadow-[0_0_12px_rgb(255_159_63_/_80%)]" />
            Tactical reference · Counter-Strike 2
          </p>
          <h1 className="display-heading mt-5 text-[clamp(3rem,8vw,5.8rem)]">
            CS2 <span className="text-primary">PLAYBOOK</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            Your next round starts with a plan. Team strategies and grenade
            lineups, organized by map and side.
          </p>
        </div>

        <div className="relative mt-11 flex flex-wrap items-end justify-between gap-5 border-b border-white/[0.08] pb-5 sm:mt-14">
          <div>
            <p className="eyebrow">01 / Select your arena</p>
            <h2 className="display-heading mt-2 text-3xl sm:text-4xl">
              Choose a map
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Layers3 className="size-4 text-primary" aria-hidden="true" />
            <span>{maps.length} {maps.length === 1 ? "map" : "maps"} available</span>
          </div>
        </div>

        {maps.length === 0 ? (
          <div className="surface mt-7 rounded-2xl border-dashed p-8 text-center sm:p-12">
            <Crosshair className="mx-auto size-8 text-muted-foreground/60" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-bold">No maps in the playbook yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Published maps will appear here as soon as they are available.
            </p>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {maps.map((map, index) => (
              <article
                key={map._id}
                className="map-card group relative min-h-[19rem] overflow-hidden rounded-xl border border-white/[0.09] bg-[#101317]"
                style={{ animationDelay: `${Math.min(index * 70, 490)}ms` }}
              >
                <Link
                  href={`/map/${map.slug}`}
                  aria-label={`Open ${map.name} playbook`}
                  className="absolute inset-0 z-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary"
                >
                  <div className="absolute inset-0 overflow-hidden bg-[#171b20]">
                    {map.image?.asset?.url ? (
                      <Image
                        src={map.image.asset.url}
                        alt={map.image.alt || `${map.name} map`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="map-card-image object-cover opacity-75"
                      />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,#30363d,#14181d_70%)]">
                        <Crosshair className="size-24 text-white/[0.06]" aria-hidden="true" />
                        <span className="sr-only">{map.name}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090b0e] via-[#090b0e]/35 to-black/5" />
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.08] via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  </div>
                  <div className="absolute inset-x-0 bottom-[4.7rem] p-5">
                    <p className="eyebrow text-[0.62rem] tracking-[0.16em] text-white/55">
                      Map {String(index + 1).padStart(2, "0")}
                    </p>
                    <div className="mt-1 flex items-end justify-between gap-3">
                      <h3 className="display-heading text-3xl sm:text-4xl">{map.name}</h3>
                      <ArrowDownRight className="mb-1 size-5 shrink-0 text-primary opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:opacity-100" aria-hidden="true" />
                    </div>
                    <p className="mt-2 flex items-center gap-2 text-xs text-white/65">
                      <span>{map.strategyCount} strategies</span>
                      <span className="size-1 rounded-full bg-white/40" />
                      <span>{map.grenadePackCount} lineups</span>
                    </p>
                  </div>
                </Link>
                <div className="absolute inset-x-3 bottom-3 z-10 grid grid-cols-2 gap-2">
                  <Link
                    href={`/map/${map.slug}?side=t`}
                    aria-label={`Open ${map.name} as Terrorists`}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#ff9f3f]/35 bg-[#17120d]/90 text-xs font-extrabold tracking-[0.12em] text-[#ffad52] backdrop-blur transition-all hover:border-[#ff9f3f]/70 hover:bg-[#ff9f3f]/15"
                  >
                    <Crosshair className="size-3.5" aria-hidden="true" />
                    T SIDE
                  </Link>
                  <Link
                    href={`/map/${map.slug}?side=ct`}
                    aria-label={`Open ${map.name} as Counter-Terrorists`}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#3b9eff]/35 bg-[#0d141b]/90 text-xs font-extrabold tracking-[0.12em] text-[#71bbff] backdrop-blur transition-all hover:border-[#3b9eff]/70 hover:bg-[#3b9eff]/15"
                  >
                    <Shield className="size-3.5" aria-hidden="true" />
                    CT SIDE
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
