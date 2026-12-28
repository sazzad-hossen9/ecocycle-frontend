"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  MapPin,
  Scale,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AmbientLeaves } from "@/components/site/ambient-leaves";
import { AwarenessCanvas } from "@/components/site/awareness-canvas";
import {
  CategoryDetailModal,
  usePickupHref,
} from "@/components/site/category-detail-modal";
import { HeroMedia } from "@/components/site/hero-illustration";
import { HowItWorksScroll } from "@/components/site/how-it-works-scroll";
import { Button } from "@/components/ui/button";
import {
  publicCatalogApi,
  type PublicArea,
  type PublicCategory,
} from "@/lib/api/public";

gsap.registerPlugin(ScrollTrigger);

const WHY_CHOOSE_ITEMS = [
  {
    title: "Actual-weight billing",
    description:
      "Estimated weights help plan your van. Final fees are computed strictly on the backend from verified actual kg and saved unit prices.",
    icon: Scale,
  },
  {
    title: "Scheduled Dhaka pickups",
    description:
      "Admins approve every request and assign an active Operator to confirm a reliable date and time slot in your neighborhood.",
    icon: Truck,
  },
  {
    title: "Server-verified payments",
    description:
      "Online checkouts run through SSLCommerz and move to Paid only after backend transaction validation confirms the exact amount.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent sorting logs",
    description:
      "Operators reconcile recyclable and non-recyclable quantities per category against real processing centers after every pickup.",
    icon: Sparkles,
  },
];

const PREP_GUIDES = [
  {
    id: "plastic",
    label: "Plastic",
    summary:
      "Rinsing and flattening clean bottles keeps batches usable for mechanical recycling.",
    tips: [
      "Empty liquids and give bottles a quick rinse so residue does not spoil nearby paper.",
      "Flatten PET bottles to save space and screw caps back on securely when accepted.",
      "Keep oily takeout tubs separate from clean rigid packaging plastics.",
    ],
  },
  {
    id: "paper",
    label: "Paper",
    summary:
      "Dry, clean fibers break down into new pulp far more reliably than damp or greased sheets.",
    tips: [
      "Flatten delivery boxes and pull off thick plastic packing tape before pickup.",
      "Bundle newspapers and office paper dry away from kitchen moisture.",
      "Keep grease-stained food cartons and used tissues out of clean paper stacks.",
    ],
  },
  {
    id: "glass",
    label: "Glass",
    summary:
      "Glass can be melted and reformed repeatedly when sorted cleanly away from ceramics.",
    tips: [
      "Rinse jars and bottles before handover and remove metal lids separately.",
      "Place glass upright in a sturdy box so Operators can carry it safely.",
      "Do not mix drinking glasses, mirrors, or ceramic mugs with container glass.",
    ],
  },
  {
    id: "metal",
    label: "Metal",
    summary:
      "Aluminum and steel tins melt cleanly and retain high material value across cycles.",
    tips: [
      "Empty and rinse beverage or food cans to prevent odors before collection.",
      "Tuck sharp tin lids flat inside the can before handing over your sack.",
      "Keep clean aluminum foil pressed together in one dry bundle.",
    ],
  },
] as const;

