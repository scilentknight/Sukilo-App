"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  addVendorDocument,
  createVendorApplication,
  listOwnVendorApplications,
  submitVendorApplication,
  updateVendorApplication,
} from "@/lib/vendor";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Alert, LoadingSpinner } from "@/components/ui";

// Development markets expose one fixed SELLER_TERMS policy version.
const SELLER_TERMS_VERSION = "dev-1";
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

const VENDOR_TYPES = {
  COMPANY: {
    label: "Registered company",
    documentType: "REGISTRATION",
    documentLabel: "company registration certificate",
  },
  SOLE_TRADER: {
    label: "Sole trader",
    documentType: "REGISTRATION",
    documentLabel: "business registration certificate",
  },
  INDIVIDUAL: {
    label: "Individual seller",
    documentType: "OWNER_ID",
    documentLabel: "government-issued photo ID",
  },
};

const DOCUMENT_TYPE_OPTIONS = [
  { value: "REGISTRATION", label: "Business / Company Registration" },
  { value: "TAX", label: "Tax / PAN / VAT Certificate" },
  { value: "OWNER_ID", label: "Owner Photo ID" },
  { value: "BANK", label: "Bank Verification Letter" },
  { value: "BRAND_AUTH", label: "Brand Authorization Letter" },
];

const STAGE_LABELS = {
  saving: "Saving your business details…",
  uploading: "Uploading your documents…",
  submitting: "Submitting your application…",
};

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
}

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function VendorApplyPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    countryCode: "NP",
    legalName: "",
    displayName: "",
    vendorType: "COMPANY",
  });
  const [pendingFiles, setPendingFiles] = useState([]);
  const [existingDocuments, setExistingDocuments] = useState([]);
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [stage, setStage] = useState(null);
  const [result, setResult] = useState(null);
  const [checkingExisting, setCheckingExisting] = useState(true);

  // Keeps the draft between retries so we never create a duplicate application.
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/auth/login?next=%2Fvendor%2Fapply");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (isLoading || !user) return;
    let active = true;
    listOwnVendorApplications()
      .then((apps) => {
        if (!active || !Array.isArray(apps) || apps.length === 0) return;
        const latest = apps[0];
        if (latest.onboarding_status === "APPROVED" || latest.onboarding_status === "SUBMITTED") {
          setResult(latest);
        } else if (latest.onboarding_status === "DRAFT" || latest.onboarding_status === "REVIEW") {
          setForm((prev) => ({
            ...prev,
            countryCode: latest.country_code || prev.countryCode,
            legalName: latest.legal_name || "",
            displayName: latest.display_name || "",
            vendorType: latest.vendor_type || "COMPANY",
          }));
          setExistingDocuments(latest.documents || []);
          setDraft({
            id: latest.vendor_country_id,
            version: latest.version,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingExisting(false);
      });
    return () => {
      active = false;
    };
  }, [isLoading, user]);

  if (isLoading || !user || checkingExisting) {
    return <LoadingSpinner message="Loading seller application…" />;
  }

  const vendorType = VENDOR_TYPES[form.vendorType];
  const busy = stage !== null;

  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    if (name === "vendorType") {
      const nextDefaultType = VENDOR_TYPES[value]?.documentType;
      if (nextDefaultType) {
        setPendingFiles((current) =>
          current.map((entry, idx) =>
            idx === 0 ? { ...entry, documentType: nextDefaultType } : entry,
          ),
        );
      }
    }
  }

  function handleFileChange(event) {
    const selected = Array.from(event.target.files || []);
    event.target.value = "";
    if (selected.length === 0) return;

    const oversized = selected.find((item) => item.size > MAX_DOCUMENT_BYTES);
    if (oversized) {
      setErrors((current) => ({
        ...current,
        file: `"${oversized.name}" exceeds 10 MB.`,
      }));
      return;
    }

    setPendingFiles((current) => [
      ...current,
      ...selected.map((file, idx) => ({
        id: `${file.name}-${file.size}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        documentType:
          current.length === 0 && existingDocuments.length === 0
            ? vendorType.documentType
            : "TAX",
        documentNumber: "",
      })),
    ]);
    setErrors((current) => ({ ...current, file: undefined }));
  }

  function updatePendingFile(id, patch) {
    setPendingFiles((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)),
    );
  }

  function removePendingFile(id) {
    setPendingFiles((current) => current.filter((entry) => entry.id !== id));
  }

  function validate() {
    const next = {};
    if (!form.legalName.trim()) next.legalName = "Enter the legal business name.";
    if (!form.displayName.trim()) next.displayName = "Enter the store name.";
    if (!/^[a-zA-Z]{2}$/.test(form.countryCode.trim()))
      next.countryCode = "Use a 2-letter country code, e.g. NP.";

    const allDocTypes = new Set([
      ...existingDocuments.map((doc) => doc.document_type),
      ...pendingFiles.map((item) => item.documentType),
    ]);

    if (existingDocuments.length + pendingFiles.length === 0) {
      next.file = `Attach at least your ${vendorType.documentLabel}.`;
    } else if (!allDocTypes.has(vendorType.documentType)) {
      next.file = `At least one file must be set to ${vendorType.documentType.replace("_", " ")} (${vendorType.documentLabel}).`;
    } else if (pendingFiles.some((item) => item.file.size > MAX_DOCUMENT_BYTES)) {
      next.file = "Each file must be 10 MB or smaller.";
    }

    if (!accepted) next.accepted = "Accept the seller terms to continue.";
    return next;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setServerError(null);
    setStage("saving");

    try {
      let application = draft;
      const details = {
        legal_name: form.legalName.trim(),
        display_name: form.displayName.trim(),
        vendor_type: form.vendorType,
      };

      if (!application) {
        const created = await createVendorApplication({
          country_code: form.countryCode.trim().toUpperCase(),
          ...details,
        });
        application = {
          id: created.vendor_country_id,
          version: created.version,
        };
      } else {
        const updated = await updateVendorApplication(application.id, {
          expected_version: application.version,
          ...details,
        });
        application = { ...application, version: updated.version };
      }
      setDraft(application);

      if (pendingFiles.length > 0) {
        setStage("uploading");
        const uploadedList = [...existingDocuments];
        const remaining = [...pendingFiles];
        for (const item of pendingFiles) {
          const uploadedDoc = await addVendorDocument(application.id, {
            document_type: item.documentType,
            document_number: item.documentNumber.trim() || null,
            content_base64: await readFileAsBase64(item.file),
            media_type: item.file.type || "application/octet-stream",
          });
          uploadedList.push(uploadedDoc);
          const idx = remaining.findIndex((r) => r.id === item.id);
          if (idx !== -1) remaining.splice(idx, 1);
          setExistingDocuments([...uploadedList]);
          setPendingFiles([...remaining]);
        }
      }

      setStage("submitting");
      setResult(await submitVendorApplication(application.id, SELLER_TERMS_VERSION));
    } catch (error) {
      setServerError(error.message || "Could not submit your application.");
    } finally {
      setStage(null);
    }
  }

  if (result) {
    const isApproved = result.onboarding_status === "APPROVED";
    return (
      <div className="container-page py-12 max-w-2xl">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h1 className="mt-4 text-2xl font-bold text-ink-800">
            {isApproved ? "Seller account approved" : "Application submitted"}
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            <span className="font-semibold text-ink-700">{result.display_name}</span>{" "}
            {isApproved
              ? "is approved! You can now open your Vendor Panel to set up your store, payout account, warehouse, and products."
              : "is now waiting for review. Our team will check your details and uploaded documents before enabling selling."}
          </p>

          <dl className="mx-auto mt-6 grid max-w-sm gap-3 text-left">
            <div className="flex items-center justify-between rounded-xl bg-ink-50 px-4 py-3">
              <dt className="text-xs text-ink-500">Status</dt>
              <dd className={`text-sm font-semibold ${isApproved ? "text-emerald-700" : "text-amber-700"}`}>
                {result.onboarding_status}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-ink-50 px-4 py-3">
              <dt className="text-xs text-ink-500">Country</dt>
              <dd className="text-sm font-semibold text-ink-800">
                {(result.country_code || form.countryCode).toUpperCase()}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-ink-50 px-4 py-3">
              <dt className="text-xs text-ink-500">Documents</dt>
              <dd className="text-sm font-semibold text-ink-800">
                {result.documents?.length ?? 0} uploaded
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {isApproved && (
              <Link
                href="/vendor"
                className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Open Vendor Panel
              </Link>
            )}
            <Link
              href="/account"
              className="rounded-lg border border-ink-200 px-5 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-50"
            >
              Go to my account
            </Link>
            <Link
              href="/products"
              className="rounded-lg border border-ink-200 px-5 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-50"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 max-w-3xl">
      <Link
        href="/account"
        className="text-sm font-medium text-brand-600 hover:text-brand-700"
      >
        ← Back to account
      </Link>

      <header className="mt-3 mb-6">
        <h1 className="text-2xl font-bold text-ink-800">Become a seller</h1>
        <p className="mt-1 text-sm text-ink-500">
          Apply for a vendor account. We review every application before it can
          sell in a market.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="grid gap-6">
        {serverError && <Alert type="error">{serverError}</Alert>}

        {/* Step 1 — business details */}
        <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-ink-800">
            1. Business details
          </h2>
          <p className="mt-1 text-xs text-ink-500">
            Use the name that should appear on your invoices and documents.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Legal business name"
              value={form.legalName}
              onChange={(event) => setField("legalName", event.target.value)}
              placeholder="Scilent Knight Pvt. Ltd."
              error={errors.legalName}
              maxLength={200}
              required
            />
            <Input
              label="Store name"
              value={form.displayName}
              onChange={(event) => setField("displayName", event.target.value)}
              placeholder="Scilent Store"
              error={errors.displayName}
              maxLength={160}
              required
            />

            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-ink-700">
                Seller type
              </span>
              <select
                value={form.vendorType}
                onChange={(event) => setField("vendorType", event.target.value)}
                className="h-10 rounded-lg border border-ink-200 bg-white px-3 text-sm text-ink-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              >
                {Object.entries(VENDOR_TYPES).map(([value, option]) => (
                  <option key={value} value={value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <Input
              label="Selling country code"
              value={form.countryCode}
              onChange={(event) =>
                setField(
                  "countryCode",
                  event.target.value.replace(/[^a-zA-Z]/g, "").slice(0, 2),
                )
              }
              placeholder="NP"
              maxLength={2}
              error={errors.countryCode}
              disabled={Boolean(draft)}
              required
            />
          </div>
          {draft && (
            <p className="mt-3 text-xs text-ink-500">
              The country is fixed once an application has started.
            </p>
          )}
        </section>

        {/* Step 2 — documents (multiple allowed) */}
        <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-ink-800">
                2. Verification documents
              </h2>
              <p className="mt-1 text-xs text-ink-500">
                Upload your {vendorType.documentLabel} and any supporting files (tax, ID, bank). PDF or images, up to 10 MB each.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100">
              <Plus size={14} />
              Add files
              <input
                type="file"
                multiple
                accept=".pdf,image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {existingDocuments.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                Already uploaded ({existingDocuments.length})
              </p>
              <ul className="space-y-2">
                {existingDocuments.map((doc) => (
                  <li
                    key={doc.vendor_document_id}
                    className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 px-3 py-2 text-xs text-ink-700"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <FileText size={14} className="text-emerald-600" />
                      {doc.document_type.replace("_", " ")}
                    </span>
                    <span className="font-semibold text-emerald-700">
                      {doc.verification_status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {pendingFiles.length > 0 && (
            <ul className="mt-4 space-y-3">
              {pendingFiles.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-ink-200 bg-ink-50/60 p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText className="h-5 w-5 shrink-0 text-brand-600" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-800">
                          {item.file.name}
                        </p>
                        <p className="text-xs text-ink-500">
                          {formatFileSize(item.file.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePendingFile(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="rounded-md p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-ink-600">
                        Document type
                      </span>
                      <select
                        value={item.documentType}
                        onChange={(e) =>
                          updatePendingFile(item.id, { documentType: e.target.value })
                        }
                        className="h-9 rounded-lg border border-ink-200 bg-white px-2.5 text-xs text-ink-900 focus:border-brand-400 focus:outline-none"
                      >
                        {DOCUMENT_TYPE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-ink-600">
                        Document number (optional)
                      </span>
                      <input
                        type="text"
                        maxLength={80}
                        value={item.documentNumber}
                        onChange={(e) =>
                          updatePendingFile(item.id, { documentNumber: e.target.value })
                        }
                        placeholder="e.g. PAN / Reg. No."
                        className="h-9 rounded-lg border border-ink-200 bg-white px-2.5 text-xs text-ink-900 placeholder:text-ink-400 focus:border-brand-400 focus:outline-none"
                      />
                    </label>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <label
            className={`mt-4 flex cursor-pointer flex-col gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors ${errors.file ? "border-rose-300 bg-rose-50" : "border-ink-200 bg-ink-50 hover:border-brand-300 hover:bg-brand-50/40"}`}
          >
            <FileText className="mx-auto h-7 w-7 text-ink-400" />
            <span className="text-sm font-medium text-ink-700">
              {pendingFiles.length > 0
                ? "Add more files"
                : "Choose one or more files"}
            </span>
            <span className="text-xs text-ink-500">
              Required: {vendorType.documentType.replace("_", " ")} · PDF or image (multi-select enabled)
            </span>
            <input
              type="file"
              multiple
              accept=".pdf,image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          {errors.file && (
            <p className="mt-2 text-xs text-rose-600">{errors.file}</p>
          )}
        </section>

        {/* Step 3 — agreement */}
        <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-ink-800">3. Agreement</h2>
          <label className="mt-3 flex items-start gap-3 text-sm text-ink-700">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(event) => {
                setAccepted(event.target.checked);
                setErrors((current) => ({ ...current, accepted: undefined }));
              }}
              className="mt-0.5 h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
            />
            <span>
              I confirm the information is accurate and I accept the Sukilo
              seller terms. I understand selling is enabled only after the
              application is approved and my store is activated.
            </span>
          </label>
          {errors.accepted && (
            <p className="mt-2 text-xs text-rose-600">{errors.accepted}</p>
          )}
        </section>

        <div>
          <Button
            type="submit"
            size="lg"
            loading={busy}
            className="w-full"
          >
            Submit application
          </Button>
          {stage && (
            <p className="mt-2 text-center text-xs text-ink-500">
              {STAGE_LABELS[stage]}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
