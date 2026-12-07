"use client";

import { PortableText, type PortableTextBlock } from "@portabletext/react";
import { Copy, ExternalLink, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getSanityImageUrl } from "@/sanity/lib/images";
import { getSafeVideoEmbedUrl } from "@/sanity/lib/video";
import type { GrenadePackDetail } from "@/sanity/lib/types";

type Props = {
  pack: GrenadePackDetail;
  closeHref: string;
};

export function PackModal({ pack, closeHref }: Props) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const embedUrl = getSafeVideoEmbedUrl(pack.videoUrl);

  function close() {
    router.replace(closeHref, { scroll: false });
  }

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  const fileUrl = pack.video?.asset?.url;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] max-w-5xl overflow-y-auto p-0 sm:max-w-5xl"
        aria-describedby="pack-description"
      >
        <DialogHeader className="border-b border-border px-5 py-4 pr-14">
          <DialogTitle className="text-2xl">{pack.title}</DialogTitle>
          <DialogDescription id="pack-description">
            {pack.side} · {pack.grenadeType} · {pack.throwType}
          </DialogDescription>
          <DialogClose
            render={
              <button
                type="button"
                className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-md border border-border bg-card"
                aria-label="Close lineup"
              />
            }
          >
            <X className="size-5" />
          </DialogClose>
        </DialogHeader>

        <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,.7fr)]">
          <section>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Video
            </h3>
            {embedUrl ? (
              <iframe
                src={embedUrl}
                title={`${pack.title} lineup video`}
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full rounded-lg border border-border bg-black"
              />
            ) : fileUrl ? (
              <video
                src={fileUrl}
                controls
                preload="metadata"
                className="aspect-video w-full rounded-lg border border-border bg-black"
              >
                <track kind="captions" />
              </video>
            ) : (
              <div className="grid aspect-video place-items-center rounded-lg border border-border bg-muted text-muted-foreground">
                Video unavailable
              </div>
            )}
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Aim points
            </h3>
            {pack.aimImages?.length ? (
              <div className="grid gap-3">
                {pack.aimImages.slice(0, 2).map((image, index) => {
                  const url = image.asset
                    ? getSanityImageUrl(image.asset, 900)
                    : null;
                  return url ? (
                    <Image
                      key={image.asset?._id || index}
                      src={url}
                      alt={image.alt || `${pack.title} aim point ${index + 1}`}
                      width={900}
                      height={506}
                      className="h-auto w-full rounded-lg border border-border"
                    />
                  ) : (
                    <div
                      key={index}
                      className="grid aspect-video place-items-center rounded-lg border border-border bg-muted text-muted-foreground"
                    >
                      Aim image unavailable
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid aspect-video place-items-center rounded-lg border border-border bg-muted text-muted-foreground">
                No aim images
              </div>
            )}
          </section>
        </div>

        {pack.description?.length ? (
          <div className="border-t border-border px-5 py-5">
            <PortableText value={pack.description as PortableTextBlock[]} />
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2 border-t border-border px-5 py-4">
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-4 text-sm font-semibold"
          >
            <Copy className="size-4" />
            {copied ? "Copied" : "Copy link"}
          </button>
          {pack.map?.slug && (
            <a
              href={`/map/${pack.map.slug}?side=${pack.side.toLowerCase()}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-4 text-sm font-semibold"
            >
              <ExternalLink className="size-4" />
              Open map
            </a>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
