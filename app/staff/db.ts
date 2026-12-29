import Dexie, { type EntityTable } from "dexie";
import { expenseSpent, type Expense } from "./expense";

export type StaffDetails = {
  name: string;
  phone: string;
};

export type StaffMember = StaffDetails & { id: number };

const initialStaff: StaffDetails[] = [
  { name: "Longheng", phone: "015 413 559" },
  { name: "Pisal", phone: "010 789 423" },
];

export const db = new Dexie("jujube") as Dexie & {
  staff: EntityTable<StaffMember, "id">;
  expenses: EntityTable<Expense, "id">;
  totals: EntityTable<{ id: "spent"; amount: number }, "id">;
};

db.version(1).stores({ staff: "++id" });
db.version(2).stores({ expenses: "++id, staffId" });
db.version(3).stores({
  expenses: "++id, status, [staffId+status+id]",
  totals: "id",
}).upgrade(async (transaction) => {
  let amount = 0;
  await transaction.table<Expense>("expenses").each((expense) => {
    amount += expenseSpent(expense);
  });
  await transaction.table("totals").put({ id: "spent", amount });
});

db.on("populate", async (transaction) => {
  await transaction.table("staff").bulkAdd(initialStaff);
});

// Call within the same transaction as the expense write.
export async function adjustSpent(delta: number) {
  if (delta === 0) return;
  const current = await db.totals.get("spent");
  await db.totals.put({ id: "spent", amount: (current?.amount ?? 0) + delta });
}
