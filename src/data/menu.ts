export type Category = "coffee" | "matcha" | "frappe" | "refresher";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "coffee", label: "Coffee" },
  { id: "matcha", label: "Matcha" },
  { id: "frappe", label: "Frappés" },
  { id: "refresher", label: "Fruit refreshers" },
];

export type ToppingId = "coldFoam" | "extraShot" | "whip" | "caramelDrizzle" | "boba" | "fruitBits" | "cocoaDust";

export type MenuItem = {
  id: string;
  name: string;
  category: Category;
  flavourId: string;
  basePrice: number;
  description: string;
  /** whether milk options are relevant */
  milk: boolean;
  toppings: ToppingId[];
};

export const MENU: MenuItem[] = [
  // Coffee
  {
    id: "caramel-cloud-latte",
    name: "Caramel Cloud Latte",
    category: "coffee",
    flavourId: "caramel",
    basePrice: 5.6,
    description: "Espresso, house caramel and milk under whipped cream.",
    milk: true,
    toppings: ["extraShot", "whip", "caramelDrizzle", "coldFoam"],
  },
  {
    id: "midnight-mocha",
    name: "Midnight Mocha",
    category: "coffee",
    flavourId: "mocha",
    basePrice: 5.8,
    description: "Double espresso, melted dark chocolate, cocoa dust.",
    milk: true,
    toppings: ["extraShot", "whip", "cocoaDust", "coldFoam"],
  },
  {
    id: "cold-brew-noir",
    name: "Cold Brew Noir",
    category: "coffee",
    flavourId: "mocha",
    basePrice: 4.6,
    description: "Slow-steeped cold brew with a cocoa-nib finish.",
    milk: false,
    toppings: ["coldFoam", "extraShot"],
  },
  {
    id: "salted-caramel-espresso",
    name: "Salted Caramel Espresso",
    category: "coffee",
    flavourId: "caramel",
    basePrice: 5.2,
    description: "Iced espresso shaken with salted caramel.",
    milk: true,
    toppings: ["extraShot", "caramelDrizzle", "coldFoam"],
  },
  // Matcha
  {
    id: "matcha-ritual",
    name: "Matcha Ritual",
    category: "matcha",
    flavourId: "matcha",
    basePrice: 5.9,
    description: "Whisked matcha poured over cold milk and ice.",
    milk: true,
    toppings: ["coldFoam", "boba", "whip"],
  },
  {
    id: "strawberry-matcha",
    name: "Strawberry Matcha",
    category: "matcha",
    flavourId: "strawberry",
    basePrice: 6.3,
    description: "Crushed strawberry, milk and a matcha float.",
    milk: true,
    toppings: ["coldFoam", "fruitBits", "boba"],
  },
  {
    id: "lavender-matcha",
    name: "Lavender Haze Matcha",
    category: "matcha",
    flavourId: "berry",
    basePrice: 6.2,
    description: "Matcha over lavender milk with a blueberry swirl.",
    milk: true,
    toppings: ["coldFoam", "boba", "fruitBits"],
  },
  // Frappés
  {
    id: "caramel-cloud-frappe",
    name: "Caramel Cloud Frappé",
    category: "frappe",
    flavourId: "caramel",
    basePrice: 6.4,
    description: "Blended caramel coffee, whip and drizzle.",
    milk: true,
    toppings: ["whip", "caramelDrizzle", "extraShot"],
  },
  {
    id: "midnight-mocha-frappe",
    name: "Midnight Mocha Frappé",
    category: "frappe",
    flavourId: "mocha",
    basePrice: 6.5,
    description: "Blended dark chocolate and espresso with cream.",
    milk: true,
    toppings: ["whip", "cocoaDust", "extraShot"],
  },
  {
    id: "matcha-frappe",
    name: "Matcha Ritual Frappé",
    category: "frappe",
    flavourId: "matcha",
    basePrice: 6.4,
    description: "Matcha blended with milk and ice.",
    milk: true,
    toppings: ["whip", "boba"],
  },
  {
    id: "strawberry-crush-frappe",
    name: "Strawberry Crush Frappé",
    category: "frappe",
    flavourId: "strawberry",
    basePrice: 6.2,
    description: "Strawberries blended with cream and ice.",
    milk: true,
    toppings: ["whip", "fruitBits"],
  },
  // Refreshers
  {
    id: "strawberry-crush",
    name: "Strawberry Crush",
    category: "refresher",
    flavourId: "strawberry",
    basePrice: 5.4,
    description: "Crushed strawberry with a pink milk float.",
    milk: true,
    toppings: ["fruitBits", "boba", "coldFoam"],
  },
  {
    id: "tropical-escape",
    name: "Tropical Escape",
    category: "refresher",
    flavourId: "mango",
    basePrice: 5.2,
    description: "Mango and passion fruit shaken with ice.",
    milk: false,
    toppings: ["fruitBits", "boba"],
  },
  {
    id: "berry-dream",
    name: "Berry Dream",
    category: "refresher",
    flavourId: "berry",
    basePrice: 5.6,
    description: "Blueberry and lavender under a violet float.",
    milk: true,
    toppings: ["fruitBits", "boba", "coldFoam"],
  },
  {
    id: "mango-passion-cooler",
    name: "Mango Passion Cooler",
    category: "refresher",
    flavourId: "mango",
    basePrice: 5.0,
    description: "Passion fruit and mango over sparkling ice.",
    milk: false,
    toppings: ["fruitBits", "boba"],
  },
];

export const MENU_BY_ID = Object.fromEntries(MENU.map((m) => [m.id, m])) as Record<string, MenuItem>;
