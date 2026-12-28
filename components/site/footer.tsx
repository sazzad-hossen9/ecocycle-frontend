"use client";

import { Mail, MapPin, Phone, Recycle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { XLogo } from "@/components/shared/x-logo";
import { publicCatalogApi, type PublicCategory } from "@/lib/api/public";

function cleanHttpsUrl(raw: string | undefined): string | null {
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

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null;
const CONTACT_PHONE = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || null;
const SOCIAL_X_URL = cleanHttpsUrl(process.env.NEXT_PUBLIC_SOCIAL_X_URL);
const SOCIAL_FACEBOOK_URL = cleanHttpsUrl(
  process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK_URL
);
const SOCIAL_LINKEDIN_URL = cleanHttpsUrl(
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

  return (
    <footer className="border-t border-[var(--border)] bg-[#0e3f2d] text-[#dcebe3]">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
              <Recycle className="h-4 w-4" aria-hidden="true" />
            </span>
            EcoCycle
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-[#bed6c9]">
            Smart waste collection and recycling platform connecting households
            and businesses with scheduled pickups, verified weighing, and
            responsible sorting.
          </p>
          <div className="flex items-center gap-3 pt-1">
            {SOCIAL_X_URL ? (
              <a
                href={SOCIAL_X_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="EcoCycle on X"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-[#e8f2ec] transition-colors hover:bg-white/15"
              >
                <XLogo className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span
                title="X profile URL to be configured before launch"
                aria-label="X (link not configured yet)"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-[#e8f2ec]"
              >
                <XLogo className="h-3.5 w-3.5" />
              </span>
            )}

            {SOCIAL_FACEBOOK_URL ? (
              <a
                href={SOCIAL_FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="EcoCycle on Facebook"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-xs font-semibold text-[#e8f2ec] transition-colors hover:bg-white/15"
              >
                f
              </a>
            ) : (
              <span
                title="Facebook URL to be configured before launch"
                aria-label="Facebook (link not configured yet)"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-xs font-semibold text-[#e8f2ec]"
              >
                f
              </span>
            )}

            {SOCIAL_LINKEDIN_URL ? (
              <a
                href={SOCIAL_LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="EcoCycle on LinkedIn"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-xs font-semibold text-[#e8f2ec] transition-colors hover:bg-white/15"
              >
                in
              </a>
            ) : (
              <span
                title="LinkedIn URL to be configured before launch"
                aria-label="LinkedIn (link not configured yet)"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 text-xs font-semibold text-[#e8f2ec]"
              >
                in
              </span>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Navigation</h3>
          <ul className="space-y-2 text-sm text-[#bed6c9]">
            <li>
              <Link href="/" className="hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-white">
                Services
              </Link>
            </li>
            <li>
              <Link href="/waste-categories" className="hover:text-white">
                Waste Categories
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Waste categories</h3>
          {categories.length > 0 ? (
            <ul className="space-y-2 text-sm text-[#bed6c9]">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/waste-categories?selected=${encodeURIComponent(cat.slug)}`}
                    className="hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#a6c4b4]">
              Active categories added by Admin will appear here.{" "}
              <Link
                href="/waste-categories"
                className="underline hover:text-white"
              >
                Browse categories
              </Link>
            </p>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">Contact</h3>
          <ul className="space-y-2.5 text-sm text-[#bed6c9]">
            <li className="flex items-start gap-2.5">
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-[#9ec4b0]"
                aria-hidden="true"
              />
              {CONTACT_EMAIL ? (
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="break-all hover:text-white"
                >
                  {CONTACT_EMAIL}
                </a>
              ) : (
                <span>Contact email to be configured before launch</span>
              )}
            </li>
            <li className="flex items-start gap-2.5">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-[#9ec4b0]"
                aria-hidden="true"
              />
              {CONTACT_PHONE ? (
                <a
                  href={`tel:${CONTACT_PHONE.replace(/\s+/g, "")}`}
                  className="hover:text-white"
                >
                  {CONTACT_PHONE}
                </a>
              ) : (
                <span>Phone number to be configured before launch</span>
              )}
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#9ec4b0]"
                aria-hidden="true"
              />
              <span>Active service areas managed in Admin</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pb-20 pt-5 text-xs text-[#a6c4b4] sm:px-6">
          <p>&copy; {new Date().getFullYear()} EcoCycle. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
