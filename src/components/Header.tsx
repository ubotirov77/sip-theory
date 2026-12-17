"use client";

import { useState } from "react";
import { useShop } from "@/store/shop";

const LINKS = [
  { href: "#menu", label: "Menu" },
  { href: "#ingredients", label: "Ingredients" },
  { href: "#story", label: "Story" },
  { href: "#newsletter", label: "Newsletter" },
];

export function Header() {
  const { count, setBagOpen } = useShop();
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-40 text-[#F4F1E6] mix-blend-normal">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <div className="mx-auto flex items-center justify-between px-5 py-5 md:px-10">
        <a href="#top" className="flex items-center gap-2.5" aria-label="SIP THEORY home">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand font-serif text-sm font-semibold ring-1 ring-white/60">ST</span>
          <span className="font-display text-xl tracking-[0.12em]">SIP THEORY</span>
        </a>
        <nav aria-label="Main" className="hidden items-center gap-1 rounded-full bg-black/15 p-1 backdrop-blur-md md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="rounded-full px-4 py-2 text-sm transition hover:bg-white/15">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="relative flex items-center gap-2 rounded-full bg-black/20 px-4 py-2 text-sm font-medium backdrop-blur-md transition hover:bg-black/30"
            aria-label={`Open bag, ${count} item${count === 1 ? "" : "s"}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span>Bag</span>
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#F4F1E6] px-1 text-xs font-semibold text-ink">{count}</span>
          </button>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full bg-black/20 backdrop-blur-md md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="mx-4 rounded-3xl bg-ink/90 p-3 backdrop-blur-md md:hidden">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-lg hover:bg-white/10">
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
