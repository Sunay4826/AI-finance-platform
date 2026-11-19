"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildTransactionsCsv } from "@/lib/insights";

export function ExportCsvButton({ transactions = [] }) {
  const download = () => {
    const blob = new Blob([buildTransactionsCsv(transactions)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button variant="outline" size="sm" onClick={download} disabled={!transactions.length}>
      <Download className="mr-2 h-4 w-4" />
      Export CSV
    </Button>
  );
}
