"use client";

import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { adjustSpent, db } from "../db";
import { expenseSpent, type Expense, summarizeExpense } from "../expense";
import { actionButton, inputClass, primaryButton } from "../staff-form";
import ExpenseSummary from "./expense-summary";

const actions = {
  pay: { title: "បញ្ជាក់ការបង់ប្រាក់", button: `${actionButton} bg-green-700 focus-visible:outline-green-700` },
  deposit: { title: "បញ្ជាក់ប្រាក់កក់", button: primaryButton },
  discard: { title: "បញ្ជាក់ការបោះបង់", button: `${actionButton} bg-red-700 focus-visible:outline-red-700` },
};

export type TransactionAction = keyof typeof actions;

export default function TransactionConfirmation({ action, expense, onClose }: {
  action: TransactionAction;
  expense: Expense;
  onClose: () => void;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const saving = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<"changed" | "failed" | null>(null);
  const { total } = summarizeExpense(expense.items);

  useEffect(() => {
    const screen = dialog.current;
    screen?.showModal();
    return () => screen?.close();
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current || error === "changed") return;

    const rawDeposit = new FormData(event.currentTarget).get("deposit");
    const deposit = typeof rawDeposit === "string" && rawDeposit !== "" ? Number(rawDeposit) : NaN;
    if (action === "deposit" && (!Number.isSafeInteger(deposit) || deposit < 0 || deposit > total)) return;

    saving.current = true;
    setIsSaving(true);
    setError(null);
    try {
      const updated = await db.transaction("rw", db.expenses, db.totals, async () => {
        const current = await db.expenses.get(expense.id);
        if (current?.status !== "pending" || current.deposit !== expense.deposit) return false;

        if (action === "pay") {
          await db.expenses.update(current.id, { status: "paid" });
          await adjustSpent(expenseSpent({ ...current, status: "paid" }) - current.deposit);
        } else if (action === "deposit") {
          await db.expenses.update(current.id, { deposit });
          await adjustSpent(deposit - current.deposit);
        } else {
          if (current.deposit > 0) return false;
          await db.expenses.delete(current.id);
        }
        return true;
      });
      if (updated) close();
      else setError("changed");
    } catch {
      setError("failed");
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-sm overflow-y-auto border border-foreground/20 bg-background p-5 font-khmer text-foreground shadow-xl backdrop:bg-black/45"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving.current) close();
      }}
    >
      <h3 id={titleId} className="mb-4 text-xl">{actions[action].title}</h3>
      <ExpenseSummary items={expense.items} deposit={expense.deposit} />
      <form onSubmit={confirm} className="mt-4 grid gap-4 border-t border-foreground/20 pt-4 text-sm">
        {action === "deposit" && (
          <label className="grid gap-2">
            ប្រាក់កក់សរុប (៛)
            <input name="deposit" type="number" inputMode="numeric" min="0" max={total} defaultValue={expense.deposit || ""} required className={inputClass} />
          </label>
        )}
        {error && (
          <p role="alert" className="text-red-700 dark:text-red-400">
            {error === "changed"
              ? "ប្រតិបត្តិការបានផ្លាស់ប្តូរ។ សូមបិទ ហើយបើកម្ដងទៀត។"
              : "មិនអាចរក្សាទុកការផ្លាស់ប្តូរបានទេ។ សូមព្យាយាមម្ដងទៀត។"}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="min-h-11 cursor-pointer border border-foreground/25 px-3 hover:bg-foreground/5" disabled={isSaving} onClick={close}>
            ថយក្រោយ
          </button>
          <button type="submit" className={actions[action].button} disabled={isSaving || error === "changed"}>
            បញ្ជាក់
          </button>
        </div>
      </form>
    </dialog>
  );
}
