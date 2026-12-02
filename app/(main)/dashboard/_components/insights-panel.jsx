"use client";

import { Bar, CartesianGrid, Line, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarClock, Repeat, TrendingDown, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const inr = (n, digits = 0) =>
  `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: digits })}`;

const pretty = (v = "") =>
  v.split(/[-_]/g).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthLabel = (key) => MONTHS[Number(key.split("-")[1]) - 1];

const CADENCE_LABEL = { WEEKLY: "Weekly", MONTHLY: "Monthly", QUARTERLY: "Quarterly", YEARLY: "Yearly" };

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg dark:border-zinc-700 dark:bg-zinc-900/95">
      <p className="mb-1 font-medium text-slate-900 dark:text-slate-100">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name}: {inr(p.value)}
        </p>
      ))}
    </div>
  );
}

/** Income vs spending for the last six months, with net savings as a line (Monarch-style cash flow). */
export function CashFlowCard({ trend = [] }) {
  const data = trend.map((m) => ({ ...m, label: monthLabel(m.month), net: m.income - m.expense }));
  const totals = data.reduce((a, m) => ({ income: a.income + m.income, expense: a.expense + m.expense }), { income: 0, expense: 0 });
  const saved = totals.income - totals.expense;
  const empty = data.every((m) => !m.income && !m.expense);

  return (
    <Card className="dashboard-card lg:col-span-2">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-base font-semibold dashboard-title">Cash flow</CardTitle>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Income vs spending, last 6 months</p>
        </div>
        <div className="text-right">
          <p className={cn("text-lg font-semibold", saved >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600")}>
            {saved >= 0 ? "+" : "−"}{inr(Math.abs(saved))}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{saved >= 0 ? "saved" : "overspent"} in 6 months</p>
        </div>
      </CardHeader>
      <CardContent className="h-[260px] pt-2">
        {empty ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">Add transactions to see your cash flow.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 4, left: -12, bottom: 0 }} barGap={4}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-zinc-800" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={11} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(148,163,184,0.08)" }} />
              <Bar dataKey="income" name="Income" fill="#14b8a6" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Bar dataKey="expense" name="Spending" fill="#f97316" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Line dataKey="net" name="Net" type="monotone" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

/** Detected subscriptions and bills with their next charge (Rocket Money / Monarch-style). */
export function SubscriptionsCard({ recurring }) {
  const items = recurring?.items || [];
  return (
    <Card className="dashboard-card">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base font-semibold dashboard-title">
            <Repeat className="h-4 w-4 text-teal-600" /> Subscriptions & bills
          </CardTitle>
          {items.length > 0 && (
            <span className="rounded-full bg-teal-500/10 px-2 py-0.5 text-xs font-medium text-teal-700 dark:text-teal-300">
              {inr(recurring.monthlyTotal)}/mo
            </span>
          )}
        </div>
        {items.length > 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {items.length} detected · {inr(recurring.yearlyTotal)} a year
          </p>
        )}
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No recurring charges found yet. Mark a transaction as recurring, or we&apos;ll spot repeats automatically.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-zinc-800">
            {items.slice(0, 6).map((s) => (
              <li key={s.key} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{s.name}</p>
                  <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <CalendarClock className="h-3 w-3" />
                    {CADENCE_LABEL[s.cadence]} · next{" "}
                    {s.daysUntilNext <= 0 ? "due now" : s.daysUntilNext === 1 ? "tomorrow" : `in ${s.daysUntilNext} days`}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-slate-900 dark:text-slate-100">{inr(s.amount)}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/** Biggest category changes vs the same point last month. */
export function CategoryMoversCard({ rows = [] }) {
  const top = rows.filter((r) => r.change !== 0).slice(0, 5);
  return (
    <Card className="dashboard-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold dashboard-title">Spending movers</CardTitle>
        <p className="text-xs text-slate-500 dark:text-slate-400">This month vs same days last month</p>
      </CardHeader>
      <CardContent>
        {top.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">Not enough history yet.</p>
        ) : (
          <ul className="space-y-3">
            {top.map((r) => {
              const up = r.change > 0;
              const max = Math.max(r.current, r.previous, 1);
              return (
                <li key={r.category}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800 dark:text-slate-200">{pretty(r.category)}</span>
                    <span className={cn("flex items-center gap-0.5 text-xs font-semibold", up ? "text-red-600" : "text-emerald-600 dark:text-emerald-400")}>
                      {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                      {up ? "+" : "−"}{inr(Math.abs(r.change))}
                      {r.changePct !== null && <span className="ml-1 font-normal text-slate-500">({r.changePct > 0 ? "+" : ""}{r.changePct}%)</span>}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-zinc-800">
                    <div className={cn("h-full rounded-full", up ? "bg-orange-500" : "bg-teal-500")} style={{ width: `${(r.current / max) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/** Top stat tiles with month-over-month deltas. */
export function StatTiles({ totalBalance, income, expense, savingsRate, expenseChange, accountsCount }) {
  const tiles = [
    { label: "Net worth", value: inr(totalBalance), sub: `${accountsCount} account${accountsCount === 1 ? "" : "s"}` },
    { label: "Income this month", value: inr(income), sub: "", icon: TrendingUp, tone: "text-teal-600" },
    {
      label: "Spent this month",
      value: inr(expense),
      sub: expenseChange === null ? "" : `${expenseChange > 0 ? "▲" : "▼"} ${Math.abs(expenseChange)}% vs last month`,
      subTone: expenseChange > 0 ? "text-red-600" : "text-emerald-600 dark:text-emerald-400",
      icon: TrendingDown,
      tone: "text-orange-500",
    },
    {
      label: "Savings rate",
      value: savingsRate === null ? "—" : `${savingsRate}%`,
      sub: savingsRate === null ? "Add income to track" : savingsRate >= 20 ? "On track (20%+ goal)" : "Below the 20% goal",
      subTone: savingsRate !== null && savingsRate >= 20 ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500",
    },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((t) => (
        <Card key={t.label} className="dashboard-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.label}</p>
              {t.icon && <t.icon className={cn("h-4 w-4", t.tone)} />}
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{t.value}</p>
            {t.sub && <p className={cn("mt-1 text-xs", t.subTone || "text-slate-500 dark:text-slate-400")}>{t.sub}</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
