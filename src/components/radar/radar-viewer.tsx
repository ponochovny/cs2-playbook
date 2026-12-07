"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, RotateCcw, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { getSanityImageUrl } from "@/sanity/lib/images";
import type { MapDetail, MapPack } from "@/sanity/lib/types";
import {
  RADAR_ZOOM_MAX,
  RADAR_ZOOM_MIN,
  clampRadarZoom,
} from "@/components/radar/radar-zoom";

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

export function RadarViewer({ map, packs, initialFilters }: Props) {
  const [side, setSide] = useState(initialFilters.side || "both");
  const [type, setType] = useState(initialFilters.type || "all");
  const [throwType, setThrowType] = useState(initialFilters.throw || "all");
  const [label, setLabel] = useState(initialFilters.label || "all");
  const [focusSlug, setFocusSlug] = useState(initialFilters.focus || "");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState("");
  const dragOrigin = useRef({ x: 0, y: 0 });
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const radarViewportRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    return () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    };
  }, []);

  useEffect(() => {
    const viewport = radarViewportRef.current;
    if (!viewport) return;

    function handleNativeWheel(event: WheelEvent) {
      event.preventDefault();
      setZoom((current) =>
        clampRadarZoom(current + (event.deltaY < 0 ? 0.15 : -0.15)),
      );
    }

    viewport.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", handleNativeWheel);
  }, []);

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

  function showHover(slug: string) {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setHoveredSlug(slug), 120);
  }

  function hideHover() {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
    setHoveredSlug("");
  }

  function changeZoom(next: number) {
    setZoom(clampRadarZoom(next));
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
          ref={radarViewportRef}
          className="relative aspect-[4/3] touch-none overflow-hidden bg-[radial-gradient(circle_at_center,#1b2025,#0b0d10)]"
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          role="application"
          aria-label={`${map.name} interactive radar`}
        >
          {radarUrl ? (
            <div
              className="absolute left-1/2 top-1/2 aspect-[1024/714] w-full origin-center select-none"
              style={{
                transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})`,
              }}
            >
              <Image
                src={radarUrl}
                alt={map.radarImage?.alt || `${map.name} radar`}
                fill
                loading="eager"
                sizes="(max-width: 1024px) 100vw, 900px"
                className="pointer-events-none object-contain"
                draggable={false}
              />

              {filtered.map((pack) => {
                const point = pack.endPoint!;
                const isFocused = pack.slug === focusSlug;
                const isHovered = pack.slug === hoveredSlug;
                const muted = Boolean(focusSlug && !isFocused);
                const markerScale =
                  (isFocused || isHovered ? 1.1 : 1) / zoom;

                return (
                  <button
                    key={pack._id}
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onMouseEnter={() => showHover(pack.slug)}
                    onMouseLeave={hideHover}
                    onFocus={() => setHoveredSlug(pack.slug)}
                    onBlur={hideHover}
                    onClick={() => setFocusSlug(isFocused ? "" : pack.slug)}
                    className={`absolute size-11 rounded-full border-2 transition-[opacity,box-shadow] duration-160 ${
                      muted ? "opacity-25" : "opacity-100"
                    } ${
                      isHovered
                        ? "shadow-[0_0_0_7px_rgb(255_255_255_/_8%),0_0_22px_rgb(255_159_63_/_28%)]"
                        : ""
                    } ${pack.side === "T" ? "border-[#ff9f3f] bg-[#ff9f3f]/25" : "border-[#3b9eff] bg-[#3b9eff]/25"}`}
                    style={{
                      left: `${point.x * 100}%`,
                      top: `${point.y * 100}%`,
                      transform: `translate(-50%, -50%) scale(${markerScale})`,
                    }}
                    aria-label={`Focus ${pack.title}`}
                  >
                    <span className="sr-only">{pack.title}</span>
                    {isHovered && (
                      <span className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-20 w-44 -translate-x-1/2 rounded-lg border border-white/10 bg-[#0b0e11]/95 px-3 py-2 text-left shadow-xl">
                        <span className="block text-xs font-bold text-foreground">{pack.title}</span>
                        <span className="mt-1 block text-[0.65rem] text-muted-foreground">
                          {pack.side} · {pack.grenadeType} · {pack.throwType}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}

              {focused?.startPoint && (
                <>
                  {focused.endPoint && (
                    <svg
                      className="pointer-events-none absolute inset-0 size-full overflow-visible"
                      viewBox="0 0 1000 1000"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <marker
                          id="radar-focus-arrow"
                          markerWidth="8"
                          markerHeight="8"
                          refX="6"
                          refY="4"
                          orient="auto"
                          markerUnits="strokeWidth"
                        >
                          <path d="M0,0 L8,4 L0,8 Z" fill="#ffad52" />
                        </marker>
                      </defs>
                      <line
                        x1={focused.startPoint.x * 1000}
                        y1={focused.startPoint.y * 1000}
                        x2={focused.endPoint.x * 1000}
                        y2={focused.endPoint.y * 1000}
                        stroke="#ffad52"
                        strokeWidth="10"
                        strokeOpacity="0.9"
                        strokeLinecap="round"
                        strokeDasharray="18 12"
                        markerEnd="url(#radar-focus-arrow)"
                      />
                    </svg>
                  )}
                  <div
                    className="pointer-events-none absolute size-4 rounded-full border-2 border-white bg-black shadow-[0_0_12px_rgb(255_255_255_/_35%)]"
                    style={{
                      left: `${focused.startPoint.x * 100}%`,
                      top: `${focused.startPoint.y * 100}%`,
                      transform: `translate(-50%, -50%) scale(${1 / zoom})`,
                    }}
                    aria-hidden="true"
                  />
                </>
              )}
            </div>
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

          <div
            className="absolute bottom-3 right-3 z-30 flex flex-col items-center gap-2"
            onPointerDown={(event) => event.stopPropagation()}
          >
            <span className="rounded-md border border-white/[0.10] bg-[#0c0f12]/90 px-2 py-1 text-[0.65rem] font-bold tabular-nums text-muted-foreground">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => changeZoom(zoom + 0.15)}
              disabled={zoom >= RADAR_ZOOM_MAX}
              className="inline-flex size-11 items-center justify-center rounded-lg border border-white/[0.10] bg-[#0c0f12]/90 transition-colors hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Zoom in"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => changeZoom(zoom - 0.15)}
              disabled={zoom <= RADAR_ZOOM_MIN}
              className="inline-flex size-11 items-center justify-center rounded-lg border border-white/[0.10] bg-[#0c0f12]/90 transition-colors hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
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
