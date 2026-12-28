"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Quote, Star } from "lucide-react";

interface ReviewItem {
  id: string;
  name: string;
  area: string;
  role: string;
  rating: number;
  date: string;
  text: string;
}

const FEATURED_REVIEW: ReviewItem = {
  id: "featured",
  name: "Nusrat Jahan",
  area: "Dhanmondi",
  role: "Household Customer",
  rating: 5,
  date: "Nov 2026",
  text: "We used to store dry cardboard, glass jars, and PET bottles on our balcony for weeks with no reliable pickup. With EcoCycle, the Operator arrived inside the afternoon slot, weighed every sack right at our gate, and the invoice matched to the paisa before I paid online.",
};

const REVIEWS: ReviewItem[] = [
  {
    id: "r1",
    name: "Tanvir Ahmed",
    area: "Mirpur DOHS",
    role: "Small Office Admin",
    rating: 5,
    date: "Dec 2026",
    text: "Our studio clears shredded office paper and old cables every two weeks. Having separate category rates and a proper receipt trail makes monthly accounting effortless.",
  },
  {
    id: "r2",
    name: "Farhana Rahman",
    area: "Uttara Sector 7",
    role: "Apartment Resident",
    rating: 5,
    date: "Nov 2026",
    text: "What stands out is honest weighing. I entered a rough estimate when booking, the Operator logged exact kg on pickup day, and I could track sorting status from my dashboard.",
  },
  {
    id: "r3",
    name: "Mahmudul Hasan",
    area: "Banani",
    role: "Cafe Owner",
    rating: 5,
    date: "Oct 2026",
    text: "Glass bottles and aluminum tins pile up fast in a cafe. Scheduling a recurring morning pickup kept our back alley clean without calling three different vendors.",
  },
  {
    id: "r4",
    name: "Sadia Islam",
    area: "Mohammadpur",
    role: "Homeowner",
    rating: 5,
    date: "Nov 2026",
    text: "The sorting tips in the quick guide actually helped us rinse plastics properly before collection day. Zero hidden charges and polite Operators every single time.",
  },
  {
    id: "r5",
    name: "Rakibul Karim",
    area: "Dhanmondi",
    role: "Verified Customer",
    rating: 4,
    date: "Oct 2026",
    text: "Smooth booking flow and clear status updates from Requested to Completed. Would love to see even more weekend evening slots as coverage grows across Dhaka.",
  },
];

function StarRow({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5 text-[var(--secondary)]"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating ? "fill-current" : "text-[var(--border-strong)]"
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function PublicReviews() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-labelledby="reviews-heading"
      className="border-y border-[var(--border)] bg-[var(--surface-soft)]"
    >
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Community feedback
            </p>
            <h2
              id="reviews-heading"
              className="text-3xl font-bold leading-[1.12] tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.65rem]"
            >
              Trusted by Dhaka households &amp; offices
            </h2>
            <p className="text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              Illustrative feedback highlighting how doorstep weighing, clear
              rates, and tracked sorting work in everyday neighborhoods.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-4 shadow-[0_10px_28px_-18px_rgba(13,31,23,0.2)]">
            <div className="text-4xl font-extrabold tabular-nums tracking-tight text-[var(--foreground)]">
              4.9
            </div>
            <div className="space-y-1">
              <StarRow rating={5} />
              <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                Average pickup rating
              </p>
            </div>
          </div>
        </div>

        {/* Featured review */}
        <motion.article
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative mt-12 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[0_18px_46px_-28px_rgba(13,31,23,0.28)] sm:p-10"
        >
          <span
            aria-hidden="true"
            className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--secondary-soft)] text-[var(--secondary-ink)]"
          >
            <Quote className="h-6 w-6" />
          </span>
          <StarRow rating={FEATURED_REVIEW.rating} />
          <blockquote className="mt-5 max-w-4xl text-xl font-medium leading-relaxed text-[var(--foreground)] sm:text-2xl">
            &ldquo;{FEATURED_REVIEW.text}&rdquo;
          </blockquote>
          <div className="mt-7 flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-[var(--primary-foreground)]">
              {getInitials(FEATURED_REVIEW.name)}
            </span>
            <div>
              <p className="text-sm font-bold text-[var(--foreground)]">
                {FEATURED_REVIEW.name}
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                {FEATURED_REVIEW.role} &middot; {FEATURED_REVIEW.area} &middot;{" "}
                {FEATURED_REVIEW.date}
              </p>
            </div>
          </div>
        </motion.article>

        {/* Review grid */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.map((review, idx) => (
            <motion.article
              key={review.id}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.4,
                delay: prefersReduced ? 0 : Math.min(idx * 0.06, 0.25),
                ease: "easeOut",
              }}
              className="flex h-full flex-col justify-between gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-transform duration-200 hover:-translate-y-1 hover:border-[var(--primary)]/50"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <StarRow rating={review.rating} />
                  <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
                    {review.date}
                  </span>
                </div>
                <p className="text-[15px] leading-relaxed text-[var(--foreground)]">
                  &ldquo;{review.text}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-3 border-t border-[var(--border)] pt-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-ink)]">
                  {getInitials(review.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[var(--foreground)]">
                    {review.name}
                  </p>
                  <p className="truncate text-xs text-[var(--muted-foreground)]">
                    {review.role} &middot; {review.area}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
