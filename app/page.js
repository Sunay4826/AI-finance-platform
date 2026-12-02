import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { featuresData, howItWorksData } from "@/data/landing";
import HeroSection from "@/components/hero";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeroSection />

      {/* Bento features (21st.dev "bento grid" pattern) */}
      <section id="features" className="scroll-mt-24 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">Features</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Everything the big money apps do, built for rupees
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Ideas from apps like Monarch, Copilot and Rocket Money: automatic subscriptions, cash flow and an AI you can ask.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {featuresData.map((f) => (
              <div
                key={f.title}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white/70 p-6 transition hover:-translate-y-0.5 hover:border-teal-600/40 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-teal-400/40",
                  f.span
                )}
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-teal-400/10 blur-2xl transition group-hover:bg-teal-400/20" />
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300">
                  {f.icon}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-24 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-semibold tracking-tight text-foreground md:text-4xl">How it works</h2>
          <div className="relative grid gap-8 md:grid-cols-3">
            <div aria-hidden className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-transparent via-teal-500/40 to-transparent md:block" />
            {howItWorksData.map((step) => (
              <div key={step.title} className="relative text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-600/20 bg-white shadow-sm dark:border-teal-400/20 dark:bg-zinc-900">
                  {step.icon}
                </div>
                <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-slate-600 dark:text-slate-300">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24 pt-8">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 to-emerald-600 px-6 py-14 text-center text-white md:px-12">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
            <h2 className="relative text-3xl font-semibold tracking-tight md:text-4xl">Take control of your money today</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-teal-50/90">Set up in a minute. Free to use.</p>
            <Link href="/dashboard" className="relative mt-8 inline-block">
              <Button size="lg" className="h-11 rounded-xl bg-white px-7 text-teal-800 hover:bg-teal-50">
                Get started <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
