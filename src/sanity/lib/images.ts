import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";

import { sanityClient } from "./client";

const builder = createImageUrlBuilder(sanityClient);

export function getSanityImageUrl(
  source: SanityImageSource,
  width: number,
): string | null {
  if (!source) return null;

  return builder.image(source).width(width).fit("max").auto("format").url();
}
