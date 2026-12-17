"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useReducedMotion } from "@/lib/motion";

const SEEN_KEY = "sip-theory-intro-seen";

/** Short, skippable logo reveal. Shown once per browser session. */
export function Intro() {
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(SEEN_KEY)) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  useEffect(() => {
    if (!show || !ref.current) return;
    const root = ref.current;
    const done = () => {
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      setShow(false);
    };
    const ctx = gsap.context(() => {
      const t = gsap.timeline({ onComplete: done });
      if (reduced) {
        t.from(".intro-logo", { opacity: 0, duration: 0.4 }).to(root, { opacity: 0, duration: 0.4, delay: 0.6 });
      } else {
        t.from(".intro-mark", { scale: 0, rotation: -120, duration: 0.8, ease: "back.out(1.7)" })
          .from(".intro-char", { yPercent: 110, duration: 0.7, stagger: 0.04, ease: "power4.out" }, "-=0.35")
          .from(".intro-tag", { opacity: 0, y: 12, duration: 0.5 }, "-=0.2")
          .to(".intro-inner", { scale: 0.92, opacity: 0, duration: 0.5, ease: "power2.in" }, "+=0.6")
          .to(root, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.8, ease: "power4.inOut" }, "-=0.15");
      }
      tl.current = t;
    }, root);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && tl.current?.progress(1);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      ctx.revert();
    };
  }, [show, reduced]);

  if (!show) return null;
  const word = "SIP THEORY";
  return (
    <div ref={ref} className="fixed inset-0 z-[100] grid place-items-center bg-[#14110f] text-[#F4F1E6]" style={{ clipPath: "inset(0% 0% 0% 0%)" }} role="dialog" aria-label="Intro">
      <div className="intro-inner intro-logo flex flex-col items-center gap-5">
        <div className="intro-mark grid h-20 w-20 place-items-center rounded-full bg-brand font-serif text-3xl font-semibold ring-2 ring-[#F4F1E6]/70 ring-offset-4 ring-offset-[#14110f]">ST</div>
        <h2 className="flex overflow-hidden font-display text-6xl tracking-wide md:text-8xl" aria-label={word}>
          {word.split("").map((c, i) => (
            <span key={i} className="intro-char inline-block" aria-hidden>
              {c === " " ? " " : c}
            </span>
          ))}
        </h2>
        <p className="intro-tag font-serif text-lg italic opacity-80">Every sip, a different world.</p>
      </div>
      <button type="button" onClick={() => tl.current?.progress(1)} className="absolute bottom-8 right-8 rounded-full border border-white/30 px-5 py-2 text-sm hover:bg-white/10" autoFocus>
        Skip intro
      </button>
    </div>
  );
}
