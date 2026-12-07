import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getMapBySlug,
  getMapPacks,
  getMapStrategies,
  getPackBySlug,
} from "@/sanity/lib/fetch";
import { groupByPriority } from "@/lib/grouping";
import { PackModal } from "@/components/modals/pack-modal";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ side?: string; pack?: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const map = await getMapBySlug(slug);

  if (!map) return { title: "Map not found" };

  return {
    title: `${map.name} | CS2 Playbook`,
    description: `Strategies and grenade lineups for ${map.name}`,
  };
}

export default async function MapPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { side: sideParam, pack: packSlug } = await searchParams;
  const side = sideParam === "ct" ? "ct" : sideParam === "both" ? "both" : "t";
  let map;

  try {
    map = await getMapBySlug(slug);
  } catch (error) {
    console.error(`Failed to load Sanity map "${slug}"`, error);
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <h1 className="text-2xl font-bold">Sanity unavailable</h1>
        <p className="mt-2 text-muted-foreground">
          The map could not be loaded. No demo content is shown.
        </p>
      </section>
    );
  }

  if (!map) notFound();

  const [strategies, packs] = await Promise.all([
    getMapStrategies(map._id),
    getMapPacks(map._id),
  ]);
  const openedPack = packSlug ? await getPackBySlug(packSlug) : null;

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
  const groupLabels = [
    ["default", "Default"],
    ["best", "Best"],
    ["other", "Other"],
    ["specific", "Specific"],
  ] as const;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{map.name}</h1>

      <nav className="mt-6 flex gap-2" aria-label="Side filter">
        {[
          ["t", "T"],
          ["ct", "CT"],
          ["both", "Both"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={`/map/${map.slug}?side=${value}`}
            replace
            aria-current={side === value ? "page" : undefined}
            className={`inline-flex min-h-11 items-center justify-center rounded-md border px-5 text-sm font-semibold ${
              side === value
                ? "border-amber-400 bg-amber-400 text-black"
                : "border-border bg-card text-foreground"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-8 space-y-10">
        {(["strategies", "packs"] as const).map((type) => {
          const groups = type === "strategies" ? strategyGroups : packGroups;
          const title = type === "strategies" ? "Round Strategies" : "Grenade Packs";
          const allItems = type === "strategies" ? visibleStrategies : visiblePacks;

          return (
            <section key={type}>
              <h2 className="text-2xl font-bold">{title}</h2>

              {allItems.length === 0 ? (
                <p className="mt-3 rounded-lg border border-border bg-card p-5 text-muted-foreground">
                  No published {type === "strategies" ? "strategies" : "grenade packs"} for this side.
                </p>
              ) : (
                <div className="mt-4 space-y-6">
                  {groupLabels.map(([key, label]) => {
                    const items = groups[key];
                    if (items.length === 0) return null;

                    return (
                      <div key={key}>
                        <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                          {label}
                        </h3>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {items.map((item) => (
                            <article
                              key={item._id}
                              className="rounded-xl border border-border bg-card p-4"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <span className={item.side === "T" ? "text-amber-400" : "text-sky-400"}>
                                  {item.side}
                                </span>
                                <div className="flex flex-wrap justify-end gap-1">
                                  {item.labels.map((labelName) => (
                                    <span
                                      key={labelName}
                                      className="rounded-full border border-border px-2 py-0.5 text-xs"
                                    >
                                      {labelName}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              {"grenadeType" in item ? (
                                <Link
                                  href={`/map/${map.slug}?side=${side}&pack=${item.slug}`}
                                  className="mt-3 block rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
                                >
                                  <h4 className="text-lg font-bold hover:text-amber-400">{item.title}</h4>
                                  <p className="mt-1 text-sm text-muted-foreground">
                                    {item.grenadeType} · {item.throwType}
                                  </p>
                                </Link>
                              ) : (
                                <>
                                  <h4 className="mt-3 text-lg font-bold">{item.title}</h4>
                                  {"tags" in item && item.tags.length > 0 && (
                                    <p className="mt-1 text-sm text-muted-foreground">
                                      {item.tags.join(" · ")}
                                    </p>
                                  )}
                                </>
                              )}
                            </article>
                          ))}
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
          closeHref={`/map/${map.slug}?side=${side}`}
        />
      )}
    </section>
  );
}
