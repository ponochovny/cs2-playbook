import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronRight, Crosshair, Layers3 } from "lucide-react";

import {
  getMapBySlug,
  getMapPacks,
  getMapStrategies,
  getPackBySlug,
  getStrategyBySlug,
} from "@/sanity/lib/fetch";
import { groupByPriority } from "@/lib/grouping";
import { PackModal } from "@/components/modals/pack-modal";
import { StudyToggle } from "@/components/practice/study-toggle";
import { StrategyModal } from "@/components/modals/strategy-modal";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ side?: string; pack?: string; strat?: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const map = await getMapBySlug(slug);

  if (!map) return { title: "Map not found" };

  return {
    title: `${map.name} playbook`,
    description: `Strategies and grenade lineups for ${map.name}`,
  };
}

export default async function MapPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { side: sideParam, pack: packSlug, strat: strategySlug } = await searchParams;
  const side = sideParam === "ct" ? "ct" : sideParam === "both" ? "both" : "t";
  let map;

  try {
    map = await getMapBySlug(slug);
  } catch (error) {
    console.error(`Failed to load Sanity map "${slug}"`, error);
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="surface rounded-2xl p-7 sm:p-10">
          <p className="eyebrow text-destructive">Catalog connection</p>
          <h1 className="display-heading mt-4 text-4xl sm:text-5xl">
            Map unavailable
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
            This map could not be loaded. Check the connection and try again.
            No demo content is shown in place of published data.
          </p>
          <Link
            href={`/map/${slug}?side=${side}`}
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-5 text-sm font-bold transition-colors hover:border-primary/40 hover:text-primary"
          >
            Retry map <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  if (!map) notFound();

  const [strategies, packs] = await Promise.all([
    getMapStrategies(map._id),
    getMapPacks(map._id),
  ]);
  const openedPack = packSlug ? await getPackBySlug(packSlug) : null;
  const openedStrategy = strategySlug
    ? await getStrategyBySlug(strategySlug)
    : null;

  const sideFilter = side === "both"
    ? (["T", "CT"] as const)
    : ([side === "ct" ? "CT" : "T"] as const);

  const visibleStrategies = strategies.filter((item) => sideFilter.includes(item.side));
  const visiblePacks = packs.filter((item) => sideFilter.includes(item.side));
  const orderedStrategies = side === "both"
    ? [...visibleStrategies].sort((a, b) =>
        (a.side === "T" ? 0 : 1) - (b.side === "T" ? 0 : 1))
    : visibleStrategies;
  const orderedPacks = side === "both"
    ? [...visiblePacks].sort((a, b) =>
        (a.side === "T" ? 0 : 1) - (b.side === "T" ? 0 : 1))
    : visiblePacks;
  const strategyGroups = groupByPriority(orderedStrategies);
  const packGroups = groupByPriority(orderedPacks);
  const openedStrategySequence = openedStrategy
    ? (["default", "best", "other", "specific"] as const).flatMap((key) =>
        strategyGroups[key].filter((item) => item.side === openedStrategy.side),
      )
    : [];
  const groupLabels = [
    ["default", "Default"],
    ["best", "Best"],
    ["other", "Other"],
    ["specific", "Specific"],
  ] as const;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-7 sm:px-6 sm:pb-16 sm:pt-10">
      <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">Maps</Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span aria-current="page" className="text-foreground/80">{map.name}</span>
      </nav>

      <header className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[linear-gradient(115deg,rgb(255_159_63_/_7%),transparent_42%),linear-gradient(135deg,#14181d,#0d1013)] px-5 py-7 sm:px-8 sm:py-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-20 size-64 rounded-full border border-white/[0.04] sm:size-80" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-2 -top-12 size-48 rounded-full border border-white/[0.04] sm:size-64" />
        <div className="relative flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <Crosshair className="size-3.5" aria-hidden="true" />
              Map playbook
            </p>
            <h1 className="display-heading mt-3 text-5xl sm:text-6xl">{map.name}</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Tactics and utility, organized for the next round.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Layers3 className="size-3.5 text-primary" aria-hidden="true" />
                {visibleStrategies.length} strategies
              </span>
              <span className="inline-flex items-center gap-2">
                <Crosshair className="size-3.5 text-primary" aria-hidden="true" />
                {visiblePacks.length} lineups
              </span>
            </div>
            <Link
              href={`/map/${map.slug}/lineups?side=${side}`}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 text-sm font-bold text-primary"
            >
              <Crosshair className="size-4" aria-hidden="true" />
              Lineups map
            </Link>
          </div>
          <nav
            className="inline-flex w-fit items-center gap-1 rounded-xl border border-white/[0.09] bg-black/25 p-1"
            aria-label="Side filter"
          >
            {[
              ["t", "T", "Terrorists"],
              ["ct", "CT", "Counter-Terrorists"],
              ["both", "Both", "Both sides"],
            ].map(([value, label, name]) => (
              <Link
                key={value}
                href={`/map/${map.slug}?side=${value}`}
                replace
                aria-label={name}
                aria-current={side === value ? "page" : undefined}
                className={`inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-xs font-bold transition-all ${
                  side === value
                    ? "bg-[#f3f4f6] text-[#111317] shadow-[0_2px_12px_rgb(0_0_0_/_25%)]"
                    : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="mt-9 space-y-8">
        {(["strategies", "packs"] as const).map((type) => {
          const groups = type === "strategies" ? strategyGroups : packGroups;
          const title = type === "strategies" ? "Round Strategies" : "Grenade Packs";
          const allItems = type === "strategies" ? visibleStrategies : visiblePacks;
          const itemLabel = type === "strategies" ? "strategies" : "lineups";

          return (
            <section
              key={type}
              className="surface overflow-hidden rounded-2xl p-4 sm:p-6"
              aria-labelledby={`${type}-heading`}
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
                <div
                  className="section-rule"
                  style={{ "--section-color": type === "strategies" ? "#ff9f3f" : "#3b9eff" } as CSSProperties}
                >
                  <p className="eyebrow text-[0.62rem]">
                    {type === "strategies" ? "Tactical planning" : "Utility library"}
                  </p>
                  <h2 id={`${type}-heading`} className="display-heading mt-1 text-2xl sm:text-3xl">
                    {title}
                  </h2>
                </div>
                <span className="rounded-lg border border-white/[0.08] bg-black/20 px-2.5 py-1 text-xs font-bold tabular-nums text-muted-foreground">
                  {String(allItems.length).padStart(2, "0")}
                </span>
              </div>

              {allItems.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-white/[0.09] bg-black/10 px-4 py-9 text-center">
                  <p className="text-sm font-semibold text-foreground/85">
                    No {itemLabel} for this side yet
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Published {itemLabel} will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-7">
                  {groupLabels.map(([key, label]) => {
                    const items = groups[key];
                    if (items.length === 0) return null;

                    return (
                      <div key={key}>
                        <h3 className="mb-3 flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.17em] text-muted-foreground">
                          <span className={`size-1.5 rounded-full ${key === "default" ? "bg-emerald-400" : key === "best" ? "bg-amber-300" : key === "specific" ? "bg-violet-400" : "bg-white/30"}`} />
                          {label}
                          <span className="font-mono text-[0.62rem] text-muted-foreground/65">
                            {String(items.length).padStart(2, "0")}
                          </span>
                        </h3>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {items.map((item) => {
                            const isPack = "grenadeType" in item;
                            const previewImage = isPack ? item.previewImage : item.image;

                            return (
                              <article
                                key={item._id}
                                className="content-card group/card overflow-hidden rounded-xl border border-white/[0.08] bg-[#0c0f12]/70"
                              >
                                <div className="relative h-32 overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#20262d,#111519_72%)]">
                                  {previewImage?.asset?.url ? (
                                    <Image
                                      src={previewImage.asset.url}
                                      alt={previewImage.alt || ""}
                                      fill
                                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                      className="object-cover opacity-75 transition-transform duration-500 group-hover/card:scale-[1.04]"
                                    />
                                  ) : (
                                    <div className="absolute inset-0 grid place-items-center">
                                      <Crosshair className="size-12 text-white/[0.08] transition-transform duration-500 group-hover/card:rotate-45" aria-hidden="true" />
                                    </div>
                                  )}
                                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c0f12] via-transparent to-black/10" />
                                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                                    <span className="side-badge" data-side={item.side}>{item.side}</span>
                                    {isPack && (
                                      <span className="rounded-md border border-black/25 bg-black/50 px-2 py-1 text-[0.62rem] font-semibold capitalize text-white/85 backdrop-blur">
                                        {item.grenadeType}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="p-4">
                                  <div className="flex min-h-14 items-start gap-3">
                                    <div>
                                      {isPack ? (
                                        <Link
                                          href={`/map/${map.slug}?side=${side}&pack=${item.slug}`}
                                          className="group/title inline-flex items-center gap-1.5 rounded-sm font-bold leading-snug text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                        >
                                          {item.title}
                                          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-all group-hover/title:translate-x-0.5 group-hover/title:-translate-y-0.5 group-hover/title:opacity-100" aria-hidden="true" />
                                        </Link>
                                      ) : (
                                        <Link
                                          href={`/map/${map.slug}?side=${side}&strat=${item.slug}`}
                                          className="group/title inline-flex items-center gap-1.5 rounded-sm font-bold leading-snug text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                        >
                                          {item.title}
                                          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-all group-hover/title:translate-x-0.5 group-hover/title:-translate-y-0.5 group-hover/title:opacity-100" aria-hidden="true" />
                                        </Link>
                                      )}
                                      <p className="mt-1 text-xs text-muted-foreground">
                                        {isPack ? `${item.grenadeType} · ${item.throwType}` : item.tags.join(" · ") || "Round strategy"}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="mt-3 flex min-h-6 flex-wrap gap-1.5">
                                    {item.labels.map((labelName) => (
                                      <span
                                        key={labelName}
                                        className="label-badge"
                                        data-label={labelName}
                                      >
                                        {labelName}
                                      </span>
                                    ))}
                                    {!isPack && item.tags.slice(0, 2).map((tag) => (
                                      <span key={tag} className="label-badge">
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                  <div className="mt-3 border-t border-white/[0.07] pt-3">
                                    <StudyToggle
                                      itemKey={`${isPack ? "pack" : "strategy"}:${item.slug}`}
                                    />
                                  </div>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {openedPack && (
        <PackModal
          pack={openedPack}
          closeHref={`/map/${map.slug}?side=${side}${strategySlug ? `&strat=${strategySlug}` : ""}`}
        />
      )}
      {openedStrategy && (
        <StrategyModal
          strategy={openedStrategy}
          siblings={openedStrategySequence}
          closeHref={`/map/${map.slug}?side=${side}`}
        />
      )}
    </section>
  );
}
