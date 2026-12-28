"use client";

import { Mail, MapPin, Phone, Recycle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { XLogo } from "@/components/shared/x-logo";
import { publicCatalogApi, type PublicCategory } from "@/lib/api/public";

function cleanHttpUrl(raw: string | undefined): string | null {
  const val = raw?.trim();
  if (!val) return null;
  try {
    const parsed = new URL(val);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "support@ecocycle.com.bd";
const CONTACT_PHONE =
  process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "+880 1711-000000";
const SOCIAL_X_URL = cleanHttpUrl(process.env.NEXT_PUBLIC_SOCIAL_X_URL);
const SOCIAL_FACEBOOK_URL = cleanHttpUrl(
  process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK_URL
);
const SOCIAL_LINKEDIN_URL = cleanHttpUrl(
  process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN_URL
);

export function Footer() {
  const [categories, setCategories] = useState<PublicCategory[]>([]);

  useEffect(() => {
    let active = true;
    publicCatalogApi
      .getCategories()
      .then((res) => {
        if (active) setCategories(res.data.slice(0, 6));
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const hasSocialLinks = Boolean(
    SOCIAL_X_URL || SOCIAL_FACEBOOK_URL || SOCIAL_LINKEDIN_URL
  );

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--foreground)] text-[#d9ebe1]">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
              <Recycle className="h-5 w-5" aria-hidden="true" />
            </span>
            EcoCycle
          </Link>
          <p className="max-w-xs text-[15px] leading-relaxed text-[#bad3c5]">
            Smart waste collection and recycling platform connecting households
            and businesses in Dhaka with scheduled pickups and verified sorting.
          </p>
          {hasSocialLinks && (
            <div className="flex items-center gap-3 pt-1">
              {SOCIAL_X_URL && (
                <a
                  href={SOCIAL_X_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="EcoCycle on X"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 text-[#e8f2ec] transition-colors hover:bg-[var(--primary)]"
                >
                  <XLogo className="h-4 w-4" />
                </a>
              )}
              {SOCIAL_FACEBOOK_URL && (
                <a
                  href={SOCIAL_FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="EcoCycle on Facebook"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 text-sm font-bold text-[#e8f2ec] transition-colors hover:bg-[var(--primary)]"
                >
                  f
                </a>
              )}
              {SOCIAL_LINKEDIN_URL && (
                <a
                  href={SOCIAL_LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="EcoCycle on LinkedIn"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 text-sm font-bold text-[#e8f2ec] transition-colors hover:bg-[var(--primary)]"
                >
                  in
                </a>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-[15px] font-bold text-white">Navigation</h3>
          <ul className="space-y-2.5 text-[15px] text-[#bad3c5]">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition-colors hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/services"
                className="transition-colors hover:text-white"
              >
                Services
              </Link>
            </li>
            <li>
              <Link
                href="/waste-categories"
                className="transition-colors hover:text-white"
              >
                Waste Categories
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="text-[15px] font-bold text-white">Waste categories</h3>
          {categories.length > 0 ? (
            <ul className="space-y-2.5 text-[15px] text-[#bad3c5]">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/waste-categories?selected=${encodeURIComponent(cat.slug)}`}
                    className="transition-colors hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] text-[#bad3c5]">
              <Link
                href="/waste-categories"
                className="underline underline-offset-4 hover:text-white"
              >
                Browse active categories
              </Link>
            </p>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-[15px] font-bold text-white">Contact</h3>
          <ul className="space-y-3 text-[15px] text-[#bad3c5]">
            <li className="flex items-start gap-2.5">
              <Mail
                className="mt-1 h-4 w-4 shrink-0 text-[#97c9b1]"
                aria-hidden="true"
              />
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="break-all transition-colors hover:text-white"
              >
                {CONTACT_EMAIL}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone
                className="mt-1 h-4 w-4 shrink-0 text-[#97c9b1]"
                aria-hidden="true"
              />
              <a
                href={`tel:${CONTACT_PHONE.replace(/\s+/g, "")}`}
                className="transition-colors hover:text-white"
              >
                {CONTACT_PHONE}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin
                className="mt-1 h-4 w-4 shrink-0 text-[#97c9b1]"
                aria-hidden="true"
              />
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pb-20 pt-6 text-sm text-[#a6c4b4] sm:px-6">
          <p>&copy; {new Date().getFullYear()} EcoCycle. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
