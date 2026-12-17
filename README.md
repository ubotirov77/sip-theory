# SIP THEORY — "Every Sip, A Different World"

A fictional premium beverage concept site. Prices are for demonstration only and the checkout takes no payment and sends no order.

Built with Next.js 15, React 19, Tailwind CSS, GSAP and Lenis.

## Screenshots

**Hero**: each flavour has its own world, with a floating cup, an oversized flavour word and ingredients in depth layers.

![Hero: Strawberry Crush flavour world](docs/screenshots/hero.png)

**Menu**: every drink, filtered by category, with "See its world" and "Customise".

![Menu: Pick your world](docs/screenshots/menu.png)

## Install and run

Requires Node.js 18.18 or newer (tested with Node 22).

```bash
git clone <repo-url> sip-theory
cd sip-theory
npm install
npm run dev          # http://localhost:3000
```

The cup images are already in `public/assets/cups/`. To download them again from Higgsfield, run `npm run fetch-cups`, then `node scripts/trim-cups.mjs` to crop their transparent margins.

Production build:

```bash
npm run build
npm start            # http://localhost:3000
```

Type check only:

```bash
npm run typecheck
```

## What is in it

- **Intro**: a short logo reveal, shown once per browser session. You can skip it with the "Skip intro" button or Escape.
- **Hero**: six flavour worlds, each with a floating cup, oversized flavour word, ingredients in three depth layers, size picker, price, add to bag and customise. You can move between flavours by:
  - dragging with the mouse or swiping on touch, with vertical page scroll kept;
  - the keyboard ← → keys while the hero is on screen;
  - the arrows or thumbnails.

  Navigation wraps in a circle. Every change runs one master GSAP timeline with a direction-aware reveal. A request that arrives mid-transition is queued, never overlapped.
- **Menu**: coffee, matcha, frappés and fruit refreshers. "See its world" takes you back to the hero in that drink's flavour theme.
- **Customiser**: size, milk (milk drinks only), ice, sweetness, toppings and quantity, with live demo pricing.
- **Bag**: kept in `localStorage`. You can change quantity, remove lines and see the subtotal, then go through a demo checkout.
- **Ingredients editorial, brand story, newsletter (demo only) and footer.**
- **Accessibility**:
  - skip link and labelled controls;
  - dialogs with focus trap, Escape to close and focus returned on close;
  - `prefers-reduced-motion` swaps motion for fades and turns off smooth scroll, parallax and floating.
- **Mobile**: fewer particles, no pointer parallax, and swipe left or right while the page still scrolls up and down.

## Where things live

| File | What it holds |
| --- | --- |
| `src/data/flavours.ts` | The six flavours (names, colours, copy, ingredients), motion settings and particle slots |
| `src/data/menu.ts` | Menu items and base prices |
| `src/lib/pricing.ts` | Sizes, milks, ice, sweetness, toppings and the price formula |
| `src/components/Hero.tsx` | The hero and its master transition timeline |
| `src/components/CupArt.tsx`, `IngredientArt.tsx` | Cup and ingredient images, with code-drawn SVG stand-ins when an image is missing |
| `scripts/fetch-cups.mjs`, `scripts/trim-cups.mjs` | Download the cup renders and crop their transparent margins |

## Higgsfield images

The cup renders for all six flavours were made in Higgsfield (Dec 17, 2026) and are in your Higgsfield library. The site is already set up to use them. To put them in place, run this once on your computer:

```bash
npm run fetch-cups
```

It downloads the six PNGs into `public/assets/cups/`. If it can't, download them from your Higgsfield library and save them under these names:

| Flavour | File |
| --- | --- |
| Matcha Ritual | `public/assets/cups/matcha.png` |
| Caramel Cloud | `public/assets/cups/caramel.png` |
| Strawberry Crush | `public/assets/cups/strawberry.png` |
| Tropical Escape | `public/assets/cups/mango.png` |
| Berry Dream | `public/assets/cups/berry.png` |
| Midnight Mocha | `public/assets/cups/mocha.png` |

Then run `node scripts/trim-cups.mjs` once to crop the empty transparent margin around each cup, so it fills its box. Restart `npm run dev` after adding them. If a file is missing, the site shows the drawn SVG cup for that flavour instead of a broken image.

The ingredients are still drawn in SVG. To use real images for them too, put transparent PNG/WebP files in `public/assets/ingredients/` and add them per flavour in `src/data/flavours.ts`, for example `ingredientImages: { matchaLeaf: "/assets/ingredients/matcha-leaf.webp" }`.

Prompt used for the cups (one per flavour; swap the drink description):

> Premium transparent plastic iced drink cup, front three-quarter view, centred, [drink: e.g. layered matcha latte with milk and ice], visible ice cubes and liquid layers, condensation droplets, clear dome lid with straw, small round green "ST" logo, studio product photography, soft rim light, isolated on a fully transparent background, no text other than the logo, no shadow on the background.

Prompt used for the ingredients (one per ingredient):

> Single [ingredient: e.g. fresh matcha leaf] floating, studio product photography, crisp detail, soft light, isolated on a fully transparent background, no shadow, no text.
