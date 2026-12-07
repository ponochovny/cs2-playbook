import { sanityClient } from "./client";
import {
  MAP_BY_SLUG_QUERY,
  MAP_LIST_QUERY,
  MAP_PACKS_QUERY,
  MAP_STRATEGIES_QUERY,
  PACK_BY_SLUG_QUERY,
} from "./queries";
import type {
  GrenadePackDetail,
  MapDetail,
  MapListItem,
  MapPack,
  MapStrategy,
} from "./types";

const publishedOptions = {
  useCdn: true,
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

export async function getPackBySlug(slug: string): Promise<GrenadePackDetail | null> {
  return sanityClient.fetch<GrenadePackDetail | null>(
    PACK_BY_SLUG_QUERY,
    { slug },
    publishedOptions,
  );
}
