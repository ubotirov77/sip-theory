"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Flavour } from "@/data/flavours";

/**
 * Drawn stand-in for the photographic cup render. When `flavour.cupImage`
 * is set (for example a Higgsfield transparent PNG in /public/assets/cups),
 * the real image is used instead. If that file is missing or fails to load,
 * the drawn cup is shown, so the site never shows a broken image.
 */
export function CupArt({
  flavour,
  simple = false,
  className,
  title,
}: {
  flavour: Flavour;
  simple?: boolean;
  className?: string;
  title?: string;
}) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [imgState, setImgState] = useState<{ src?: string; status: "loading" | "ok" | "failed" }>({ status: "loading" });
  const imgStatus = imgState.src === flavour.cupImage ? imgState.status : "loading";
  const imgRef = useRef<HTMLImageElement>(null);

  // An image that finished loading before React hydrated never fires onLoad,
  // so check the element itself once mounted.
  useEffect(() => {
    const img = imgRef.current;
    const src = flavour.cupImage;
    if (!img || !src || !img.complete) return;
    setImgState({ src, status: img.naturalWidth > 0 ? "ok" : "failed" });
  }, [flavour.cupImage]);

  if (flavour.cupImage && imgStatus !== "failed") {
    const src = flavour.cupImage;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        ref={imgRef}
        src={src}
        alt={title ?? `${flavour.name} cup`}
        className={className}
        style={{ objectFit: "contain", opacity: imgStatus === "ok" ? 1 : 0, transition: "opacity .25s" }}
        draggable={false}
        decoding="async"
        onLoad={() => setImgState({ src, status: "ok" })}
        onError={() => setImgState({ src, status: "failed" })}
      />
    );
  }

  const liquidTop = flavour.topping === "foam" ? 150 : 142;
  const layers = flavour.liquid;
  const span = 458 - liquidTop;
  const boundaries = layers.map((_, i) => liquidTop + (span * i) / layers.length);
  const [deep, mid, light] = flavour.colors;

  return (
    <svg
      viewBox="0 0 300 480"
      className={className}
      role="img"
      aria-label={title ?? `${flavour.name} cup`}
      focusable="false"
    >
      <defs>
        <clipPath id={`${id}-in`}>
          <path d="M47 118 L253 118 L219 458 Q218 466 210 466 L90 466 Q82 466 81 458 Z" />
        </clipPath>
        <linearGradient id={`${id}-glass`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.12" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="0.92" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="0.25" stopColor="#000" stopOpacity="0" />
          <stop offset="0.78" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id={`${id}-lid`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={`${id}-cream`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset="1" stopColor={light} />
        </radialGradient>
        <linearGradient id={`${id}-straw`} x1="0" x2="1">
          <stop offset="0" stopColor={mid} />
          <stop offset="0.45" stopColor={light} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        {!simple && (
          <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        )}
        <path id={`${id}-arc`} d="M 122 312 A 28 28 0 1 1 178 312" />
      </defs>

      {/* straw (behind the lid, inside the cup) */}
      <g>
        <rect x="160" y="8" width="20" height="300" rx="5" transform="rotate(8 170 150)" fill={`url(#${id}-straw)`} />
        <rect x="163" y="8" width="4" height="300" rx="2" transform="rotate(8 170 150)" fill="#fff" opacity="0.45" />
      </g>

      {/* liquid layers */}
      <g clipPath={`url(#${id}-in)`}>
        <rect x="0" y="100" width="300" height="380" fill="#ffffff" opacity="0.12" />
        {/* draw the top layer first; each lower layer overlaps from its own boundary down */}
        {layers
          .map((color, i) => ({ color, i, y: boundaries[layers.length - 1 - i] }))
          .reverse()
          .map(({ color, i, y }, order) => {
            const wave = 6 + (i % 2) * 4;
            return (
              <path
                key={i}
                d={`M-20 ${y} Q 40 ${y - wave} 100 ${y} T 220 ${y} T 340 ${y} L 340 490 L -20 490 Z`}
                fill={color}
                filter={!simple && order > 0 ? `url(#${id}-soft)` : undefined}
              />
            );
          })}
        {flavour.topping === "foam" && (
          <path d={`M0 ${liquidTop + 2} Q 75 ${liquidTop - 14} 150 ${liquidTop} T 300 ${liquidTop} L 300 ${liquidTop + 26} L 0 ${liquidTop + 26} Z`} fill="#fffaf4" opacity="0.92" />
        )}
        {/* ice */}
        {[
          [70, 168, 52, -14],
          [128, 182, 58, 9],
          [188, 160, 50, 22],
          [100, 236, 46, -28],
          [170, 226, 48, 14],
        ].map(([x, y, s, r], i) => (
          <g key={i} transform={`rotate(${r} ${x + s / 2} ${y + s / 2})`} opacity={simple ? 0.5 : 0.7}>
            <rect x={x} y={y} width={s} height={s} rx="10" fill="#fff" fillOpacity="0.28" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" />
            <path d={`M${x + 8} ${y + 10} L ${x + s * 0.5} ${y + 7}`} stroke="#fff" strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
        <rect x="0" y="100" width="300" height="380" fill={`url(#${id}-shade)`} />
      </g>

      {/* glass walls */}
      <path
        d="M44 116 L256 116 L221 460 Q219 470 209 470 L91 470 Q81 470 79 460 Z"
        fill={`url(#${id}-glass)`}
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <path d="M60 132 L92 452" stroke="#fff" strokeOpacity="0.7" strokeWidth="7" strokeLinecap="round" />
      <path d="M236 140 L214 420" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />

      {/* condensation */}
      {!simple &&
        Array.from({ length: 26 }).map((_, i) => {
          const t = (i * 0.618) % 1;
          const yy = 150 + ((i * 47) % 290);
          const half = 98 - ((yy - 118) / 340) * 34; // cup narrows toward the bottom
          const xx = 150 - half + 10 + t * (half * 2 - 20);
          const r = 1.6 + ((i * 13) % 5) * 0.6;
          return (
            <g key={i} opacity="0.75">
              <ellipse cx={xx} cy={yy} rx={r} ry={r * 1.35} fill="#fff" fillOpacity="0.35" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.6" />
              <circle cx={xx - r * 0.35} cy={yy - r * 0.45} r={r * 0.3} fill="#fff" />
            </g>
          );
        })}

      {/* brand mark */}
      <g>
        <circle cx="150" cy="318" r="36" fill="#2F6B3A" />
        <circle cx="150" cy="318" r="30" fill="none" stroke="#F4F1E6" strokeWidth="1.4" opacity="0.9" />
        <text x="150" y="328" textAnchor="middle" fontFamily="Fraunces Variable, Georgia, serif" fontSize="26" fontWeight="600" fill="#F4F1E6">
          ST
        </text>
        {!simple && (
          <text fontFamily="Inter Variable, sans-serif" fontSize="6.2" letterSpacing="1.6" fill="#F4F1E6" fontWeight="600">
            <textPath href={`#${id}-arc`} startOffset="50%" textAnchor="middle">
              SIP THEORY
            </textPath>
          </text>
        )}
      </g>

      {/* topping + lid */}
      {flavour.topping === "cream" && (
        <g>
          <path d="M58 118 C 60 78, 100 66, 112 74 C 120 50, 180 48, 190 72 C 206 62, 244 80, 242 118 Z" fill={`url(#${id}-cream)`} />
          <path d="M84 104 C 104 90, 128 98, 150 88 C 172 80, 196 94, 218 100" stroke={mid} strokeOpacity="0.55" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M100 82 C 120 70, 160 66, 186 78" stroke="#fff" strokeOpacity="0.7" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      )}
      {flavour.lid === "dome" ? (
        <g>
          <path d="M38 120 C 40 60, 90 28, 150 28 C 210 28, 260 60, 262 120 Z" fill="#fff" fillOpacity="0.16" stroke="#fff" strokeOpacity="0.75" strokeWidth="2" />
          <path d="M70 92 C 82 62, 110 44, 140 40" stroke="#fff" strokeOpacity="0.8" strokeWidth="5" strokeLinecap="round" fill="none" />
          <rect x="132" y="18" width="36" height="14" rx="6" fill="#fff" fillOpacity="0.4" stroke="#fff" strokeOpacity="0.8" />
          <rect x="32" y="112" width="236" height="16" rx="8" fill={`url(#${id}-lid)`} />
        </g>
      ) : (
        <g>
          <rect x="32" y="102" width="236" height="22" rx="10" fill={`url(#${id}-lid)`} stroke="#fff" strokeOpacity="0.9" />
          <rect x="44" y="96" width="212" height="10" rx="5" fill="#fff" fillOpacity="0.55" />
          <rect x="52" y="108" width="120" height="4" rx="2" fill="#fff" opacity="0.9" />
        </g>
      )}
    </svg>
  );
}
