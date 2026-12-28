"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Recycle,
  Scale,
} from "lucide-react";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    step: "01",
    owner: "Customer",
    title: "Submit a collection request",
    description:
      "Pick active waste categories, enter estimated weights, select your serviced area in Dhaka, and choose a preferred pickup window.",
    icon: ClipboardCheck,
    accentClass: "bg-[var(--muted)] text-[var(--primary)]",
  },
  {
    step: "02",
    owner: "Admin",
    title: "Admin approves and assigns",
    description:
      "An Admin reviews your pickup details and assigns an active Operator who handles collections in your neighborhood.",
    icon: CheckCircle2,
    accentClass: "bg-[var(--accent-soft)] text-[var(--accent-ink)]",
  },
  {
    step: "03",
    owner: "Operator",
    title: "Operator weighs and collects",
    description:
      "Your Operator confirms the slot, collects the waste, logs exact actual weights per category, and the backend computes the final fee.",
    icon: Scale,
    accentClass: "bg-[var(--secondary-soft)] text-[var(--secondary-ink)]",
  },
  {
    step: "04",
    owner: "SSLCommerz",
    title: "Pay the verified final fee",
    description:
      "Review the finalized invoice in your dashboard and pay securely through SSLCommerz. Payment updates only after server-side verification.",
    icon: CreditCard,
    accentClass: "bg-[var(--muted)] text-[var(--primary)]",
  },
  {
    step: "05",
    owner: "Recycling Center",
    title: "Sort, recycle, and close",
    description:
      "The Operator reconciles recyclable and non-recyclable weights against partner centers and marks the pickup completed.",
    icon: Recycle,
    accentClass: "bg-[var(--accent-soft)] text-[var(--accent-ink)]",
  },
];

export function HowItWorksScroll() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const progressEl = progressRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const listEl = section.querySelector("[data-steps-list]");
        if (progressEl && listEl) {
          gsap.fromTo(
            progressEl,
            { scaleY: 0, transformOrigin: "top center" },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: listEl,
                start: "top 72%",
                end: "bottom 64%",
                scrub: 0.35,
              },
            }
          );
        }

        gsap.utils.toArray<HTMLElement>("[data-step-card]").forEach((card) => {
          const node = card.querySelector("[data-step-node]");
          gsap.from(card, {
            y: 26,
            autoAlpha: 0,
            duration: 0.58,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              once: true,
            },
          });
          if (node) {
            gsap.fromTo(
              node,
              { scale: 0.72 },
              {
                scale: 1,
                duration: 0.35,
                ease: "back.out(2)",
                scrollTrigger: {
                  trigger: card,
                  start: "top 76%",
                  once: true,
                },
              }
            );
          }
        });
      });
    }, section);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-32"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
        <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            5-step verified workflow
          </p>
          <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]">
            How EcoCycle works from doorstep to sorting yard
          </h2>
          <p className="max-w-md text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            One transparent five-step timeline connects households, Admins,
            Operators, and partner centers on the same verified weights, fees,
            and recycling records.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {["Independent statuses", "Exact gram weighing", "Audit trail"].map(
              (chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--muted-foreground)]"
                >
                  {chip}
                </span>
              )
            )}
          </div>
        </div>

        <div
          data-steps-list
          className="relative grid gap-5 pl-11 sm:pl-14 lg:col-span-7"
        >
          {/* Base track */}
          <div
            aria-hidden="true"
            className="absolute bottom-5 left-3.5 top-5 w-[3px] rounded-full bg-[var(--border)] sm:left-4.5"
          />
          {/* Scroll-scrubbed progress rail */}
          <div
            ref={progressRef}
            aria-hidden="true"
            className="absolute bottom-5 left-3.5 top-5 w-[3px] origin-top rounded-full bg-gradient-to-b from-[var(--primary)] via-[var(--accent)] to-[var(--secondary)] sm:left-4.5"
          />

          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.step}
                data-step-card
                className="group relative grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_6px_20px_-14px_rgba(13,31,23,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]/60 sm:grid-cols-[auto_1fr] sm:items-start sm:p-7"
              >
                {/* Numbered timeline node */}
                <span
                  data-step-node
                  aria-hidden="true"
                  className="absolute -left-[2.75rem] top-7 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--primary)] bg-[var(--surface)] text-[10px] font-extrabold tabular-nums text-[var(--primary)] shadow-xs transition-colors group-hover:bg-[var(--primary)] group-hover:text-[var(--primary-foreground)] sm:-left-[3.5rem] sm:h-8 sm:w-8 sm:text-[11px]"
                >
                  {item.step}
                </span>

                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${item.accentClass}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-xl font-bold text-[var(--foreground)]">
                      {item.title}
                    </h3>
                    <span className="rounded-full bg-[var(--background)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted-foreground)]">
                      {item.owner}
                    </span>
                  </div>
                  <p className="text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
