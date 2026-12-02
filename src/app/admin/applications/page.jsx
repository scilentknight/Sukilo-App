"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronRight, Download, ExternalLink, Eye, FileText, X } from "lucide-react";
import {
  approveApplication,
  fetchApplicationDocumentFile,
  listAdminApplications,
  listAdminCountries,
  rejectApplication,
  requestApplicationInfo,
} from "@/lib/admin";
import useAdminQuery from "@/lib/useAdminQuery";
import DataTable from "@/components/admin/DataTable";
import Drawer from "@/components/admin/Drawer";
import StepUpDialog from "@/components/admin/StepUpDialog";
import {
  Badge,
  Card,
  DetailRow,
  EmptyState,
  ErrorNote,
  PageHeader,
  Pagination,
  SearchField,
  SelectField,
  StatusBadge,
} from "@/components/admin/ui";
import Button from "@/components/ui/Button";
import { formatDate, humanize } from "@/lib/format";

const LIMIT = 25;

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "SUBMITTED", label: "Submitted" },
  { value: "REVIEW", label: "In review" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "DRAFT", label: "Draft" },
];

const ACTIONS = {
  approve: {
    label: "Approve",
    actionClass: "vendor.application.approve",
    confirmLabel: "Approve",
    description: "Enter your password to approve this seller application.",
  },
  reject: {
    label: "Reject",
    actionClass: "vendor.application.reject",
    confirmLabel: "Reject",
    description: "Enter your password to reject this seller application.",
  },
  "request-info": {
    label: "Request info",
    actionClass: "vendor.application.review",
    confirmLabel: "Send request",
    description: "Enter your password to return this application to the seller.",
  },
};

