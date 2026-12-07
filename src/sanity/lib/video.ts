const allowedHosts = new Set([
  "youtube.com",
  "www.youtube.com",
  "youtu.be",
  "vimeo.com",
  "www.vimeo.com",
  "player.vimeo.com",
]);

export function getSafeVideoEmbedUrl(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (!allowedHosts.has(url.hostname.toLowerCase())) return null;

    if (url.hostname === "youtu.be") {
      const videoId = url.pathname.slice(1).split("/")[0];
      return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
    }

    if (url.hostname === "youtube.com" || url.hostname === "www.youtube.com") {
      const videoId = url.searchParams.get("v");
      return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
    }

    if (url.hostname === "vimeo.com" || url.hostname === "www.vimeo.com") {
      const videoId = url.pathname.split("/").filter(Boolean)[0];
      return /^\d+$/.test(videoId)
        ? `https://player.vimeo.com/video/${videoId}`
        : null;
    }

    if (url.hostname === "player.vimeo.com") {
      return /^\/video\/\d+/.test(url.pathname)
        ? `https://player.vimeo.com${url.pathname}`
        : null;
    }

    return null;
  } catch {
    return null;
  }
}
