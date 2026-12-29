"use client";

import Dexie from "dexie";
import { useLiveQuery } from "dexie-react-hooks";
import Link from "../../pwa-link";
import { useState } from "react";
import { db, type StaffMember } from "../db";
import type { Expense } from "../expense";
import { actionButton, primaryButton } from "../staff-form";
import ExpenseSummary from "./expense-summary";
import TransactionConfirmation, { type TransactionAction } from "./transaction-confirmation";

const paidPageSize = 20;

export default function StaffExpenses({ staffId }: { staffId: number }) {
  const [paidLimit, setPaidLimit] = useState(paidPageSize);
  const expenses = useLiveQuery(async () => {
    try {
      return await db.transaction("r", db.expenses, async () => {
        const byStaffAndStatus = (status: Expense["status"]) => db.expenses
          .where("[staffId+status+id]")
          .between([staffId, status, Dexie.minKey], [staffId, status, Dexie.maxKey])
          .reverse();
        const pending = await byStaffAndStatus("pending").toArray();
        const paid = await byStaffAndStatus("paid").limit(paidLimit + 1).toArray();
        return { pending, paid };
      });
    } catch {
      return null;
    }
  }, [staffId, paidLimit]);

  if (expenses === undefined) return <p role="status">កំពុងផ្ទុក…</p>;
  if (!expenses) return <p role="alert">មិនអាចបើកប្រតិបត្តិការបានទេ។</p>;

  const { pending, paid } = expenses;

  return (
    <>
      <section aria-labelledby="pending-expense-title" className="grid gap-3">
        <h2 id="pending-expense-title" className="text-lg">ប្រតិបត្តិការមិនទាន់រួចរាល់</h2>
        {pending.length === 0 && <p className="text-sm text-foreground/70">មិនមានប្រតិបត្តិការមិនទាន់រួចរាល់ទេ។</p>}
        {pending.map((expense) => <PendingExpense key={expense.id} expense={expense} />)}
      </section>
      <section aria-labelledby="paid-expense-title" className="grid gap-3">
        <h2 id="paid-expense-title" className="text-lg">ប្រតិបត្តិការរួចរាល់</h2>
        {paid.length === 0 && <p className="text-sm text-foreground/70">មិនទាន់មានប្រតិបត្តិការរួចរាល់ទេ។</p>}
        {paid.slice(0, paidLimit).map((expense) => (
          <article key={expense.id} className="border border-foreground/25 p-3">
            <ExpenseSummary items={expense.items} deposit={expense.deposit} paid />
          </article>
        ))}
        {paid.length > paidLimit && (
          <button type="button" className={primaryButton} onClick={() => setPaidLimit((limit) => limit + paidPageSize)}>
            បង្ហាញប្រតិបត្តិការបន្ថែម
          </button>
        )}
      </section>
    </>
  );
}

export function PendingExpense({ expense, member }: { expense: Expense; member?: StaffMember }) {
  const [confirmation, setConfirmation] = useState<{ action: TransactionAction; expense: Expense } | null>(null);

  function confirm(action: TransactionAction) {
    setConfirmation({ action, expense });
  }

  return (
    <article className="space-y-3 border border-foreground/25 p-3">
      {member && (
        <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 font-sans">
          <h3 className="min-w-0 font-bold wrap-anywhere">
            <Link href={`/staff/${member.id}`} className="hover:underline focus-visible:outline-2 focus-visible:outline-brand">
              {member.name}
            </Link>
          </h3>
          <p className="ml-auto min-w-0 text-sm wrap-anywhere tabular-nums" dir="ltr">{member.phone}</p>
        </header>
      )}
      <ExpenseSummary items={expense.items} deposit={expense.deposit} />
      {expense.deposit > 0 && <p className="w-fit rounded-full bg-brand px-3 py-1 text-sm text-white">បានកក់</p>}
      <div className="grid gap-2">
        <button type="button" className={`${actionButton} bg-green-700 focus-visible:outline-green-700`} aria-haspopup="dialog" onClick={() => confirm("pay")}>
          បង់ប្រាក់
        </button>
        <button type="button" className={primaryButton} aria-haspopup="dialog" onClick={() => confirm("deposit")}>
          ប្រាក់កក់
        </button>
        {expense.deposit === 0 && (
          <button type="button" className={`${actionButton} bg-red-700 focus-visible:outline-red-700`} aria-haspopup="dialog" onClick={() => confirm("discard")}>
            បោះបង់
          </button>
        )}
      </div>
      {confirmation && (
        <TransactionConfirmation {...confirmation} onClose={() => setConfirmation(null)} />
      )}
    </article>
  );
}
