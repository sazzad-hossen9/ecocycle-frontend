"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api-client";
import {
  adminAreasApi,
  type PaginationMeta,
  type ServiceArea,
} from "@/lib/api/master-data";
import { areaFormSchema, type AreaFormValues } from "@/lib/schemas/master-data";

export default function AdminAreasPage() {
  const [items, setItems] = useState<ServiceArea[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceArea | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceArea | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AreaFormValues>({
    resolver: zodResolver(areaFormSchema),
    defaultValues: { name: "", city: "", description: "", isActive: true },
  });

  const [reloadTick, setReloadTick] = useState(0);
  const triggerReload = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    adminAreasApi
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
          err instanceof Error ? err.message : "Failed to load service areas."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, statusFilter, reloadTick]);

  const loadAreas = async () => {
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
    reset({ name: "", city: "", description: "", isActive: true });
    setModalOpen(true);
  };

  const openEdit = (area: ServiceArea) => {
    setEditing(area);
    setFormError(null);
    reset({
      name: area.name,
      city: area.city,
      description: area.description,
      isActive: area.isActive,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: AreaFormValues) => {
    setFormError(null);
    setBannerSuccess(null);
    try {
      if (editing) {
        await adminAreasApi.update(editing.id, values);
        setBannerSuccess(`Updated "${values.name}, ${values.city}".`);
      } else {
        await adminAreasApi.create(values);
        setBannerSuccess(`Created "${values.name}, ${values.city}".`);
      }
      setModalOpen(false);
      await loadAreas();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save service area."
      );
    }
  };

  const handleToggleActive = async (area: ServiceArea) => {
    setTogglingId(area.id);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      await adminAreasApi.update(area.id, { isActive: !area.isActive });
      setBannerSuccess(
        `${area.isActive ? "Deactivated" : "Activated"} "${area.name}".`
      );
      await loadAreas();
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
      await adminAreasApi.remove(deleteTarget.id);
      setBannerSuccess(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadAreas();
    } catch (err) {
      setDeleteTarget(null);
      if (err instanceof ApiError && err.code === "RESOURCE_IN_USE") {
        setBannerError(err.message);
      } else {
        setBannerError(
          err instanceof Error ? err.message : "Could not delete area."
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
            Service areas
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Customers can only request waste pickups inside active service areas.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add area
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
              placeholder="Search area or city..."
              className="pl-9"
              aria-label="Search service areas"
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
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--muted)]/50 text-xs font-medium text-[var(--muted-foreground)]">
              <tr>
                <th className="px-5 py-3">Area</th>
                <th className="px-5 py-3">City / district</th>
                <th className="px-5 py-3">Description</th>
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
                    No service areas configured yet.
                  </td>
                </tr>
              ) : (
                items.map((area) => (
                  <tr key={area.id} className="hover:bg-[var(--muted)]/30">
                    <td className="px-5 py-3.5 font-medium text-[var(--foreground)]">
                      {area.name}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--muted-foreground)]">
                      {area.city}
                    </td>
                    <td className="max-w-[260px] truncate px-5 py-3.5 text-xs text-[var(--muted-foreground)]">
                      {area.description}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={area.isActive ? "active" : "inactive"}>
                        {area.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={togglingId === area.id}
                          onClick={() => void handleToggleActive(area)}
                        >
                          {togglingId === area.id
                            ? "Saving..."
                            : area.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Edit ${area.name}`}
                          onClick={() => openEdit(area)}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Delete ${area.name}`}
                          onClick={() => setDeleteTarget(area)}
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
        title={editing ? "Edit service area" : "Add service area"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="area-name">Area name</Label>
              <Input
                id="area-name"
                placeholder="Dhanmondi"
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
              <Label htmlFor="area-city">City / district</Label>
              <Input
                id="area-city"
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
            <Label htmlFor="area-desc">Short description</Label>
            <Textarea
              id="area-desc"
              placeholder="Morning and afternoon residential pickups."
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {errors.description.message}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-[var(--foreground)]">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--primary)]"
              {...register("isActive")}
            />
            Active service area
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
              {editing ? "Save changes" : "Create area"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        confirmLabel="Delete area"
        title="Delete service area?"
        description={`"${deleteTarget?.name ?? ""}" will be removed if unused. Service areas with existing collection requests cannot be deleted and must be deactivated instead.`}
      />
    </div>
  );
}
