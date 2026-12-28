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
      "Choose active waste categories, enter estimated weights, pick a serviced area, and choose your preferred pickup window.",
    icon: ClipboardCheck,
  },
  {
    step: 2,
    title: "Admin approves the request",
    description:
      "An Admin reviews your pickup details and assigns an active Operator to manage collection in your area.",
    icon: CheckCircle2,
  },
  {
    step: 3,
    title: "Operator collects the waste",
    description:
      "The Operator confirms your schedule, collects your waste, records actual weights, and calculates the final fee automatically from saved prices.",
    icon: Scale,
  },
  {
    step: 4,
    title: "Customer pays the collection fee",
    description:
      "Review the exact verified final fee in your dashboard and pay securely through SSLCommerz.",
    icon: CreditCard,
  },
  {
    step: 5,
    title: "Waste is sorted and recycled",
    description:
      "Your Operator records recyclable and non-recyclable quantities, sends items to partner centers, and marks the request completed.",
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
          if (progressEl) {
            gsap.fromTo(
              progressEl,
              { scaleY: 0, transformOrigin: "top center" },
              {
                scaleY: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: section.querySelector("[data-steps-list]"),
                  start: "top 72%",
                  end: "bottom 65%",
                  scrub: 0.45,
                },
              }
            );
          }

          gsap.from("[data-step-card]", {
            y: 26,
            autoAlpha: 0,
            duration: 0.65,
            ease: "power2.out",
            stagger: 0.1,
            scrollTrigger: {
              trigger: section.querySelector("[data-steps-list]"),
              start: "top 80%",
              once: true,
            },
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
      className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24"
    >
      <div className="max-w-2xl space-y-3">
        <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
          How EcoCycle works
        </h2>
        <p className="text-base leading-relaxed text-[var(--muted-foreground)]">
          Every pickup moves through one clear, verified five-step workflow from
          submission to final recycling report.
        </p>
      </div>

      <div
        data-steps-list
        className="relative mt-12 grid gap-6 pl-8 sm:pl-12 md:gap-7"
      >
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-3 top-2 w-0.5 bg-[var(--border)] sm:left-4"
        />
        <div
          ref={progressRef}
          aria-hidden="true"
          className="absolute bottom-2 left-3 top-2 w-0.5 origin-top bg-[var(--primary)] sm:left-4"
        />

        {STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.step}
              data-step-card
              className="relative grid gap-4 rounded-2xl border border-[var(--border)] bg-white p-6 shadow-[0_1px_2px_rgba(17,33,25,0.03)] sm:grid-cols-[auto_1fr] sm:items-start"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[2.2rem] top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--primary)] bg-white sm:-left-[2.65rem]"
              />
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--muted)] text-[var(--primary)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="space-y-1.5">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  {item.step}. {item.title}
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {item.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
