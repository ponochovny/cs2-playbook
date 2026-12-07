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
        className="max-h-[calc(100dvh-2rem)] max-w-5xl overflow-y-auto rounded-2xl border-white/[0.1] bg-[#0d1013] p-0 shadow-[0_30px_120px_rgb(0_0_0_/_70%)] sm:max-w-5xl"
        aria-describedby="pack-description"
      >
        <DialogHeader className="border-b border-white/[0.08] bg-[#111519] px-5 py-4 pr-14">
          <DialogTitle className="text-xl font-bold sm:text-2xl">{pack.title}</DialogTitle>
          <DialogDescription id="pack-description" className="text-xs tracking-wide">
            {pack.side} · {pack.grenadeType} · {pack.throwType}
          </DialogDescription>
          <DialogClose
            render={
              <button
                type="button"
                className="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-muted-foreground transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-foreground"
                aria-label="Close lineup"
              />
            }
          >
            <X className="size-5" />
          </DialogClose>
        </DialogHeader>

        <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,.7fr)]">
          <section>
            <h3 className="eyebrow mb-3 text-[0.65rem]">
              Video
            </h3>
            {embedUrl ? (
              <iframe
                src={embedUrl}
                title={`${pack.title} lineup video`}
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full rounded-xl border border-white/[0.09] bg-black shadow-lg"
              />
            ) : fileUrl ? (
              <video
                src={fileUrl}
                controls
                preload="metadata"
                className="aspect-video w-full rounded-xl border border-white/[0.09] bg-black shadow-lg"
              >
                <track kind="captions" />
              </video>
            ) : (
              <div className="grid aspect-video place-items-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-sm text-muted-foreground">
                Video unavailable
              </div>
            )}
          </section>

          <section>
            <h3 className="eyebrow mb-3 text-[0.65rem]">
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
                      className="h-auto w-full rounded-xl border border-white/[0.08] transition-transform duration-300 hover:scale-[1.015]"
                    />
                  ) : (
                    <div
                      key={index}
                      className="grid aspect-video place-items-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-sm text-muted-foreground"
                    >
                      Aim image unavailable
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid aspect-video place-items-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-sm text-muted-foreground">
                No aim images
              </div>
            )}
          </section>
        </div>

        {pack.description?.length ? (
          <div className="space-y-3 border-t border-white/[0.08] px-5 py-5 text-sm leading-7 text-foreground/80 [&_p+p]:mt-3">
            <PortableText value={pack.description as PortableTextBlock[]} />
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2 border-t border-white/[0.08] bg-black/15 px-5 py-4">
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-primary/[0.06] hover:text-primary"
          >
            <Copy className="size-4" />
            {copied ? "Copied" : "Copy link"}
          </button>
          {pack.map?.slug && (
            <a
              href={`/map/${pack.map.slug}?side=${pack.side.toLowerCase()}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-primary/[0.06] hover:text-primary"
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
