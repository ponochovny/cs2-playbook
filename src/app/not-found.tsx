import Link from "next/link";
import { Crosshair } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="surface rounded-2xl px-6 py-12 text-center sm:px-10">
        <Crosshair className="mx-auto size-9 text-primary" aria-hidden="true" />
        <p className="eyebrow mt-5">404 · Off the map</p>
        <h1 className="display-heading mt-3 text-4xl sm:text-5xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground">
          This route does not exist or is no longer available.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-[#ffb15e]"
        >
          Return to maps
        </Link>
      </div>
    </section>
  );
}
