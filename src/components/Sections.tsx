"use client";

import { useEffect, useRef, useState } from "react";
import { FLAVOURS, INGREDIENT_LABELS } from "@/data/flavours";
import { gsap, ScrollTrigger, registerGsap, useReducedMotion } from "@/lib/motion";
import { useShop } from "@/store/shop";
import { IngredientArt } from "./IngredientArt";

/* ---------------- Ingredient editorial ---------------- */

const EDITORIAL = [
  { flavour: "matcha", kind: "matchaLeaf" as const, title: "The green hour", text: "Matcha is whisked to a fine foam before it meets the milk, so it floats in a clean green layer instead of sinking." },
  { flavour: "caramel", kind: "caramelCube" as const, title: "Caramel, taken slowly", text: "Our caramel is cooked low until it turns deep amber, then loosened with cream so it ribbons rather than sets." },
  { flavour: "strawberry", kind: "strawberry" as const, title: "Crushed, not blended", text: "Strawberries are crushed by hand-press so the base keeps real texture under the pink milk." },
  { flavour: "mango", kind: "passionFruit" as const, title: "Sun on the shaker", text: "Mango and passion fruit are shaken hard with ice for a short, cold, bright drink with a tangy edge." },
  { flavour: "berry", kind: "lavender" as const, title: "A floral whisper", text: "Lavender is used sparingly, just enough to lift the blueberry without tasting like soap." },
  { flavour: "mocha", kind: "chocolate" as const, title: "Chocolate after dark", text: "Dark chocolate is melted into a double shot, then poured over cold milk for a deep, bittersweet finish." },
];

