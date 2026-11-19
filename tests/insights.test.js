import { describe, expect, it } from "vitest";
import { buildTransactionsCsv, describeSummary, summarizeTransactions } from "../backend/lib/insights.js";

const now = new Date(2026, 10, 19); // 19 Nov 2026

const tx = (over) => ({
  type: "EXPENSE",
  amount: 100,
  category: "food",
  date: new Date(2026, 10, 5),
  description: "",
  isRecurring: false,
  ...over,
});

describe("summarizeTransactions", () => {
  it("totals income, expenses and savings rate for the current month", () => {
    const s = summarizeTransactions(
      [
        tx({ type: "INCOME", amount: 1000, category: "salary" }),
        tx({ amount: 250, category: "food" }),
        tx({ amount: 150, category: "groceries" }),
      ],
      { now }
    );
    expect(s.income).toBe(1000);
    expect(s.expense).toBe(400);
    expect(s.net).toBe(600);
    expect(s.savingsRate).toBe(60);
  });

  it("ranks expense categories with their share", () => {
    const s = summarizeTransactions(
      [tx({ amount: 300, category: "housing" }), tx({ amount: 100, category: "food" })],
      { now }
    );
    expect(s.topExpenseCategories[0]).toEqual({ category: "housing", amount: 300, share: 75 });
  });

  it("compares with last month and ignores other months in the totals", () => {
    const s = summarizeTransactions(
      [tx({ amount: 200 }), tx({ amount: 100, date: new Date(2026, 9, 10) })],
      { now }
    );
    expect(s.expense).toBe(200);
    expect(s.expenseChangeVsLastMonth).toBe(100);
    expect(s.trend).toHaveLength(6);
    expect(s.trend[5].month).toBe("2026-11");
  });

  it("handles empty input and invalid dates", () => {
    const s = summarizeTransactions([tx({ date: "not a date" })], { now });
    expect(s.expense).toBe(0);
    expect(s.savingsRate).toBeNull();
    expect(s.largestExpense).toBeNull();
    expect(summarizeTransactions(undefined, { now }).income).toBe(0);
  });

  it("sums recurring expenses", () => {
    const s = summarizeTransactions([tx({ amount: 499, isRecurring: true }), tx({ amount: 50 })], { now });
    expect(s.recurringExpense).toBe(499);
  });
});

describe("describeSummary", () => {
  it("includes budget usage when a budget is set", () => {
    const s = summarizeTransactions([tx({ amount: 500 })], { now });
    expect(describeSummary(s, 1000)).toContain("50% used");
  });
});

describe("buildTransactionsCsv", () => {
  it("writes a header and escapes commas and quotes", () => {
    const csv = buildTransactionsCsv([tx({ description: 'Dinner, "late"', amount: 12.5 })]);
    const [header, row] = csv.split("\n");
    expect(header).toBe("Date,Type,Category,Description,Amount,Recurring");
    expect(row).toBe('2026-11-05,EXPENSE,food,"Dinner, ""late""",12.5,No');
  });

  it("neutralizes spreadsheet formulas", () => {
    const csv = buildTransactionsCsv([tx({ description: "=HYPERLINK(\"http://evil\")" })]);
    expect(csv.split("\n")[1]).toContain("\"'=HYPERLINK");
  });
});
