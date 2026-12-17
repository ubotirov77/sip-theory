"use client";

import { useState } from "react";
import { FLAVOURS } from "@/data/flavours";
import { CATEGORIES, MENU, type Category } from "@/data/menu";
import { money } from "@/lib/pricing";
import { useShop } from "@/store/shop";
import { CupArt } from "./CupArt";

const FLAVOUR_BY_ID = Object.fromEntries(FLAVOURS.map((f) => [f.id, f]));

export function Menu() {
  const [cat, setCat] = useState<Category | "all">("all");
  const { openCustomizer, showInHero } = useShop();
  const items = cat === "all" ? MENU : MENU.filter((m) => m.category === cat);

  return (
    <section id="menu" className="relative bg-paper px-5 py-24 text-ink md:px-10 md:py-32" aria-labelledby="menu-title">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-ink/60">The menu</p>
            <h2 id="menu-title" className="mt-3 font-display text-6xl uppercase leading-[0.9] md:text-8xl">
              Pick your
              <br />
              world
            </h2>
          </div>
          <p className="max-w-sm text-ink/70">
            Every drink belongs to one of six flavour universes. Choose one to jump straight into its world above, or customise it here.
          </p>
        </div>

        <div role="tablist" aria-label="Menu categories" className="mt-10 flex flex-wrap gap-2">
          {[{ id: "all" as const, label: "All" }, ...CATEGORIES].map((c) => (
            <button
              key={c.id}
              role="tab"
              type="button"
              aria-selected={cat === c.id}
              onClick={() => setCat(c.id)}
              className={`rounded-full border px-5 py-2.5 text-sm font-medium transition ${cat === c.id ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink"}`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <ul className="mt-12 divide-y divide-ink/10 border-y border-ink/10">
          {items.map((m) => {
            const f = FLAVOUR_BY_ID[m.flavourId];
            return (
              <li key={m.id} className="group relative grid grid-cols-[72px_1fr] items-center gap-4 py-5 md:grid-cols-[96px_1.4fr_1fr_auto] md:gap-8">
                <div className="relative grid h-28 place-items-center md:h-32">
                  <CupArt flavour={f} simple className="relative h-full w-auto drop-shadow-[0_10px_12px_rgba(0,0,0,0.18)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" title={`${m.name} cup`} />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: f.colors[0] }}>
                    {f.name} · {CATEGORIES.find((c) => c.id === m.category)?.label}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold md:text-3xl">
                    <button type="button" onClick={() => showInHero(m.id)} className="text-left underline-offset-4 hover:underline">
                      {m.name}
                    </button>
                  </h3>
                  <p className="mt-1 text-sm text-ink/65 md:hidden">{m.description}</p>
                </div>
                <p className="hidden text-sm text-ink/65 md:block">{m.description}</p>
                <div className="col-span-2 flex items-center justify-between gap-3 md:col-span-1 md:justify-end">
                  <span className="font-display text-2xl">{money(m.basePrice)}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => showInHero(m.id)}
                      className="rounded-full border border-ink/20 px-4 py-2 text-sm transition hover:border-ink"
                      aria-label={`See ${m.name} in its flavour world`}
                    >
                      See its world
                    </button>
                    <button
                      type="button"
                      onClick={() => openCustomizer(m.id)}
                      className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:bg-ink/85"
                      aria-label={`Customise ${m.name}`}
                    >
                      Customise
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-xs text-ink/50">Prices are for demonstration only. Base price shown for a small size.</p>
      </div>
    </section>
  );
}
