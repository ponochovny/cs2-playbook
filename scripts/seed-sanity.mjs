import { createClient } from "@sanity/client";

const projectId = process.env.SANITY_PROJECT_ID || "z971melu";
const dataset = process.env.SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!token) {
  throw new Error("SANITY_API_WRITE_TOKEN is required for the seed script.");
}

if (
  dataset === "production" &&
  process.env.SANITY_SEED_ALLOW_PRODUCTION !== "1"
) {
  throw new Error(
    "Refusing production seed. Set SANITY_SEED_ALLOW_PRODUCTION=1 only after explicit owner approval.",
  );
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: process.env.SANITY_API_VERSION || "2026-12-07",
  token,
  useCdn: false,
});

const map = await client.fetch(
  '*[_type == "map" && slug.current == "mirage"][0]{_id}',
);

if (!map?._id) {
  throw new Error("Mirage map document was not found.");
}

const previewAssetId =
  "image-e20c0bc98dcd0201b0346373c4e659da356e6873-1024x1024-jpg";

const packSeeds = [
  {
    title: "Mirage Window Smoke",
    slug: "mirage-window-smoke",
    side: "T",
    grenadeType: "smoke",
    throwType: "jumpthrow",
    labels: ["default"],
    order: 10,
    startPoint: { x: 0.31, y: 0.18 },
    endPoint: { x: 0.56, y: 0.37 },
  },
  {
    title: "Mirage A Ramp Molotov",
    slug: "mirage-a-ramp-molotov",
    side: "T",
    grenadeType: "molotov",
    throwType: "standing throw",
    labels: ["best"],
    order: 20,
    startPoint: { x: 0.24, y: 0.52 },
    endPoint: { x: 0.72, y: 0.44 },
  },
  {
    title: "Mirage Palace Flash",
    slug: "mirage-palace-flash",
    side: "T",
    grenadeType: "flash",
    throwType: "left-click",
    labels: [],
    order: 30,
    startPoint: { x: 0.68, y: 0.62 },
    endPoint: { x: 0.78, y: 0.36 },
  },
  {
    title: "Mirage CT Mid Smoke",
    slug: "mirage-ct-mid-smoke",
    side: "CT",
    grenadeType: "smoke",
    throwType: "w+jumpthrow",
    labels: ["default"],
    order: 10,
    startPoint: { x: 0.62, y: 0.28 },
    endPoint: { x: 0.48, y: 0.32 },
  },
  {
    title: "Mirage Market Retake Flash",
    slug: "mirage-market-retake-flash",
    side: "CT",
    grenadeType: "flash",
    throwType: "right-click",
    labels: ["specific"],
    order: 20,
    startPoint: { x: 0.18, y: 0.72 },
    endPoint: { x: 0.26, y: 0.58 },
  },
  {
    title: "Mirage Jungle HE",
    slug: "mirage-jungle-he",
    side: "T",
    grenadeType: "he",
    throwType: "run throw",
    labels: ["best"],
    order: 40,
    startPoint: { x: 0.22, y: 0.44 },
    endPoint: { x: 0.42, y: 0.64 },
  },
];

const block = (text) => ({
  _type: "block",
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", text }],
});

async function findBySlug(type, slug) {
  return client.fetch(
    '*[_type == $type && slug.current == $slug][0]{_id}',
    { type, slug },
  );
}

async function ensurePack(seed) {
  const existing = await findBySlug("grenadePack", seed.slug);
  if (existing?._id) return existing._id;

  const created = await client.create({
    _type: "grenadePack",
    title: seed.title,
    slug: { _type: "slug", current: seed.slug },
    map: { _type: "reference", _ref: map._id },
    side: seed.side,
    grenadeType: seed.grenadeType,
    throwType: seed.throwType,
    labels: seed.labels,
    order: seed.order,
    description: [block(`Test lineup: ${seed.title}.`)],
    previewImage: {
      _type: "image",
      asset: { _type: "reference", _ref: previewAssetId },
    },
    startPoint: seed.startPoint,
    endPoint: seed.endPoint,
  });

  return created._id;
}

const packIds = {};
for (const seed of packSeeds) {
  packIds[seed.slug] = await ensurePack(seed);
}

const strategySeeds = [
  {
    title: "A Ramp Default",
    slug: "mirage-a-ramp-default",
    side: "T",
    labels: ["default"],
    tags: ["A-site", "default"],
    order: 10,
    packs: ["mirage-window-smoke", "mirage-a-ramp-molotov"],
  },
  {
    title: "B Window Fast Execute",
    slug: "mirage-b-window-fast-execute",
    side: "T",
    labels: ["best"],
    tags: ["B-site", "fast"],
    order: 20,
    packs: ["mirage-window-smoke", "mirage-palace-flash"],
  },
  {
    title: "Mid-to-A Split",
    slug: "mirage-mid-to-a-split",
    side: "T",
    labels: ["specific"],
    tags: ["A-site", "mid", "split"],
    order: 30,
    packs: ["mirage-palace-flash", "mirage-jungle-he"],
  },
  {
    title: "B-Site Standard Retake",
    slug: "mirage-b-standard-retake",
    side: "CT",
    labels: ["default"],
    tags: ["B-site", "retake"],
    order: 10,
    packs: ["mirage-market-retake-flash"],
  },
  {
    title: "Mid Control Hold",
    slug: "mirage-mid-control-hold",
    side: "CT",
    labels: ["best"],
    tags: ["mid", "hold"],
    order: 20,
    packs: ["mirage-ct-mid-smoke"],
  },
];

for (const seed of strategySeeds) {
  const existing = await findBySlug("strategy", seed.slug);
  if (existing?._id) continue;

  await client.create({
    _type: "strategy",
    title: seed.title,
    slug: { _type: "slug", current: seed.slug },
    map: { _type: "reference", _ref: map._id },
    side: seed.side,
    labels: seed.labels,
    tags: seed.tags,
    order: seed.order,
    image: {
      _type: "image",
      asset: { _type: "reference", _ref: previewAssetId },
      alt: `Test annotated map for ${seed.title}`,
    },
    content: [block(`Test execution notes for ${seed.title}.`)],
    grenadePacks: seed.packs.map((slug) => ({
      _type: "reference",
      _ref: packIds[slug],
    })),
  });
}

console.log(
  `Seed complete for ${projectId}/${dataset}: ${packSeeds.length} packs and ${strategySeeds.length} strategies checked.`,
);
