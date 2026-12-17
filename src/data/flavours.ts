/**
 * Central beverage metadata: names, colours, liquid layers, ingredients,
 * asset paths and per-flavour animation settings.
 *
 * Assets: every flavour can point `cupImage` / `ingredientImages` at real
 * transparent PNG/WebP files in /public/assets. While those are missing the
 * site draws the cup and ingredients as SVG (see CupArt / IngredientArt).
 */

export type IngredientKind =
  | "matchaLeaf"
  | "matchaPowder"
  | "milkSplash"
  | "ice"
  | "coffeeBean"
  | "caramelCube"
  | "creamSwirl"
  | "ribbon"
  | "strawberry"
  | "strawberryLeaf"
  | "pinkSplash"
  | "mango"
  | "passionFruit"
  | "tropicalLeaf"
  | "droplet"
  | "blueberry"
  | "lavender"
  | "petal"
  | "chocolate"
  | "cocoa";

export type Flavour = {
  id: string;
  name: string;
  word: string;
  /** [deep, mid, light] */
  colors: [string, string, string];
  accent: string;
  tagline: string;
  description: string;
  notes: string[];
  ingredients: IngredientKind[];
  /** colours of liquid layers from bottom to top */
  liquid: string[];
  lid: "flat" | "dome";
  topping?: "cream" | "foam";
  /** id of the menu item shown in the hero for this flavour */
  signatureProductId: string;
  /** Optional real assets (e.g. Higgsfield renders). Leave undefined to use the SVG art. */
  cupImage?: string;
  ingredientImages?: Partial<Record<IngredientKind, string>>;
  /** colour used to tint ribbons / droplets / splashes */
  ribbonColor: string;
};

export const FLAVOURS: Flavour[] = [
  {
    id: "matcha",
    cupImage: "/assets/cups/matcha.png",
    name: "Matcha Ritual",
    word: "MATCHA",
    colors: ["#294D32", "#8EA85D", "#E3EBCB"],
    accent: "#B9CF85",
    tagline: "Stone-ground calm over cold milk.",
    description:
      "Whisked ceremonial-style matcha poured slowly over chilled milk and ice, so it settles into a soft green-on-white gradient.",
    notes: ["Grassy", "Creamy", "Clean finish"],
    ingredients: ["matchaLeaf", "matchaPowder", "milkSplash", "ice"],
    liquid: ["#F4F1E6", "#DCE5C0", "#8EA85D", "#5E7D3A"],
    lid: "flat",
    signatureProductId: "matcha-ritual",
    ribbonColor: "#7E9B4B",
  },
  {
    id: "caramel",
    cupImage: "/assets/cups/caramel.png",
    name: "Caramel Cloud",
    word: "CARAMEL",
    colors: ["#57321D", "#BC8246", "#EED4AD"],
    accent: "#E3A562",
    tagline: "Slow-cooked caramel under a cloud of cream.",
    description:
      "Espresso folded into house caramel and milk, finished with a whipped cream crown and a glossy caramel ribbon.",
    notes: ["Toasty", "Buttery", "Rich"],
    ingredients: ["coffeeBean", "caramelCube", "creamSwirl", "ribbon"],
    liquid: ["#6B3B1C", "#A2672F", "#D4A06A", "#EED4AD"],
    lid: "dome",
    topping: "cream",
    signatureProductId: "caramel-cloud-latte",
    ribbonColor: "#C47B32",
  },
  {
    id: "strawberry",
    cupImage: "/assets/cups/strawberry.png",
    name: "Strawberry Crush",
    word: "STRAWBERRY",
    colors: ["#B72C50", "#F19CB3", "#FFE3E9"],
    accent: "#FF6F91",
    tagline: "Crushed berries, pink and bright.",
    description:
      "A layer of crushed strawberry at the base, topped with chilled milk that blushes pink as you stir.",
    notes: ["Juicy", "Sweet", "Silky"],
    ingredients: ["strawberry", "strawberryLeaf", "pinkSplash", "ice"],
    liquid: ["#B72C50", "#E3607F", "#F5B3C4", "#FFE3E9"],
    lid: "flat",
    topping: "foam",
    signatureProductId: "strawberry-crush",
    ribbonColor: "#E0506F",
  },
  {
    id: "mango",
    cupImage: "/assets/cups/mango.png",
    name: "Tropical Escape",
    word: "MANGO",
    colors: ["#E98B13", "#FFC443", "#FFF0AF"],
    accent: "#FFB21F",
    tagline: "Golden mango and passion fruit, shaken cold.",
    description:
      "Ripe mango and tangy passion fruit shaken with ice into a bright golden refresher.",
    notes: ["Tropical", "Tangy", "Sunny"],
    ingredients: ["mango", "passionFruit", "tropicalLeaf", "droplet"],
    liquid: ["#E98B13", "#F7A823", "#FFC443", "#FFE07A"],
    lid: "flat",
    signatureProductId: "tropical-escape",
    ribbonColor: "#F7A823",
  },
  {
    id: "berry",
    cupImage: "/assets/cups/berry.png",
    name: "Berry Dream",
    word: "BERRY",
    colors: ["#514079", "#A28ACB", "#E5D9FA"],
    accent: "#B79CF0",
    tagline: "Blueberry and lavender, dusk in a cup.",
    description:
      "Blueberry and a hint of lavender layered under a soft violet milk float, scattered with petals.",
    notes: ["Floral", "Jammy", "Smooth"],
    ingredients: ["blueberry", "lavender", "petal", "droplet"],
    liquid: ["#3E2C63", "#6A54A0", "#A28ACB", "#E5D9FA"],
    lid: "flat",
    topping: "foam",
    signatureProductId: "berry-dream",
    ribbonColor: "#7A62B3",
  },
  {
    id: "mocha",
    cupImage: "/assets/cups/mocha.png",
    name: "Midnight Mocha",
    word: "MOCHA",
    colors: ["#251710", "#62402D", "#B08B70"],
    accent: "#C9A27F",
    tagline: "Dark chocolate and espresso after dark.",
    description:
      "Double espresso and melted dark chocolate over milk, crowned with cream and a dusting of cocoa.",
    notes: ["Bittersweet", "Velvety", "Deep"],
    ingredients: ["chocolate", "cocoa", "coffeeBean", "ribbon"],
    liquid: ["#2A1810", "#4A2E1F", "#7A5238", "#B08B70"],
    lid: "dome",
    topping: "cream",
    signatureProductId: "midnight-mocha",
    ribbonColor: "#3B2216",
  },
];

