export const expenseKinds = ["small", "large"] as const;
export type ExpenseKind = (typeof expenseKinds)[number];

export const products = {
  small: { label: "ពុទ្រាតូច", rate: 600 },
  large: { label: "ពុទ្រាធំ", rate: 500 },
} satisfies Record<ExpenseKind, { label: string; rate: number }>;

export type ExpenseItem = { kind: ExpenseKind; grams: number; rate: number };

export type Expense = {
  id: number;
  staffId: number;
  items: ExpenseItem[];
  deposit: number;
  status: "pending" | "paid";
};

export function summarizeExpense(items: ExpenseItem[]) {
  const rows = expenseKinds.flatMap((kind) => {
    const matching = items.filter((item) => item.kind === kind);
    if (matching.length === 0) return [];

    const grams = matching.reduce((sum, item) => sum + item.grams, 0);
    const amount = Math.round(matching.reduce((sum, item) => sum + item.grams * item.rate, 0) / 1000);
    return [{ kind, grams, amount }];
  });
  return { rows, total: rows.reduce((sum, row) => sum + row.amount, 0) };
}

export function expenseSpent({ status, items, deposit }: Omit<Expense, "id" | "staffId">) {
  return status === "paid" ? summarizeExpense(items).total : deposit;
}

export const formatAmount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 }).format;
