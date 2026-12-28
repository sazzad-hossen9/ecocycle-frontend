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
    step: 1,
    title: "Submit a collection request",
    description:
      "Pick active waste categories, enter estimated weights, select your serviced area in Dhaka, and choose a preferred pickup window.",
    icon: ClipboardCheck,
  },
  {
    step: 2,
    title: "Admin approves and assigns",
    description:
      "An Admin reviews your pickup details and assigns an active Operator who handles collections in your neighborhood.",
    icon: CheckCircle2,
  },
  {
    step: 3,
    title: "Operator weighs and collects",
    description:
      "Your Operator confirms the slot, collects the waste, logs exact actual weights per category, and the backend computes the final fee.",
    icon: Scale,
  },
  {
    step: 4,
    title: "Pay the verified final fee",
    description:
      "Review the finalized invoice in your dashboard and pay securely through SSLCommerz. Payment updates only after server-side verification.",
    icon: CreditCard,
  },
  {
    step: 5,
    title: "Sort, recycle, and close",
    description:
      "The Operator reconciles recyclable and non-recyclable weights against partner centers and marks the pickup completed.",
    icon: Recycle,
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
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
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
                  start: "top 68%",
                  end: "bottom 62%",
                  scrub: 0.4,
                },
              }
            );
          }

          gsap.utils.toArray<HTMLElement>("[data-step-card]").forEach((card) => {
            gsap.from(card, {
              y: 28,
              autoAlpha: 0,
              duration: 0.6,
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                start: "top 84%",
                once: true,
              },
            });
          });
        }
      );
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
          <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]">
            How EcoCycle works from doorstep to sorting yard
          </h2>
          <p className="max-w-md text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            One clear five-step workflow connects households, Admins, and
            Operators on the same verified weights, fees, and recycling records.
          </p>
        </div>

        <div
          data-steps-list
          className="relative grid gap-5 pl-9 sm:pl-12 lg:col-span-7"
        >
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-3 top-3 w-0.5 bg-[var(--border)] sm:left-4"
          />
          <div
            ref={progressRef}
            aria-hidden="true"
            className="absolute bottom-3 left-3 top-3 w-0.5 origin-top bg-gradient-to-b from-[var(--primary)] via-[var(--accent)] to-[var(--secondary)] sm:left-4"
          />

          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.step}
                data-step-card
                className="relative grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_1px_2px_rgba(13,31,23,0.04)] transition-colors hover:border-[var(--primary)]/50 sm:grid-cols-[auto_1fr] sm:items-start sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[2.2rem] top-8 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--primary)] bg-[var(--surface)] sm:-left-[2.65rem]"
                />
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--muted)] text-[var(--primary)]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-[var(--foreground)]">
                    {item.step}. {item.title}
                  </h3>
                  <p className="text-base leading-relaxed text-[var(--muted-foreground)]">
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