export function HomeClient() {
  const heroRef = useRef<HTMLElement | null>(null);
  const pickupHref = usePickupHref();
  const prefersReduced = useReducedMotion();

  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [areas, setAreas] = useState<PublicArea[]>([]);
  const [catLoading, setCatLoading] = useState(true);
  const [catError, setCatError] = useState<string | null>(null);
  const [areaLoading, setAreaLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] =
    useState<PublicCategory | null>(null);
  const [activePrepId, setActivePrepId] =
    useState<(typeof PREP_GUIDES)[number]["id"]>("plastic");

  const loadCatalog = () => {
    setCatLoading(true);
    setCatError(null);
    publicCatalogApi
      .getCategories()
      .then((res) => setCategories(res.data))
      .catch((err: unknown) =>
        setCatError(
          err instanceof Error
            ? err.message
            : "Could not load active waste categories."
        )
      )
      .finally(() => setCatLoading(false));
  };

  useEffect(() => {
    let active = true;
    publicCatalogApi
      .getCategories()
      .then((res) => {
        if (active) setCategories(res.data);
      })
      .catch((err: unknown) => {
        if (active) {
          setCatError(
            err instanceof Error
              ? err.message
              : "Could not load active waste categories."
          );
        }
      })
      .finally(() => {
        if (active) setCatLoading(false);
      });

    publicCatalogApi
      .getAreas()
      .then((res) => {
        if (active) setAreas(res.data);
      })
      .catch(() => {
        if (active) setAreas([]);
      })
      .finally(() => {
        if (active) setAreaLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!catLoading && !areaLoading) {
      ScrollTrigger.refresh();
    }
  }, [catLoading, areaLoading, categories.length]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-anim]", {
        y: 24,
        autoAlpha: 0,
        duration: 0.72,
        ease: "power2.out",
        stagger: 0.09,
      });
    }, hero);

    return () => ctx.revert();
  }, []);

  const activePrep =
    PREP_GUIDES.find((g) => g.id === activePrepId) ?? PREP_GUIDES[0];

  return (
    <main className="overflow-x-clip">
      {/* Section 1: Hero */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-[var(--border)] bg-white"
      >
        <AmbientLeaves />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-16 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:pb-28 lg:pt-24">
          <div className="space-y-7 lg:col-span-6">
            <h1
              data-hero-anim
              className="text-[2.6rem] font-extrabold leading-[1.06] tracking-[-0.035em] text-[var(--foreground)] sm:text-[3.4rem] lg:text-[4.15rem]"
            >
              Scheduled waste pickup built for clean recycling.
            </h1>
            <p
              data-hero-anim
              className="max-w-xl text-lg leading-relaxed text-[var(--muted-foreground)] sm:text-[1.15rem]"
            >
              Book doorstep collection across Dhaka in minutes, pay strictly for
              verified actual weight, and follow every material through sorting
              and recovery.
            </p>
            <div data-hero-anim className="flex flex-wrap gap-3.5 pt-1">
              <Link href={pickupHref}>
                <Button size="lg">
                  Request Waste Pickup
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="outline" size="lg">
                  Explore Services
                </Button>
              </Link>
            </div>
          </div>

          <div data-hero-anim className="lg:col-span-6 lg:pb-6">
            <HeroMedia />
          </div>
        </div>
      </section>

      {/* Section 2: Dynamic Waste Categories */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]">
              Waste categories we collect
            </h2>
            <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              Live categories managed directly in the Admin Dashboard. Open any
              card to review accepted items and per-kilogram pricing.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-1.5 text-base font-semibold text-[var(--primary)] underline-offset-4 hover:underline"
          >
            View all categories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12">
          {catLoading ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-96 animate-pulse rounded-2xl border border-[var(--border)] bg-white"
                />
              ))}
            </div>
          ) : catError ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--danger)]/25 bg-[var(--danger-surface)] p-6 text-base text-[var(--danger)]">
              <span>{catError}</span>
              <Button variant="outline" size="sm" onClick={loadCatalog}>
                Try again
              </Button>
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-white px-6 py-16 text-center">
              <p className="text-lg font-bold text-[var(--foreground)]">
                No active waste categories published yet
              </p>
              <p className="mx-auto mt-2 max-w-md text-base text-[var(--muted-foreground)]">
                Active categories added by Admin appear here and on Services
                automatically.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((cat) => (
                <motion.article
                  key={cat.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white transition-colors hover:border-[var(--primary)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--muted)]">
                    <Image
                      src={cat.imageUrl}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-xl font-bold leading-snug text-[var(--foreground)]">
                          {cat.name}
                        </h3>
                        <span className="shrink-0 text-sm font-bold tabular-nums text-[var(--primary)]">
                          BDT {cat.pricePerKgBdt}/kg
                        </span>
                      </div>
                      <p className="line-clamp-3 text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                        {cat.description}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-fit"
                      onClick={() => setSelectedCategory(cat)}
                    >
                      Learn More
                    </Button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Why Choose Us */}
      <section className="border-y border-[var(--border)] bg-white">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]">
              Why choose EcoCycle
            </h2>
            <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              Built so households, businesses, and collection teams always work
              from the same verified weights, prices, and statuses.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex h-full flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-7"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[var(--primary)] shadow-[0_1px_2px_rgba(13,31,23,0.06)]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-bold leading-snug text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: How It Works (GSAP ScrollTrigger sticky story) */}
      <HowItWorksScroll />

      {/* Section 5: Recycling Awareness */}
      <section className="relative overflow-hidden border-y border-[var(--border)] bg-[var(--muted)]">
        <AwarenessCanvas />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-5">
              <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.6rem]">
                Better sorting starts before pickup day
              </h2>
              <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
                Separating dry recyclables from food scraps keeps clean paper,
                glass, plastic, and metal usable at partner yards instead of
                contaminated in landfills.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-[var(--border)] bg-white p-6">
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  Keep materials dry
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                  Moisture weakens cardboard and paper fibers, making clean
                  pulping difficult.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-white p-6">
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  Rinse food containers
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                  A quick rinse removes oils and liquids that spoil whole
                  collection batches.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-white p-6">
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  Group similar categories
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                  Separate glass, metal, plastic, and paper so Operators weigh
                  each category accurately.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-white p-6">
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  Reduce before recycling
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                  Reusing sturdy jars, bags, and boxes prevents waste from
                  entering the stream at all.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6A: Interactive Waste Prep Guide */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]">
            Quick sorting guide
          </h2>
          <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
            Switch between common materials for practical prep steps before your
            Operator arrives.
          </p>
        </div>

        <div
          className="mt-9 flex flex-wrap gap-2.5"
          role="tablist"
          aria-label="Material sorting guide"
        >
          {PREP_GUIDES.map((guide) => {
            const active = guide.id === activePrepId;
            return (
              <button
                key={guide.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActivePrepId(guide.id)}
                className={`rounded-full px-5 py-2.5 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                  active
                    ? "bg-[var(--primary)] text-white"
                    : "border border-[var(--border-strong)] bg-white text-[var(--foreground)] hover:border-[var(--primary)] hover:bg-[var(--muted)]"
                }`}
              >
                {guide.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white p-7 sm:p-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePrep.id}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="grid gap-8 md:grid-cols-12"
            >
              <div className="space-y-2.5 md:col-span-5">
                <h3 className="text-2xl font-bold text-[var(--foreground)]">
                  {activePrep.label} recycling tips
                </h3>
                <p className="text-base leading-relaxed text-[var(--muted-foreground)]">
                  {activePrep.summary}
                </p>
              </div>
              <ul className="space-y-3 text-[15px] text-[var(--foreground)] md:col-span-7">
                {activePrep.tips.map((tip) => (
                  <li
                    key={tip}
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-5 py-3.5 leading-relaxed"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Section 6B: Active Service Areas & AI Assistant Spotlight */}
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-6 lg:pb-28">
        <div className="grid gap-7 lg:grid-cols-12">
          <div className="rounded-3xl border border-[var(--border)] bg-white p-8 sm:p-10 lg:col-span-7">
            <div className="flex items-center gap-3 text-[var(--primary)]">
              <MapPin className="h-6 w-6" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                Active service coverage
              </h2>
            </div>
            <p className="mt-2.5 text-base leading-relaxed text-[var(--muted-foreground)]">
              Neighborhoods currently accepting doorstep waste collection
              requests.
            </p>
            <div className="mt-7">
              {areaLoading ? (
                <div className="h-16 animate-pulse rounded-xl bg-[var(--muted)]" />
              ) : areas.length === 0 ? (
                <p className="rounded-xl bg-[var(--background)] px-5 py-5 text-base text-[var(--muted-foreground)]">
                  No active service areas published yet. Areas added by the
                  Admin appear here automatically.
                </p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {areas.map((area) => (
                    <span
                      key={area.id}
                      className="rounded-full border border-[var(--border-strong)] bg-[var(--muted)] px-4 py-2 text-[15px] font-semibold text-[var(--foreground)]"
                    >
                      {area.name}, {area.city}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-7 rounded-3xl bg-[var(--foreground)] p-8 text-white sm:p-10 lg:col-span-5">
            <div className="space-y-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-bold leading-snug tracking-tight text-white sm:text-3xl">
                Not sure which category fits?
              </h2>
              <p className="text-base leading-relaxed text-[#c9ddd2]">
                Ask EcoCycle Assistant about accepted materials, prep tips, or
                how pickup billing works.
              </p>
            </div>
            <Button
              variant="outline"
              size="lg"
              onClick={() =>
                window.dispatchEvent(new Event("ecocycle:open-assistant"))
              }
              className="w-fit border-white bg-white text-[var(--foreground)] hover:bg-[var(--muted)]"
            >
              Open EcoCycle Assistant
            </Button>
          </div>
        </div>
      </section>

      <CategoryDetailModal
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
      />
    </main>
  );
}
