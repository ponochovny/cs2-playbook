"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Play,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { getSanityImageUrl } from "@/sanity/lib/images";
import type { PracticeItem } from "@/sanity/lib/types";

const STORAGE_KEY = "cs2-playbook:practice:v1";

type Props = {
  items: PracticeItem[];
};

type StoredPractice = {
  version: 1;
  items: string[];
};

function readStoredKeys(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<StoredPractice>;
    if (parsed.version !== 1 || !Array.isArray(parsed.items)) return [];
    return parsed.items.filter(
      (key): key is string =>
        typeof key === "string" && (key.startsWith("strategy:") || key.startsWith("pack:")),
    );
  } catch {
    return [];
  }
}

export function PracticeView({ items }: Props) {
  const [savedKeys, setSavedKeys] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [mapFilter, setMapFilter] = useState("all");
  const [sideFilter, setSideFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [labelFilter, setLabelFilter] = useState("all");
  const [sessionIndex, setSessionIndex] = useState<number | null>(null);
  const [removedKey, setRemovedKey] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSavedKeys(readStoredKeys());
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: StoredPractice = { version: 1, items: savedKeys };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [hydrated, savedKeys]);

  const savedItems = useMemo(
    () => items.filter((item) => savedKeys.includes(item.key)),
    [items, savedKeys],
  );

  const filteredItems = useMemo(() => {
    return savedItems.filter((item) => {
      if (mapFilter !== "all" && item.mapSlug !== mapFilter) return false;
      if (sideFilter !== "all" && item.side.toLowerCase() !== sideFilter) return false;
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (labelFilter !== "all" && !item.labels.includes(labelFilter as "default" | "best" | "specific")) {
        return false;
      }
      return true;
    });
  }, [savedItems, mapFilter, sideFilter, typeFilter, labelFilter]);

  const mapOptions = useMemo(
    () => Array.from(new Map(savedItems.map((item) => [item.mapSlug, item.mapName])).entries()),
    [savedItems],
  );

  function removeFromPractice(item: PracticeItem) {
    setRemovedKey(item.key);
    setSavedKeys((current) => current.filter((key) => key !== item.key));
  }

  function undoRemoval() {
    if (!removedKey) return;
    setSavedKeys((current) => (current.includes(removedKey) ? current : [...current, removedKey]));
    setRemovedKey(null);
  }

  useEffect(() => {
    if (sessionIndex === null) return;
    const index = sessionIndex;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSessionIndex(null);
      } else if (event.key === "ArrowRight" && index < filteredItems.length - 1) {
        setSessionIndex((current) => (current === null ? null : current + 1));
      } else if (event.key === "ArrowLeft" && index > 0) {
        setSessionIndex((current) => (current === null ? null : current - 1));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filteredItems.length, sessionIndex]);

  const sessionItem =
    sessionIndex === null ? null : filteredItems[sessionIndex] ?? null;

  return (
    <>
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Browser saved</p>
            <h1 className="display-heading mt-3 text-4xl sm:text-5xl">Practice</h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">
              Save real published lineups and strategies, then review them in short sessions.
            </p>
          </div>
        </header>

        {removedKey && (
          <div className="mt-5 flex items-center justify-between gap-4 rounded-lg border border-[#ff7868]/30 bg-[#ff7868]/10 px-4 py-3 text-sm">
            <span>Removed from practice.</span>
            <button type="button" onClick={undoRemoval} className="min-h-11 font-bold">
              Undo
            </button>
          </div>
        )}

        <div className="mt-8 grid gap-3 rounded-xl border border-white/[0.08] bg-card p-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-bold text-muted-foreground">
            Map
            <select
              value={mapFilter}
              onChange={(event) => setMapFilter(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-lg border border-white/[0.09] bg-black/20 px-3 text-sm text-foreground"
            >
              <option value="all">All maps</option>
              {mapOptions.map(([slug, name]) => (
                <option key={slug} value={slug}>{name}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-muted-foreground">
            Side
            <select
              value={sideFilter}
              onChange={(event) => setSideFilter(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-lg border border-white/[0.09] bg-black/20 px-3 text-sm text-foreground"
            >
              <option value="all">Both sides</option>
              <option value="t">T</option>
              <option value="ct">CT</option>
            </select>
          </label>
          <label className="text-xs font-bold text-muted-foreground">
            Type
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-lg border border-white/[0.09] bg-black/20 px-3 text-sm text-foreground"
            >
              <option value="all">All types</option>
              <option value="strategy">Strategy</option>
              <option value="pack">Lineup</option>
            </select>
          </label>
          <label className="text-xs font-bold text-muted-foreground">
            Label
            <select
              value={labelFilter}
              onChange={(event) => setLabelFilter(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-lg border border-white/[0.09] bg-black/20 px-3 text-sm text-foreground"
            >
              <option value="all">Any label</option>
              <option value="default">Default</option>
              <option value="best">Best</option>
              <option value="specific">Specific</option>
            </select>
          </label>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            {filteredItems.length} saved {filteredItems.length === 1 ? "item" : "items"}
          </p>
          <button
            type="button"
            onClick={() => setSessionIndex(0)}
            disabled={filteredItems.length === 0}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="size-4" aria-hidden="true" />
            Start session
          </button>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-white/[0.09] px-5 py-14 text-center">
            <p className="text-lg font-bold">No practice items</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Save a strategy or lineup from the map catalog to build a session.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-white/[0.10] px-4 text-sm font-bold"
            >
              Browse maps
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const url = item.image?.asset
                ? getSanityImageUrl(item.image.asset, 700)
                : null;
              return (
                <article key={item.key} className="content-card overflow-hidden rounded-xl">
                  {url ? (
                    <Image
                      src={url}
                      alt={item.image?.alt || `${item.title} preview`}
                      width={700}
                      height={394}
                      className="h-44 w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-44 place-items-center border-b border-white/[0.07] bg-black/20 text-xs text-muted-foreground">
                      Preview unavailable
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="side-badge" data-side={item.side}>
                        {item.side}
                      </span>
                      <span className="text-xs text-muted-foreground">{item.mapName}</span>
                    </div>
                    <h2 className="mt-3 text-lg font-bold">{item.title}</h2>
                    {item.type === "pack" && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.grenadeType} · {item.throwType}
                      </p>
                    )}
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={
                          item.type === "pack"
                            ? `/map/${item.mapSlug}?side=${item.side.toLowerCase()}&pack=${item.slug}`
                            : `/map/${item.mapSlug}?side=${item.side.toLowerCase()}`
                        }
                        className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-white/[0.10] text-sm font-bold"
                      >
                        Open
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromPractice(item)}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#ff7868]/30 px-4 text-[#ff7868]"
                        aria-label={`Remove ${item.title} from practice`}
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {sessionItem && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#07090b]/95 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Practice session"
        >
          <div className="surface flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl sm:max-h-[calc(100dvh-3rem)]">
            <header className="flex min-h-16 items-center justify-between border-b border-white/[0.08] px-4 sm:px-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {sessionIndex! + 1} / {filteredItems.length}
              </p>
              <button
                type="button"
                onClick={() => setSessionIndex(null)}
                className="inline-flex size-11 items-center justify-center rounded-lg border border-white/[0.09]"
                aria-label="Exit practice session"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </header>
            <div className="overflow-y-auto p-4 sm:p-6">
              <div className="flex items-center gap-2">
                <span className="side-badge" data-side={sessionItem.side}>
                  {sessionItem.side}
                </span>
                <span className="text-xs text-muted-foreground">{sessionItem.mapName}</span>
              </div>
              <h2 className="display-heading mt-4 text-3xl sm:text-4xl">{sessionItem.title}</h2>
              {sessionItem.type === "pack" && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {sessionItem.grenadeType} · {sessionItem.throwType}
                </p>
              )}
            </div>
            <footer className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.08] px-4 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setSessionIndex((current) => current === null || current <= 0 ? 0 : current - 1)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/[0.10] px-4 text-sm font-bold disabled:opacity-40"
                disabled={sessionIndex === 0}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => removeFromPractice(sessionItem)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#ff7868] px-4 text-sm font-bold text-white"
              >
                <Check className="size-4" aria-hidden="true" />
                Mastered
              </button>
              <button
                type="button"
                onClick={() => setSessionIndex((current) =>
                  current === null ? null : Math.min(current + 1, filteredItems.length - 1),
                )}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/[0.10] px-4 text-sm font-bold disabled:opacity-40"
                disabled={sessionIndex === filteredItems.length - 1}
              >
                Next
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  );
}
