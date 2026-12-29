"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "../pwa-link";
import { db } from "./db";
import StaffForm, { primaryButton } from "./staff-form";

export default function StaffPage() {
  const staff = useLiveQuery(async () => {
    try {
      return await db.staff.toArray();
    } catch {
      return null;
    }
  });

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-4 font-sans sm:px-6 sm:py-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 id="staff-heading" lang="km" className="font-khmer text-lg leading-relaxed sm:text-xl">
          បញ្ជីឈ្មោះកម្មករ
        </h1>
        <StaffForm className={`${primaryButton} font-khmer sm:px-6 sm:text-base`} />
      </div>

      {staff === undefined && (
        <p role="status" lang="km" className="font-khmer text-sm">កំពុងផ្ទុក…</p>
      )}
      {staff === null && (
        <p role="alert" lang="km" className="font-khmer text-sm">មិនអាចបើកបញ្ជីកម្មករបានទេ។</p>
      )}
      {staff?.length === 0 && (
        <p lang="km" className="font-khmer text-sm">មិនទាន់មានកម្មករទេ។</p>
      )}
      {staff && staff.length > 0 && (
        <ul aria-labelledby="staff-heading" className="grid gap-4">
          {staff.map((member) => (
            <li key={member.id}>
              <Link
                href={`/staff/${member.id}`}
                className="flex min-h-10 w-full cursor-pointer flex-wrap items-center justify-between gap-x-3 gap-y-1 border border-foreground/25 px-3 py-2 text-left text-sm hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-base"
              >
                <span className="min-w-0 wrap-anywhere">{member.name}</span>
                <span className="ml-auto min-w-0 text-right wrap-anywhere tabular-nums" dir="ltr">{member.phone}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
