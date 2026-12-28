"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api-client";
import {
  adminCategoriesApi,
  type PaginationMeta,
  type WasteCategory,
} from "@/lib/api/master-data";
import {
  bdtTextToMinor,
  categoryFormSchema,
  type CategoryFormValues,
} from "@/lib/schemas/master-data";

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<WasteCategory[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WasteCategory | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<WasteCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      description: "",
      acceptedExamplesText: "",
      pricePerKgBdt: "0.00",
      imageUrl: "",
      imagePublicId: null,
      isActive: true,
    },
  });

  const watchedImageUrl = useWatch({ control, name: "imageUrl" });
  const watchedImagePublicId = useWatch({ control, name: "imagePublicId" });

  const [reloadTick, setReloadTick] = useState(0);
  const triggerReload = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    adminCategoriesApi
      .list({
        page,
        pageSize: 10,
        search: search || undefined,
        isActive:
          statusFilter === "all" ? undefined : statusFilter === "active",
      })
      .then((res) => {
        if (!active) return;
        setItems(res.data);
        setPagination(res.pagination);
        setBannerError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setBannerError(
          err instanceof Error
            ? err.message
            : "Failed to load waste categories."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, statusFilter, reloadTick]);

  const loadCategories = async () => {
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

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    reset({
      name: "",
      description: "",
      acceptedExamplesText: "",
      pricePerKgBdt: "0.00",
      imageUrl: "",
      imagePublicId: null,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (cat: WasteCategory) => {
    setEditing(cat);
    setFormError(null);
    reset({
      name: cat.name,
      description: cat.description,
      acceptedExamplesText: cat.acceptedExamples.join(", "),
      pricePerKgBdt: cat.pricePerKgBdt,
      imageUrl: cat.imageUrl,
      imagePublicId: cat.imagePublicId,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: CategoryFormValues) => {
    setFormError(null);
    setBannerSuccess(null);

    const pricePerKgMinor = bdtTextToMinor(values.pricePerKgBdt);
    if (pricePerKgMinor === null) {
      setFormError("Enter a valid non-negative price in BDT.");
      return;
    }

    const acceptedExamples = values.acceptedExamplesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (acceptedExamples.length === 0) {
      setFormError("Provide at least one accepted waste example.");
      return;
    }

    const payload = {
      name: values.name,
      description: values.description,
      acceptedExamples,
      imageUrl: values.imageUrl,
      imagePublicId: values.imagePublicId ?? null,
      pricePerKgMinor,
      isActive: values.isActive,
    };

    try {
      if (editing) {
        await adminCategoriesApi.update(editing.id, payload);
        setBannerSuccess(`Updated "${values.name}".`);
      } else {
        await adminCategoriesApi.create(payload);
        setBannerSuccess(`Created "${values.name}".`);
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save category."
      );
    }
  };

  const handleToggleActive = async (cat: WasteCategory) => {
    setTogglingId(cat.id);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      await adminCategoriesApi.update(cat.id, { isActive: !cat.isActive });
      setBannerSuccess(
        `${cat.isActive ? "Deactivated" : "Activated"} "${cat.name}".`
      );
      await loadCategories();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Could not update category status."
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
      await adminCategoriesApi.remove(deleteTarget.id);
      setBannerSuccess(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      setDeleteTarget(null);
      if (err instanceof ApiError && err.code === "RESOURCE_IN_USE") {
        setBannerError(err.message);
      } else {
        setBannerError(
          err instanceof Error ? err.message : "Could not delete category."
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
            Waste categories
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Single source of truth for collection categories, pricing per kg,
            and public services.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add category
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
              placeholder="Search categories or examples..."
              className="pl-9"
              aria-label="Search waste categories"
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
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--muted)]/50 text-xs font-medium text-[var(--muted-foreground)]">
              <tr>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Accepted waste</th>
                <th className="px-5 py-3">Price / kg</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={5} className="px-5 py-4">
                      <div className="h-9 animate-pulse rounded-lg bg-[var(--muted)]" />
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-[var(--muted-foreground)]"
                  >
                    No waste categories found. Add your first category to begin.
                  </td>
                </tr>
              ) : (
                items.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[var(--muted)]/30">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--muted)]">
                          <Image
                            src={cat.imageUrl}
                            alt={cat.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--foreground)]">
                            {cat.name}
                          </p>
                          <p className="max-w-[240px] truncate text-xs text-[var(--muted-foreground)]">
                            {cat.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--muted-foreground)]">
                      {cat.acceptedExamples.slice(0, 3).join(", ")}
                      {cat.acceptedExamples.length > 3 &&
                        ` +${cat.acceptedExamples.length - 3}`}
                    </td>
                    <td className="px-5 py-3.5 font-medium tabular-nums text-[var(--foreground)]">
                      BDT {cat.pricePerKgBdt}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={cat.isActive ? "active" : "inactive"}>
                        {cat.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={togglingId === cat.id}
                          onClick={() => void handleToggleActive(cat)}
                        >
                          {togglingId === cat.id
                            ? "Saving..."
                            : cat.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Edit ${cat.name}`}
                          onClick={() => openEdit(cat)}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => setDeleteTarget(cat)}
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
        title={editing ? "Edit waste category" : "Add waste category"}
        description="Category details and pricing appear directly in collection forms and public Services."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="cat-name">Category name</Label>
            <Input
              id="cat-name"
              placeholder="Plastic"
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
            <Label htmlFor="cat-desc">Description</Label>
            <Textarea
              id="cat-desc"
              placeholder="Clean household and commercial plastic recyclables..."
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat-examples">
              Accepted waste examples (comma-separated)
            </Label>
            <Input
              id="cat-examples"
              placeholder="PET bottles, HDPE containers, clean packaging"
              aria-invalid={Boolean(errors.acceptedExamplesText)}
              {...register("acceptedExamplesText")}
            />
            {errors.acceptedExamplesText && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {errors.acceptedExamplesText.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cat-price">Price per kg (BDT)</Label>
              <Input
                id="cat-price"
                inputMode="decimal"
                placeholder="15.00"
                aria-invalid={Boolean(errors.pricePerKgBdt)}
                {...register("pricePerKgBdt")}
              />
              {errors.pricePerKgBdt && (
                <p className="text-xs font-medium text-[var(--danger)]">
                  {errors.pricePerKgBdt.message}
                </p>
              )}
            </div>
            <label className="flex items-center gap-2.5 self-end pb-2.5 text-sm font-medium text-[var(--foreground)]">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--primary)]"
                {...register("isActive")}
              />
              Active for customer requests
            </label>
          </div>

          <ImageUploader
            folder="categories"
            label="Category image"
            required
            value={
              watchedImageUrl
                ? {
                    url: watchedImageUrl,
                    publicId: watchedImagePublicId ?? null,
                  }
                : null
            }
            onChange={(val) => {
              setValue("imageUrl", val?.url ?? "", { shouldValidate: true });
              setValue("imagePublicId", val?.publicId ?? null);
            }}
            error={errors.imageUrl?.message}
          />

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
              {editing ? "Save changes" : "Create category"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        confirmLabel="Delete category"
        title="Delete waste category?"
        description={`"${deleteTarget?.name ?? ""}" will be permanently removed if unused. Categories already referenced by collection records cannot be deleted and must be deactivated instead.`}
      />
    </div>
  );
}
