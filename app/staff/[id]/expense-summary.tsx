import { type ExpenseItem, formatAmount, products, summarizeExpense } from "../expense";

export function ExpenseRates() {
  return (
    <p className="bg-blue-100 px-3 py-2 text-center text-sm text-blue-950 dark:bg-blue-950 dark:text-blue-100">
      {products.small.label}៖ {products.small.rate} ៛/kg · {products.large.label}៖ {products.large.rate} ៛/kg
    </p>
  );
}

export default function ExpenseSummary({ items, deposit, paid = false }: { items: ExpenseItem[]; deposit?: number; paid?: boolean }) {
  const { rows, total } = summarizeExpense(items);
  const balance = paid ? total : total - (deposit ?? 0);

  return (
    <dl className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline gap-x-2 gap-y-3 text-sm">
      {rows.map(({ kind, grams, amount }) => (
        <div key={kind} className="contents">
          <dt>{products[kind].label}</dt>
          <dd className="text-center font-sans tabular-nums">{formatAmount(grams / 1000)} kg</dd>
          <dd className="text-right tabular-nums">{formatAmount(amount)} ៛</dd>
        </div>
      ))}
      {deposit !== undefined && (
        <div className="contents">
          <dt className="col-span-2">ប្រាក់កក់</dt>
          <dd className="text-right tabular-nums">{formatAmount(deposit)} ៛</dd>
        </div>
      )}
      <div className="contents">
        <dt className="col-span-2">{!paid && deposit ? "នៅសល់" : "សរុប"}</dt>
        <dd className="text-right tabular-nums">{formatAmount(balance)} ៛</dd>
      </div>
    </dl>
  );
}
