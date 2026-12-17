"use client";

import { useEffect, useState, type ReactNode } from "react";
import { FLAVOURS } from "@/data/flavours";
import { MENU_BY_ID, type ToppingId } from "@/data/menu";
import { ICE, MILKS, SIZES, SWEETNESS, TOPPINGS, defaultOptions, money, unitPrice, type Options } from "@/lib/pricing";
import { useShop } from "@/store/shop";
import { CupArt } from "./CupArt";
import { Dialog } from "./Dialog";

export function Customizer() {
  const { customizing, closeCustomizer, add, setBagOpen, showInHero } = useShop();
  const item = customizing ? MENU_BY_ID[customizing] : null;
  const [opts, setOpts] = useState<Options | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (item) {
      setOpts(defaultOptions(item));
      setQty(1);
    }
  }, [item]);

  if (!item || !opts) return <Dialog open={false} onClose={closeCustomizer} label="">{null}</Dialog>;
  const flavour = FLAVOURS.find((f) => f.id === item.flavourId)!;
  const unit = unitPrice(item, opts);
  const set = <K extends keyof Options>(k: K, v: Options[K]) => setOpts((o) => (o ? { ...o, [k]: v } : o));
  const toggleTopping = (t: ToppingId) =>
    setOpts((o) => (o ? { ...o, toppings: o.toppings.includes(t) ? o.toppings.filter((x) => x !== t) : [...o.toppings, t] } : o));

  return (
    <Dialog open onClose={closeCustomizer} label={`Customise ${item.name}`}>
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-t-[32px] px-6 pb-6 pt-10 md:rounded-l-[32px] md:rounded-tr-none" style={{ background: `radial-gradient(circle at 50% 40%, ${flavour.colors[1]}, ${flavour.colors[0]})`, color: flavour.colors[2] }}>
          <CupArt flavour={flavour} className="h-48 w-auto drop-shadow-2xl md:h-80" title={`${item.name} cup`} />
          <p className="mt-4 text-[11px] uppercase tracking-[0.35em] opacity-80">{flavour.name}</p>
          <h2 className="mt-1 text-center font-serif text-3xl font-semibold">{item.name}</h2>
          <p className="mt-2 max-w-xs text-center text-sm opacity-85">{item.description}</p>
          <button
            type="button"
            onClick={() => {
              closeCustomizer();
              showInHero(item.id);
            }}
            className="mt-4 text-sm underline underline-offset-4 opacity-90 hover:opacity-100"
          >
            See its flavour world
          </button>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between">
            <p className="text-xs uppercase tracking-[0.3em] text-ink/55">Make it yours</p>
            <button type="button" onClick={closeCustomizer} aria-label="Close" className="-mr-2 -mt-2 grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <Group label="Size">
            {SIZES.map((s) => (
              <Chip key={s.id} selected={opts.size === s.id} onClick={() => set("size", s.id)} radio>
                {s.label} <span className="opacity-60">{s.ml} ml{s.delta ? ` · +${money(s.delta)}` : ""}</span>
              </Chip>
            ))}
          </Group>

          {item.milk && (
            <Group label="Milk">
              {MILKS.map((m) => (
                <Chip key={m.id} selected={opts.milk === m.id} onClick={() => set("milk", m.id)} radio>
                  {m.label}
                  {m.delta ? <span className="opacity-60"> · +{money(m.delta)}</span> : null}
                </Chip>
              ))}
            </Group>
          )}

          <Group label="Ice">
            {ICE.map((i) => (
              <Chip key={i.id} selected={opts.ice === i.id} onClick={() => set("ice", i.id)} radio>
                {i.label}
              </Chip>
            ))}
          </Group>

          <Group label="Sweetness">
            {SWEETNESS.map((s) => (
              <Chip key={s} selected={opts.sweetness === s} onClick={() => set("sweetness", s)} radio>
                {s}%
              </Chip>
            ))}
          </Group>

          <Group label="Toppings" multi>
            {item.toppings.map((t) => (
              <Chip key={t} selected={opts.toppings.includes(t)} onClick={() => toggleTopping(t)}>
                {TOPPINGS[t].label} <span className="opacity-60">+{money(TOPPINGS[t].price)}</span>
              </Chip>
            ))}
          </Group>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-ink/20" role="group" aria-label="Quantity">
              <button type="button" className="grid h-12 w-12 place-items-center text-xl disabled:opacity-30" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
                −
              </button>
              <span className="w-8 text-center font-semibold" aria-live="polite">
                {qty}
              </span>
              <button type="button" className="grid h-12 w-12 place-items-center text-xl disabled:opacity-30" onClick={() => setQty((q) => Math.min(10, q + 1))} disabled={qty >= 10} aria-label="Increase quantity">
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                add(item.id, opts, qty);
                closeCustomizer();
                setBagOpen(true);
              }}
              className="flex flex-1 items-center justify-between rounded-full bg-ink px-6 py-3.5 font-semibold text-paper transition hover:bg-ink/85"
            >
              <span>Add to bag</span>
              <span>{money(unit * qty)}</span>
            </button>
          </div>
          <p className="mt-3 text-xs text-ink/50">Demo pricing. {money(unit)} each.</p>
        </div>
      </div>
    </Dialog>
  );
}

function Group({ label, children, multi }: { label: string; children: ReactNode; multi?: boolean }) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-2.5 text-sm font-semibold">
        {label}
        {multi && <span className="ml-2 font-normal text-ink/50">choose any</span>}
      </legend>
      <div className="flex flex-wrap gap-2" role={multi ? "group" : "radiogroup"} aria-label={label}>
        {children}
      </div>
    </fieldset>
  );
}

function Chip({ selected, onClick, children, radio }: { selected: boolean; onClick: () => void; children: ReactNode; radio?: boolean }) {
  return (
    <button
      type="button"
      role={radio ? "radio" : "checkbox"}
      aria-checked={selected}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm transition ${selected ? "border-ink bg-ink text-paper" : "border-ink/15 hover:border-ink/60"}`}
    >
      {children}
    </button>
  );
}
