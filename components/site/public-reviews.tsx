"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Building2, Home, Info, Quote, Sparkles } from "lucide-react";

interface ScenarioItem {
  id: string;
  title: string;
  area: string;
  scenarioType: string;
  summary: string;
  categoryTag: string;
  icon: "home" | "office";
}

const FEATURED_SCENARIO: ScenarioItem = {
  id: "featured",
  title: "Weekly apartment dry-waste sorting",
  area: "Dhanmondi",
  scenarioType: "Household Scenario",
  categoryTag: "Cardboard, Glass & PET",
  icon: "home",
  summary:
    "Keeping rinsed bottles, glass jars, and flattened delivery cartons together until pickup day stops balcony clutter. An Operator weighs each sack separately at the gate so the final invoice matches the exact published per-kilogram rates.",
};

const SCENARIOS: ScenarioItem[] = [
  {
    id: "s1",
    title: "Bi-weekly office paper & e-waste clearance",
    area: "Mirpur DOHS",
    scenarioType: "Small Office Scenario",
    categoryTag: "Paper & E-Waste",
    icon: "office",
    summary:
      "Studios clearing shredded paper and retired cables can combine multiple categories in a single request and keep digital invoices for monthly accounting.",
  },
  {
    id: "s2",
    title: "Pay strictly for verified actual weight",
    area: "Uttara Sector 7",
    scenarioType: "Apartment Scenario",
    categoryTag: "Actual-Weight Billing",
    icon: "home",
    summary:
      "Rough estimates help plan collection routes, while Operators record final kilograms on pickup day before customers pay through SSLCommerz.",
  },
  {
    id: "s3",
    title: "Morning bottle & aluminum tin pickups",
    area: "Banani",
    scenarioType: "Cafe Scenario",
    categoryTag: "Glass & Metal",
    icon: "office",
    summary:
      "Food and beverage spaces can group clean glass bottles and cans separately for an early morning slot to keep service alleys tidy and odor-free.",
  },
  {
    id: "s4",
    title: "Zero hidden charges on dry recyclables",
    area: "Mohammadpur",
    scenarioType: "Homeowner Scenario",
    categoryTag: "Transparent Rates",
    icon: "home",
    summary:
      "Unit prices are locked into each collection request as a snapshot when submitted, so future catalog price changes never alter an existing pickup.",
  },
  {
    id: "s5",
    title: "Clear status tracking to sorting yard",
    area: "Dhaka Service Zones",
    scenarioType: "Neighborhood Scenario",
    categoryTag: "Tracked Workflow",
    icon: "home",
    summary:
      "Follow every pickup from Requested and Approved through Scheduled, Collected, Paid, and Completed once partner centers reconcile sorted weights.",
  },
];

export function PublicReviews() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-labelledby="scenarios-heading"
      className="border-y border-[var(--border)] bg-[var(--surface-soft)]"
    >
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Community use cases
            </p>
            <h2
              id="scenarios-heading"
              className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]"
            >
              How Dhaka homes &amp; offices use EcoCycle
            </h2>
            <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              Illustrative pickup scenarios showing how the platform supports
              everyday recycling. These are not verified customer reviews or
              submitted ratings.
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 rounded-2xl border border-[var(--secondary)]/35 bg-[var(--secondary-soft)] px-4 py-3 text-xs font-semibold text-[var(--secondary-ink)]">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Illustrative preview &mdash; live reviews coming soon
            </span>
          </div>
        </div>

        {/* Featured scenario */}
        <motion.article
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          whileHover={prefersReduced ? undefined : { y: -3 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.42, ease: "easeOut" }}
          className="relative mt-12 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[0_18px_46px_-28px_rgba(13,31,23,0.28)] transition-colors hover:border-[var(--primary)]/50 sm:p-10"
        >
          <span
            aria-hidden="true"
            className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--muted)] text-[var(--primary)]"
          >
            <Quote className="h-6 w-6" />
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-ink)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {FEATURED_SCENARIO.scenarioType}
            </span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1 text-xs font-semibold text-[var(--muted-foreground)]">
              {FEATURED_SCENARIO.categoryTag}
            </span>
          </div>

          <h3 className="mt-5 max-w-3xl text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
            {FEATURED_SCENARIO.title}
          </h3>
          <p className="mt-3 max-w-4xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            {FEATURED_SCENARIO.summary}
          </p>

          <div className="mt-7 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)]">
              <Home className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-[var(--foreground)]">
                Illustrative Example
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                {FEATURED_SCENARIO.area}, Dhaka
              </p>
            </div>
          </div>
        </motion.article>

        {/* Scenario grid */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SCENARIOS.map((item, idx) => {
            const Icon = item.icon === "office" ? Building2 : Home;
            return (
              <motion.article
                key={item.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.38,
                  delay: prefersReduced ? 0 : Math.min(idx * 0.06, 0.25),
                  ease: "easeOut",
                }}
                className="flex h-full flex-col justify-between gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--primary)]/50"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                      {item.scenarioType}
                    </span>
                    <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
                      {item.categoryTag}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold leading-snug text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                    {item.summary}
                  </p>
                </div>

                <div className="flex items-center gap-3 border-t border-[var(--border)] pt-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--foreground)]">
                      Illustrative Example
                    </p>
                    <p className="truncate text-xs text-[var(--muted-foreground)]">
                      {item.area}
                    </p>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
