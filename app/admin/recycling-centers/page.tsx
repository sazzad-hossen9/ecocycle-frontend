"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import {
  adminCategoriesApi,
  adminRecyclingCentersApi,
  type PaginationMeta,
  type RecyclingCenter,
  type WasteCategory,
} from "@/lib/api/master-data";
import {
  recyclingCenterFormSchema,
  type RecyclingCenterFormValues,
} from "@/lib/schemas/master-data";

export default function AdminRecyclingCentersPage() {
  const [items, setItems] = useState<RecyclingCenter[]>([]);
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RecyclingCenter | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RecyclingCenter | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RecyclingCenterFormValues>({
    resolver: zodResolver(recyclingCenterFormSchema),
    defaultValues: {
      name: "",
      city: "",
      address: "",
      contactPhone: "",
      acceptedCategoryIds: [],
      isActive: true,
    },
  });

  const selectedCategoryIds = useWatch({
    control,
    name: "acceptedCategoryIds",
  });

  const [reloadTick, setReloadTick] = useState(0);
  const triggerReload = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminRecyclingCentersApi.list({
        page,
        pageSize: 10,
        search: search || undefined,
        isActive:
          statusFilter === "all" ? undefined : statusFilter === "active",
      }),
      adminCategoriesApi.list({ page: 1, pageSize: 100 }),
    ])
      .then(([centersRes, catsRes]) => {
        if (!active) return;
        setItems(centersRes.data);
        setPagination(centersRes.pagination);
        setCategories(catsRes.data);
        setBannerError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setBannerError(
          err instanceof Error
            ? err.message
            : "Failed to load recycling centers."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, statusFilter, reloadTick]);

  const loadCenters = async () => {
    setLoading(true);
    triggerReload();
  };

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]));

  const toggleCategoryId = (id: string) => {
    const next = selectedCategoryIds.includes(id)
      ? selectedCategoryIds.filter((x) => x !== id)
      : [...selectedCategoryIds, id];
    setValue("acceptedCategoryIds", next, { shouldValidate: true });
  };

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    reset({
      name: "",
      city: "",
      address: "",
      contactPhone: "",
      acceptedCategoryIds: [],
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (center: RecyclingCenter) => {
    setEditing(center);
    setFormError(null);
    reset({
      name: center.name,
      city: center.city,
      address: center.address,
      contactPhone: center.contactPhone ?? "",
      acceptedCategoryIds: center.acceptedCategoryIds,
      isActive: center.isActive,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: RecyclingCenterFormValues) => {
    setFormError(null);
    setBannerSuccess(null);
    const payload = {
      name: values.name,
      city: values.city,
      address: values.address,
      acceptedCategoryIds: values.acceptedCategoryIds,
      contactPhone: values.contactPhone.trim() || null,
      isActive: values.isActive,
    };

    try {
      if (editing) {
        await adminRecyclingCentersApi.update(editing.id, payload);
        setBannerSuccess(`Updated "${values.name}".`);
      } else {
        await adminRecyclingCentersApi.create(payload);
        setBannerSuccess(`Created "${values.name}".`);
      }
      setModalOpen(false);
      await loadCenters();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save recycling center."
      );
    }
  };

  const handleToggleActive = async (center: RecyclingCenter) => {
    setTogglingId(center.id);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      await adminRecyclingCentersApi.update(center.id, {
        isActive: !center.isActive,
      });
      setBannerSuccess(
        `${center.isActive ? "Deactivated" : "Activated"} "${center.name}".`
      );
      await loadCenters();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Could not update status."
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      await adminRecyclingCentersApi.remove(deleteTarget.id);
      setBannerSuccess(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadCenters();
    } catch (err) {
      setDeleteTarget(null);
      if (err instanceof ApiError && err.code === "RESOURCE_IN_USE") {
        setBannerError(err.message);
      } else {
        setBannerError(
          err instanceof Error
            ? err.message
            : "Could not delete recycling center."
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Recycling centers
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Operators can select active partner centers when recording sorting
            and recycling results.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add center
        </Button>
      </header>

      {bannerError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/25 bg-[var(--danger-surface)] px-4 py-3 text-sm text-[var(--danger)]"
        >
          {bannerError}
        </div>
      )}
      {bannerSuccess && (
        <div
          role="status"
          className="rounded-xl border border-[var(--success)]/25 bg-[var(--success-surface)] px-4 py-3 text-sm text-[var(--success)]"
        >
          {bannerSuccess}
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border)] p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search center, city, or address..."
              className="pl-9"
              aria-label="Search recycling centers"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value as "all" | "active" | "inactive");
            }}
            aria-label="Filter by status"
            className="h-11 rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <option value="all">All statuses</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--muted)]/50 text-xs font-medium text-[var(--muted-foreground)]">
              <tr>
                <th className="px-5 py-3">Center</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Accepted categories</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={5} className="px-5 py-4">
                      <div className="h-8 animate-pulse rounded-lg bg-[var(--muted)]" />
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-[var(--muted-foreground)]"
                  >
                    No recycling centers found.
                  </td>
                </tr>
              ) : (
                items.map((center) => (
                  <tr key={center.id} className="hover:bg-[var(--muted)]/30">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[var(--foreground)]">
                        {center.name}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {center.contactPhone ?? "No phone"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--muted-foreground)]">
                      <p className="font-medium text-[var(--foreground)]">
                        {center.city}
                      </p>
                      <p className="max-w-[200px] truncate">{center.address}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--muted-foreground)]">
                      {center.acceptedCategoryIds.length === 0
                        ? "All / unspecified"
                        : center.acceptedCategoryIds
                            .map((id) => categoryNameMap.get(id) ?? "Category")
                            .slice(0, 3)
                            .join(", ")}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={center.isActive ? "active" : "inactive"}>
                        {center.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={togglingId === center.id}
                          onClick={() => void handleToggleActive(center)}
                        >
                          {togglingId === center.id
                            ? "Saving..."
                            : center.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Edit ${center.name}`}
                          onClick={() => openEdit(center)}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Delete ${center.name}`}
                          onClick={() => setDeleteTarget(center)}
                          className="text-[var(--danger)] hover:bg-[var(--danger-surface)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pagination && (
          <PaginationBar
            pagination={pagination}
            onPageChange={setPage}
            disabled={loading}
          />
        )}
      </Card>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit recycling center" : "Add recycling center"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="rc-name">Center name</Label>
              <Input
                id="rc-name"
                placeholder="GreenLoop Facility"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs font-medium text-[var(--danger)]">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rc-city">City</Label>
              <Input
                id="rc-city"
                placeholder="Dhaka"
                aria-invalid={Boolean(errors.city)}
                {...register("city")}
              />
              {errors.city && (
                <p className="text-xs font-medium text-[var(--danger)]">
                  {errors.city.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rc-address">Address</Label>
            <Input
              id="rc-address"
              placeholder="Plot 12, Industrial Zone, Tejgaon"
              aria-invalid={Boolean(errors.address)}
              {...register("address")}
            />
            {errors.address && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {errors.address.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rc-phone">Contact phone (optional)</Label>
            <Input
              id="rc-phone"
              type="tel"
              placeholder="01712345678"
              aria-invalid={Boolean(errors.contactPhone)}
              {...register("contactPhone")}
            />
            {errors.contactPhone && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {errors.contactPhone.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Accepted waste categories</Label>
            {categories.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">
                No waste categories created yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = selectedCategoryIds.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategoryId(cat.id)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                          : "border-[var(--border-strong)] bg-white text-[var(--foreground)] hover:bg-[var(--muted)]"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-[var(--foreground)]">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--primary)]"
              {...register("isActive")}
            />
            Active recycling center
          </label>

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-[var(--danger)]/25 bg-[var(--danger-surface)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
            >
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {editing ? "Save changes" : "Create center"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        confirmLabel="Delete center"
        title="Delete recycling center?"
        description={`"${deleteTarget?.name ?? ""}" will be removed if unused. Centers referenced by recycling records must be deactivated instead.`}
      />
    </div>
  );
}
