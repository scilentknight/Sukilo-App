"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
  Store,
  CreditCard,
  Warehouse,
  Plus,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Check,
} from "lucide-react";
import {
  listOwnVendorApplications,
  getVendorOverview,
  saveVendorStore,
  activateVendorStore,
  saveVendorPayout,
  addVendorWarehouse,
} from "@/lib/vendor";
import { LoadingSpinner } from "@/components/ui";

export default function VendorDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [overview, setOverview] = useState(null);
  const [activeTab, setActiveTab] = useState("overview"); // overview, store, payouts, warehouses
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Forms state
  const [storeForm, setStoreForm] = useState({
    name: "",
    slug: "",
    locale_code: "en-US",
    description: "",
    seo_title: "",
    seo_description: "",
  });
  const [payoutForm, setPayoutForm] = useState({
    account_type: "BANK",
    currency_code: "NPR",
    account_holder_name: "",
    account_number: "",
    bank_name: "",
    is_default: true,
  });
  const [warehouseForm, setWarehouseForm] = useState({
    code: "",
    address_line_1: "",
    city_text: "",
    postal_code: "",
    contact_name: "",
    contact_phone: "",
    fulfillment_enabled: true,
    pickup_enabled: false,
  });

  const [savingStore, setSavingStore] = useState(false);
  const [activatingStore, setActivatingStore] = useState(false);
  const [savingPayout, setSavingPayout] = useState(false);
  const [savingWarehouse, setSavingWarehouse] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const apps = await listOwnVendorApplications();
      setApplications(apps || []);

      // Check if any is APPROVED
      const approved = (apps || []).find((a) => a.onboarding_status === "APPROVED");
      const current = approved || (apps && apps[0]) || null;
      setSelectedApp(current);

      if (approved) {
        const ov = await getVendorOverview(approved.vendor_id, approved.country_code || "NP");
        setOverview(ov);
        if (ov?.store) {
          setStoreForm({
            name: ov.store.name || approved.display_name || "",
            slug: ov.store.slug || "",
            locale_code: ov.store.locale_code || "en-US",
            description: "",
            seo_title: "",
            seo_description: "",
          });
        } else {
          setStoreForm((prev) => ({
            ...prev,
            name: approved.display_name || "",
            slug: (approved.display_name || "")
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          }));
        }
      }
    } catch (err) {
      setError(err?.message || "Failed to load vendor information.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleSaveStore = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSavingStore(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await saveVendorStore({
        vendor_id: selectedApp.vendor_id,
        country_code: selectedApp.country_code || "NP",
        name: storeForm.name,
        slug: storeForm.slug,
        locale_code: storeForm.locale_code,
        description: storeForm.description || null,
        seo_title: storeForm.seo_title || null,
        seo_description: storeForm.seo_description || null,
      });
      setSuccessMsg("Store profile saved successfully!");
      await loadData();
    } catch (err) {
      setError(err?.message || "Failed to save store profile.");
    } finally {
      setSavingStore(false);
    }
  };

  const handleActivateStore = async () => {
    if (!selectedApp) return;
    setActivatingStore(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await activateVendorStore({
        vendor_id: selectedApp.vendor_id,
        country_code: selectedApp.country_code || "NP",
      });
      setSuccessMsg("Store activated! Selling is now enabled.");
      await loadData();
    } catch (err) {
      setError(err?.message || "Failed to activate store.");
    } finally {
      setActivatingStore(false);
    }
  };

  const handleSavePayout = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSavingPayout(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await saveVendorPayout({
        vendor_id: selectedApp.vendor_id,
        country_code: selectedApp.country_code || "NP",
        account_type: payoutForm.account_type,
        currency_code: payoutForm.currency_code,
        account_holder_name: payoutForm.account_holder_name.trim(),
        account_number: payoutForm.account_number.replace(/\s+/g, ""),
        bank_name: payoutForm.bank_name.trim() || null,
        is_default: payoutForm.is_default,
      });
      setSuccessMsg("Payout account added successfully!");
      setPayoutForm({
        account_type: "BANK",
        currency_code: "NPR",
        account_holder_name: "",
        account_number: "",
        bank_name: "",
        is_default: true,
      });
      await loadData();
    } catch (err) {
      setError(err?.message || "Failed to add payout account.");
    } finally {
      setSavingPayout(false);
    }
  };

  const handleAddWarehouse = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSavingWarehouse(true);
    setError(null);
    setSuccessMsg(null);
    try {
      await addVendorWarehouse({
        vendor_id: selectedApp.vendor_id,
        country_code: selectedApp.country_code || "NP",
        code: warehouseForm.code.trim(),
        address_line_1: warehouseForm.address_line_1.trim(),
        city_text: warehouseForm.city_text.trim(),
        postal_code: warehouseForm.postal_code.trim() || null,
        contact_name: warehouseForm.contact_name.trim(),
        contact_phone: warehouseForm.contact_phone.trim(),
        fulfillment_enabled: warehouseForm.fulfillment_enabled,
        pickup_enabled: warehouseForm.pickup_enabled,
        status: "ACTIVE",
      });
      setSuccessMsg("Warehouse added successfully!");
      setWarehouseForm({
        code: "",
        address_line_1: "",
        city_text: "",
        postal_code: "",
        contact_name: "",
        contact_phone: "",
        fulfillment_enabled: true,
        pickup_enabled: false,
      });
      await loadData();
    } catch (err) {
      setError(err?.message || "Failed to add warehouse.");
    } finally {
      setSavingWarehouse(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner message="Loading vendor portal…" />
      </div>
    );
  }

  // Case 1: No applications submitted yet
  if (!applications || applications.length === 0) {
    return (
      <div className="mx-auto max-w-2xl text-center py-12 px-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 mb-4 border border-emerald-100">
          <Store className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Become a Seller on Sukilo</h2>
        <p className="mt-2 text-sm text-gray-600">
          You haven&apos;t registered as a seller yet. Apply to start selling your products across our marketplace.
        </p>
        <div className="mt-6">
          <Link
            href="/vendor/apply"
            className="inline-flex items-center gap-2 rounded-lg bg-[#41c9b4] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#34a796] transition"
          >
            Start Vendor Application
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const isApproved = selectedApp?.onboarding_status === "APPROVED";
  const isPending =
    selectedApp?.onboarding_status === "SUBMITTED" ||
    selectedApp?.onboarding_status === "REVIEW";
  const isRejected = selectedApp?.onboarding_status === "REJECTED";

  return (
    <div className="space-y-6">
      {/* Top Banner / Application Status Alert */}
      {isPending && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-amber-900">Application Under Review</h3>
                <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-medium text-amber-800">
                  {selectedApp.onboarding_status}
                </span>
              </div>
              <p className="mt-1 text-sm text-amber-700">
                Your vendor application for <span className="font-semibold">{selectedApp.display_name}</span> ({selectedApp.legal_name}) has been submitted and is currently being reviewed by the administration team.
              </p>
              <div className="mt-3 flex items-center gap-4">
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:text-amber-950 transition"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                  Check Status
                </button>
                <Link
                  href="/vendor/apply"
                  className="text-xs font-medium text-amber-800 underline hover:text-amber-950"
                >
                  View Application Details
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {isRejected && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-rose-900">Application Not Approved</h3>
              <p className="mt-1 text-sm text-rose-700">
                Your application for <span className="font-semibold">{selectedApp.display_name}</span> was rejected. You can review the details or submit an updated application.
              </p>
              <div className="mt-3">
                <Link
                  href="/vendor/apply"
                  className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition"
                >
                  Re-apply
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header Info */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900">
              {selectedApp.display_name || selectedApp.legal_name || "Vendor Dashboard"}
            </h1>
            {isApproved ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approved Vendor
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                Status: {selectedApp.onboarding_status}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Legal Entity: <span className="font-medium text-gray-700">{selectedApp.legal_name}</span> &bull; Market: <span className="font-medium text-gray-700">{selectedApp.country_code || "NP"}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="text-rose-500 hover:text-rose-800">&times;</button>
        </div>
      )}
      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 flex items-center justify-between">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)} className="text-emerald-500 hover:text-emerald-800">&times;</button>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-6 overflow-x-auto">
          {[
            { id: "overview", label: "Overview", icon: Building2 },
            { id: "store", label: "Store Profile", icon: Store },
            { id: "payouts", label: "Payout Accounts", icon: CreditCard },
            { id: "warehouses", label: "Warehouses", icon: Warehouse },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium transition ${
                  active
                    ? "border-[#41c9b4] text-[#41c9b4]"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Store Status
                </span>
                <Store className="h-5 w-5 text-gray-400" />
              </div>
              <p className="mt-2 text-xl font-bold text-gray-900">
                {overview?.store ? overview.store.status : "Not Configured"}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {overview?.store?.selling_enabled ? (
                  <span className="text-emerald-600 font-semibold">&bull; Selling Enabled</span>
                ) : (
                  <span className="text-amber-600 font-semibold">&bull; Selling Disabled</span>
                )}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Payout Accounts
                </span>
                <CreditCard className="h-5 w-5 text-gray-400" />
              </div>
              <p className="mt-2 text-xl font-bold text-gray-900">
                {overview?.payout_accounts?.length || 0}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {overview?.store?.payout_enabled ? (
                  <span className="text-emerald-600 font-semibold">&bull; Payouts Ready</span>
                ) : (
                  <span className="text-gray-500">&bull; No active payout</span>
                )}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Warehouses
                </span>
                <Warehouse className="h-5 w-5 text-gray-400" />
              </div>
              <p className="mt-2 text-xl font-bold text-gray-900">
                {overview?.warehouses?.length || 0}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Active fulfillment locations
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Account Status
                </span>
                <ShieldCheck className="h-5 w-5 text-gray-400" />
              </div>
              <p className="mt-2 text-xl font-bold text-emerald-600">
                {selectedApp.onboarding_status}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Authorized Seller
              </p>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900">Getting Started Checklist</h3>
            <p className="mt-1 text-xs text-gray-500">
              Complete these steps to start listing products and fulfilling customer orders.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-gray-100 p-4 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${overview?.store ? "bg-emerald-100 text-emerald-700" : "bg-gray-200 text-gray-600"}`}>
                    {overview?.store ? <Check className="h-4 w-4" /> : "1"}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800">Configure Store Profile</h4>
                    <p className="text-xs text-gray-500">Set your store name, URL slug, and description</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("store")}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  {overview?.store ? "Edit" : "Set Up"}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-gray-100 p-4 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${overview?.payout_accounts?.length > 0 ? "bg-emerald-100 text-emerald-700" : "bg-gray-200 text-gray-600"}`}>
                    {overview?.payout_accounts?.length > 0 ? <Check className="h-4 w-4" /> : "2"}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800">Add Bank Payout Account</h4>
                    <p className="text-xs text-gray-500">Receive payouts for your marketplace sales</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("payouts")}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  {overview?.payout_accounts?.length > 0 ? "Manage" : "Add Account"}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-gray-100 p-4 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${overview?.warehouses?.length > 0 ? "bg-emerald-100 text-emerald-700" : "bg-gray-200 text-gray-600"}`}>
                    {overview?.warehouses?.length > 0 ? <Check className="h-4 w-4" /> : "3"}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800">Add Fulfillment Warehouse</h4>
                    <p className="text-xs text-gray-500">Provide shipping origin and pickup addresses</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("warehouses")}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  {overview?.warehouses?.length > 0 ? "Manage" : "Add Warehouse"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Store Profile */}
      {activeTab === "store" && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm max-w-3xl">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Storefront Profile</h3>
              <p className="text-xs text-gray-500">Manage your publicly visible store copy and details.</p>
            </div>
            {overview?.store && !overview.store.selling_enabled && (
              <button
                type="button"
                onClick={handleActivateStore}
                disabled={activatingStore}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition disabled:opacity-50"
              >
                {activatingStore ? "Activating…" : "Activate Store"}
              </button>
            )}
          </div>

          <form onSubmit={handleSaveStore} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                Store Name *
              </label>
              <input
                type="text"
                required
                value={storeForm.name}
                onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                placeholder="My Store Name"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none focus:ring-1 focus:ring-[#41c9b4]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                Store URL Slug *
              </label>
              <div className="flex rounded-lg border border-gray-300 overflow-hidden focus-within:border-[#41c9b4] focus-within:ring-1 focus-within:ring-[#41c9b4]">
                <span className="inline-flex items-center bg-gray-50 px-3 text-xs text-gray-500 border-r border-gray-300">
                  sukilo.com/stores/
                </span>
                <input
                  type="text"
                  required
                  value={storeForm.slug}
                  onChange={(e) => setStoreForm({ ...storeForm, slug: e.target.value })}
                  placeholder="my-store"
                  className="w-full px-3 py-2 text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                Store Description
              </label>
              <textarea
                rows={3}
                value={storeForm.description}
                onChange={(e) => setStoreForm({ ...storeForm, description: e.target.value })}
                placeholder="Brief summary of your products and brand story"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none focus:ring-1 focus:ring-[#41c9b4]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  SEO Title
                </label>
                <input
                  type="text"
                  value={storeForm.seo_title}
                  onChange={(e) => setStoreForm({ ...storeForm, seo_title: e.target.value })}
                  placeholder="Page title for search engines"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none focus:ring-1 focus:ring-[#41c9b4]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  SEO Description
                </label>
                <input
                  type="text"
                  value={storeForm.seo_description}
                  onChange={(e) => setStoreForm({ ...storeForm, seo_description: e.target.value })}
                  placeholder="Meta description for search engines"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none focus:ring-1 focus:ring-[#41c9b4]"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={savingStore}
                className="rounded-lg bg-[#41c9b4] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#34a796] transition disabled:opacity-50"
              >
                {savingStore ? "Saving…" : "Save Store Profile"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab: Payout Accounts */}
      {activeTab === "payouts" && (
        <div className="space-y-6 max-w-4xl">
          {/* Existing Payout Accounts */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Saved Payout Accounts</h3>
            {overview?.payout_accounts && overview.payout_accounts.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {overview.payout_accounts.map((acc) => (
                  <div key={acc.vendor_payout_account_id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-gray-900">
                          {acc.account_number_masked}
                        </span>
                        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600 font-medium">
                          {acc.currency_code}
                        </span>
                        {acc.is_default && (
                          <span className="rounded bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Verification: <span className="font-medium text-gray-700">{acc.verification_status}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic py-2">No payout accounts registered yet.</p>
            )}
          </div>

          {/* Add Payout Account Form */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 mb-1">Add New Payout Account</h3>
            <p className="text-xs text-gray-500 mb-4">Enter your bank details to receive payments.</p>

            <form onSubmit={handleSavePayout} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Account Type *
                  </label>
                  <select
                    value={payoutForm.account_type}
                    onChange={(e) => setPayoutForm({ ...payoutForm, account_type: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none"
                  >
                    <option value="BANK">Bank Account</option>
                    <option value="WALLET">Digital Wallet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Currency *
                  </label>
                  <select
                    value={payoutForm.currency_code}
                    onChange={(e) => setPayoutForm({ ...payoutForm, currency_code: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none"
                  >
                    <option value="NPR">NPR (Nepalese Rupee)</option>
                    <option value="USD">USD (US Dollar)</option>
                    <option value="EUR">EUR (Euro)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Account Holder Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={payoutForm.account_holder_name}
                    onChange={(e) => setPayoutForm({ ...payoutForm, account_holder_name: e.target.value })}
                    placeholder="Legal name on the account"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    {payoutForm.account_type === "WALLET" ? "Wallet Provider" : "Bank Name"}
                  </label>
                  <input
                    type="text"
                    value={payoutForm.bank_name}
                    onChange={(e) => setPayoutForm({ ...payoutForm, bank_name: e.target.value })}
                    placeholder={payoutForm.account_type === "WALLET" ? "e.g. eSewa, Khalti" : "e.g. Nabil Bank"}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  {payoutForm.account_type === "WALLET" ? "Wallet ID / Number *" : "Account Number *"}
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={64}
                  value={payoutForm.account_number}
                  onChange={(e) => setPayoutForm({ ...payoutForm, account_number: e.target.value })}
                  placeholder={payoutForm.account_type === "WALLET" ? "e.g. 9800000000" : "Full bank account number"}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:border-[#41c9b4] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingPayout}
                  className="rounded-lg bg-[#41c9b4] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#34a796] transition disabled:opacity-50"
                >
                  {savingPayout ? "Saving…" : "Add Payout Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tab: Warehouses */}
      {activeTab === "warehouses" && (
        <div className="space-y-6 max-w-4xl">
          {/* Existing Warehouses */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Configured Warehouses</h3>
            {overview?.warehouses && overview.warehouses.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {overview.warehouses.map((wh) => (
                  <div key={wh.warehouse_id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-gray-900">
                          {wh.code}
                        </span>
                        <span className="rounded bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 text-xs font-medium">
                          {wh.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Fulfillment: <span className="font-medium text-gray-700">{wh.fulfillment_enabled ? "Enabled" : "Disabled"}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic py-2">No warehouses added yet.</p>
            )}
          </div>

          {/* Add Warehouse Form */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 mb-1">Add Fulfillment Warehouse</h3>
            <p className="text-xs text-gray-500 mb-4">Add the facility from which your orders are shipped.</p>

            <form onSubmit={handleAddWarehouse} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Warehouse Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={warehouseForm.code}
                    onChange={(e) => setWarehouseForm({ ...warehouseForm, code: e.target.value })}
                    placeholder="e.g. WH-KTM-01"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:border-[#41c9b4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={warehouseForm.city_text}
                    onChange={(e) => setWarehouseForm({ ...warehouseForm, city_text: e.target.value })}
                    placeholder="e.g. Kathmandu"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={warehouseForm.address_line_1}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, address_line_1: e.target.value })}
                  placeholder="Street and building details"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={warehouseForm.postal_code}
                    onChange={(e) => setWarehouseForm({ ...warehouseForm, postal_code: e.target.value })}
                    placeholder="44600"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={warehouseForm.contact_name}
                    onChange={(e) => setWarehouseForm({ ...warehouseForm, contact_name: e.target.value })}
                    placeholder="Manager name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={warehouseForm.contact_phone}
                    onChange={(e) => setWarehouseForm({ ...warehouseForm, contact_phone: e.target.value })}
                    placeholder="+977-9800000000"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#41c9b4] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingWarehouse}
                  className="rounded-lg bg-[#41c9b4] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#34a796] transition disabled:opacity-50"
                >
                  {savingWarehouse ? "Saving…" : "Add Warehouse"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
