"use client";

import { useEffect, useState } from "react";
import { FLAVOURS } from "@/data/flavours";
import { MENU_BY_ID } from "@/data/menu";
import { describeOptions, money } from "@/lib/pricing";
import { useShop } from "@/store/shop";
import { CupArt } from "./CupArt";
import { Dialog } from "./Dialog";

type Step = "bag" | "checkout" | "done";

export function Bag() {
  const { bagOpen, setBagOpen, lines, setQty, remove, subtotal, count, clear } = useShop();
  const [step, setStep] = useState<Step>("bag");
  const [ref, setRef] = useState("");
  const [name, setName] = useState("");
  const [pickup, setPickup] = useState("asap");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!bagOpen) {
      setStep("bag");
      setError("");
    }
  }, [bagOpen]);

  const close = () => setBagOpen(false);
  const service = Math.round(subtotal * 0.05 * 100) / 100;
  const total = Math.round((subtotal + service) * 100) / 100;

  return (
    <Dialog open={bagOpen} onClose={close} label="Your bag" side="right">
      <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
        <h2 className="font-display text-3xl uppercase">
          {step === "checkout" ? "Checkout" : step === "done" ? "Thank you" : "Your bag"}
          {step === "bag" && <span className="ml-2 text-lg text-ink/50">({count})</span>}
        </h2>
        <button type="button" onClick={close} aria-label="Close bag" className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {step === "done" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-brand text-2xl text-paper" aria-hidden>
            ✓
          </span>
          <p className="font-serif text-2xl font-semibold">Demo order {ref}</p>
          <p className="text-ink/70">
            This is a demonstration checkout. No payment was taken and no real order was sent to any store.
          </p>
          <button type="button" onClick={close} className="mt-4 rounded-full bg-ink px-6 py-3 font-semibold text-paper">
            Back to the worlds
          </button>
        </div>
      ) : lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <p className="font-serif text-2xl">Your bag is empty.</p>
          <p className="text-ink/60">Swipe through the flavour worlds or open the menu to add a drink.</p>
          <a href="#menu" onClick={close} className="mt-3 rounded-full bg-ink px-6 py-3 font-semibold text-paper">
            Browse the menu
          </a>
        </div>
      ) : step === "bag" ? (
        <>
          <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
            {lines.map((l) => {
              const item = MENU_BY_ID[l.itemId];
              const f = FLAVOURS.find((x) => x.id === item.flavourId)!;
              return (
                <li key={l.key} className="flex gap-4 py-5">
                  <div className="relative grid h-24 w-16 shrink-0 place-items-center">
                    <span className="absolute h-14 w-14 rounded-full" style={{ background: f.colors[1] }} aria-hidden />
                    <CupArt flavour={f} simple className="relative h-full w-auto" title={item.name} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between gap-3">
                      <p className="font-semibold">{item.name}</p>
                      <p className="font-semibold">{money(l.unit * l.qty)}</p>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink/60">{describeOptions(item, l.options)}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-ink/15" role="group" aria-label={`Quantity of ${item.name}`}>
                        <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => setQty(l.key, l.qty - 1)} aria-label={`Decrease ${item.name}`}>
                          −
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{l.qty}</span>
                        <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => setQty(l.key, l.qty + 1)} aria-label={`Increase ${item.name}`}>
                          +
                        </button>
                      </div>
                      <button type="button" onClick={() => remove(l.key)} className="text-sm text-ink/60 underline underline-offset-4 hover:text-ink">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-ink/10 px-6 py-5">
            <div className="flex justify-between text-lg">
              <span>Subtotal</span>
              <span className="font-semibold">{money(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-ink/50">Demo prices. Nothing is charged.</p>
            <button type="button" onClick={() => setStep("checkout")} className="mt-4 w-full rounded-full bg-ink py-3.5 font-semibold text-paper hover:bg-ink/85">
              Continue to demo checkout
            </button>
          </div>
        </>
      ) : (
        <form
          className="flex flex-1 flex-col overflow-y-auto px-6 py-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) {
              setError("Please add a name for the pickup.");
              return;
            }
            setRef(`#ST-${Math.floor(1000 + Math.random() * 9000)}`);
            clear();
            setStep("done");
          }}
          noValidate
        >
          <div className="rounded-2xl bg-[#efe8dc] p-4 text-sm">
            <strong>Demonstration only.</strong> This checkout takes no payment and sends no order. It shows how the flow would feel.
          </div>
          <label className="mt-6 block text-sm font-semibold" htmlFor="pickup-name">
            Name for pickup
          </label>
          <input
            id="pickup-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            className="mt-2 w-full rounded-2xl border border-ink/20 bg-white px-4 py-3 outline-none focus:border-ink"
            autoComplete="off"
            aria-invalid={!!error}
            aria-describedby={error ? "pickup-error" : undefined}
          />
          {error && (
            <p id="pickup-error" className="mt-2 text-sm text-[#B72C50]">
              {error}
            </p>
          )}
          <label className="mt-5 block text-sm font-semibold" htmlFor="pickup-time">
            Pickup time
          </label>
          <select id="pickup-time" value={pickup} onChange={(e) => setPickup(e.target.value)} className="mt-2 w-full rounded-2xl border border-ink/20 bg-white px-4 py-3 outline-none focus:border-ink">
            <option value="asap">As soon as possible</option>
            <option value="15">In 15 minutes</option>
            <option value="30">In 30 minutes</option>
            <option value="60">In 1 hour</option>
          </select>
          <div className="mt-auto space-y-2 pt-8 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink/60">
              <span>Demo service fee (5%)</span>
              <span>{money(service)}</span>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-3 text-lg font-semibold">
              <span>Total</span>
              <span>{money(total)}</span>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <button type="button" onClick={() => setStep("bag")} className="rounded-full border border-ink/20 px-5 py-3.5 font-semibold">
              Back
            </button>
            <button type="submit" className="flex-1 rounded-full bg-ink py-3.5 font-semibold text-paper hover:bg-ink/85">
              Place demo order
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
