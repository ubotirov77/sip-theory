import type { MenuItem, ToppingId } from "@/data/menu";

export type Size = "S" | "M" | "L";
export type Milk = "whole" | "oat" | "almond" | "skim" | "none";
export type Ice = "none" | "light" | "regular" | "extra";

export const SIZES: { id: Size; label: string; ml: number; delta: number }[] = [
  { id: "S", label: "Small", ml: 355, delta: 0 },
  { id: "M", label: "Medium", ml: 473, delta: 0.6 },
  { id: "L", label: "Large", ml: 591, delta: 1.1 },
];

export const MILKS: { id: Milk; label: string; delta: number }[] = [
  { id: "whole", label: "Whole", delta: 0 },
  { id: "skim", label: "Skim", delta: 0 },
  { id: "oat", label: "Oat", delta: 0.5 },
  { id: "almond", label: "Almond", delta: 0.5 },
  { id: "none", label: "No milk", delta: 0 },
];

export const ICE: { id: Ice; label: string }[] = [
  { id: "none", label: "No ice" },
  { id: "light", label: "Light" },
  { id: "regular", label: "Regular" },
  { id: "extra", label: "Extra" },
];

export const SWEETNESS = [0, 25, 50, 75, 100] as const;
export type Sweetness = (typeof SWEETNESS)[number];

export const TOPPINGS: Record<ToppingId, { label: string; price: number }> = {
  coldFoam: { label: "Cold foam", price: 0.8 },
  extraShot: { label: "Extra shot", price: 0.9 },
  whip: { label: "Whipped cream", price: 0.5 },
  caramelDrizzle: { label: "Caramel drizzle", price: 0.4 },
  boba: { label: "Boba pearls", price: 0.7 },
  fruitBits: { label: "Fruit bits", price: 0.6 },
  cocoaDust: { label: "Cocoa dust", price: 0.3 },
};

export type Options = {
  size: Size;
  milk: Milk;
  ice: Ice;
  sweetness: Sweetness;
  toppings: ToppingId[];
};

export function defaultOptions(item: MenuItem, size: Size = "M"): Options {
  return { size, milk: item.milk ? "whole" : "none", ice: "regular", sweetness: 50, toppings: [] };
}

export function unitPrice(item: MenuItem, o: Options): number {
  const size = SIZES.find((s) => s.id === o.size)?.delta ?? 0;
  const milk = item.milk ? MILKS.find((m) => m.id === o.milk)?.delta ?? 0 : 0;
  const tops = o.toppings.reduce((sum, t) => sum + (TOPPINGS[t]?.price ?? 0), 0);
  return round(item.basePrice + size + milk + tops);
}

export function round(n: number) {
  return Math.round(n * 100) / 100;
}

export function money(n: number) {
  return `$${n.toFixed(2)}`;
}

export function optionsKey(itemId: string, o: Options) {
  return [itemId, o.size, o.milk, o.ice, o.sweetness, [...o.toppings].sort().join("+")].join("|");
}

export function describeOptions(item: MenuItem, o: Options) {
  const parts: string[] = [SIZES.find((s) => s.id === o.size)?.label ?? o.size];
  if (item.milk) parts.push(`${MILKS.find((m) => m.id === o.milk)?.label} milk`);
  parts.push(ICE.find((i) => i.id === o.ice)?.label + (o.ice === "none" ? "" : " ice"));
  parts.push(`${o.sweetness}% sweet`);
  o.toppings.forEach((t) => parts.push(TOPPINGS[t].label));
  return parts.join(" · ");
}
