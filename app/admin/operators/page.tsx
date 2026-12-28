"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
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
import { ApiError } from "@/lib/api-client";
import {
  adminOperatorsApi,
  type OperatorAccount,
  type OperatorStats,
  type PaginationMeta,
} from "@/lib/api/master-data";
import {
  createOperatorFormSchema,
  editOperatorFormSchema,
  type CreateOperatorFormValues,
  type EditOperatorFormValues,
} from "@/lib/schemas/master-data";

export default function AdminOperatorsPage() {
  const [items, setItems] = useState<OperatorAccount[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editing, setEditing] = useState<OperatorAccount | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  const [detailTarget, setDetailTarget] = useState<{
    operator: OperatorAccount;
    stats: OperatorStats;
  } | null>(null);
  const [loadingDetailsId, setLoadingDetailsId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<OperatorAccount | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const createForm = useForm<CreateOperatorFormValues>({
    resolver: zodResolver(createOperatorFormSchema),
    defaultValues: { name: "", email: "", phone: "", password: "" },
  });

  const editForm = useForm<EditOperatorFormValues>({
    resolver: zodResolver(editOperatorFormSchema),
    defaultValues: { name: "", phone: "", isActive: true },
  });

  const [reloadTick, setReloadTick] = useState(0);
  const triggerReload = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    adminOperatorsApi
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
          err instanceof Error ? err.message : "Failed to load operators."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, statusFilter, reloadTick]);

  const loadOperators = async () => {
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

  const onCreate = async (values: CreateOperatorFormValues) => {
    setCreateError(null);
    setBannerSuccess(null);
    try {
      await adminOperatorsApi.create(values);
      setBannerSuccess(`Created Operator account for "${values.email}".`);
      setCreateOpen(false);
      createForm.reset({ name: "", email: "", phone: "", password: "" });
      await loadOperators();
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Could not create Operator."
      );
    }
  };

  const openEdit = (op: OperatorAccount) => {
    setEditing(op);
    setEditError(null);
    editForm.reset({
      name: op.name,
      phone: op.phone ?? "",
      isActive: op.isActive,
    });
  };

  const onEdit = async (values: EditOperatorFormValues) => {
    if (!editing) return;
    setEditError(null);
    setBannerSuccess(null);
    try {
      await adminOperatorsApi.update(editing.id, {
        name: values.name,
        phone: values.phone.trim() || null,
        isActive: values.isActive,
      });
      setBannerSuccess(`Updated Operator "${values.name}".`);
      setEditing(null);
      await loadOperators();
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Could not update Operator."
      );
    }
  };

  const openDetails = async (op: OperatorAccount) => {
    setLoadingDetailsId(op.id);
    setBannerError(null);
    try {
      const res = await adminOperatorsApi.getDetails(op.id);
      setDetailTarget(res);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Could not load Operator details."
      );
    } finally {
      setLoadingDetailsId(null);
    }
  };

  const handleToggleActive = async (op: OperatorAccount) => {
    setTogglingId(op.id);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      await adminOperatorsApi.update(op.id, { isActive: !op.isActive });
      setBannerSuccess(
        `${op.isActive ? "Deactivated" : "Activated"} "${op.name}".`
      );
      await loadOperators();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Could not update Operator status."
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
      await adminOperatorsApi.remove(deleteTarget.id);
      setBannerSuccess(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadOperators();
    } catch (err) {
      setDeleteTarget(null);
      if (err instanceof ApiError && err.code === "RESOURCE_IN_USE") {
        setBannerError(err.message);
      } else {
        setBannerError(
          err instanceof Error ? err.message : "Could not delete Operator."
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
            Operators
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Only Admins can create Operator accounts. Accounts with existing
            records must be deactivated instead of deleted.
          </p>
        </div>
        <Button
          onClick={() => {
            setCreateError(null);
            createForm.reset({ name: "", email: "", phone: "", password: "" });
            setCreateOpen(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add operator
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
              placeholder="Search name, email, or phone..."
              className="pl-9"
              aria-label="Search operators"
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
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--muted)]/50 text-xs font-medium text-[var(--muted-foreground)]">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Phone</th>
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
                    No Operator accounts found. Create one to start assigning
                    collection pickups in Phase 4.
                  </td>
                </tr>
              ) : (
                items.map((op) => (
                  <tr key={op.id} className="hover:bg-[var(--muted)]/30">
                    <td className="px-5 py-3.5 font-medium text-[var(--foreground)]">
                      {op.name}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--muted-foreground)]">
                      {op.email}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--muted-foreground)]">
                      {op.phone ?? "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={op.isActive ? "active" : "inactive"}>
                        {op.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={loadingDetailsId === op.id}
                          aria-label={`View details for ${op.name}`}
                          onClick={() => void openDetails(op)}
                        >
                          {loadingDetailsId === op.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={togglingId === op.id}
                          onClick={() => void handleToggleActive(op)}
                        >
                          {togglingId === op.id
                            ? "Saving..."
                            : op.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Edit ${op.name}`}
                          onClick={() => openEdit(op)}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Delete ${op.name}`}
                          onClick={() => setDeleteTarget(op)}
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
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add operator account"
        description="Creates an account with the OPERATOR role through Better Auth."
      >
        <form
          onSubmit={createForm.handleSubmit(onCreate)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="op-name">Full name</Label>
            <Input
              id="op-name"
              placeholder="Karim Hossain"
              aria-invalid={Boolean(createForm.formState.errors.name)}
              {...createForm.register("name")}
            />
            {createForm.formState.errors.name && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {createForm.formState.errors.name.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="op-email">Email</Label>
            <Input
              id="op-email"
              type="email"
              placeholder="operator@ecocycle.local"
              aria-invalid={Boolean(createForm.formState.errors.email)}
              {...createForm.register("email")}
            />
            {createForm.formState.errors.email && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {createForm.formState.errors.email.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="op-phone">Phone number</Label>
            <Input
              id="op-phone"
              type="tel"
              placeholder="01812345678"
              aria-invalid={Boolean(createForm.formState.errors.phone)}
              {...createForm.register("phone")}
            />
            {createForm.formState.errors.phone && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {createForm.formState.errors.phone.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="op-password">Temporary password</Label>
            <Input
              id="op-password"
              type="password"
              placeholder="Minimum 8 characters"
              aria-invalid={Boolean(createForm.formState.errors.password)}
              {...createForm.register("password")}
            />
            {createForm.formState.errors.password && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {createForm.formState.errors.password.message}
              </p>
            )}
          </div>

          {createError && (
            <div
              role="alert"
              className="rounded-lg border border-[var(--danger)]/25 bg-[var(--danger-surface)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
            >
              {createError}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createForm.formState.isSubmitting}>
              {createForm.formState.isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Create operator
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit operator"
        description={editing ? editing.email : undefined}
      >
        <form
          onSubmit={editForm.handleSubmit(onEdit)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="edit-op-name">Full name</Label>
            <Input
              id="edit-op-name"
              aria-invalid={Boolean(editForm.formState.errors.name)}
              {...editForm.register("name")}
            />
            {editForm.formState.errors.name && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {editForm.formState.errors.name.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-op-phone">Phone number</Label>
            <Input
              id="edit-op-phone"
              type="tel"
              aria-invalid={Boolean(editForm.formState.errors.phone)}
              {...editForm.register("phone")}
            />
            {editForm.formState.errors.phone && (
              <p className="text-xs font-medium text-[var(--danger)]">
                {editForm.formState.errors.phone.message}
              </p>
            )}
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-[var(--foreground)]">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--primary)]"
              {...editForm.register("isActive")}
            />
            Active account
          </label>

          {editError && (
            <div
              role="alert"
              className="rounded-lg border border-[var(--danger)]/25 bg-[var(--danger-surface)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
            >
              {editError}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={editForm.formState.isSubmitting}>
              {editForm.formState.isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Save changes
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget?.operator.name ?? "Operator details"}
        description={detailTarget?.operator.email}
        maxWidthClass="max-w-xl"
      >
        {detailTarget && (
          <div className="space-y-4 text-sm">
            {detailTarget.operator.image && (
              <div className="flex items-center gap-3">
                <Image
                  src={detailTarget.operator.image}
                  alt={detailTarget.operator.name}
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-full border border-[var(--border)] object-cover"
                />
                <span className="text-xs text-[var(--muted-foreground)]">
                  Operator profile photo
                </span>
              </div>
            )}

            <dl className="grid gap-3 rounded-xl bg-[var(--muted)]/60 p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[var(--muted-foreground)]">Phone</dt>
                <dd className="mt-1 font-medium text-[var(--foreground)]">
                  {detailTarget.operator.phone ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">Status</dt>
                <dd className="mt-1">
                  <Badge
                    variant={
                      detailTarget.operator.isActive ? "active" : "inactive"
                    }
                  >
                    {detailTarget.operator.isActive ? "Active" : "Inactive"}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">
                  Assigned requests
                </dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--foreground)]">
                  {detailTarget.stats.assignedRequests}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted-foreground)]">
                  Completed requests
                </dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--foreground)]">
                  {detailTarget.stats.completedRequests}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[var(--muted-foreground)]">
                  Total waste collected
                </dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--primary)]">
                  {detailTarget.stats.totalCollectedKg} kg
                </dd>
              </div>
            </dl>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                Recent assigned collection requests
              </h3>
              {detailTarget.stats.recentAssignedRequests.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--border)] px-4 py-5 text-center text-xs text-[var(--muted-foreground)]">
                  No requests assigned to this Operator yet.
                </p>
              ) : (
                <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {detailTarget.stats.recentAssignedRequests.map((req) => (
                    <li
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] px-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/admin/requests/${req.id}`}
                          className="font-semibold text-[var(--primary)] hover:underline"
                          onClick={() => setDetailTarget(null)}
                        >
                          {req.requestNumber}
                        </Link>
                        <p className="truncate text-[var(--muted-foreground)]">
                          {req.customerName} • {req.areaName}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {req.totalActualWeightKg !== null && (
                          <span className="tabular-nums text-[var(--foreground)]">
                            {req.totalActualWeightKg} kg
                          </span>
                        )}
                        <Badge variant="neutral">{req.requestStatus}</Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setDetailTarget(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        confirmLabel="Delete operator"
        title="Delete operator account?"
        description={`"${deleteTarget?.name ?? ""}" will be permanently removed if they have no assigned collection or recycling records. Otherwise, deactivate the account.`}
      />
    </div>
  );
}
