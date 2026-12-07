import { sanityClient } from "./client";
import {
  MAP_BY_SLUG_QUERY,
  MAP_LIST_QUERY,
  MAP_PACKS_QUERY,
  MAP_STRATEGIES_QUERY,
  PACK_BY_SLUG_QUERY,
  PRACTICE_PACKS_QUERY,
  PRACTICE_STRATEGIES_QUERY,
  STRATEGY_BY_SLUG_QUERY,
} from "./queries";
import type {
  GrenadePackDetail,
  MapDetail,
  MapListItem,
  MapPack,
  MapStrategy,
  PracticeItem,
  StrategyDetail,
} from "./types";

const publishedOptions = {
  useCdn: false,
  perspective: "published" as const,
  stega: false,
  next: { revalidate: 300, tags: ["sanity"] },
};

export async function getActiveMaps(): Promise<MapListItem[]> {
  return sanityClient.fetch<MapListItem[]>(MAP_LIST_QUERY, {}, publishedOptions);
}

export async function getMapBySlug(slug: string): Promise<MapDetail | null> {
  return sanityClient.fetch<MapDetail | null>(
    MAP_BY_SLUG_QUERY,
    { slug },
    publishedOptions,
  );
}

export async function getMapStrategies(mapId: string): Promise<MapStrategy[]> {
  return sanityClient.fetch<MapStrategy[]>(
    MAP_STRATEGIES_QUERY,
    { mapId },
    publishedOptions,
  );
}

export async function getMapPacks(mapId: string): Promise<MapPack[]> {
  return sanityClient.fetch<MapPack[]>(
    MAP_PACKS_QUERY,
    { mapId },
    publishedOptions,
  );
}

export async function getStrategyBySlug(
  slug: string,
): Promise<StrategyDetail | null> {
  return sanityClient.fetch<StrategyDetail | null>(
    STRATEGY_BY_SLUG_QUERY,
    { slug },
    publishedOptions,
  );
}

export async function getPackBySlug(slug: string): Promise<GrenadePackDetail | null> {
  return sanityClient.fetch<GrenadePackDetail | null>(
    PACK_BY_SLUG_QUERY,
    { slug },
    publishedOptions,
  );
}

export async function getPracticeItems(): Promise<PracticeItem[]> {
  const [strategies, packs] = await Promise.all([
    sanityClient.fetch<Array<{
      _id: string;
      title: string;
      slug: string;
      side: "T" | "CT";
      labels: Array<"default" | "best" | "specific">;
      mapName: string;
      mapSlug: string;
      image?: PracticeItem["image"];
    }>>(PRACTICE_STRATEGIES_QUERY, {}, publishedOptions),
    sanityClient.fetch<Array<{
      _id: string;
      title: string;
      slug: string;
      side: "T" | "CT";
      labels: Array<"default" | "best" | "specific">;
      mapName: string;
      mapSlug: string;
      grenadeType: PracticeItem["grenadeType"];
      throwType: string;
      previewImage?: PracticeItem["image"];
    }>>(PRACTICE_PACKS_QUERY, {}, publishedOptions),
  ]);

  return [
    ...strategies.map((item) => ({
      key: `strategy:${item.slug}`,
      title: item.title,
      slug: item.slug,
      type: "strategy" as const,
      side: item.side,
      labels: item.labels,
      mapName: item.mapName,
      mapSlug: item.mapSlug,
      image: item.image,
    })),
    ...packs.map((item) => ({
      key: `pack:${item.slug}`,
      title: item.title,
      slug: item.slug,
      type: "pack" as const,
      side: item.side,
      labels: item.labels,
      mapName: item.mapName,
      mapSlug: item.mapSlug,
      grenadeType: item.grenadeType,
      throwType: item.throwType,
      image: item.previewImage,
    })),
  ];
}
