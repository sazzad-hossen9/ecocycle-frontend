"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { PublicCategory } from "@/lib/api/public";
import { authClient } from "@/lib/auth-client";
import { isRole } from "@/lib/roles";

interface CategoryDetailModalProps {
  category: PublicCategory | null;
  onClose: () => void;
}

export function usePickupHref(): string {
  const { data: session } = authClient.useSession();
  const role = isRole((session?.user as { role?: unknown } | undefined)?.role)
    ? ((session?.user as { role?: string }).role as "CUSTOMER" | "OPERATOR" | "ADMIN")
    : null;

  if (role === "CUSTOMER") return "/dashboard/request-pickup";
  if (role === "OPERATOR") return "/operator/dashboard";
  if (role === "ADMIN") return "/admin/dashboard";
  return "/login?redirect=%2Fdashboard%2Frequest-pickup";
}

export function CategoryDetailModal({
  category,
  onClose,
}: CategoryDetailModalProps) {
  const pickupHref = usePickupHref();

  return (
    <Dialog
      open={Boolean(category)}
      onClose={onClose}
      title={category?.name ?? "Category details"}
      maxWidthClass="max-w-xl"
    >
      {category && (
        <div className="space-y-5">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--muted)]">
            <Image
              src={category.imageUrl}
              alt={category.name}
              fill
              sizes="(max-width: 640px) 100vw, 540px"
              className="object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="active">Active for pickup</Badge>
            <p className="text-sm font-semibold tabular-nums text-[var(--primary)]">
              BDT {category.pricePerKgBdt} / kg
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
            {category.description}
          </p>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              Accepted waste examples
            </h3>
            <div className="flex flex-wrap gap-2">
              {category.acceptedExamples.map((example) => (
                <span
                  key={example}
                  className="rounded-full border border-[var(--border)] bg-[var(--muted)]/55 px-3 py-1 text-xs font-medium text-[var(--foreground)]"
                >
                  {example}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--border)] pt-4">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Link href={pickupHref} onClick={onClose}>
              <Button>Request Waste Pickup</Button>
            </Link>
          </div>
        </div>
      )}
    </Dialog>
  );
}