/** Animation settings shared by the hero. */
export const HERO_MOTION = {
  transitionDuration: 1.05,
  swipeThreshold: 70,
  parallaxStrength: [10, 22, 40], // px per depth layer (back, mid, front)
  float: { y: 14, rotation: 6, minDuration: 2.6, maxDuration: 4.4 },
  mobileParticleLimit: 7,
};

export type ParticleSlot = {
  x: number; // % of hero width (centre of particle)
  y: number; // % of hero height
  size: number; // px at desktop scale
  rot: number;
  depth: 0 | 1 | 2; // 0 = background, 1 = mid-ground, 2 = foreground
};

/**
 * Hand-placed slots. The same composition grid is used for every flavour,
 * each flavour fills it with its own ingredients so the layouts feel related
 * but never identical (see particlesFor).
 */
const SLOTS: ParticleSlot[] = [
  // background (small, soft)
  { x: 14, y: 20, size: 54, rot: -20, depth: 0 },
  { x: 84, y: 16, size: 48, rot: 25, depth: 0 },
  { x: 72, y: 70, size: 44, rot: 10, depth: 0 },
  { x: 24, y: 76, size: 50, rot: 35, depth: 0 },
  { x: 52, y: 10, size: 38, rot: -8, depth: 0 },
  // mid-ground (around the cup)
  { x: 31, y: 36, size: 86, rot: 18, depth: 1 },
  { x: 69, y: 33, size: 92, rot: -24, depth: 1 },
  { x: 35, y: 64, size: 78, rot: -12, depth: 1 },
  { x: 66, y: 60, size: 84, rot: 30, depth: 1 },
  // foreground (large, close)
  { x: 8, y: 52, size: 140, rot: -30, depth: 2 },
  { x: 92, y: 46, size: 128, rot: 22, depth: 2 },
  { x: 80, y: 88, size: 112, rot: -16, depth: 2 },
  { x: 18, y: 90, size: 104, rot: 40, depth: 2 },
];

export type Particle = ParticleSlot & { kind: IngredientKind; key: string };

export function particlesFor(flavour: Flavour, index: number): Particle[] {
  const kinds = flavour.ingredients;
  return SLOTS.map((slot, i) => {
    const kind = kinds[(i + index) % kinds.length];
    const jitter = ((i * 37 + index * 53) % 9) - 4; // deterministic -4..4
    return {
      ...slot,
      x: slot.x + jitter * 0.6,
      y: slot.y - jitter * 0.5,
      rot: slot.rot + jitter * 6,
      kind,
      key: `${flavour.id}-${i}`,
    };
  });
}

export const INGREDIENT_LABELS: Record<IngredientKind, string> = {
  matchaLeaf: "Green tea leaf",
  matchaPowder: "Matcha powder",
  milkSplash: "Milk",
  ice: "Ice",
  coffeeBean: "Coffee bean",
  caramelCube: "Caramel",
  creamSwirl: "Cream",
  ribbon: "Ribbon",
  strawberry: "Strawberry",
  strawberryLeaf: "Strawberry leaf",
  pinkSplash: "Pink cream",
  mango: "Mango",
  passionFruit: "Passion fruit",
  tropicalLeaf: "Tropical leaf",
  droplet: "Juice",
  blueberry: "Blueberry",
  lavender: "Lavender",
  petal: "Petal",
  chocolate: "Chocolate",
  cocoa: "Cocoa",
};
