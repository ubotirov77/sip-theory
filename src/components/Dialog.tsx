"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, useReducedMotion } from "@/lib/motion";

/**
 * Accessible modal shell: focus is moved in and trapped, Escape closes,
 * page scroll is locked, focus returns to the opener on close.
 */
export function Dialog({
  open,
  onClose,
  label,
  children,
  side = "center",
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  side?: "center" | "right";
}) {
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const p = panel.current!;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.documentElement.dataset.locked = "1";

    const focusables = () =>
      Array.from(p.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'));
    (focusables()[0] ?? p).focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);

    if (!reduced) {
      gsap.fromTo(backdrop.current, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      gsap.fromTo(
        p,
        side === "right" ? { xPercent: 100 } : { y: 40, opacity: 0, scale: 0.97 },
        side === "right" ? { xPercent: 0, duration: 0.5, ease: "power3.out" } : { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "power3.out" },
      );
    }

    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevOverflow;
      delete document.documentElement.dataset.locked;
      opener?.focus?.();
    };
  }, [open, onClose, reduced, side]);

  if (!open) return null;
  return (
    <div className={`fixed inset-0 z-50 flex ${side === "right" ? "justify-end" : "items-end justify-center md:items-center"}`}>
      <div ref={backdrop} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={
          side === "right"
            ? "relative flex h-full w-full max-w-md flex-col bg-paper text-ink shadow-2xl outline-none"
            : "relative max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-[32px] bg-paper text-ink shadow-2xl outline-none md:max-h-[88vh] md:w-[min(920px,92vw)] md:rounded-[32px]"
        }
      >
        {children}
      </div>
    </div>
  );
}
