"use client";

import { Bookmark } from "lucide-react";
import { useEffect, useState } from "react";

const STORAGE_KEY = "cs2-playbook:practice:v1";

type Props = {
  itemKey: string;
};

export function StudyToggle({ itemKey }: Props) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const parsed = JSON.parse(
          window.localStorage.getItem(STORAGE_KEY) || "null",
        ) as { version?: number; items?: unknown } | null;
        setSaved(
          parsed?.version === 1 &&
            Array.isArray(parsed.items) &&
            parsed.items.includes(itemKey),
        );
      } catch {
        setSaved(false);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [itemKey]);

  function toggle() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw
        ? JSON.parse(raw) as { version?: number; items?: unknown }
        : null;
      const current = parsed?.version === 1 && Array.isArray(parsed.items)
        ? parsed.items.filter((key): key is string => typeof key === "string")
        : [];
      const next = current.includes(itemKey)
        ? current.filter((key) => key !== itemKey)
        : [...current, itemKey];

      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ version: 1, items: next }),
      );
      setSaved(next.includes(itemKey));
    } catch {
      setSaved(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-xs font-bold transition-colors ${
        saved
          ? "border-[#ff7868]/40 bg-[#ff7868]/12 text-[#ff9a8f]"
          : "border-white/[0.10] bg-black/20 text-muted-foreground hover:border-white/20 hover:text-foreground"
      }`}
    >
      <Bookmark
        className="size-4"
        fill={saved ? "currentColor" : "none"}
        aria-hidden="true"
      />
      {saved ? "Studying" : "Study"}
    </button>
  );
}
