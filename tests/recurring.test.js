import { describe, expect, it } from "vitest";
import { compareCategories, detectRecurring, merchantKey } from "../backend/lib/insights.js";

const now = new Date(2026, 10, 20); // 20 Nov 2026
const tx = (over) => ({ type: "EXPENSE", amount: 499, category: "entertainment", description: "Netflix", isRecurring: false, ...over });

describe("merchantKey", () => {
  it("normalises case, digits and punctuation", () => {
    expect(merchantKey({ description: "NETFLIX.COM #8812" })).toBe(merchantKey({ description: "netflix com" }));
  });
  it("falls back to the category when there is no description", () => {
    expect(merchantKey({ category: "rent" })).toBe("category:rent");
  });
});

describe("detectRecurring", () => {
  it("finds a monthly subscription from three regular charges", () => {
    const r = detectRecurring(
      [tx({ date: new Date(2026, 7, 15) }), tx({ date: new Date(2026, 8, 15) }), tx({ date: new Date(2026, 9, 15) }), tx({ date: new Date(2026, 10, 15) })],
      { now }
    );
    expect(r.items).toHaveLength(1);
    expect(r.items[0]).toMatchObject({ name: "Netflix", cadence: "MONTHLY", amount: 499, monthlyCost: 499 });
    expect(r.items[0].nextDate).toBe("2026-12-15");
    expect(r.yearlyTotal).toBe(5988);
  });

  it("ignores irregular one-off spending", () => {
    const r = detectRecurring(
      [tx({ description: "Swiggy", amount: 250, date: new Date(2026, 10, 1) }), tx({ description: "Swiggy", amount: 900, date: new Date(2026, 10, 3) }), tx({ description: "Swiggy", amount: 120, date: new Date(2026, 10, 19) })],
      { now }
    );
    expect(r.items).toHaveLength(0);
  });

  it("drops subscriptions that stopped charging", () => {
    const r = detectRecurring(
      [tx({ date: new Date(2026, 3, 1) }), tx({ date: new Date(2026, 4, 1) }), tx({ date: new Date(2026, 5, 1) })],
      { now }
    );
    expect(r.items).toHaveLength(0);
  });

  it("trusts a transaction flagged as recurring with its interval", () => {
    const r = detectRecurring(
      [tx({ description: "Gym", amount: 12000, isRecurring: true, recurringInterval: "YEARLY", date: new Date(2026, 2, 1), nextRecurringDate: new Date(2027, 2, 1) })],
      { now }
    );
    expect(r.items[0]).toMatchObject({ name: "Gym", cadence: "YEARLY", monthlyCost: 1000, nextDate: "2027-03-01" });
  });
});

describe("compareCategories", () => {
  it("compares this month with the same days of last month", () => {
    const rows = compareCategories(
      [
        tx({ category: "food", amount: 3000, date: new Date(2026, 10, 10) }),
        tx({ category: "food", amount: 1000, date: new Date(2026, 9, 10) }),
        tx({ category: "food", amount: 5000, date: new Date(2026, 9, 28) }), // after day 20, excluded
        tx({ category: "travel", amount: 800, date: new Date(2026, 9, 5) }),
      ],
      { now }
    );
    expect(rows[0]).toMatchObject({ category: "food", current: 3000, previous: 1000, change: 2000, changePct: 200 });
    expect(rows[1]).toMatchObject({ category: "travel", current: 0, previous: 800, change: -800 });
  });
});
