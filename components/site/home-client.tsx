"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  MapPin,
  Scale,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AmbientLeaves } from "@/components/site/ambient-leaves";
import { AwarenessCanvas } from "@/components/site/awareness-canvas";
import {
  CategoryDetailModal,
  usePickupHref,
} from "@/components/site/category-detail-modal";
import { HeroIllustration } from "@/components/site/hero-illustration";
import { HowItWorksScroll } from "@/components/site/how-it-works-scroll";
import { Button } from "@/components/ui/button";
import {
  publicCatalogApi,
  type PublicArea,
  type PublicCategory,
} from "@/lib/api/public";

const ThreeEcoLoop = dynamic(
  () =>
    import("@/components/site/three-eco-loop").then((m) => m.ThreeEcoLoop),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="h-32 w-32 rounded-full bg-[var(--muted)] sm:h-36 sm:w-36"
      />
    ),
  }
);

const WHY_CHOOSE_ITEMS = [
  {
    title: "Actual-weight billing",
    description:
      "Estimated weights help plan the pickup; final fees are calculated strictly on the backend from verified collected weight and saved unit prices.",
    icon: Scale,
  },
  {
    title: "Scheduled local pickups",
    description:
      "Admin reviews each request and assigns an active Operator to confirm a reliable pickup date and time slot inside your service area.",
    icon: Truck,
  },
  {
    title: "Verified online payments",
    description:
      "Every checkout session is verified server-side with SSLCommerz before a request moves to paid and enters recycling.",
    icon: ShieldCheck,
  },
  {
    title: "Clear sorting outcomes",
    description:
      "Operators record recyclable and non-recyclable quantities per category so households and Admins see transparent outcomes.",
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
      "Empty liquids and give bottles a quick rinse so food residue does not spoil nearby paper.",
      "Flatten PET bottles to save collection space and keep caps on when accepted locally.",
      "Keep greasy takeout tubs separate from clean packaging plastics.",
    ],
  },
  {
    id: "paper",
    label: "Paper",
    summary:
      "Dry, clean fibers break down into new pulp far more reliably than wet or greased sheets.",
    tips: [
      "Break down cardboard boxes flat and remove thick plastic tape where possible.",
      "Bundle newspapers and office paper dry away from kitchen moisture.",
      "Keep oil-soaked food boxes and used tissues out of clean paper piles.",
    ],
  },
  {
    id: "glass",
    label: "Glass",
    summary:
      "Glass can be melted and reformed repeatedly when sorted cleanly without ceramics.",
    tips: [
      "Rinse jars and bottles before pickup and remove metal lids to recycle separately.",
      "Place glass upright inside a sturdy box so Operators can handle it safely.",
      "Never mix drinking glasses, mirrors, or ceramic mugs with container glass.",
    ],
  },
  {
    id: "metal",
    label: "Metal",
    summary:
      "Aluminum and steel cans melt down cleanly and retain strong material quality.",
    tips: [
      "Empty and rinse beverage or food cans to prevent odors during storage.",
      "Keep sharp tin lids tucked safely inside the can before handing over.",
      "Group clean aluminum foil together rather than leaving loose scraps.",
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
    const hero = heroRef.current;
    if (!hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-anim]", {
        y: 22,
        autoAlpha: 0,
        duration: 0.7,
        ease: "power2.out",
        stagger: 0.08,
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
        className="relative overflow-hidden border-b border-[var(--border)] bg-gradient-to-b from-white to-[var(--background)]"
      >
        <AmbientLeaves />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
          <div className="space-y-6 lg:col-span-6">
            <h1
              data-hero-anim
              className="text-4xl font-semibold leading-[1.1] tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-[3.35rem]"
            >
              Scheduled waste pickup built for clean recycling.
            </h1>
            <p
              data-hero-anim
              className="max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg"
            >
              Request doorstep waste collection in minutes, pay only for the
              verified weight collected, and see how every category is sorted
              and processed.
            </p>
            <div data-hero-anim className="flex flex-wrap gap-3 pt-1">
              <Link href={pickupHref}>
                <Button size="lg">
                  Request Waste Pickup
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="outline" size="lg">
                  Explore Services
                </Button>
              </Link>
            </div>
          </div>

          <div data-hero-anim className="relative lg:col-span-6">
            <HeroIllustration />
            <div className="pointer-events-auto absolute -bottom-6 -left-4 hidden items-center justify-center rounded-2xl border border-[var(--border)] bg-white/95 p-2 shadow-lg backdrop-blur sm:flex lg:-left-8">
              <ThreeEcoLoop />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Dynamic Waste Categories */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Waste categories we collect
            </h2>
            <p className="text-base text-[var(--muted-foreground)]">
              Loaded directly from active Admin categories. Select any card to
              inspect accepted examples and current pricing per kilogram.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)] hover:underline underline-offset-4"
          >
            View all categories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10">
          {catLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-[var(--border)] bg-white"
                />
              ))}
            </div>
          ) : catError ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--danger)]/25 bg-[var(--danger-surface)] p-6 text-sm text-[var(--danger)]">
              <span>{catError}</span>
              <Button variant="outline" size="sm" onClick={loadCatalog}>
                Try again
              </Button>
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-white px-6 py-14 text-center">
              <p className="text-base font-medium text-[var(--foreground)]">
                No active waste categories published yet
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
                Once the Admin adds and activates waste categories, they appear
                here and on Services automatically.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((cat) => (
                <motion.article
                  key={cat.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white"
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
                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-semibold text-[var(--foreground)]">
                          {cat.name}
                        </h3>
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--primary)]">
                          BDT {cat.pricePerKgBdt}/kg
                        </span>
                      </div>
                      <p className="line-clamp-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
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
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Why choose EcoCycle
            </h2>
            <p className="text-base text-[var(--muted-foreground)]">
              Designed so households, businesses, and collection teams always
              work from the same verified weights, prices, and statuses.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex h-full flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[var(--primary)] shadow-xs">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-semibold text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: How It Works (GSAP ScrollTrigger) */}
      <HowItWorksScroll />

      {/* Section 5: Recycling Awareness */}
      <section className="relative overflow-hidden border-y border-[var(--border)] bg-[#edf4f0]">
        <AwarenessCanvas />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-5">
              <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
                Better sorting starts before pickup day
              </h2>
              <p className="text-base leading-relaxed text-[var(--muted-foreground)]">
                Separating dry recyclables from food waste keeps clean paper,
                glass, plastic, and metal usable at partner recycling centers
                instead of ending up contaminated in landfill.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-[var(--border)] bg-white/95 p-5">
                <h3 className="font-semibold text-[var(--foreground)]">
                  Keep materials dry
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  Moisture weakens cardboard and paper fibers, making clean
                  pulping difficult.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-white/95 p-5">
                <h3 className="font-semibold text-[var(--foreground)]">
                  Rinse food containers
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  A quick rinse removes oils and liquids that spoil whole
                  collection batches.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-white/95 p-5">
                <h3 className="font-semibold text-[var(--foreground)]">
                  Group similar categories
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  Separate glass, metal, plastic, and paper so Operators weigh
                  each category accurately.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-white/95 p-5">
                <h3 className="font-semibold text-[var(--foreground)]">
                  Reduce before recycling
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  Reusing sturdy jars, bags, and boxes prevents waste from
                  entering the stream at all.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6A: Interactive Waste Prep Guide */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            Quick sorting guide
          </h2>
          <p className="text-base text-[var(--muted-foreground)]">
            Switch between common recyclable materials for practical preparation
            tips before your Operator arrives.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Material sorting guide">
          {PREP_GUIDES.map((guide) => {
            const active = guide.id === activePrepId;
            return (
              <button
                key={guide.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActivePrepId(guide.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                  active
                    ? "bg-[var(--primary)] text-white"
                    : "border border-[var(--border-strong)] bg-white text-[var(--foreground)] hover:bg-[var(--muted)]"
                }`}
              >
                {guide.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white p-6 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePrep.id}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="grid gap-6 md:grid-cols-12"
            >
              <div className="space-y-2 md:col-span-5">
                <h3 className="text-xl font-semibold text-[var(--foreground)]">
                  {activePrep.label} recycling tips
                </h3>
                <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {activePrep.summary}
                </p>
              </div>
              <ul className="space-y-3 text-sm text-[var(--foreground)] md:col-span-7">
                {activePrep.tips.map((tip) => (
                  <li
                    key={tip}
                    className="rounded-xl bg-[var(--background)] px-4 py-3 leading-relaxed"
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
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-6 lg:pb-24">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[var(--border)] bg-white p-7 sm:p-9 lg:col-span-7">
            <div className="flex items-center gap-2.5 text-[var(--primary)]">
              <MapPin className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-xl font-semibold text-[var(--foreground)]">
                Active service coverage
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Live list of areas currently accepting waste collection requests.
            </p>
            <div className="mt-6">
              {areaLoading ? (
                <div className="h-16 animate-pulse rounded-xl bg-[var(--muted)]" />
              ) : areas.length === 0 ? (
                <p className="rounded-xl bg-[var(--background)] px-4 py-5 text-sm text-[var(--muted-foreground)]">
                  No active service areas published yet. Areas added by the
                  Admin appear here automatically.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {areas.map((area) => (
                    <span
                      key={area.id}
                      className="rounded-full border border-[var(--border)] bg-[var(--background)] px-3.5 py-1.5 text-sm font-medium text-[var(--foreground)]"
                    >
                      {area.name}, {area.city}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#0e3f2d] p-7 text-white sm:p-9 lg:col-span-5">
            <div className="space-y-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-semibold tracking-tight">
                Not sure which category fits?
              </h2>
              <p className="text-sm leading-relaxed text-[#cce0d5]">
                Ask EcoCycle Assistant about accepted materials, preparation
                steps, or how our pickup workflow operates.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() =>
                window.dispatchEvent(new Event("ecocycle:open-assistant"))
              }
              className="w-fit border-white/25 bg-white text-[#0e3f2d] hover:bg-[#e8f2ec]"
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
