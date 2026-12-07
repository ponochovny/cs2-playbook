import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { Crosshair } from "lucide-react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "CS2 Playbook — Tactical reference",
    template: "%s | CS2 Playbook",
  },
  description: "A fast tactical reference for CS2 strategies and grenade lineups.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#090b0e]/85 backdrop-blur-xl">
          <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center gap-8 px-4 sm:px-6">
            <Link
              href="/"
              className="group inline-flex shrink-0 items-center gap-2.5"
              aria-label="CS2 Playbook home"
            >
              <Crosshair className="size-5 text-primary transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
              <span className="text-sm font-extrabold tracking-[0.08em] sm:text-base">
                CS2 <span className="text-primary">PLAYBOOK</span>
              </span>
            </Link>
            <nav className="flex h-16 items-center gap-1" aria-label="Main navigation">
              <Link
                href="/"
                className="relative inline-flex h-full items-center px-3 text-xs font-semibold tracking-wide text-foreground/75 transition-colors hover:text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-px after:scale-x-0 after:bg-primary after:transition-transform hover:after:scale-x-100"
              >
                Maps
              </Link>
              <Link
                href="/practice"
                className="relative inline-flex h-full items-center px-3 text-xs font-semibold tracking-wide text-foreground/75 transition-colors hover:text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-px after:scale-x-0 after:bg-primary after:transition-transform hover:after:scale-x-100"
              >
                Practice
              </Link>
            </nav>
            <span className="ml-auto hidden items-center gap-2 text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground/70 sm:inline-flex">
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgb(52_211_153_/_60%)]" />
              TACTICAL REFERENCE
            </span>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-white/[0.07] bg-black/20">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>CS2 Playbook — team strategies &amp; grenade lineups.</span>
            <span>Not affiliated with Valve Corporation. Counter-Strike is a trademark of Valve.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
