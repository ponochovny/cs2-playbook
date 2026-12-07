export type SanityAsset = {
  _id: string;
  url: string;
  metadata?: {
    lqip?: string;
    dimensions?: {
      width: number;
      height: number;
    };
  };
};

export type SanityImage = {
  asset?: SanityAsset | null;
  alt?: string;
  hotspot?: unknown;
  crop?: unknown;
};

export type MapListItem = {
  _id: string;
  name: string;
  slug: string;
  image?: SanityImage | null;
  order: number;
  strategyCount: number;
  grenadePackCount: number;
};

export type MapDetail = {
  _id: string;
  name: string;
  slug: string;
  image?: SanityImage | null;
  radarImage?: SanityImage | null;
  order: number;
  isActive: boolean;
};

export type MapStrategy = {
  _id: string;
  title: string;
  slug: string;
  side: "T" | "CT";
  labels: Array<"default" | "best" | "specific">;
  tags: string[];
  order: number;
  image?: SanityImage | null;
};

export type StrategyDetail = MapStrategy & {
  content?: unknown[] | null;
  tags: string[];
  grenadePacks?: MapPack[] | null;
  map?: {
    _id: string;
    name: string;
    slug: string;
  } | null;
};

export type MapPack = {
  _id: string;
  title: string;
  slug: string;
  side: "T" | "CT";
  grenadeType: "smoke" | "flash" | "molotov" | "he" | "decoy";
  throwType: string;
  labels: Array<"default" | "best" | "specific">;
  order: number;
  previewImage?: SanityImage | null;
  startPoint?: { x: number; y: number } | null;
  endPoint?: { x: number; y: number } | null;
};

export type GrenadePackDetail = MapPack & {
  description?: unknown[] | null;
  video?: {
    asset?: SanityAsset | null;
  } | null;
  videoUrl?: string | null;
  aimImages?: Array<{
    asset?: SanityAsset | null;
    caption?: string;
    alt?: string;
  }> | null;
  map?: {
    _id: string;
    name: string;
    slug: string;
  } | null;
};

export type PracticeItem = {
  key: string;
  title: string;
  slug: string;
  type: "strategy" | "pack";
  side: "T" | "CT";
  labels: Array<"default" | "best" | "specific">;
  mapName: string;
  mapSlug: string;
  grenadeType?: "smoke" | "flash" | "molotov" | "he" | "decoy";
  throwType?: string;
  image?: SanityImage | null;
};
