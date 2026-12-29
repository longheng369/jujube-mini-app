"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { PendingExpense } from "./staff/[id]/staff-expenses";
import { db } from "./staff/db";
import { formatAmount } from "./staff/expense";

export default function Home() {
  const dashboard = useLiveQuery(async () => {
    try {
      return await db.transaction("r", db.staff, db.expenses, db.totals, async () => {
        const pending = await db.expenses.where("status").equals("pending").reverse().toArray();
        const staffIds = [...new Set(pending.map(({ staffId }) => staffId))];
        const members = await db.staff.bulkGet(staffIds);
        const staff = new Map(members.map((member, index) => [staffIds[index], member]));
        const spent = (await db.totals.get("spent"))?.amount ?? 0;
        return { staff, spent, pending };
      });
    } catch {
      return null;
    }
  });

  return (
    <main lang="km" className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-5 px-4 py-5 font-khmer sm:px-6">
      <h1 className="text-xl">ផ្ទាំងគ្រប់គ្រង</h1>
      <div className="grid gap-3 bg-red-600 px-4 py-3 text-white">
        <p className="text-lg">ចំណាយ</p>
        <p aria-live="polite" className="w-fit min-w-0 text-3xl wrap-anywhere tabular-nums">
          {dashboard ? `${formatAmount(dashboard.spent)} ៛` : "—"}
        </p>
      </div>
      <section aria-labelledby="dashboard-pending-title" className="grid gap-4">
        <h2 id="dashboard-pending-title" className="text-lg">ប្រតិបត្តិការមិនទាន់រួចរាល់</h2>
        {dashboard === undefined && <p role="status">កំពុងផ្ទុក…</p>}
        {dashboard === null && <p role="alert">មិនអាចបើកប្រតិបត្តិការបានទេ។</p>}
        {dashboard?.pending.length === 0 && <p className="text-sm text-foreground/70">មិនមានប្រតិបត្តិការមិនទាន់រួចរាល់ទេ។</p>}
        {dashboard?.pending.map((expense) => (
          <PendingExpense key={expense.id} expense={expense} member={dashboard.staff.get(expense.staffId)} />
        ))}
      </section>
    </main>
  );
}