export function Editorial() {
  registerGsap();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!ref.current || reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".ed-row").forEach((row) => {
        gsap.from(row.querySelectorAll(".ed-text > *"), {
          y: 40,
          opacity: 0,
          stagger: 0.08,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: row, start: "top 78%" },
        });
        gsap.fromTo(
          row.querySelector(".ed-art"),
          { y: 80, rotation: -12 },
          { y: -80, rotation: 12, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    }, ref);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section id="ingredients" ref={ref} className="bg-ink px-5 py-24 text-paper md:px-10 md:py-32" aria-labelledby="ed-title">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs uppercase tracking-[0.35em] text-paper/60">Ingredient editorial</p>
        <h2 id="ed-title" className="mt-3 max-w-3xl font-serif text-5xl font-semibold leading-[1.02] md:text-7xl">
          What goes into each world
        </h2>
        <div className="mt-20 space-y-24 md:space-y-36">
          {EDITORIAL.map((e, i) => {
            const f = FLAVOURS.find((x) => x.id === e.flavour)!;
            return (
              <article key={e.flavour} className={`ed-row grid items-center gap-10 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                <div className="relative grid aspect-square place-items-center">
                  <span className="absolute inset-[12%] rounded-full opacity-90 blur-2xl" style={{ background: `radial-gradient(circle, ${f.colors[1]}, transparent 70%)` }} aria-hidden />
                  <div className="ed-art relative w-[62%]">
                    <IngredientArt kind={e.kind} flavour={f} decorative={false} className="h-full w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.4)]" />
                  </div>
                </div>
                <div className="ed-text">
                  <p className="font-display text-sm tracking-[0.3em]" style={{ color: f.accent }}>
                    {String(i + 1).padStart(2, "0")} · {f.name.toUpperCase()}
                  </p>
                  <h3 className="mt-4 font-serif text-4xl font-semibold md:text-5xl">{e.title}</h3>
                  <p className="mt-5 max-w-md text-lg leading-relaxed text-paper/75">{e.text}</p>
                  <p className="mt-6 text-sm text-paper/50">
                    In this cup: {f.ingredients.map((k) => INGREDIENT_LABELS[k].toLowerCase()).join(", ")}.
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Brand story ---------------- */

export function Story() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!ref.current || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(".story-line", {
        yPercent: 100,
        opacity: 0,
        stagger: 0.12,
        duration: 1,
        ease: "power4.out",
        scrollTrigger: { trigger: ref.current, start: "top 70%" },
      });
      gsap.to(".story-marquee", {
        xPercent: -50,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, [reduced]);

  const lines = ["We started with one question:", "why should every cup", "taste like the same place?"];
  return (
    <section id="story" ref={ref} className="relative overflow-hidden bg-[#E3EBCB] px-5 py-24 text-[#294D32] md:px-10 md:py-32" aria-labelledby="story-title">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs uppercase tracking-[0.35em] opacity-70">Our story</p>
        <h2 id="story-title" className="mt-6 font-serif text-4xl font-semibold leading-[1.08] md:text-7xl">
          {lines.map((l) => (
            <span key={l} className="block overflow-hidden">
              <span className="story-line block">{l}</span>
            </span>
          ))}
        </h2>
        <div className="mt-12 grid gap-10 text-lg leading-relaxed md:grid-cols-2">
          <p>
            SIP THEORY treats every drink as its own small world: a colour, a texture, a mood. We build each one in layers, so you can see what you are about to taste before the first sip.
          </p>
          <p>
            Six universes, one counter. Swipe between them, pick the one that fits the hour, and make it yours with the milk, ice and sweetness you like.
          </p>
        </div>
      </div>
      <div className="story-marquee mt-20 flex w-[200%] whitespace-nowrap font-display text-[16vw] uppercase leading-none opacity-15" aria-hidden>
        {[0, 1].map((k) => (
          <span key={k} className="w-1/2">
            Every sip · a different world ·&nbsp;
          </span>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Newsletter ---------------- */

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");
  return (
    <section id="newsletter" className="bg-[#57321D] px-5 py-24 text-[#EED4AD] md:px-10" aria-labelledby="nl-title">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="nl-title" className="font-display text-6xl uppercase leading-[0.9] md:text-8xl">
            New worlds,
            <br />
            first sip.
          </h2>
          <p className="mt-5 max-w-md opacity-80">Seasonal flavours and small stories, about once a month.</p>
        </div>
        <form
          className="w-full max-w-md"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setState(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "done" : "error");
          }}
        >
          {state === "done" ? (
            <p className="rounded-3xl bg-white/10 p-5" role="status">
              Thanks! This is a demo form, so nothing was saved or sent.
            </p>
          ) : (
            <>
              <label htmlFor="nl-email" className="text-sm font-semibold">
                Email address
              </label>
              <div className="mt-2 flex gap-2 rounded-full bg-white/10 p-1.5">
                <input
                  id="nl-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setState("idle");
                  }}
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 bg-transparent px-4 outline-none placeholder:text-[#EED4AD]/50"
                  aria-invalid={state === "error"}
                  aria-describedby={state === "error" ? "nl-error" : undefined}
                />
                <button type="submit" className="rounded-full bg-[#EED4AD] px-5 py-3 font-semibold text-[#57321D]">
                  Subscribe
                </button>
              </div>
              {state === "error" && (
                <p id="nl-error" className="mt-2 text-sm">
                  Please enter a valid email address.
                </p>
              )}
              <p className="mt-3 text-xs opacity-60">Demo form: no data leaves your browser.</p>
            </>
          )}
        </form>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */

export function Footer() {
  return (
    <footer className="bg-ink px-5 pb-10 pt-20 text-paper md:px-10">
      <div className="mx-auto max-w-6xl">
        <p className="font-display text-[19vw] uppercase leading-[0.8] tracking-tight md:text-[13vw]">SIP THEORY</p>
        <div className="mt-10 grid gap-8 border-t border-paper/15 pt-8 text-sm text-paper/70 md:grid-cols-4">
          <div>
            <p className="font-semibold text-paper">Worlds</p>
            <ul className="mt-3 space-y-1.5">
              {FLAVOURS.map((f) => (
                <li key={f.id}>{f.name}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-paper">Explore</p>
            <ul className="mt-3 space-y-1.5">
              <li><a href="#menu" className="hover:text-paper">Menu</a></li>
              <li><a href="#ingredients" className="hover:text-paper">Ingredients</a></li>
              <li><a href="#story" className="hover:text-paper">Story</a></li>
              <li><a href="#newsletter" className="hover:text-paper">Newsletter</a></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <p className="font-semibold text-paper">About this site</p>
            <p className="mt-3 max-w-md">
              SIP THEORY is a fictional concept brand. Prices, checkout and newsletter are demonstrations only: no payments are taken and no orders are placed.
            </p>
          </div>
        </div>
        <p className="mt-10 text-xs text-paper/40">© {new Date().getFullYear()} SIP THEORY concept. Every sip, a different world.</p>
      </div>
    </footer>
  );
}

/* ---------------- Toast + smooth scroll ---------------- */

export function Toast() {
  const { toast, setBagOpen } = useShop();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4" aria-live="polite">
      {toast && (
        <div className="pointer-events-auto flex items-center gap-4 rounded-full bg-ink px-5 py-3 text-sm text-paper shadow-2xl">
          <span>{toast}</span>
          <button type="button" onClick={() => setBagOpen(true)} className="font-semibold underline underline-offset-4">
            View bag
          </button>
        </div>
      )}
    </div>
  );
}

export function SmoothScroll() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    registerGsap();
    let lenis: import("lenis").default | null = null;
    let tick: ((t: number) => void) | null = null;
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ anchors: true, prevent: (node: HTMLElement) => !!node.closest('[role="dialog"]') });
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    });
    return () => {
      cancelled = true;
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, [reduced]);
  return null;
}
