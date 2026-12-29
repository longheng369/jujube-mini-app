"use client";

import { type FormEvent, useRef, useState } from "react";
import type { StaffMember } from "../db";
import { type ExpenseItem, type ExpenseKind, expenseKinds, formatAmount, products } from "../expense";
import NumberKeypad from "../number-keypad";
import { actionButton, primaryButton } from "../staff-form";
import ExpenseConfirmation from "./expense-confirmation";
import ExpenseSummary, { ExpenseRates } from "./expense-summary";

type ItemEntry = { kind: ExpenseKind; weight: string };

export default function ExpenseDraft({ member }: { member: StaffMember }) {
  const editor = useRef<HTMLFormElement>(null);
  const [items, setItems] = useState<ExpenseItem[]>([]);
  const [reviewing, setReviewing] = useState(false);
  const [entryOpen, setEntryOpen] = useState(false);
  const [newItem, setNewItem] = useState<ItemEntry>({ kind: "small", weight: "" });
  const [editing, setEditing] = useState<(ItemEntry & { index: number }) | null>(null);
  const [invalidWeight, setInvalidWeight] = useState(false);
  const { kind, weight } = editing ?? newItem;

  function changeEntry(change: Partial<ItemEntry>) {
    if (editing) setEditing({ ...editing, ...change });
    else setNewItem({ ...newItem, ...change });
    setInvalidWeight(false);
  }

  function editItem(index: number, item: ExpenseItem) {
    if (editing?.index !== index) {
      setEditing({ index, kind: item.kind, weight: String(item.grams / 1000) });
      setInvalidWeight(false);
    }
    editor.current?.querySelector("output")?.focus({ preventScroll: true });
    editor.current?.scrollIntoView({ block: "start" });
  }

  function stopEditing() {
    setEditing(null);
    setInvalidWeight(false);
  }

  function applyEntry() {
    const grams = Math.round(Number(weight) * 1000);
    if (grams < 1 || grams > 1_000_000_000) {
      setInvalidWeight(true);
      return false;
    }

    if (editing) {
      setItems((previous) => previous.map((item, index) => (
        index === editing.index ? { kind, grams, rate: item.kind === kind ? item.rate : products[kind].rate } : item
      )));
      setEditing(null);
    } else {
      setItems((previous) => [...previous, { kind, grams, rate: products[kind].rate }]);
      setNewItem({ kind, weight: "" });
    }
    setInvalidWeight(false);
    return true;
  }

  function submitItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyEntry();
    event.currentTarget.querySelector("output")?.focus({ preventScroll: true });
  }

  function openReview() {
    if ((editing || weight) && !applyEntry()) return;
    setReviewing(true);
  }

  return (
    <section className="flex flex-1 flex-col gap-4" aria-labelledby="expense-title">
      <h2 id="expense-title" className="text-lg">គិតលុយ</h2>
      {entryOpen ? (
        <form ref={editor} id="expense-item-editor" onSubmit={submitItem} className="grid scroll-mt-16 gap-3 border border-foreground/25 p-3 text-sm">
          {editing && <h3 className="font-semibold">កែប្រែធាតុ</h3>}
          <fieldset className="grid min-w-0 grid-cols-2 gap-2">
            <legend className="mb-2">ប្រភេទ</legend>
            {expenseKinds.map((product) => (
              <button
                key={product}
                type="button"
                aria-pressed={kind === product}
                className="min-h-11 touch-manipulation cursor-pointer border border-foreground/25 px-2 py-2 hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-brand aria-pressed:border-brand aria-pressed:bg-brand/10 aria-pressed:font-semibold"
                onClick={() => changeEntry({ kind: product })}
              >
                {products[product].label}
              </button>
            ))}
          </fieldset>
          <NumberKeypad
            label="ទម្ងន់ (kg)"
            value={weight}
            onChange={(value) => changeEntry({ weight: value })}
            maxLength={11}
            decimal
            invalid={invalidWeight}
            describedBy={invalidWeight ? "expense-weight-error" : undefined}
          />
          {invalidWeight && (
            <p id="expense-weight-error" role="alert" className="text-red-700 dark:text-red-400">
              សូមបញ្ចូលទម្ងន់ពី 0.001 ដល់ 1,000,000 kg (អាចបញ្ចូលទសភាគបានដល់ 3 ខ្ទង់)។
            </p>
          )}
          <div className={editing ? "grid grid-cols-2 gap-2" : "grid"}>
            {editing && (
              <button type="button" className="min-h-11 touch-manipulation cursor-pointer border border-foreground/25 px-3 hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-brand" onClick={stopEditing}>
                បោះបង់
              </button>
            )}
            <button type="submit" className={`${primaryButton} touch-manipulation`} disabled={!weight}>
              {editing ? "រក្សាទុកការកែប្រែ" : "បន្ថែម"}
            </button>
          </div>
          <span role="status" className="sr-only">ចំនួនធាតុ៖ {items.length}</span>
        </form>
      ) : (
        <button type="button" className={primaryButton} onClick={() => setEntryOpen(true)}>
          <span aria-hidden="true" className="mr-2">+</span> បន្ថែម
        </button>
      )}
      {items.length > 0 ? (
        <ul className="grid gap-3">
          {items.map((item, index) => (
            <li key={index}>
              <button
                type="button"
                aria-expanded={editing?.index === index}
                aria-controls="expense-item-editor"
                className="flex min-h-11 w-full touch-manipulation cursor-pointer items-center gap-3 border border-foreground/25 px-3 py-2 text-left text-sm hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-brand aria-expanded:border-brand aria-expanded:bg-brand/5"
                onClick={() => editItem(index, item)}
              >
                <span className="min-w-0 wrap-anywhere">{products[item.kind].label}</span>
                <span className="ml-auto whitespace-nowrap font-sans tabular-nums">{formatAmount(item.grams / 1000)} kg</span>
                <span className="shrink-0 text-brand dark:text-blue-400">កែប្រែ</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-foreground/70">មិនទាន់មានធាតុទេ។</p>
      )}

      <div className="mt-auto space-y-3 pt-4">
        <ExpenseRates />
        <div className="bg-foreground/5 px-3 py-3">
          <ExpenseSummary items={items} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className={`${actionButton} bg-red-700 focus-visible:outline-red-700`}
            disabled={items.length === 0 && !weight}
            onClick={() => {
              setItems([]);
              setNewItem({ kind: newItem.kind, weight: "" });
              stopEditing();
            }}
          >
            កំណត់ឡើងវិញ
          </button>
          <button type="button" className={primaryButton} aria-haspopup="dialog" disabled={items.length === 0 && !weight} onClick={openReview}>
            រក្សាទុក
          </button>
        </div>
      </div>

      {reviewing && (
        <ExpenseConfirmation
          member={member}
          items={items}
          onBack={() => setReviewing(false)}
          onSaved={() => {
            setItems([]);
            setNewItem({ kind: newItem.kind, weight: "" });
            stopEditing();
            setEntryOpen(false);
          }}
        />
      )}
    </section>
  );
}
