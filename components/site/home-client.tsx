"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Building2,
  MapPin,
  Scale,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AmbientLeaves } from "@/components/site/ambient-leaves";
import { AwarenessCanvas } from "@/components/site/awareness-canvas";
import {
  CategoryDetailModal,
  usePickupHref,
} from "@/components/site/category-detail-modal";
import { CountUp } from "@/components/site/count-up";
import { HeroMedia } from "@/components/site/hero-illustration";
import { HowItWorksScroll } from "@/components/site/how-it-works-scroll";
import { IntroPreloader } from "@/components/site/intro-preloader";
import { PublicReviews } from "@/components/site/public-reviews";
import { Button } from "@/components/ui/button";
import {
  publicCatalogApi,
  type PublicArea,
  type PublicCategory,
  type PublicRecyclingCenter,
} from "@/lib/api/public";

gsap.registerPlugin(ScrollTrigger);

const WHY_CHOOSE_ITEMS = [
  {
    title: "Actual-weight billing",
    description:
      "Estimated weights help plan your van. Final fees are computed strictly on the backend from verified actual kg and saved unit prices.",
    icon: Scale,
    tint: "bg-[var(--muted)] text-[var(--primary)]",
  },
  {
    title: "Scheduled Dhaka pickups",
    description:
      "Admins approve every request and assign an active Operator to confirm a reliable date and time slot in your neighborhood.",
    icon: Truck,
    tint: "bg-[var(--secondary-soft)] text-[var(--secondary-ink)]",
  },
  {
    title: "Server-verified payments",
    description:
      "Online checkouts run through SSLCommerz and move to Paid only after backend transaction validation confirms the exact amount.",
    icon: ShieldCheck,
    tint: "bg-[var(--accent-soft)] text-[var(--accent-ink)]",
  },
  {
    title: "Transparent sorting logs",
    description:
      "Operators reconcile recyclable and non-recyclable quantities per category against real processing centers after every pickup.",
    icon: Sparkles,
    tint: "bg-[var(--muted)] text-[var(--primary)]",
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
  const pageRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const pickupHref = usePickupHref();
  const prefersReduced = useReducedMotion();

  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [areas, setAreas] = useState<PublicArea[]>([]);
  const [centers, setCenters] = useState<PublicRecyclingCenter[]>([]);
  const [catLoading, setCatLoading] = useState(true);
  const [catError, setCatError] = useState<string | null>(null);
  const [areaLoading, setAreaLoading] = useState(true);
  const [areaError, setAreaError] = useState(false);
  const [centerLoading, setCenterLoading] = useState(true);
  const [centerError, setCenterError] = useState(false);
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
        if (active) {
          setAreas([]);
          setAreaError(true);
        }
      })
      .finally(() => {
        if (active) setAreaLoading(false);
      });

    publicCatalogApi
      .getRecyclingCenters()
      .then((res) => {
        if (active) setCenters(res.data);
      })
      .catch(() => {
        if (active) {
          setCenters([]);
          setCenterError(true);
        }
      })
      .finally(() => {
        if (active) setCenterLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!catLoading && !areaLoading && !centerLoading) {
      ScrollTrigger.refresh();
    }
  }, [catLoading, areaLoading, centerLoading, categories.length]);

  useEffect(() => {
    const hero = heroRef.current;
    const page = pageRef.current;
    if (!hero || !page) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hero-anim]", {
          y: 26,
          autoAlpha: 0,
          duration: 0.72,
          ease: "power3.out",
          stagger: 0.08,
          delay: 0.08,
        });

        gsap.utils.toArray<HTMLElement>("[data-scroll-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 24,
            autoAlpha: 0,
            duration: 0.62,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          });
        });
      });
    }, page);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const minRateMinor = useMemo(() => {
    if (categories.length === 0) return null;
    return categories.reduce(
      (min, cat) => (cat.pricePerKgMinor < min ? cat.pricePerKgMinor : min),
      categories[0]!.pricePerKgMinor
    );
  }, [categories]);

  const minRateBdt = useMemo(() => {
    if (minRateMinor === null) return null;
    const whole = minRateMinor % 100 === 0;
    return whole
      ? String(minRateMinor / 100)
      : (minRateMinor / 100).toFixed(2);
  }, [minRateMinor]);

  const activePrep =
    PREP_GUIDES.find((g) => g.id === activePrepId) ?? PREP_GUIDES[0];

  const statsReady = !catLoading && !areaLoading && !centerLoading;

  return (
    <main ref={pageRef} className="overflow-x-clip">
      <IntroPreloader />

      {/* Section 1: Dual-Font & Dual-Color Editorial Hero */}
      <section
        ref={heroRef}
        className="hero-glow relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]"
      >
        <AmbientLeaves />
        <div className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-6 lg:pb-20 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-6 lg:col-span-6">
              <div
                data-hero-anim
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--primary)]"
              >
                <span className="h-2 w-2 rounded-full bg-[var(--secondary)]" />
                Dhaka Doorstep Recycling &middot; Verified Digital Weighing
              </div>

              <h1
                data-hero-anim
                className="text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-[var(--foreground)] sm:text-[3.45rem] lg:text-[4.1rem]"
              >
                Scheduled waste pickup{" "}
                <span className="font-serif-display block font-normal italic tracking-[-0.01em] text-[var(--primary)]">
                  for cleaner cities.
                </span>
              </h1>

              <p
                data-hero-anim
                className="max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg"
              >
                Book reliable doorstep collection across Dhaka in minutes, pay
                strictly for verified actual kilograms, and follow every
                material through sorting and recovery.
              </p>

              <div data-hero-anim className="flex flex-wrap gap-3.5 pt-2">
                <Link href={pickupHref}>
                  <Button variant="secondary" size="lg">
                    Schedule a Pickup
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </Link>
                <Link href="/services">
                  <Button variant="outline" size="lg">
                    Explore Waste Rates
                  </Button>
                </Link>
              </div>
            </div>

            <div data-hero-anim className="lg:col-span-6 lg:pb-6">
              <HeroMedia
                minRateBdt={minRateBdt}
                centersCount={centerError || centerLoading ? null : centers.length}
              />
            </div>
          </div>

          {/* Live Platform Statistics Strip — real MongoDB data only */}
          <div
            data-hero-anim
            id="platform-metrics"
            aria-label="Live EcoCycle catalog statistics"
            className="mt-14 rounded-2xl border border-[var(--border)] bg-[var(--background)]/88 p-5 backdrop-blur-sm sm:p-6"
          >
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 sm:gap-6">
              <div className="space-y-1">
                <p className="text-2xl font-extrabold tabular-nums text-[var(--primary)] sm:text-3xl">
                  {areaLoading ? (
                    <span className="inline-block h-8 w-12 animate-pulse rounded-lg bg-[var(--muted)]" />
                  ) : areaError ? (
                    "—"
                  ) : (
                    <CountUp target={areas.length} />
                  )}
                </p>
                <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Active Dhaka zones
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-2xl font-extrabold tabular-nums text-[var(--accent)] sm:text-3xl">
                  {catLoading ? (
                    <span className="inline-block h-8 w-12 animate-pulse rounded-lg bg-[var(--muted)]" />
                  ) : catError ? (
                    "—"
                  ) : (
                    <CountUp target={categories.length} />
                  )}
                </p>
                <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Active waste categories
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-2xl font-extrabold tabular-nums text-[var(--foreground)] sm:text-3xl">
                  {centerLoading ? (
                    <span className="inline-block h-8 w-12 animate-pulse rounded-lg bg-[var(--muted)]" />
                  ) : centerError ? (
                    "—"
                  ) : (
                    <CountUp target={centers.length} />
                  )}
                </p>
                <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Partner recycling centers
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-2xl font-extrabold tabular-nums text-[var(--secondary)] sm:text-3xl">
                  {catLoading ? (
                    <span className="inline-block h-8 w-20 animate-pulse rounded-lg bg-[var(--muted)]" />
                  ) : minRateMinor !== null ? (
                    <CountUp
                      prefix="৳"
                      target={minRateMinor / 100}
                      decimals={minRateMinor % 100 === 0 ? 0 : 2}
                      suffix="/kg"
                    />
                  ) : (
                    "—"
                  )}
                </p>
                <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Starting published rate
                </p>
              </div>
            </div>
            {statsReady && (
              <p className="mt-4 border-t border-[var(--border)]/80 pt-3 text-[11px] font-medium text-[var(--muted-foreground)]">
                Live catalog counts loaded directly from EcoCycle&rsquo;s active
                database records.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Dynamic Waste Categories (Background Surface) */}
      <section className="bg-[var(--background)]">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
          <div
            data-scroll-reveal
            className="flex flex-wrap items-end justify-between gap-6"
          >
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
                Live pricing catalog
              </p>
              <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]">
                Waste categories we collect
              </h2>
              <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
                Live categories managed directly in the Admin Dashboard. Open
                any card to review accepted items and per-kilogram pricing.
              </p>
            </div>
            <Link
              href="/waste-categories"
              className="group inline-flex items-center gap-1.5 text-base font-semibold text-[var(--primary)] underline-offset-4 hover:underline"
            >
              View all categories
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="mt-12">
            {catLoading ? (
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-96 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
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
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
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
                {categories.slice(0, 6).map((cat, idx) => (
                  <motion.article
                    key={cat.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={prefersReduced ? undefined : { y: -5 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.36,
                      delay: prefersReduced ? 0 : Math.min(idx * 0.05, 0.2),
                      ease: "easeOut",
                    }}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--primary)] hover:shadow-[0_18px_36px_-22px_rgba(12,107,71,0.35)]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--muted)]">
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                      <span className="absolute right-3 top-3 rounded-full bg-[var(--surface)]/92 px-3 py-1 text-xs font-bold tabular-nums text-[var(--primary)] shadow-sm backdrop-blur-sm">
                        BDT {cat.pricePerKgBdt}/kg
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                      <div className="space-y-2.5">
                        <h3 className="text-xl font-bold leading-snug text-[var(--foreground)]">
                          {cat.name}
                        </h3>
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
        </div>
      </section>

      {/* Section 3: Why Choose Us (Warm Ivory / Dark Charcoal-Green Alt Surface) */}
      <section className="border-y border-[var(--border)] bg-[var(--surface-alt)]">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
          <div data-scroll-reveal className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--secondary-ink)]">
              Why EcoCycle
            </p>
            <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]">
              Built for honest weighing &amp; clean recovery
            </h2>
            <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              Households, businesses, and collection teams always work from the
              same verified weights, prices, and statuses.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.36,
                    delay: prefersReduced ? 0 : idx * 0.06,
                    ease: "easeOut",
                  }}
                  className="flex h-full flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 transition-colors hover:border-[var(--primary)]/50"
                >
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${item.tint}`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-bold leading-snug text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: How It Works (GSAP ScrollTrigger 5-step animated timeline) */}
      <div className="bg-[var(--background)]">
        <HowItWorksScroll />
      </div>

      {/* Section 5: Recycling Awareness (Soft Mint / Deep Obsidian Tint) */}
      <section className="relative overflow-hidden border-y border-[var(--border)] bg-[var(--surface-soft)]">
        <AwarenessCanvas />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div data-scroll-reveal className="space-y-5 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                Sorting habits
              </p>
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
              {[
                {
                  title: "Keep materials dry",
                  body: "Moisture weakens cardboard and paper fibers, making clean pulping difficult.",
                },
                {
                  title: "Rinse food containers",
                  body: "A quick rinse removes oils and liquids that spoil whole collection batches.",
                },
                {
                  title: "Group similar categories",
                  body: "Separate glass, metal, plastic, and paper so Operators weigh each category accurately.",
                },
                {
                  title: "Reduce before recycling",
                  body: "Reusing sturdy jars, bags, and boxes prevents waste from entering the stream at all.",
                },
              ].map((tip, idx) => (
                <motion.div
                  key={tip.title}
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={prefersReduced ? undefined : { y: -3 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.35,
                    delay: prefersReduced ? 0 : idx * 0.05,
                  }}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--accent)]/50"
                >
                  <h3 className="text-lg font-bold text-[var(--foreground)]">
                    {tip.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted-foreground)]">
                    {tip.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6A: Interactive Waste Prep Guide with layoutId Tab Indicator */}
      <section className="bg-[var(--background)]">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
          <div data-scroll-reveal className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
              Prep checklist
            </p>
            <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]">
              Quick sorting guide
            </h2>
            <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              Switch between common materials for practical prep steps before
              your Operator arrives.
            </p>
          </div>

          <div
            className="mt-9 inline-flex flex-wrap gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1.5"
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
                  className={`relative rounded-full px-5 py-2 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                    active
                      ? "text-[var(--primary-foreground)]"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-prep-pill"
                      transition={{
                        type: "spring",
                        stiffness: prefersReduced ? 999 : 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-[var(--primary)]"
                    />
                  )}
                  <span className="relative z-10">{guide.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePrep.id}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReduced ? 0 : 0.2 }}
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
        </div>
      </section>

      {/* Section 6B: Honest Illustrative Community Scenarios */}
      <PublicReviews />

      {/* Section 7: Active Service Areas, Partner Centers & AI Spotlight */}
      <section className="bg-[var(--background)]">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6">
          <div className="grid gap-7 lg:grid-cols-12">
            <div
              data-scroll-reveal
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10 lg:col-span-7"
            >
              <div className="flex items-center gap-3 text-[var(--accent)]">
                <MapPin className="h-6 w-6" aria-hidden="true" />
                <h2 className="text-2xl font-bold text-[var(--foreground)]">
                  Active service coverage
                </h2>
              </div>
              <p className="mt-2.5 text-base leading-relaxed text-[var(--muted-foreground)]">
                Neighborhoods and partner recycling centers currently active in
                EcoCycle.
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
                        className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-4 py-2 text-[15px] font-semibold text-[var(--accent-ink)]"
                      >
                        {area.name}, {area.city}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {!centerLoading && centers.length > 0 && (
                <div className="mt-7 border-t border-[var(--border)] pt-6">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                    <Building2
                      className="h-4 w-4 text-[var(--primary)]"
                      aria-hidden="true"
                    />
                    Partner sorting centers
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {centers.map((center) => (
                      <div
                        key={center.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3"
                      >
                        <p className="text-sm font-bold text-[var(--foreground)]">
                          {center.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                          {center.address}, {center.city}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div
              data-scroll-reveal
              className="flex flex-col justify-between gap-7 rounded-3xl border border-[#1d4b37] bg-[#0b3324] p-8 text-white sm:p-10 lg:col-span-5"
            >
              <div className="space-y-4">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#22c55e]/20 text-[#4ade80]">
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
                variant="accent"
                size="lg"
                onClick={() =>
                  window.dispatchEvent(new Event("ecocycle:open-assistant"))
                }
                className="w-fit"
              >
                Open EcoCycle Assistant
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Strong Final CTA Band before Footer */}
      <section className="relative overflow-hidden bg-[#09281c] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_15%_50%,rgba(34,197,94,0.16),transparent_65%),radial-gradient(45%_70%_at_85%_40%,rgba(245,158,11,0.14),transparent_65%)]"
        />
        <div
          data-scroll-reveal
          className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-20 sm:px-6 lg:flex-row lg:items-center lg:py-24"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#f59e0b]">
              Ready when you are
            </p>
            <h2 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[2.8rem]">
              Clear your recyclables with{" "}
              <span className="font-serif-display font-normal italic text-[#4ade80]">
                one scheduled visit.
              </span>
            </h2>
            <p className="text-base leading-relaxed text-[#c7dfd2] sm:text-lg">
              Pick your Dhaka neighborhood, list estimated kilograms, and pay
              only after your Operator weighs and logs the collection.
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <Link href={pickupHref}>
              <Button variant="secondary" size="lg">
                Book Your First Pickup
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </Link>
            <Button
              variant="outline"
              size="lg"
              onClick={() =>
                window.dispatchEvent(new Event("ecocycle:open-assistant"))
              }
              className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              Chat with EcoCycle AI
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
