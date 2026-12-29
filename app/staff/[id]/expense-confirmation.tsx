"use client";

import Link from "../../pwa-link";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { adjustSpent, db, type StaffMember } from "../db";
import { expenseSpent, type Expense, type ExpenseItem, summarizeExpense } from "../expense";
import NumberKeypad from "../number-keypad";
import { actionButton, primaryButton } from "../staff-form";
import ExpenseSummary, { ExpenseRates } from "./expense-summary";

type Props = {
  member: StaffMember;
  items: ExpenseItem[];
  onBack: () => void;
  onSaved: () => void;
};

const sealShape = "polygon(50% 8%, 65% 2%, 75% 16%, 92% 21%, 92% 39%, 100% 50%, 92% 61%, 92% 79%, 75% 84%, 65% 98%, 50% 92%, 35% 98%, 25% 84%, 8% 79%, 8% 61%, 0 50%, 8% 39%, 8% 21%, 25% 16%, 35% 2%)";

export default function ExpenseConfirmation({ member, items, onBack, onSaved }: Props) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const saving = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [deposit, setDeposit] = useState("");
  const { total } = summarizeExpense(items);
  const depositAmount = Number(deposit);
  const depositInvalid = deposit !== "" && (depositAmount < 1 || depositAmount > total);

  useEffect(() => {
    const screen = dialog.current;
    screen?.showModal();
    return () => screen?.close();
  }, []);

  useEffect(() => {
    title.current?.focus();
  }, [saved]);

  function closeReview() {
    dialog.current?.close();
    onBack();
  }

  async function saveExpense(status: Expense["status"], deposit = 0) {
    if (saving.current || items.length === 0) return;

    saving.current = true;
    setIsSaving(true);
    setFailed(false);
    try {
      await db.transaction("rw", db.staff, db.expenses, db.totals, async () => {
        if (!(await db.staff.get(member.id))) throw new Error("Staff member no longer exists");
        const expense = { staffId: member.id, items, deposit, status };
        await db.expenses.add(expense);
        await adjustSpent(expenseSpent(expense));
      });
      setSaved(true);
      onSaved();
    } catch {
      setFailed(true);
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }

  function saveDeposit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (deposit && !depositInvalid) {
      void saveExpense("pending", depositAmount);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-background font-khmer text-foreground"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving.current && !saved) closeReview();
      }}
    >
      <div className="grid min-h-full place-items-center px-5 py-8">
        {saved ? (
          <div className="grid justify-items-center gap-5 text-center">
            <span aria-hidden="true" className="relative grid size-12 place-items-center bg-green-600 text-green-600 dark:bg-green-400 dark:text-green-400" style={{ clipPath: sealShape }}>
              <span className="absolute inset-[5px] bg-background" style={{ clipPath: sealShape }} />
              <span className="relative mb-1 h-3 w-5 -rotate-45 border-b-[3px] border-l-[3px] border-current" />
            </span>
            <h2 ref={title} id={titleId} tabIndex={-1} className="text-2xl focus:outline-none">
              រួចរាល់
            </h2>
            <Link href="/staff" replace onNavigate={closeReview} className={`${primaryButton} inline-grid place-items-center`}>
              ត្រឡប់ទៅកាន់បញ្ជីកម្មករ
            </Link>
          </div>
        ) : (
          <div className="w-full max-w-sm space-y-5">
            <h2 ref={title} id={titleId} tabIndex={-1} className="mb-8 text-center text-2xl focus:outline-none">
              បញ្ជាក់ប្រតិបត្តិការ
            </h2>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 font-sans">
              <p className="min-w-0 text-base font-bold wrap-anywhere">{member.name}</p>
              <p className="ml-auto min-w-0 text-sm wrap-anywhere tabular-nums" dir="ltr">{member.phone}</p>
            </div>
            <ExpenseRates />
            <ExpenseSummary items={items} />
            <div className="grid gap-2 border-t border-foreground/20 pt-4">
              {failed && <p role="alert" className="text-sm text-red-700 dark:text-red-400">មិនអាចរក្សាទុកបាន។ សូមព្យាយាមម្តងទៀត។</p>}
              <button type="button" className={primaryButton} disabled={isSaving} onClick={() => void saveExpense("pending")}>
                រក្សាទុក
              </button>
              <button type="button" className={`${actionButton} bg-green-700 focus-visible:outline-green-700`} disabled={isSaving} onClick={() => void saveExpense("paid")}>
                បង់ប្រាក់
              </button>
              <button
                type="button"
                className={`${actionButton} bg-indigo-600 focus-visible:outline-indigo-600`}
                aria-expanded={depositOpen}
                disabled={isSaving || total === 0}
                onClick={() => setDepositOpen(!depositOpen)}
              >
                ប្រាក់កក់
              </button>
              {depositOpen && (
                <form className="grid gap-2 py-1 text-sm" onSubmit={saveDeposit}>
                  <NumberKeypad
                    label="ចំនួនប្រាក់កក់ (៛)"
                    value={deposit}
                    onChange={setDeposit}
                    maxLength={String(total).length}
                    disabled={isSaving}
                    invalid={depositInvalid}
                    describedBy={depositInvalid ? "expense-deposit-error" : undefined}
                  />
                  {depositInvalid && (
                    <p id="expense-deposit-error" role="alert" className="text-red-700 dark:text-red-400">
                      សូមបញ្ចូលប្រាក់កក់ចាប់ពី 1 ៛ ដល់ចំនួនសរុប។
                    </p>
                  )}
                  <button type="submit" className={primaryButton} disabled={isSaving || !deposit || depositInvalid}>រក្សាទុកប្រាក់កក់</button>
                </form>
              )}
              <button type="button" className={`${actionButton} bg-red-700 focus-visible:outline-red-700`} disabled={isSaving} onClick={closeReview}>
                ថយក្រោយ
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
