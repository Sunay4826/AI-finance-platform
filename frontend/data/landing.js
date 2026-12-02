import { Bot, Receipt, Repeat, LineChart, BellRing, FileDown, Upload, Sparkles, Wallet } from "lucide-react";

// Bento features. `span` controls the grid width on large screens.
export const featuresData = [
  {
    icon: <Receipt className="h-5 w-5" />,
    title: "AI receipt scanner",
    description: "Snap a receipt and Gemini fills in the amount, date, merchant and category for you.",
    span: "lg:col-span-2",
  },
  {
    icon: <Repeat className="h-5 w-5" />,
    title: "Subscription finder",
    description: "Spots repeating charges like Netflix or your gym, shows the yearly cost and the next due date.",
  },
  {
    icon: <LineChart className="h-5 w-5" />,
    title: "Cash flow",
    description: "Six months of income vs spending with your net savings, at a glance.",
  },
  {
    icon: <Bot className="h-5 w-5" />,
    title: "Ask your money",
    description: "“How much did I spend on food this month?” Get answers from your own transactions.",
    span: "lg:col-span-2",
  },
  {
    icon: <BellRing className="h-5 w-5" />,
    title: "Budget alerts",
    description: "Set a monthly budget and get an email before you go over it.",
  },
  {
    icon: <FileDown className="h-5 w-5" />,
    title: "Your data, exportable",
    description: "Download every transaction as CSV whenever you want.",
  },
  {
    icon: <Wallet className="h-5 w-5" />,
    title: "All accounts together",
    description: "Current and savings accounts with recurring income and bills handled automatically.",
  },
];

export const howItWorksData = [
  {
    icon: <Wallet className="h-6 w-6 text-teal-700 dark:text-teal-300" />,
    title: "1. Add your accounts",
    description: "Create your current and savings accounts with their balances in under a minute.",
  },
  {
    icon: <Upload className="h-6 w-6 text-teal-700 dark:text-teal-300" />,
    title: "2. Log or scan spending",
    description: "Type a transaction or scan a receipt. Recurring ones repeat on their own.",
  },
  {
    icon: <Sparkles className="h-6 w-6 text-teal-700 dark:text-teal-300" />,
    title: "3. Get insights",
    description: "See cash flow, subscriptions and category changes, and ask the AI anything.",
  },
];
