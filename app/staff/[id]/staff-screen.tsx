"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "../../pwa-link";
import { useParams } from "next/navigation";
import { db } from "../db";
import StaffForm, { primaryButton } from "../staff-form";
import ExpenseDraft from "./expense-draft";
import StaffExpenses from "./staff-expenses";

const secondaryButton = "inline-flex min-h-10 items-center justify-center border border-foreground/25 px-3 py-2 text-sm hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-brand";

export default function RoutedStaffScreen({ expense = false }: { expense?: boolean }) {
  const { id } = useParams<{ id: string }>();
  return <StaffScreen id={id} expense={expense} />;
}

export function StaffScreen({ id, expense = false }: { id: string; expense?: boolean }) {
  const staffId = Number(id);
  const member = useLiveQuery(async () => {
    if (!Number.isSafeInteger(staffId) || staffId < 1 || String(staffId) !== id) return null;

    try {
      return (await db.staff.get(staffId)) ?? null;
    } catch {
      return false;
    }
  }, [id, staffId]);

  return (
    <main lang="km" className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-5 px-4 py-5 font-khmer sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <Link href={expense && member ? `/staff/${member.id}` : "/staff"} className={secondaryButton}>
          ត្រឡប់ក្រោយ
        </Link>
        {member && !expense && <StaffForm member={member} className={`${secondaryButton} cursor-pointer`} />}
      </div>

      {member === undefined && <p role="status">កំពុងផ្ទុក…</p>}
      {member === null && <p>រកមិនឃើញកម្មករនេះទេ។</p>}
      {member === false && <p role="alert">មិនអាចបើកព័ត៌មានកម្មករបានទេ។</p>}
      {member && (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-sans">
            <h1 className="text-lg font-medium wrap-anywhere">{member.name}</h1>
            <span className="ml-auto text-sm wrap-anywhere tabular-nums" dir="ltr">{member.phone}</span>
          </div>
          {expense ? (
            <ExpenseDraft key={member.id} member={member} />
          ) : (
            <>
              <Link href={`/staff/${member.id}/expense`} className={`${primaryButton} grid place-items-center`}>
                គិតលុយ
              </Link>
              <StaffExpenses key={member.id} staffId={member.id} />
            </>
          )}
        </>
      )}
    </main>
  );
}
