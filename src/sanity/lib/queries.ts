import { defineQuery } from "next-sanity";

export const MAP_LIST_QUERY = defineQuery(`
  *[_type == "map" && isActive == true && defined(slug.current)]
  | order(coalesce(order, 100) asc, name asc) {
    _id,
    name,
    "slug": slug.current,
    image {
      asset-> {
        _id,
        url,
        metadata { lqip, dimensions { width, height } }
      },
      alt,
      hotspot,
      crop
    },
    "order": coalesce(order, 100),
    "strategyCount": count(*[_type == "strategy" && map._ref == ^._id]),
    "grenadePackCount": count(*[_type == "grenadePack" && map._ref == ^._id])
  }
`);

export const MAP_BY_SLUG_QUERY = defineQuery(`
  *[_type == "map" && slug.current == $slug][0] {
    _id,
    name,
    "slug": slug.current,
    image {
      asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
      alt,
      hotspot,
      crop
    },
    radarImage {
      asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
      alt,
      hotspot,
      crop
    },
    "order": coalesce(order, 100),
    isActive
  }
`);

export const MAP_STRATEGIES_QUERY = defineQuery(`
  *[_type == "strategy" && map._ref == $mapId]
  | order(coalesce(order, 100) asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    side,
    "labels": coalesce(labels, []),
    "tags": coalesce(tags, []),
    "order": coalesce(order, 100),
    image {
      asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
      alt,
      hotspot,
      crop
    }
  }
`);

export const MAP_PACKS_QUERY = defineQuery(`
  *[_type == "grenadePack" && map._ref == $mapId]
  | order(coalesce(order, 100) asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    side,
    grenadeType,
    throwType,
    "labels": coalesce(labels, []),
    "order": coalesce(order, 100),
    previewImage {
      asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
      alt,
      hotspot,
      crop
    },
    startPoint,
    endPoint
  }
`);

export const STRATEGY_BY_SLUG_QUERY = defineQuery(`
  *[_type == "strategy" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    side,
    "labels": coalesce(labels, []),
    "tags": coalesce(tags, []),
    "order": coalesce(order, 100),
    image {
      asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
      alt,
      hotspot,
      crop
    },
    content,
    "grenadePacks": coalesce(grenadePacks[]->{
      _id,
      title,
      "slug": slug.current,
      side,
      grenadeType,
      throwType,
      "labels": coalesce(labels, []),
      "order": coalesce(order, 100),
      previewImage {
        asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
        alt,
        hotspot,
        crop
      }
    }, []),
    "map": map-> { _id, name, "slug": slug.current }
  }
`);

export const PACK_BY_SLUG_QUERY = defineQuery(`
  *[_type == "grenadePack" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    side,
    grenadeType,
    throwType,
    "labels": coalesce(labels, []),
    "order": coalesce(order, 100),
    description,
    previewImage {
      asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
      alt,
      hotspot,
      crop
    },
    video {
      asset-> { _id, url, metadata { size } }
    },
    videoUrl,
    aimImages[] {
      asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
      caption,
      alt,
      hotspot,
      crop
    },
    startPoint,
    endPoint,
    "map": map-> { _id, name, "slug": slug.current }
  }
`);

export const PRACTICE_STRATEGIES_QUERY = defineQuery(`
  *[_type == "strategy" && defined(map._ref) && defined(slug.current)]
  | order(coalesce(order, 100) asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    side,
    "labels": coalesce(labels, []),
    "mapName": map->name,
    "mapSlug": map->slug.current,
    image {
      asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
      alt,
      hotspot,
      crop
    }
  }
`);

export const PRACTICE_PACKS_QUERY = defineQuery(`
  *[_type == "grenadePack" && defined(map._ref) && defined(slug.current)]
  | order(coalesce(order, 100) asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    side,
    grenadeType,
    throwType,
    "labels": coalesce(labels, []),
    "mapName": map->name,
    "mapSlug": map->slug.current,
    previewImage {
      asset-> { _id, url, metadata { lqip, dimensions { width, height } } },
      alt,
      hotspot,
      crop
    }
  }
`);
