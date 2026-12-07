import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Crosshair } from "lucide-react";

import { RadarViewer } from "@/components/radar/radar-viewer";
import { getMapBySlug, getMapPacks } from "@/sanity/lib/fetch";
import type { MapPack } from "@/sanity/lib/types";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    side?: string;
    type?: string;
    throw?: string;
    label?: string;
    focus?: string;
  }>;
};

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const map = await getMapBySlug(slug);

  if (!map) return { title: "Lineups map not found" };

  return {
    title: `${map.name} lineups map`,
    description: `Interactive grenade lineup radar for ${map.name}`,
  };
}

export default async function LineupsPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const filters = await searchParams;
  const map = await getMapBySlug(slug);

  if (!map) notFound();

  let packs: MapPack[];
  try {
    packs = await getMapPacks(map._id);
  } catch (error) {
    console.error(`Failed to load radar packs for "${slug}"`, error);
    packs = [];
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-7 sm:px-6 sm:pb-16 sm:pt-10">
      <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">Maps</Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <Link href={`/map/${map.slug}?side=${filters.side || "both"}`} className="transition-colors hover:text-primary">
          {map.name}
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span aria-current="page" className="text-foreground/80">Lineups map</span>
      </nav>

      <header className="mb-6">
        <p className="eyebrow flex items-center gap-2">
          <Crosshair className="size-3.5" aria-hidden="true" />
          Interactive radar
        </p>
        <h1 className="display-heading mt-3 text-4xl sm:text-5xl">
          {map.name} lineups
        </h1>
      </header>

      <RadarViewer map={map} packs={packs} initialFilters={filters} />
    </section>
  );
}
