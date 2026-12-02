import { getDashboardBootstrap } from "@/actions/dashboard";
import { AccountCard } from "./_components/account-card";
import { CreateAccountDrawer } from "@/components/create-account-drawer";
import { BudgetProgress } from "./_components/budget-progress";
import { Card, CardContent } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { compareCategories, detectRecurring, summarizeTransactions } from "@/lib/insights";
import { CashFlowCard, CategoryMoversCard, StatTiles, SubscriptionsCard } from "./_components/insights-panel";
import { DashboardOverview } from "./_components/transaction-overview";
import { FinanceChat } from "@/components/finance-chat";
import { ExportCsvButton } from "@/components/export-csv-button";

export default async function DashboardPage() {
  const { accounts, transactions, budgetData } = await getDashboardBootstrap();

  const totalBalance = (accounts || []).reduce(
    (sum, account) => sum + Number(account.balance || 0),
    0
  );

  const summary = summarizeTransactions(transactions || []);
  const recurring = detectRecurring(transactions || []);
  const movers = compareCategories(transactions || []);

  return (
    <div className="space-y-6 md:space-y-8">
      <StatTiles
        totalBalance={totalBalance}
        income={summary.income}
        expense={summary.expense}
        savingsRate={summary.savingsRate}
        expenseChange={summary.expenseChangeVsLastMonth}
        accountsCount={accounts?.length || 0}
      />

      <div className="grid gap-4 md:gap-5 lg:grid-cols-3">
        <CashFlowCard trend={summary.trend} />
        <SubscriptionsCard recurring={recurring} />
      </div>

      {/* Budget Progress */}
      <BudgetProgress
        initialBudget={budgetData?.budget}
        currentExpenses={budgetData?.currentExpenses || 0}
      />

      <div className="grid gap-4 md:gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* AI assistant */}
          <FinanceChat />
        </div>
        <CategoryMoversCard rows={movers} />
      </div>

      <div className="flex justify-end">
        <ExportCsvButton transactions={transactions || []} />
      </div>

      {/* Dashboard Overview */}
      <DashboardOverview
        accounts={accounts}
        transactions={transactions || []}
      />

      {(!transactions || transactions.length === 0) && (
        <Card className="dashboard-card">
          <CardContent className="p-5 md:p-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-base md:text-lg font-semibold text-slate-900 dark:text-slate-100">
                You are ready to start tracking
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Add your first transaction to unlock trends, category insights, and budget tracking.
              </p>
            </div>
            <a
              href="/transaction/create"
              className="shrink-0 inline-flex h-9 items-center rounded-md bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
            >
              Add Transaction
            </a>
          </CardContent>
        </Card>
      )}

      {/* Accounts Grid */}
      <div className="grid gap-4 md:gap-5 md:grid-cols-2 lg:grid-cols-3">
        <CreateAccountDrawer>
          <Card className="dashboard-card cursor-pointer border-dashed border-teal-300/60 dark:border-zinc-600 min-h-[200px]">
            <CardContent className="flex flex-col items-center justify-center text-slate-600 dark:text-slate-300 h-full pt-5">
              <div className="rounded-full p-3 bg-teal-500/10 dark:bg-zinc-800 border border-teal-300/60 dark:border-zinc-600 mb-3">
                <Plus className="h-7 w-7 text-teal-700 dark:text-slate-300" />
              </div>
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">Add New Account</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Create another wallet in seconds</p>
            </CardContent>
          </Card>
        </CreateAccountDrawer>
        {accounts && accounts.length > 0 &&
          accounts.map((account) => (
            <AccountCard key={account.id} account={account} />
          ))}
      </div>
    </div>
  );
}
