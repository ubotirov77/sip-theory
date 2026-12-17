"use client";

import { useId } from "react";
import type { Flavour, IngredientKind } from "@/data/flavours";
import { INGREDIENT_LABELS } from "@/data/flavours";

/**
 * Vector stand-ins for the isolated ingredient renders. If a flavour lists a
 * real image for this ingredient in `ingredientImages`, that image is used.
 */
export function IngredientArt({
  kind,
  flavour,
  className,
  decorative = true,
}: {
  kind: IngredientKind;
  flavour: Flavour;
  className?: string;
  decorative?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const img = flavour.ingredientImages?.[kind];
  const a11y = decorative ? { "aria-hidden": true as const } : { role: "img", "aria-label": INGREDIENT_LABELS[kind] };

  if (img) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img} alt={decorative ? "" : INGREDIENT_LABELS[kind]} className={className} draggable={false} />;
  }

  const [deep, mid, light] = flavour.colors;
  const g = (name: string) => `${id}-${name}`;

  return (
    <svg viewBox="0 0 100 100" className={className} {...a11y} focusable="false">
      <defs>
        <radialGradient id={g("shine")} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g("leaf")} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#9BC46A" />
          <stop offset="1" stopColor="#2F5F2E" />
        </linearGradient>
        <linearGradient id={g("ribbon")} x1="0" x2="1">
          <stop offset="0" stopColor={flavour.ribbonColor} />
          <stop offset="0.5" stopColor={light} />
          <stop offset="1" stopColor={flavour.ribbonColor} />
        </linearGradient>
      </defs>
      {render()}
    </svg>
  );

  function render() {
    switch (kind) {
      case "matchaLeaf":
      case "strawberryLeaf":
        return (
          <g>
            <path d="M12 82 C 18 40, 50 14, 90 12 C 86 50, 60 84, 12 82 Z" fill={`url(#${g("leaf")})`} />
            <path d="M14 80 C 40 60, 62 40, 86 16" stroke="#E8F3D0" strokeOpacity="0.7" strokeWidth="2" fill="none" />
            {[0.3, 0.5, 0.7].map((t) => (
              <path key={t} d={`M${14 + 72 * t} ${80 - 64 * t} l ${-12 + t * 4} ${-4}`} stroke="#E8F3D0" strokeOpacity="0.45" strokeWidth="1.2" />
            ))}
          </g>
        );
      case "tropicalLeaf":
        return (
          <g>
            <path d="M50 96 C 46 70, 48 40, 52 6" stroke="#2D5A2A" strokeWidth="3" fill="none" />
            {Array.from({ length: 6 }).map((_, i) => {
              const y = 18 + i * 13;
              return (
                <g key={i}>
                  <path d={`M51 ${y} C 30 ${y - 6}, 12 ${y + 4}, 6 ${y + 14} C 22 ${y + 14}, 40 ${y + 10}, 51 ${y + 4} Z`} fill={`url(#${g("leaf")})`} />
                  <path d={`M51 ${y} C 72 ${y - 6}, 90 ${y + 4}, 96 ${y + 14} C 80 ${y + 14}, 62 ${y + 10}, 51 ${y + 4} Z`} fill={`url(#${g("leaf")})`} />
                </g>
              );
            })}
          </g>
        );
      case "matchaPowder":
      case "cocoa": {
        const c = kind === "matchaPowder" ? "#8DB255" : "#6B4330";
        const hi = kind === "matchaPowder" ? "#C4DC8E" : "#9A6B50";
        return (
          <g>
            <defs>
              <radialGradient id={g("dust")} cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor={c} stopOpacity="0.95" />
                <stop offset="0.55" stopColor={c} stopOpacity="0.55" />
                <stop offset="1" stopColor={c} stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="50" cy="52" rx="46" ry="34" fill={`url(#${g("dust")})`} />
            {[
              [34, 44, 16],
              [56, 38, 18],
              [66, 56, 14],
              [42, 60, 15],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={c} opacity="0.9" />
            ))}
            <circle cx="50" cy="40" r="9" fill={hi} opacity="0.6" />
            {Array.from({ length: 40 }).map((_, i) => {
              const ang = i * 2.39996;
              const r = 26 + Math.sqrt(i / 40) * 22;
              return <circle key={i} cx={50 + Math.cos(ang) * r} cy={50 + Math.sin(ang) * r * 0.72} r={1.2 + (i % 3) * 0.7} fill={c} opacity={0.75} />;
            })}
          </g>
        );
      }
      case "milkSplash":
      case "pinkSplash":
      case "creamSwirl": {
        const c = kind === "pinkSplash" ? "#F8B9C8" : kind === "creamSwirl" ? "#FFF6E8" : "#FBFAF5";
        return (
          <g>
            <path
              d="M20 70 C 6 60, 14 38, 30 40 C 28 20, 52 10, 62 26 C 74 12, 96 28, 84 46 C 98 54, 90 78, 72 74 C 68 90, 40 92, 36 78 C 26 86, 12 80, 20 70 Z"
              fill={c}
            />
            <circle cx="88" cy="24" r="5" fill={c} />
            <circle cx="10" cy="34" r="3.5" fill={c} />
            <circle cx="62" cy="94" r="3" fill={c} />
            <path d="M34 50 C 44 38, 60 40, 66 50" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.9" />
            {kind === "creamSwirl" && <path d="M30 64 C 46 56, 62 70, 76 60" stroke={mid} strokeOpacity="0.35" strokeWidth="3" fill="none" />}
          </g>
        );
      }
      case "ice":
        return (
          <g>
            <rect x="16" y="16" width="68" height="68" rx="14" fill="#E8F6FF" fillOpacity="0.45" stroke="#fff" strokeWidth="2" strokeOpacity="0.9" transform="rotate(12 50 50)" />
            <rect x="26" y="26" width="48" height="48" rx="10" fill="#fff" fillOpacity="0.18" transform="rotate(12 50 50)" />
            <path d="M28 30 L 56 24" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            <circle cx="66" cy="66" r="4" fill="#fff" opacity="0.7" />
          </g>
        );
      case "coffeeBean":
        return (
          <g transform="rotate(-25 50 50)">
            <ellipse cx="50" cy="50" rx="28" ry="38" fill="#4B2A18" />
            <ellipse cx="50" cy="50" rx="28" ry="38" fill={`url(#${g("shine")})`} />
            <path d="M50 14 C 38 34, 62 62, 50 86" stroke="#21110A" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
        );
      case "caramelCube":
        return (
          <g>
            <path d="M22 34 L 54 20 L 82 34 L 50 48 Z" fill="#F2B866" />
            <path d="M22 34 L 50 48 L 50 84 L 22 70 Z" fill="#C47B32" />
            <path d="M50 48 L 82 34 L 82 70 L 50 84 Z" fill="#A86226" />
            <path d="M30 34 L 54 24" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" strokeLinecap="round" />
            <path d="M60 52 C 62 64, 66 70, 64 80" stroke="#E7A04E" strokeWidth="3" fill="none" />
          </g>
        );
      case "ribbon":
      case "droplet":
        if (kind === "droplet") {
          const c = flavour.ribbonColor;
          return (
            <g>
              <path d="M50 8 C 64 34, 80 50, 80 66 C 80 84, 66 94, 50 94 C 34 94, 20 84, 20 66 C 20 50, 36 34, 50 8 Z" fill={c} opacity="0.92" />
              <path d="M50 8 C 64 34, 80 50, 80 66 C 80 84, 66 94, 50 94 C 34 94, 20 84, 20 66 C 20 50, 36 34, 50 8 Z" fill={`url(#${g("shine")})`} />
              <ellipse cx="38" cy="62" rx="5" ry="9" fill="#fff" opacity="0.6" />
            </g>
          );
        }
        return (
          <g>
            <path d="M6 64 C 24 30, 40 84, 58 50 C 72 24, 86 40, 96 22" stroke={`url(#${g("ribbon")})`} strokeWidth="14" strokeLinecap="round" fill="none" />
            <path d="M8 60 C 24 30, 40 80, 58 46" stroke="#fff" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="30" cy="84" r="4" fill={flavour.ribbonColor} />
          </g>
        );
      case "strawberry":
        return (
          <g>
            <path d="M50 92 C 22 80, 12 48, 22 30 C 32 18, 68 18, 78 30 C 88 48, 78 80, 50 92 Z" fill="#D7263D" />
            <path d="M50 92 C 22 80, 12 48, 22 30 C 32 18, 68 18, 78 30 C 88 48, 78 80, 50 92 Z" fill={`url(#${g("shine")})`} />
            {Array.from({ length: 16 }).map((_, i) => (
              <ellipse key={i} cx={28 + (i % 4) * 14 + (Math.floor(i / 4) % 2) * 6} cy={36 + Math.floor(i / 4) * 12} rx="1.6" ry="2.4" fill="#FFE08A" />
            ))}
            <path d="M30 24 L 40 10 L 46 22 L 56 8 L 58 22 L 72 14 L 66 28 Z" fill="#3E7D33" />
          </g>
        );
      case "mango":
        return (
          <g>
            <path d="M16 70 C 10 40, 40 14, 70 18 C 90 22, 92 50, 76 70 C 60 88, 24 92, 16 70 Z" fill="#FFB21F" />
            <path d="M16 70 C 10 40, 40 14, 70 18 C 90 22, 92 50, 76 70 C 60 88, 24 92, 16 70 Z" fill={`url(#${g("shine")})`} />
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={28 + c * 16} y={34 + r * 14} width="12" height="10" rx="2" fill="#FFD25E" opacity="0.8" />),
            )}
          </g>
        );
      case "passionFruit":
        return (
          <g>
            <circle cx="50" cy="50" r="40" fill="#5B2A4A" />
            <circle cx="50" cy="50" r="33" fill="#F2C230" />
            {Array.from({ length: 22 }).map((_, i) => {
              const a = i * 2.4;
              const r = 6 + (i % 5) * 5;
              return (
                <g key={i}>
                  <ellipse cx={50 + Math.cos(a) * r} cy={50 + Math.sin(a) * r} rx="3.6" ry="3" fill="#F9DC6B" />
                  <circle cx={50 + Math.cos(a) * r} cy={50 + Math.sin(a) * r} r="1.6" fill="#2A1A10" />
                </g>
              );
            })}
            <circle cx="50" cy="50" r="40" fill={`url(#${g("shine")})`} />
          </g>
        );
      case "blueberry":
        return (
          <g>
            <circle cx="50" cy="52" r="34" fill="#3B3F8F" />
            <circle cx="50" cy="52" r="34" fill="#6E79C9" opacity="0.35" />
            <circle cx="50" cy="52" r="34" fill={`url(#${g("shine")})`} />
            <path d="M42 24 L 50 32 L 58 24 L 54 34 L 46 34 Z" fill="#232659" />
          </g>
        );
      case "lavender":
        return (
          <g>
            <path d="M50 96 C 50 70, 48 46, 52 12" stroke="#5E7A4C" strokeWidth="3" fill="none" />
            {Array.from({ length: 11 }).map((_, i) => (
              <ellipse key={i} cx={50 + (i % 2 ? 6 : -6)} cy={14 + i * 5.5} rx="5" ry="4" fill={i % 3 ? "#8C6FC6" : "#B49AE6"} />
            ))}
          </g>
        );
      case "petal":
        return (
          <g>
            <path d="M50 92 C 20 70, 18 30, 50 8 C 82 30, 80 70, 50 92 Z" fill={mid} />
            <path d="M50 92 C 20 70, 18 30, 50 8 C 82 30, 80 70, 50 92 Z" fill={light} opacity="0.45" />
            <path d="M50 88 C 46 60, 48 36, 50 14" stroke={deep} strokeOpacity="0.4" strokeWidth="1.5" fill="none" />
          </g>
        );
      case "chocolate":
        return (
          <g>
            <path d="M14 36 L 58 18 L 88 40 L 80 72 L 34 86 L 12 62 Z" fill="#3B2216" />
            <path d="M14 36 L 58 18 L 88 40 L 46 54 Z" fill="#5A3624" />
            <path d="M46 54 L 88 40 L 80 72 L 34 86 Z" fill="#2A170E" />
            <path d="M22 38 L 56 24" stroke="#fff" strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
    }
  }
}
