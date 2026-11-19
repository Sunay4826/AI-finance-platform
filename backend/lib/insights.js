// Pure helpers (no DB, no framework) so they are easy to unit test.

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const monthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const sumBy = (items, predicate) =>
  items.filter(predicate).reduce((sum, t) => sum + toNumber(t.amount), 0);

/**
 * Summarise transactions for the current and previous month plus a 6 month trend.
 * Expects objects shaped like { type: "INCOME"|"EXPENSE", amount, category, date, description, isRecurring }.
 */
export function summarizeTransactions(transactions = [], { now = new Date() } = {}) {
  const valid = (transactions || [])
    .map((t) => ({ ...t, _date: new Date(t.date) }))
    .filter((t) => !Number.isNaN(t._date.getTime()));

  const thisKey = monthKey(now);
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevKey = monthKey(prev);

  const inMonth = (key) => (t) => monthKey(t._date) === key;
  const isExpense = (t) => t.type === "EXPENSE";
  const isIncome = (t) => t.type === "INCOME";

  const thisMonth = valid.filter(inMonth(thisKey));
  const income = sumBy(thisMonth, isIncome);
  const expense = sumBy(thisMonth, isExpense);
  const lastMonthExpense = sumBy(valid.filter(inMonth(prevKey)), isExpense);

  const byCategory = {};
  for (const t of thisMonth.filter(isExpense)) {
    const key = t.category || "other-expense";
    byCategory[key] = (byCategory[key] || 0) + toNumber(t.amount);
  }
  const topExpenseCategories = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category, amount]) => ({
      category,
      amount: round2(amount),
      share: expense > 0 ? round2((amount / expense) * 100) : 0,
    }));

  const expenses = thisMonth.filter(isExpense).sort((a, b) => toNumber(b.amount) - toNumber(a.amount));
  const largestExpense = expenses[0]
    ? {
        amount: round2(toNumber(expenses[0].amount)),
        category: expenses[0].category,
        description: expenses[0].description || "",
        date: expenses[0]._date.toISOString().slice(0, 10),
      }
    : null;

  const trend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(d);
    const monthTx = valid.filter(inMonth(key));
    trend.push({
      month: key,
      income: round2(sumBy(monthTx, isIncome)),
      expense: round2(sumBy(monthTx, isExpense)),
    });
  }

  return {
    month: thisKey,
    income: round2(income),
    expense: round2(expense),
    net: round2(income - expense),
    savingsRate: income > 0 ? round2(((income - expense) / income) * 100) : null,
    expenseChangeVsLastMonth:
      lastMonthExpense > 0 ? round2(((expense - lastMonthExpense) / lastMonthExpense) * 100) : null,
    recurringExpense: round2(sumBy(thisMonth, (t) => isExpense(t) && t.isRecurring)),
    topExpenseCategories,
    largestExpense,
    trend,
  };
}

/** Plain-text description of a summary, used as the AI context and as an offline fallback answer. */
export function describeSummary(summary, budgetAmount = null) {
  const lines = [
    `Month: ${summary.month}`,
    `Income: ₹${summary.income}, expenses: ₹${summary.expense}, net: ₹${summary.net}`,
  ];
  if (summary.savingsRate !== null) lines.push(`Savings rate: ${summary.savingsRate}%`);
  if (summary.expenseChangeVsLastMonth !== null) {
    lines.push(`Expenses vs last month: ${summary.expenseChangeVsLastMonth}%`);
  }
  if (budgetAmount) {
    lines.push(
      `Monthly budget: ₹${budgetAmount} (${round2((summary.expense / budgetAmount) * 100)}% used)`
    );
  }
  if (summary.topExpenseCategories.length) {
    lines.push(
      "Top expense categories: " +
        summary.topExpenseCategories.map((c) => `${c.category} ₹${c.amount} (${c.share}%)`).join(", ")
    );
  }
  if (summary.largestExpense) {
    const l = summary.largestExpense;
    lines.push(`Largest expense: ₹${l.amount} on ${l.category}${l.description ? ` (${l.description})` : ""} on ${l.date}`);
  }
  if (summary.recurringExpense) lines.push(`Recurring expenses this month: ₹${summary.recurringExpense}`);
  return lines.join("\n");
}

// Spreadsheet apps run text starting with these characters as formulas.
const neutralizeFormula = (value) => (/^[=+\-@\t\r]/.test(value) ? `'${value}` : value);

const csvCell = (value) => {
  const text = neutralizeFormula(String(value ?? ""));
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Build a CSV string for download. Cells are escaped and protected against CSV formula injection. */
export function buildTransactionsCsv(transactions = []) {
  const header = ["Date", "Type", "Category", "Description", "Amount", "Recurring"];
  const rows = (transactions || []).map((t) => {
    const date = new Date(t.date);
    return [
      Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10),
      t.type,
      t.category,
      t.description || "",
      toNumber(t.amount),
      t.isRecurring ? "Yes" : "No",
    ];
  });
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}
