"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { FLAVOURS, HERO_MOTION, particlesFor, type Flavour } from "@/data/flavours";
import { MENU, MENU_BY_ID } from "@/data/menu";
import { SIZES, defaultOptions, money, unitPrice, type Size } from "@/lib/pricing";
import { useShop } from "@/store/shop";
import { gsap, Draggable, registerGsap, useFinePointer, useIsMobile, useReducedMotion } from "@/lib/motion";
import { CupArt } from "./CupArt";
import { IngredientArt } from "./IngredientArt";

type Transition = { from: number; to: number; dir: 1 | -1 };
type SceneRole = "cur" | "out" | "in";

const N = FLAVOURS.length;
const MOBILE_SLOTS = new Set([0, 2, 5, 6, 7, 8, 10]);
const pad = (n: number) => String(n).padStart(2, "0");
const wrap = (i: number) => ((i % N) + N) % N;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Hero() {
  registerGsap();
  const shop = useShop();
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const finePointer = useFinePointer();

  const [index, setIndex] = useState(0);
  const [trans, setTrans] = useState<Transition | null>(null);
  const [size, setSize] = useState<Size>("M");
  const [productId, setProductId] = useState(FLAVOURS[0].signatureProductId);
  const [inView, setInView] = useState(true);

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const busy = useRef(false);
  const indexRef = useRef(0);
  /** where the hero is heading (equals indexRef when idle) */
  const targetRef = useRef(0);
  const pending = useRef<{ index: number; dir?: 1 | -1; product?: string } | null>(null);

  const shownIndex = trans ? trans.to : index;
  const shown = FLAVOURS[shownIndex];
  const product = MENU_BY_ID[productId] ?? MENU_BY_ID[shown.signatureProductId];

  const go = useCallback((target: number, dirHint?: 1 | -1, product?: string) => {
    const to = wrap(target);
    if (busy.current) {
      pending.current = { index: to, dir: dirHint, product };
      return;
    }
    const from = indexRef.current;
    if (to === from) {
      if (product) setProductId(product);
      return;
    }
    const forward = (to - from + N) % N;
    const dir: 1 | -1 = dirHint ?? (forward <= N / 2 ? 1 : -1);
    busy.current = true;
    targetRef.current = to;
    setProductId(product ?? FLAVOURS[to].signatureProductId);
    setTrans({ from, to, dir });
  }, []);

  const next = useCallback(() => go(targetRef.current + 1, 1), [go]);
  const prev = useCallback(() => go(targetRef.current - 1, -1), [go]);

  /* ---------- master transition timeline ---------- */
  useIsoLayoutEffect(() => {
    if (!trans || !rootRef.current) return;
    const root = rootRef.current;
    const { to, dir } = trans;
    const vw = window.innerWidth;
    const D = HERO_MOTION.transitionDuration;

    const finish = () => {
      indexRef.current = to;
      busy.current = false;
      setIndex(to);
      setTrans(null);
      const p = pending.current;
      pending.current = null;
      if (p) requestAnimationFrame(() => go(p.index, p.dir, p.product));
    };

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({ onComplete: finish, defaults: { ease: "power3.inOut" } });

      if (reduced) {
        tl.to(q('[data-scene="out"]'), { opacity: 0, duration: 0.35 }, 0)
          .fromTo(q('[data-scene="in"]'), { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0)
          .fromTo(q(".info-anim"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.1);
        return;
      }

      // background revealed in the direction of travel
      tl.fromTo(
        q('.hero-bg[data-scene="in"]'),
        { clipPath: dir === 1 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: D * 1.05, ease: "power4.inOut" },
        0,
      );

      // oversized typography slides through its mask
      tl.to(q('.hero-word[data-scene="out"]'), { xPercent: -dir * 70, opacity: 0, duration: D * 0.75, ease: "power3.in" }, 0).fromTo(
        q('.hero-word[data-scene="in"]'),
        { xPercent: dir * 70, opacity: 0 },
        { xPercent: 0, opacity: 1, duration: D * 0.9, ease: "power3.out" },
        D * 0.38,
      );

      // cup leaves, new cup enters from the opposite side with a tilt
      tl.to(
        q('.hero-cup[data-scene="out"]'),
        { x: -dir * vw * 0.65, rotation: -dir * 14, scale: 0.86, opacity: 0, duration: D * 0.8, ease: "power3.in" },
        0,
      ).fromTo(
        q('.hero-cup[data-scene="in"]'),
        { x: dir * vw * 0.65, rotation: dir * 14, scale: 0.86, opacity: 0 },
        { x: 0, rotation: 0, scale: 1, opacity: 1, duration: D, ease: "power3.out" },
        D * 0.32,
      );

      // particles: deeper layers travel further, each with its own rotation
      q('.particle[data-scene="out"]').forEach((el, i) => {
        const depth = Number((el as HTMLElement).dataset.depth);
        tl.to(
          el,
          {
            x: -dir * vw * (0.35 + depth * 0.3),
            y: gsap.utils.random(-60, 60),
            rotation: gsap.utils.random(-90, 90),
            opacity: 0,
            duration: D * (0.6 + depth * 0.12),
            ease: "power2.in",
          },
          i * 0.015,
        );
      });
      q('.particle[data-scene="in"]').forEach((el, i) => {
        const depth = Number((el as HTMLElement).dataset.depth);
        tl.fromTo(
          el,
          { x: dir * vw * (0.4 + depth * 0.35), y: gsap.utils.random(-80, 80), rotation: dir * gsap.utils.random(40, 120), opacity: 0 },
          { x: 0, y: 0, rotation: 0, opacity: 1, duration: D * (0.85 + depth * 0.1), ease: "power3.out" },
          D * 0.3 + i * 0.025,
        );
      });

      tl.fromTo(q(".info-anim"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.6, ease: "power2.out" }, D * 0.45);
    }, root);

    return () => ctx.revert();
  }, [trans, reduced, go]);

  /* ---------- idle floating ---------- */
  useEffect(() => {
    if (trans || reduced || !rootRef.current) return;
    const root = rootRef.current;
    const q = gsap.utils.selector(root);
    const { float } = HERO_MOTION;
    const tweens: gsap.core.Tween[] = [];
    q('.particle[data-scene="cur"] .float').forEach((el) => {
      tweens.push(
        gsap.to(el, {
          y: gsap.utils.random(-float.y, float.y),
          rotation: gsap.utils.random(-float.rotation, float.rotation),
          duration: gsap.utils.random(float.minDuration, float.maxDuration),
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          delay: gsap.utils.random(0, 0.8),
        }),
      );
    });
    const cupFloat = q('.hero-cup[data-scene="cur"] .cup-float');
    tweens.push(gsap.to(cupFloat, { y: -14, rotation: 1.2, duration: 3.2, yoyo: true, repeat: -1, ease: "sine.inOut" }));
    const shadow = q('.hero-cup[data-scene="cur"] .cup-shadow');
    tweens.push(gsap.to(shadow, { scaleX: 0.9, opacity: 0.45, duration: 3.2, yoyo: true, repeat: -1, ease: "sine.inOut" }));
    return () => {
      tweens.forEach((t) => {
        const targets = t.targets();
        t.kill();
        gsap.to(targets, { y: 0, rotation: 0, scaleX: 1, opacity: (_i: number, el: Element) => ((el as HTMLElement).classList.contains("cup-shadow") ? 0.6 : 1), duration: 0.35, overwrite: "auto" });
      });
    };
  }, [index, trans, reduced, mobile]);

  /* ---------- pointer parallax ---------- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced || !finePointer) return;
    const movers = layerRefs.current.map((el, d) =>
      el ? { x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }), y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }), s: HERO_MOTION.parallaxStrength[Math.min(d, 2)] * (d === 3 ? 0.4 : 1) } : null,
    );
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      movers.forEach((m) => {
        if (!m) return;
        m.x(-nx * m.s * 2);
        m.y(-ny * m.s * 1.4);
      });
    };
    const onLeave = () => movers.forEach((m) => m && (m.x(0), m.y(0)));
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced, finePointer]);

  /* ---------- drag / swipe ---------- */
  useEffect(() => {
    const surface = dragRef.current;
    const stage = stageRef.current;
    if (!surface || !stage) return;
    const proxy = document.createElement("div");
    const cups = () => stage.querySelectorAll('.hero-cup[data-scene="cur"] .cup-tilt');
    const [drag] = Draggable.create(proxy, {
      trigger: surface,
      type: "x",
      allowNativeTouchScrolling: true,
      minimumMovement: 6,
      onPress() {
        gsap.killTweensOf(stage);
      },
      onDrag() {
        if (busy.current) return;
        gsap.set(stage, { x: this.x * 0.3 });
        if (!reduced) gsap.set(cups(), { rotation: gsap.utils.clamp(-10, 10, this.x * 0.025) });
      },
      onRelease() {
        const dx = this.x;
        gsap.set(proxy, { x: 0 });
        this.update();
        gsap.to(stage, { x: 0, duration: 0.7, ease: "elastic.out(1, 0.6)" });
        gsap.to(cups(), { rotation: 0, duration: 0.6, ease: "power3.out" });
        if (Math.abs(dx) > HERO_MOTION.swipeThreshold) {
          if (dx < 0) next();
          else prev();
        }
      },
    });
    return () => {
      drag.kill();
    };
  }, [next, prev, reduced]);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inView || shop.bagOpen || shop.customizing) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable='true'], [role='dialog']"))) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView, next, prev, shop.bagOpen, shop.customizing]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ---------- requests from the menu ---------- */
  useEffect(() => {
    if (!shop.heroRequest || !shop.heroProductId) return;
    const item = MENU_BY_ID[shop.heroProductId];
    if (!item) return;
    const target = FLAVOURS.findIndex((f) => f.id === item.flavourId);
    rootRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    const t = window.setTimeout(() => go(target, undefined, item.id), reduced ? 0 : 450);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop.heroRequest]);

  /* ---------- preload neighbours (real image assets only) ---------- */
  useEffect(() => {
    [shownIndex - 1, shownIndex + 1].forEach((i) => {
      const f = FLAVOURS[wrap(i)];
      const srcs = [f.cupImage, ...Object.values(f.ingredientImages ?? {})].filter(Boolean) as string[];
      srcs.forEach((src) => {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      });
    });
  }, [shownIndex]);

  const scenes: { f: Flavour; i: number; role: SceneRole }[] = trans
    ? [
        { f: FLAVOURS[trans.from], i: trans.from, role: "out" },
        { f: FLAVOURS[trans.to], i: trans.to, role: "in" },
      ]
    : [{ f: FLAVOURS[index], i: index, role: "cur" }];

  const particleScenes = useMemo(
    () =>
      scenes.map((s) => ({
        ...s,
        particles: particlesFor(s.f, s.i).filter((_, slot) => !mobile || MOBILE_SLOTS.has(slot)),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trans, index, mobile],
  );

  const sameUniverse = MENU.filter((m) => m.flavourId === shown.id);
  const price = unitPrice(product, defaultOptions(product, size));

  const vars = {
    "--deep": shown.colors[0],
    "--mid": shown.colors[1],
    "--light": shown.colors[2],
    "--accent": shown.accent,
  } as CSSProperties;

  const particleLayer = (depth: 0 | 1 | 2) => (
    <div
      ref={(el) => {
        layerRefs.current[depth] = el;
      }}
      className="pointer-events-none absolute inset-0"
      aria-hidden
    >
      {particleScenes.map(({ f, role, particles }) =>
        particles
          .filter((p) => p.depth === depth)
          .map((p) => {
            const s = p.size * (mobile ? 0.62 : 1);
            return (
              <div
                key={p.key}
                data-scene={role}
                data-depth={depth}
                className="particle absolute will-change-transform"
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: s,
                  height: s,
                  marginLeft: -s / 2,
                  marginTop: -s / 2,
                  filter: depth === 0 ? "blur(1.2px) saturate(0.9)" : depth === 2 && !mobile ? "blur(0.6px)" : undefined,
                  opacity: depth === 0 ? 0.85 : 1,
                }}
              >
                <div className="float h-full w-full">
                  <div className="h-full w-full drop-shadow-[0_18px_24px_rgba(0,0,0,0.25)]" style={{ transform: `rotate(${p.rot}deg)` }}>
                    <IngredientArt kind={p.kind} flavour={f} className="h-full w-full" />
                  </div>
                </div>
              </div>
            );
          }),
      )}
    </div>
  );

  return (
    <section
      id="top"
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="SIP THEORY flavour universes"
      className="relative isolate h-[100svh] min-h-[620px] w-full overflow-hidden text-[color:var(--light)]"
      style={vars}
    >
      {/* backgrounds */}
      <div className="absolute inset-0" aria-hidden>
        {scenes.map(({ f, role }) => (
          <div
            key={f.id}
            data-scene={role}
            className="hero-bg absolute inset-0"
            style={{
              background: `radial-gradient(120% 90% at 50% 45%, ${f.colors[1]} 0%, ${f.colors[0]} 62%, ${mix(f.colors[0])} 100%)`,
            }}
          >
            <div className="absolute inset-0 opacity-[0.18] mix-blend-soft-light hero-grain" />
            <div
              className="absolute inset-x-0 bottom-0 h-1/2"
              style={{ background: `linear-gradient(to top, ${f.colors[0]}cc, transparent)` }}
            />
          </div>
        ))}
      </div>

      <div ref={stageRef} className="absolute inset-0 will-change-transform">
        {particleLayer(0)}

        {/* oversized flavour typography */}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {scenes.map(({ f, role }) => (
            <div key={f.id} className="absolute inset-0 flex items-center justify-center overflow-hidden" style={{ top: mobile ? "-14%" : "-4%" }}>
              <span
                data-scene={role}
                className="hero-word block select-none whitespace-nowrap font-display uppercase leading-none"
                style={{
                  fontSize: `min(${(172 / f.word.length).toFixed(1)}vw, ${mobile ? 30 : 44}vh)`,
                  color: f.colors[2],
                  opacity: 1,
                  letterSpacing: "-0.01em",
                }}
              >
                {f.word}
              </span>
            </div>
          ))}
        </div>

        {particleLayer(1)}

        {/* cups */}
        <div
          ref={(el) => {
            layerRefs.current[3] = el;
          }}
          className="pointer-events-none absolute inset-0"
        >
          {scenes.map(({ f, role }) => (
            <div key={f.id} className="absolute inset-0 flex items-center justify-center" style={{ paddingBottom: mobile ? "26svh" : "2svh" }}>
              <div data-scene={role} className="hero-cup relative will-change-transform" style={{ height: mobile ? "52svh" : "min(78vh, 820px)", aspectRatio: "300 / 520" }}>
                <div className="cup-shadow absolute -bottom-[3%] left-1/2 h-[6%] w-[70%] -translate-x-1/2 rounded-[50%] bg-black/60 blur-xl" style={{ opacity: 0.6 }} />
                <div className="cup-float h-full w-full">
                  <div className="cup-tilt h-full w-full origin-bottom">
                    <CupArt flavour={f} className="h-full w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.28)]" title={role === "out" ? undefined : `${f.name} cup`} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {particleLayer(2)}
      </div>

      {/* drag surface (below the UI) */}
      <div ref={dragRef} className="absolute inset-0 z-10 cursor-grab touch-pan-y active:cursor-grabbing" aria-hidden />

      {/* UI */}
      <div className="pointer-events-none absolute inset-0 z-20">
        {/* progress */}
        <div className="pointer-events-auto absolute left-5 top-24 flex items-center gap-4 md:left-10 md:top-28">
          <p className="font-display text-2xl tracking-wide md:text-3xl" aria-hidden>
            {pad(shownIndex + 1)} <span className="opacity-50">/ {pad(N)}</span>
          </p>
          <div className="hidden h-[2px] w-40 bg-white/20 sm:block" aria-hidden>
            <div className="h-full bg-[color:var(--light)] transition-[width] duration-700 ease-out" style={{ width: `${((shownIndex + 1) / N) * 100}%` }} />
          </div>
          <p className="hidden text-xs uppercase tracking-[0.3em] opacity-70 lg:block">Drag, swipe or use ← →</p>
        </div>
        <p className="sr-only" aria-live="polite">
          {shown.name}, flavour {shownIndex + 1} of {N}
        </p>

        {/* info panel */}
        <div
          key={shown.id}
          className="pointer-events-auto absolute inset-x-4 bottom-4 rounded-[28px] bg-black/15 p-4 backdrop-blur-md md:inset-x-auto md:bottom-10 md:left-10 md:w-[380px] md:bg-black/10 md:p-6"
        >
          <p className="info-anim text-[11px] uppercase tracking-[0.35em] opacity-75">{shown.tagline}</p>
          <h1 className="info-anim mt-1 font-serif text-3xl font-semibold leading-tight md:mt-2 md:text-4xl">{shown.name}</h1>
          <p className="info-anim mt-2 hidden text-sm leading-relaxed opacity-85 md:block">{shown.description}</p>
          <ul className="info-anim mt-3 hidden flex-wrap gap-2 md:flex" aria-label="Taste notes">
            {shown.notes.map((n) => (
              <li key={n} className="rounded-full border border-white/30 px-3 py-1 text-xs">
                {n}
              </li>
            ))}
          </ul>

          {sameUniverse.length > 1 && (
            <div className="info-anim mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Drinks in this flavour universe">
              {sameUniverse.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setProductId(m.id)}
                  aria-pressed={m.id === product.id}
                  className={`rounded-full px-2.5 py-1 text-[11px] transition ${m.id === product.id ? "bg-[color:var(--light)] text-[color:var(--deep)]" : "bg-white/10 hover:bg-white/20"}`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          )}

          <div className="info-anim mt-3 flex items-center justify-between gap-3 md:mt-4">
            <div role="radiogroup" aria-label="Size" className="flex gap-1.5">
              {SIZES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={size === s.id}
                  aria-label={`${s.label}, ${s.ml} ml`}
                  onClick={() => setSize(s.id)}
                  className={`grid h-10 w-10 place-items-center rounded-full border text-sm font-semibold transition ${size === s.id ? "border-transparent bg-[color:var(--light)] text-[color:var(--deep)]" : "border-white/35 hover:border-white"}`}
                >
                  {s.id}
                </button>
              ))}
            </div>
            <p className="font-display text-2xl tracking-wide" aria-label={`Price ${money(price)}`}>
              {money(price)}
            </p>
          </div>
          <div className="info-anim mt-3 flex gap-2 md:mt-4">
            <button
              type="button"
              onClick={() => shop.add(product.id, defaultOptions(product, size))}
              className="flex-1 rounded-full bg-[color:var(--light)] px-5 py-3 text-sm font-semibold text-[color:var(--deep)] transition hover:brightness-105 active:scale-[0.98]"
            >
              Add {product.name.length > 18 ? "to bag" : product.name}
            </button>
            <button
              type="button"
              onClick={() => shop.openCustomizer(product.id)}
              className="rounded-full border border-white/40 px-4 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              Customize
            </button>
          </div>
        </div>

        {/* arrows + thumbnails */}
        <div className="pointer-events-auto absolute right-10 bottom-10 hidden flex-col items-end gap-4 md:flex">
          <div className="flex gap-2" role="group" aria-label="Choose a flavour">
            {FLAVOURS.map((f, i) => (
              <button
                key={f.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ${f.name}`}
                aria-current={i === shownIndex ? "true" : undefined}
                className={`group relative grid h-16 w-14 place-items-center rounded-full transition ${i === shownIndex ? "bg-white/25" : "bg-white/5 hover:bg-white/15"}`}
              >
                <span className="absolute inset-1 rounded-full" style={{ background: f.colors[1], opacity: 0.55 }} />
                <CupArt flavour={f} simple className="relative h-12 w-auto transition group-hover:-translate-y-0.5" />
              </button>
            ))}
          </div>
          <Arrows prev={prev} next={next} />
        </div>
        <div className="pointer-events-auto absolute inset-x-3 top-1/2 flex -translate-y-[160%] justify-between md:hidden">
          <Arrows prev={prev} next={next} split />
        </div>
      </div>
    </section>
  );
}

function Arrows({ prev, next, split }: { prev: () => void; next: () => void; split?: boolean }) {
  const cls =
    "grid h-12 w-12 place-items-center rounded-full border border-white/35 bg-black/10 backdrop-blur transition hover:bg-white/15 active:scale-95";
  return (
    <div className={split ? "contents" : "flex gap-2"}>
      <button type="button" className={cls} onClick={prev} aria-label="Previous flavour">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button type="button" className={cls} onClick={next} aria-label="Next flavour">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </div>
  );
}

function mix(hex: string) {
  // darken a hex colour by ~35% for the vignette edge
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * 0.65);
  const g = Math.round(((n >> 8) & 255) * 0.65);
  const b = Math.round((n & 255) * 0.65);
  return `rgb(${r}, ${g}, ${b})`;
}
