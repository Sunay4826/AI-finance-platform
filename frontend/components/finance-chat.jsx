"use client";

import { useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import useFetch from "@/hooks/use-fetch";
import { askFinanceAssistant } from "@/actions/chat";

const SUGGESTIONS = [
  "Where did most of my money go this month?",
  "Am I spending more than last month?",
  "How can I save more?",
];

export function FinanceChat() {
  const [question, setQuestion] = useState("");
  const { data, loading, fn } = useFetch(askFinanceAssistant);

  const ask = (q) => {
    const text = (q ?? question).trim();
    if (text.length < 3 || loading) return;
    setQuestion(text);
    fn(text);
  };

  return (
    <Card className="dashboard-card">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-teal-700 dark:text-teal-400" />
          Ask about your money
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            ask();
          }}
        >
          <Input
            value={question}
            maxLength={300}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. How much did I spend on food this month?"
            aria-label="Ask a question about your finances"
          />
          <Button type="submit" disabled={loading || question.trim().length < 3}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span className="sr-only">Ask</span>
          </Button>
        </form>

        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => ask(s)}
              disabled={loading}
              className="rounded-full border border-teal-300/60 px-3 py-1 text-xs text-slate-600 hover:bg-teal-500/10 dark:border-zinc-600 dark:text-slate-300"
            >
              {s}
            </button>
          ))}
        </div>

        {data?.answer && (
          <div className="rounded-md border border-teal-300/40 bg-teal-500/5 p-3 text-sm whitespace-pre-line text-slate-800 dark:border-zinc-700 dark:text-slate-100">
            {data.answer}
            {data.source === "summary" && (
              <p className="mt-2 text-xs text-slate-500">
                Showing your computed summary. Add GEMINI_API_KEY to get conversational answers.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
