import type { Metadata } from "next";

import { PracticeView } from "@/components/practice/practice-view";
import { getPracticeItems } from "@/sanity/lib/fetch";

export const metadata: Metadata = {
  title: "Practice",
  description: "Review saved CS2 strategies and grenade lineups.",
};

export default async function PracticePage() {
  let items;

  try {
    items = await getPracticeItems();
  } catch (error) {
    console.error("Failed to load practice catalog", error);
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6">
        <div className="surface rounded-2xl p-7 sm:p-10">
          <p className="eyebrow text-destructive">Catalog connection</p>
          <h1 className="display-heading mt-4 text-4xl sm:text-5xl">
            Practice unavailable
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
            The published catalog could not be loaded. Browser-saved practice flags
            remain untouched.
          </p>
        </div>
      </section>
    );
  }

  return <PracticeView items={items} />;
}
