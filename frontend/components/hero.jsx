"use client";

import Image from "next/image";
import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

// 21st.dev-style hero: dotted grid with a radial fade, pill badge, product shot in a glowing frame.
const HeroSection = () => {
  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-32 md:pt-40">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,rgba(15,118,110,0.18)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_30%,black,transparent)] dark:bg-[radial-gradient(circle,rgba(45,212,191,0.14)_1px,transparent_1px)]"
      />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-24 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-teal-400/20 blur-[120px] dark:bg-teal-500/15" />

      <div className="container mx-auto text-center">
        <Link href="#features" className="group inline-flex items-center gap-2 rounded-full border border-teal-700/20 bg-white/70 px-3 py-1 text-xs font-medium text-teal-800 backdrop-blur transition hover:border-teal-700/40 dark:border-teal-400/25 dark:bg-zinc-900/60 dark:text-teal-200 sm:text-sm">
          <Sparkles className="h-3.5 w-3.5" />
          AI receipts, subscriptions & cash flow in one place
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>

        <h1 className="mx-auto mt-6 max-w-4xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-slate-900 dark:text-slate-50 md:text-6xl lg:text-7xl">
          Know where every{" "}
          <span className="bg-gradient-to-r from-teal-600 via-emerald-500 to-cyan-500 bg-clip-text text-transparent">rupee</span>{" "}
          goes.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 md:text-lg">
          Welth tracks your accounts, reads receipts with AI, finds the subscriptions you forgot about and
          answers questions about your money in plain English.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <SignedOut>
            <Link href="/sign-in">
              <Button size="lg" className="h-11 rounded-xl bg-teal-700 px-7 text-white hover:bg-teal-800">
                Start for free <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </SignedOut>
          <SignedIn>
            <Link href="/dashboard">
              <Button size="lg" className="h-11 rounded-xl bg-teal-700 px-7 text-white hover:bg-teal-800">
                Open dashboard <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </SignedIn>
          <Link href="#how-it-works">
            <Button size="lg" variant="outline" className="h-11 rounded-xl px-7">
              How it works
            </Button>
          </Link>
        </div>
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Free to use · No bank password needed · Export your data anytime</p>

        <div className="relative mx-auto mt-14 max-w-5xl">
          <div aria-hidden className="absolute -inset-px rounded-[22px] bg-gradient-to-b from-teal-500/40 via-slate-300/30 to-transparent dark:from-teal-400/40 dark:via-zinc-700/40" />
          <div className="relative rounded-[22px] bg-white/80 p-2 shadow-[0_40px_80px_-40px_rgba(15,23,42,0.45)] backdrop-blur dark:bg-zinc-900/80">
            <Image
              src={`/banner.jpeg?v=${process.env.NEXT_PUBLIC_ASSET_VERSION || "1"}`}
              width={1280}
              height={720}
              alt="Welth dashboard preview"
              className="rounded-2xl border border-slate-200 dark:border-zinc-800"
              priority
            />
          </div>
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-32 rounded-b-[22px] bg-gradient-to-t from-background to-transparent" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