export default function AdminApplicationsPage() {
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("");
  const [countries, setCountries] = useState([]);
  const [status, setStatus] = useState("");
  const [offset, setOffset] = useState(0);
  const [notice, setNotice] = useState(null);

  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState(null);
  const [reason, setReason] = useState("");
  const [actionError, setActionError] = useState(null);
  const [applying, setApplying] = useState(false);
  const [docLoadingId, setDocLoadingId] = useState(null);
  const [docError, setDocError] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);

  const load = useCallback(
    () =>
      listAdminApplications({
        q: query || undefined,
        countryCode: country || undefined,
        status: status || undefined,
        limit: LIMIT,
        offset,
      }),
    [query, country, status, offset],
  );
  const { data, loading, error, refresh } = useAdminQuery(load);

  useEffect(() => {
    listAdminCountries()
      .then(setCountries)
      .catch(() => {});
  }, []);

  function submitSearch() {
    setOffset(0);
    setQuery(searchText.trim());
  }

  function closePreview() {
    setPreviewDoc((current) => {
      if (current?.url) URL.revokeObjectURL(current.url);
      return null;
    });
  }

  useEffect(() => {
    return () => {
      if (previewDoc?.url) URL.revokeObjectURL(previewDoc.url);
    };
  }, [previewDoc]);

  function openApplication(row) {
    closePreview();
    setSelected(row);
    setReason("");
    setActionError(null);
    setDocError(null);
  }

  function closeDrawer() {
    closePreview();
    setSelected(null);
    setDecision(null);
    setReason("");
    setActionError(null);
    setDocError(null);
  }

  async function handleViewDocument(document, { download = false } = {}) {
    if (!selected) return;
    setDocLoadingId(document.vendor_document_id);
    setDocError(null);
    try {
      const blob = await fetchApplicationDocumentFile(
        selected.vendor_country_id,
        document.vendor_document_id,
      );
      const url = URL.createObjectURL(blob);
      const ext =
        blob.type === "application/pdf"
          ? ".pdf"
          : blob.type?.startsWith("image/")
            ? `.${blob.type.split("/")[1].replace("jpeg", "jpg")}`
            : "";
      const filename = `${document.document_type.toLowerCase()}-${document.vendor_document_id}${ext}`;

      if (download) {
        const link = window.document.createElement("a");
        link.href = url;
        link.download = filename;
        window.document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      }

      closePreview();
      setPreviewDoc({
        url,
        mimeType: blob.type || "application/octet-stream",
        title: humanize(document.document_type),
        documentNumber: document.document_number,
        filename,
      });
    } catch (err) {
      setDocError(err.message || "Could not load document file.");
    } finally {
      setDocLoadingId(null);
    }
  }

  function startDecision(nextDecision) {
    setActionError(null);
    if (nextDecision !== "approve" && !reason.trim()) {
      setActionError("Add a short reason before continuing.");
      return;
    }
    setDecision(nextDecision);
  }

  async function handleVerified(grant) {
    if (!selected || !decision) return;
    setApplying(true);
    setActionError(null);
    try {
      if (decision === "approve") {
        await approveApplication(selected.vendor_country_id, grant);
      } else if (decision === "reject") {
        await rejectApplication(selected.vendor_country_id, reason.trim(), grant);
      } else {
        await requestApplicationInfo(selected.vendor_country_id, reason.trim(), grant);
      }
      setNotice(`${ACTIONS[decision].label} completed for ${selected.display_name}.`);
      closeDrawer();
      refresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setApplying(false);
    }
  }

  const countryOptions = [
    { value: "", label: "All countries" },
    ...countries.map((item) => ({ value: item.code, label: item.code })),
  ];

  const columns = [
    {
      header: "Applicant",
      cell: (row) => (
        <div>
          <p className="font-medium text-ink-900">{row.display_name}</p>
          <p className="text-xs text-ink-500">{row.legal_name}</p>
        </div>
      ),
    },
    {
      header: "Country",
      cell: (row) =>
        row.country_code ? <Badge tone="indigo">{row.country_code}</Badge> : "—",
    },
    {
      header: "Owner",
      cell: (row) => (
        <span className="text-xs text-ink-600">{row.owner_email_masked || "—"}</span>
      ),
    },
    {
      header: "Status",
      cell: (row) => <StatusBadge value={row.onboarding_status} />,
    },
    {
      header: "Documents",
      cell: (row) => (
        <span className="inline-flex items-center gap-1 text-xs text-ink-600">
          <FileText size={14} />
          {row.documents.length}
        </span>
      ),
    },
    {
      header: "Submitted",
      cell: (row) => <span className="text-xs text-ink-500">{formatDate(row.created_at)}</span>,
    },
    {
      header: "",
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => (
        <button
          type="button"
          onClick={() => openApplication(row)}
          aria-label={`Review ${row.display_name}`}
          className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 hover:bg-ink-100 hover:text-ink-700"
        >
          <ChevronRight size={17} />
        </button>
      ),
    },
  ];

  const pending = selected && ["SUBMITTED", "REVIEW"].includes(selected.onboarding_status);

  return (
    <div>
      <PageHeader
        title="Seller applications"
        description="Review seller applications and decide which markets they can sell in."
      />

      {notice && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <SearchField
            value={searchText}
            onChange={setSearchText}
            onSubmit={submitSearch}
            placeholder="Search by seller name…"
            className="w-full lg:max-w-sm"
          />
          <div className="flex flex-wrap items-center gap-3">
            <SelectField
              value={country}
              onChange={(value) => {
                setCountry(value);
                setOffset(0);
              }}
              options={countryOptions}
            />
            <SelectField
              value={status}
              onChange={(value) => {
                setStatus(value);
                setOffset(0);
              }}
              options={STATUS_OPTIONS}
            />
          </div>
        </div>

        {error && (
          <div className="p-4">
            <ErrorNote
              message={error}
              onRetry={() => refresh(true)}
            />
          </div>
        )}

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          rowKey={(row) => row.vendor_country_id}
          loading={loading}
          empty={
            <EmptyState
              title="No applications found"
              description="Try a different search term or filter."
            />
          }
        />

        <Pagination
          total={data?.total ?? 0}
          limit={LIMIT}
          offset={offset}
          onChange={setOffset}
        />
      </Card>

      <Drawer
        open={Boolean(selected)}
        onClose={closeDrawer}
        title={selected?.display_name || "Application"}
        subtitle={selected?.legal_name}
        footer={
          pending ? (
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => startDecision("request-info")}
                disabled={applying}
              >
                Request info
              </Button>
              <Button
                variant="danger"
                onClick={() => startDecision("reject")}
                disabled={applying}
              >
                Reject
              </Button>
              <Button onClick={() => startDecision("approve")} disabled={applying}>
                Approve
              </Button>
            </div>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-6">
            <dl>
              <DetailRow label="Status">
                <StatusBadge value={selected.onboarding_status} />
              </DetailRow>
              <DetailRow label="Vendor status">
                <StatusBadge value={selected.vendor_status} />
              </DetailRow>
              <DetailRow label="Type">{humanize(selected.vendor_type)}</DetailRow>
              <DetailRow label="Country">{selected.country_code || "—"}</DetailRow>
              <DetailRow label="Owner">{selected.owner_email_masked || "—"}</DetailRow>
              <DetailRow label="Selling enabled">
                {selected.selling_enabled ? "Yes" : "No"}
              </DetailRow>
              <DetailRow label="Payout enabled">
                {selected.payout_enabled ? "Yes" : "No"}
              </DetailRow>
              <DetailRow label="Submitted">{formatDate(selected.created_at)}</DetailRow>
            </dl>

            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
                Documents ({selected.documents.length})
              </h3>
              {docError && (
                <div className="mb-2">
                  <ErrorNote message={docError} />
                </div>
              )}
              {selected.documents.length === 0 ? (
                <p className="text-sm text-ink-500">No documents uploaded.</p>
              ) : (
                <ul className="space-y-2">
                  {selected.documents.map((document) => {
                    const loadingDoc = docLoadingId === document.vendor_document_id;
                    return (
                      <li
                        key={document.vendor_document_id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink-100 px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <span className="flex items-center gap-2 text-sm font-medium text-ink-800">
                            <FileText size={15} className="shrink-0 text-ink-400" />
                            {humanize(document.document_type)}
                          </span>
                          {document.document_number && (
                            <p className="mt-0.5 pl-6 text-xs text-ink-500">
                              Ref: {document.document_number}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <StatusBadge value={document.verification_status} />
                          <button
                            type="button"
                            onClick={() => handleViewDocument(document)}
                            disabled={loadingDoc}
                            className="inline-flex items-center gap-1 rounded-md border border-ink-200 bg-white px-2.5 py-1 text-xs font-medium text-ink-700 hover:bg-ink-50 disabled:opacity-50"
                          >
                            <Eye size={13} />
                            {loadingDoc ? "Opening…" : "View"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleViewDocument(document, { download: true })}
                            disabled={loadingDoc}
                            title="Download document"
                            aria-label={`Download ${humanize(document.document_type)}`}
                            className="inline-flex items-center rounded-md border border-ink-200 bg-white p-1.5 text-ink-600 hover:bg-ink-50 disabled:opacity-50"
                          >
                            <Download size={13} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {pending && (
              <section>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
                  Review note
                </h3>
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Required when rejecting or requesting more information."
                  className="w-full resize-none rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
                <p className="mt-1 text-xs text-ink-400">{reason.length}/500</p>
              </section>
            )}

            {actionError && <ErrorNote message={actionError} />}
          </div>
        )}
      </Drawer>

      {selected && decision && (
        <StepUpDialog
          open
          passwordOnly
          onClose={() => setDecision(null)}
          actionClass={ACTIONS[decision].actionClass}
          title={`${ACTIONS[decision].label} application`}
          description={ACTIONS[decision].description}
          confirmLabel={ACTIONS[decision].confirmLabel}
          onVerified={handleVerified}
        />
      )}

      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close preview"
            onClick={closePreview}
            className="absolute inset-0 bg-ink-900/60"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={previewDoc.title}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-ink-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold text-ink-900">
                  {previewDoc.title}
                </h3>
                {previewDoc.documentNumber && (
                  <p className="text-xs text-ink-500">Ref: {previewDoc.documentNumber}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-700 hover:bg-ink-50"
                >
                  <ExternalLink size={13} />
                  Open tab
                </a>
                <a
                  href={previewDoc.url}
                  download={previewDoc.filename}
                  className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-700 hover:bg-ink-50"
                >
                  <Download size={13} />
                  Download
                </a>
                <button
                  type="button"
                  onClick={closePreview}
                  aria-label="Close preview"
                  className="grid h-8 w-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-ink-50 p-4">
              {previewDoc.mimeType.startsWith("image/") ? (
                <div className="relative mx-auto h-[70vh] w-full">
                  <Image
                    src={previewDoc.url}
                    alt={previewDoc.title}
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>
              ) : previewDoc.mimeType === "application/pdf" ? (
                <iframe
                  src={previewDoc.url}
                  title={previewDoc.title}
                  className="h-[72vh] w-full rounded-lg border border-ink-200 bg-white"
                />
              ) : (
                <div className="py-16 text-center">
                  <FileText className="mx-auto h-10 w-10 text-ink-400" />
                  <p className="mt-3 text-sm text-ink-600">
                    Preview is not available for {previewDoc.mimeType}.
                  </p>
                  <a
                    href={previewDoc.url}
                    download={previewDoc.filename}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    <Download size={14} />
                    Download file
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
