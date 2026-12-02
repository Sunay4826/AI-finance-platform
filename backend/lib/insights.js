// Pure helpers (no DB, no framework) so they are easy to unit test.

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// YYYY-MM-DD from local date parts (toISOString would shift the day in timezones ahead of UTC, e.g. IST).
const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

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
        date: ymd(expenses[0]._date),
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
      Number.isNaN(date.getTime()) ? "" : ymd(date),
      t.type,
      t.category,
      t.description || "",
      toNumber(t.amount),
      t.isRecurring ? "Yes" : "No",
    ];
  });
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}

// ---------------------------------------------------------------------------
// Recurring charge detection (subscriptions & bills), in the spirit of
// Rocket Money / Monarch: same merchant, similar amount, regular cadence.
// ---------------------------------------------------------------------------

const DAY = 24 * 60 * 60 * 1000;

const CADENCES = [
  { name: "WEEKLY", days: 7, tolerance: 2, perMonth: 52 / 12 },
  { name: "MONTHLY", days: 30.4, tolerance: 4, perMonth: 1 },
  { name: "QUARTERLY", days: 91, tolerance: 8, perMonth: 1 / 3 },
  { name: "YEARLY", days: 365, tolerance: 15, perMonth: 1 / 12 },
];

const INTERVAL_TO_CADENCE = { DAILY: null, WEEKLY: "WEEKLY", MONTHLY: "MONTHLY", YEARLY: "YEARLY" };

/** Lower-case a description and strip numbers/punctuation so "Netflix #123" and "NETFLIX" match. */
export function merchantKey(t) {
  const raw = (t.description || "").toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  return raw || `category:${t.category || "other"}`;
}

const median = (values) => {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Find recurring expenses. A group counts when it is flagged isRecurring, or when it has
 * at least 3 charges whose gaps match a cadence and whose amounts stay within 8% of the median.
 * Returns items sorted by monthly cost, plus the total monthly cost.
 */
export function detectRecurring(transactions = [], { now = new Date() } = {}) {
  const groups = new Map();
  for (const t of transactions || []) {
    if (t.type !== "EXPENSE") continue;
    const d = new Date(t.date);
    if (Number.isNaN(d.getTime())) continue;
    const key = merchantKey(t);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ ...t, _date: d, _amount: toNumber(t.amount) });
  }

  const items = [];
  for (const [key, list] of groups) {
    list.sort((a, b) => a._date - b._date);
    const last = list[list.length - 1];
    const amounts = list.map((t) => t._amount);
    const typical = median(amounts);
    const flagged = list.find((t) => t.isRecurring && INTERVAL_TO_CADENCE[t.recurringInterval]);

    let cadence = null;
    if (flagged) {
      cadence = CADENCES.find((c) => c.name === INTERVAL_TO_CADENCE[flagged.recurringInterval]);
    } else if (list.length >= 3) {
      const gaps = list.slice(1).map((t, i) => (t._date - list[i]._date) / DAY);
      const gap = median(gaps);
      const steady = amounts.every((a) => typical > 0 && Math.abs(a - typical) / typical <= 0.08);
      const match = CADENCES.find((c) => Math.abs(gap - c.days) <= c.tolerance);
      const regular = match && gaps.every((g) => Math.abs(g - match.days) <= match.tolerance * 2);
      if (steady && regular) cadence = match;
    }
    if (!cadence) continue;

    // Skip things that stopped: no charge for 2+ cycles.
    const sinceLast = (now - last._date) / DAY;
    if (sinceLast > cadence.days * 2 + cadence.tolerance) continue;

    let next = new Date(last._date.getTime() + cadence.days * DAY);
    if (flagged?.nextRecurringDate) {
      const n = new Date(flagged.nextRecurringDate);
      if (!Number.isNaN(n.getTime())) next = n;
    }

    items.push({
      key,
      name: key.startsWith("category:") ? titleCase(key.slice(9).replace(/-/g, " ")) : titleCase(key),
      category: last.category,
      amount: round2(typical),
      cadence: cadence.name,
      monthlyCost: round2(typical * cadence.perMonth),
      count: list.length,
      lastDate: ymd(last._date),
      nextDate: ymd(next),
      daysUntilNext: Math.round((next - now) / DAY),
    });
  }

  items.sort((a, b) => b.monthlyCost - a.monthlyCost);
  return {
    items,
    monthlyTotal: round2(items.reduce((s, i) => s + i.monthlyCost, 0)),
    yearlyTotal: round2(items.reduce((s, i) => s + i.monthlyCost * 12, 0)),
  };
}

/**
 * Category spend this month vs the same days of last month (fair comparison mid-month).
 * Returns categories sorted by the size of the change.
 */
export function compareCategories(transactions = [], { now = new Date() } = {}) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  const prevCut = new Date(prevStart.getFullYear(), prevStart.getMonth(), Math.min(now.getDate(), prevDays), 23, 59, 59);

  const cur = {};
  const prev = {};
  for (const t of transactions || []) {
    if (t.type !== "EXPENSE") continue;
    const d = new Date(t.date);
    if (Number.isNaN(d.getTime())) continue;
    const c = t.category || "other-expense";
    if (d >= start && d <= now) cur[c] = (cur[c] || 0) + toNumber(t.amount);
    else if (d >= prevStart && d <= prevCut) prev[c] = (prev[c] || 0) + toNumber(t.amount);
  }

  return [...new Set([...Object.keys(cur), ...Object.keys(prev)])]
    .map((category) => {
      const current = round2(cur[category] || 0);
      const previous = round2(prev[category] || 0);
      return {
        category,
        current,
        previous,
        change: round2(current - previous),
        changePct: previous > 0 ? round2(((current - previous) / previous) * 100) : null,
      };
    })
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
}
