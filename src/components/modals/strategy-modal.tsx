"use client";

import { PortableText, type PortableTextBlock } from "@portabletext/react";
import { ArrowLeft, ArrowRight, Copy, ExternalLink, X } from "lucide-react";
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
import type { MapStrategy, StrategyDetail } from "@/sanity/lib/types";

type Props = {
  strategy: StrategyDetail;
  siblings: MapStrategy[];
  closeHref: string;
};

export function StrategyModal({ strategy, siblings, closeHref }: Props) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const imageUrl = strategy.image?.asset
    ? getSanityImageUrl(strategy.image.asset, 1400)
    : null;
  const index = siblings.findIndex((item) => item.slug === strategy.slug);
  const previous = index > 0 ? siblings[index - 1] : null;
  const next = index >= 0 && index < siblings.length - 1
    ? siblings[index + 1]
    : null;

  function close() {
    router.replace(closeHref, { scroll: false });
  }

  function navigateTo(slug: string) {
    const separator = closeHref.includes("?") ? "&" : "?";
    router.replace(`${closeHref}${separator}strat=${slug}`, { scroll: false });
  }

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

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
        aria-describedby="strategy-description"
      >
        <DialogHeader className="border-b border-white/[0.08] bg-[#111519] px-5 py-4 pr-14">
          <DialogTitle className="text-xl font-bold sm:text-2xl">
            {strategy.title}
          </DialogTitle>
          <DialogDescription id="strategy-description" className="text-xs tracking-wide">
            {strategy.side} · {strategy.labels.join(" · ") || "No priority label"}
            {strategy.tags.length ? ` · ${strategy.tags.join(" · ")}` : ""}
          </DialogDescription>
          <DialogClose
            render={
              <button
                type="button"
                className="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-muted-foreground transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-foreground"
                aria-label="Close strategy"
              />
            }
          >
            <X className="size-5" />
          </DialogClose>
        </DialogHeader>

        <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,.75fr)]">
          <section>
            <h3 className="eyebrow mb-3 text-[0.65rem]">Annotated map</h3>
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={strategy.image?.alt || `${strategy.title} annotated map`}
                width={1400}
                height={788}
                className="h-auto w-full rounded-xl border border-white/[0.08]"
              />
            ) : (
              <div className="grid aspect-video place-items-center rounded-xl border border-dashed border-white/[0.08] bg-white/[0.025] text-sm text-muted-foreground">
                Annotated map unavailable
              </div>
            )}
          </section>

          <section>
            <h3 className="eyebrow mb-3 text-[0.65rem]">Execution</h3>
            {strategy.content?.length ? (
              <div className="space-y-3 text-sm leading-7 text-foreground/80 [&_p+p]:mt-3">
                <PortableText value={strategy.content as PortableTextBlock[]} />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No published execution notes.
              </p>
            )}
          </section>
        </div>

        {strategy.grenadePacks?.length ? (
          <section className="border-t border-white/[0.08] px-5 py-5">
            <h3 className="eyebrow text-[0.65rem]">Linked grenade packs</h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {strategy.grenadePacks.map((pack) => (
                <button
                  key={pack._id}
                  type="button"
                  onClick={() => {
                    const params = new URLSearchParams(closeHref.split("?")[1] || "");
                    params.set("strat", strategy.slug);
                    params.set("pack", pack.slug);
                    router.replace(`${closeHref.split("?")[0]}?${params.toString()}`, {
                      scroll: false,
                    });
                  }}
                  className="flex min-h-14 items-center justify-between rounded-lg border border-white/[0.09] bg-white/[0.025] px-4 text-left text-sm font-bold transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <span>{pack.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {pack.grenadeType} · {pack.throwType}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.08] bg-black/15 px-5 py-4">
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Copy className="size-4" />
            {copied ? "Copied" : "Copy link"}
          </button>
          {strategy.map?.slug && (
            <a
              href={`/map/${strategy.map.slug}?side=${strategy.side.toLowerCase()}&strat=${strategy.slug}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary"
            >
              <ExternalLink className="size-4" />
              Direct link
            </a>
          )}
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={() => previous && navigateTo(previous.slug)}
              disabled={!previous}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm font-semibold disabled:opacity-40"
            >
              <ArrowLeft className="size-4" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => next && navigateTo(next.slug)}
              disabled={!next}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm font-semibold disabled:opacity-40"
            >
              Next
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
