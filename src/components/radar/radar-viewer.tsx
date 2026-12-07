"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, RotateCcw, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { getSanityImageUrl } from "@/sanity/lib/images";
import type { MapDetail, MapPack } from "@/sanity/lib/types";

type Filters = {
  side?: string;
  type?: string;
  throw?: string;
  label?: string;
  focus?: string;
};

type Props = {
  map: MapDetail;
  packs: MapPack[];
  initialFilters: Filters;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function RadarViewer({ map, packs, initialFilters }: Props) {
  const [side, setSide] = useState(initialFilters.side || "both");
  const [type, setType] = useState(initialFilters.type || "all");
  const [throwType, setThrowType] = useState(initialFilters.throw || "all");
  const [label, setLabel] = useState(initialFilters.label || "all");
  const [focusSlug, setFocusSlug] = useState(initialFilters.focus || "");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const dragOrigin = useRef({ x: 0, y: 0 });

  const radarUrl = map.radarImage?.asset
    ? getSanityImageUrl(map.radarImage.asset, 1600)
    : null;

  const filtered = useMemo(() => {
    return packs.filter((pack) => {
      if (!pack.endPoint) return false;
      if (side !== "both" && pack.side.toLowerCase() !== side) return false;
      if (type !== "all" && pack.grenadeType !== type) return false;
      if (throwType !== "all" && pack.throwType !== throwType) return false;
      if (label !== "all" && !pack.labels.includes(label as "default" | "best" | "specific")) {
        return false;
      }
      return true;
    });
  }, [packs, side, type, throwType, label]);

  const focused = filtered.find((pack) => pack.slug === focusSlug) || null;

  useEffect(() => {
    const params = new URLSearchParams();
    if (side !== "both") params.set("side", side);
    if (type !== "all") params.set("type", type);
    if (throwType !== "all") params.set("throw", throwType);
    if (label !== "all") params.set("label", label);
    if (focusSlug) params.set("focus", focusSlug);

    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`,
    );
  }, [side, type, throwType, label, focusSlug]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && (focusSlug || dragStart)) {
        setFocusSlug("");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusSlug, dragStart]);

  function resetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function beginDrag(event: React.PointerEvent<HTMLDivElement>) {
    setDragStart({ x: event.clientX, y: event.clientY });
    dragOrigin.current = pan;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragStart) return;
    setPan({
      x: dragOrigin.current.x + event.clientX - dragStart.x,
      y: dragOrigin.current.y + event.clientY - dragStart.y,
    });
  }

  function endDrag() {
    setDragStart(null);
  }

  function wheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    setZoom((current) => clamp(current + (event.deltaY < 0 ? 0.15 : -0.15), 0.75, 3));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="surface overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.07] p-3">
          <label className="text-xs font-bold text-muted-foreground">
            Side
            <select
              value={side}
              onChange={(event) => setSide(event.target.value)}
              className="ml-2 min-h-11 rounded-lg border border-white/[0.09] bg-black/20 px-3 text-sm text-foreground"
            >
              <option value="both">Both</option>
              <option value="t">T</option>
              <option value="ct">CT</option>
            </select>
          </label>
          <label className="text-xs font-bold text-muted-foreground">
            Grenade
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="ml-2 min-h-11 rounded-lg border border-white/[0.09] bg-black/20 px-3 text-sm text-foreground"
            >
              <option value="all">All</option>
              <option value="smoke">Smoke</option>
              <option value="flash">Flash</option>
              <option value="molotov">Molotov</option>
              <option value="he">HE</option>
              <option value="decoy">Decoy</option>
            </select>
          </label>
          <label className="text-xs font-bold text-muted-foreground">
            Throw
            <select
              value={throwType}
              onChange={(event) => setThrowType(event.target.value)}
              className="ml-2 min-h-11 rounded-lg border border-white/[0.09] bg-black/20 px-3 text-sm text-foreground"
            >
              <option value="all">All</option>
              <option value="jumpthrow">Jumpthrow</option>
              <option value="w+jumpthrow">W + jumpthrow</option>
              <option value="standing throw">Standing</option>
              <option value="run throw">Run</option>
            </select>
          </label>
          <label className="text-xs font-bold text-muted-foreground">
            Label
            <select
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              className="ml-2 min-h-11 rounded-lg border border-white/[0.09] bg-black/20 px-3 text-sm text-foreground"
            >
              <option value="all">All</option>
              <option value="default">Default</option>
              <option value="best">Best</option>
              <option value="specific">Specific</option>
            </select>
          </label>
          <button
            type="button"
            onClick={resetView}
            className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/[0.09] px-3 text-sm font-bold"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </button>
        </div>

        <div
          className="relative aspect-[4/3] touch-none overflow-hidden bg-[radial-gradient(circle_at_center,#1b2025,#0b0d10)]"
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onWheel={wheel}
          role="application"
          aria-label={`${map.name} interactive radar`}
        >
          {radarUrl ? (
            <Image
              src={radarUrl}
              alt={map.radarImage?.alt || `${map.name} radar`}
              fill
              sizes="(max-width: 1024px) 100vw, 900px"
              className="select-none object-contain"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              }}
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-center">
              <div className="max-w-sm px-6">
                <div className="mx-auto mb-4 grid size-20 place-items-center rounded-full border border-dashed border-white/15">
                  <span className="text-2xl font-black text-white/15">R</span>
                </div>
                <p className="text-sm font-bold">Radar image unavailable</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Publish a radar image in Sanity to enable the visual lineup map.
                </p>
              </div>
            </div>
          )}

          {radarUrl && filtered.map((pack, index) => {
            const point = pack.endPoint!;
            const offset = (index % 4) * 8;
            const isFocused = pack.slug === focusSlug;
            const muted = Boolean(focusSlug && !isFocused);

            return (
              <button
                key={pack._id}
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => setFocusSlug(isFocused ? "" : pack.slug)}
                className={`absolute size-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-opacity ${
                  muted ? "opacity-25" : "opacity-100"
                } ${pack.side === "T" ? "border-[#ff9f3f] bg-[#ff9f3f]/25" : "border-[#3b9eff] bg-[#3b9eff]/25"}`}
                style={{
                  left: `calc(${point.x * 100}% + ${offset}px)`,
                  top: `calc(${point.y * 100}% + ${offset}px)`,
                  transform: `translate(-50%, -50%) scale(${1 / zoom})`,
                }}
                aria-label={`Focus ${pack.title}`}
              >
                <span className="sr-only">{pack.title}</span>
              </button>
            );
          })}

          {focused?.startPoint && (
            <div
              className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-black"
              style={{
                left: `${focused.startPoint.x * 100}%`,
                top: `${focused.startPoint.y * 100}%`,
              }}
              aria-hidden="true"
            />
          )}

          <div className="absolute bottom-3 right-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setZoom((current) => clamp(current + 0.15, 0.75, 3))}
              className="inline-flex size-11 items-center justify-center rounded-lg border border-white/[0.10] bg-[#0c0f12]/90"
              aria-label="Zoom in"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((current) => clamp(current - 0.15, 0.75, 3))}
              className="inline-flex size-11 items-center justify-center rounded-lg border border-white/[0.10] bg-[#0c0f12]/90"
              aria-label="Zoom out"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <aside className="surface rounded-2xl p-5">
        {focused ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Focused lineup</p>
                <h2 className="mt-3 text-xl font-bold">{focused.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setFocusSlug("")}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-white/[0.09]"
                aria-label="Clear focused lineup"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {focused.side} · {focused.grenadeType} · {focused.throwType}
            </p>
            {!focused.startPoint && (
              <p className="mt-4 text-xs text-muted-foreground">
                Start point is not published for this lineup.
              </p>
            )}
            <Link
              href={`/map/${map.slug}?side=${focused.side.toLowerCase()}&pack=${focused.slug}`}
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground"
            >
              Open full lineup
            </Link>
          </>
        ) : (
          <>
            <p className="eyebrow">Radar status</p>
            <h2 className="mt-3 text-xl font-bold">
              {filtered.length} positioned {filtered.length === 1 ? "lineup" : "lineups"}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Select a marker to focus it. Escape clears the focus.
            </p>
          </>
        )}
      </aside>
    </div>
  );
}
