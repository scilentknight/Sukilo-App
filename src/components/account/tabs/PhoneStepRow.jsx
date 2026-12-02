"use client";

import { useEffect, useState } from "react";
import { Phone, Pencil } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import StatusPill from "../StatusPill";

// ---- Change these to match your backend -------------------------------
const SEND_OTP_URL = "/api/auth/phone/send-otp"; // body: { phone }
const VERIFY_OTP_URL = "/api/auth/phone/verify-otp"; // body: { phone, code }
const NP_MOBILE = /^9[78]\d{8}$/; // Nepal mobile: 98XXXXXXXX or 97XXXXXXXX
const COUNTRY_CODE = "+977";
const RESEND_SECONDS = 60;
// -------------------------------------------------------------------------

async function post(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.message || data.detail || "Something went wrong. Please try again.",
    );
  }
  return data;
}

// Accepts "9812345678", "98 1234 5678", "+977 9812345678", "9779812345678"
function cleanPhone(input) {
  let d = input.replace(/[\s-]/g, "");
  if (d.startsWith("+977")) d = d.slice(4);
  else if (d.startsWith("977") && d.length === 13) d = d.slice(3);
  return d;
}

export default function PhoneStepRow() {
  const { user, refreshUser } = useAuth();
  const verified = !!user?.phone_verified;

  const [step, setStep] = useState("closed"); // closed | phone | otp
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const open = () => {
    setError("");
    setCode("");
    setStep("phone");
  };
  const close = () => {
    setStep("closed");
    setError("");
    setCode("");
  };

  async function sendCode(e) {
    e?.preventDefault();
    const digits = cleanPhone(phone);
    if (!NP_MOBILE.test(digits)) {
      setError("Enter a valid 10-digit mobile number, like 98XXXXXXXX.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await post(SEND_OTP_URL, { phone: `${COUNTRY_CODE}${digits}` });
      setPhone(digits);
      setCode("");
      setCooldown(RESEND_SECONDS);
      setStep("otp");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(e) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code we sent you.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await post(VERIFY_OTP_URL, {
        phone: `${COUNTRY_CODE}${phone}`,
        code,
      });
      await refreshUser?.(); // reloads user so phone_verified becomes true
      close();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const input =
    "w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-800 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-200";
  const primary =
    "rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60";
  const quiet =
    "rounded-lg px-3 py-2 text-sm font-medium text-ink-600 hover:bg-ink-100";

  return (
    <li className="rounded-xl bg-ink-50 px-4 py-3">
      <div className="flex items-center gap-3">
        <Phone className="h-4 w-4 text-ink-500" aria-hidden="true" />
        <span className="flex-1 text-sm text-ink-700">
          Verify your phone
          {user?.phone_masked && (
            <span className="ml-2 text-xs text-ink-500">
              {user.phone_masked}
            </span>
          )}
        </span>
        {!verified && step === "closed" && (
          <button
            type="button"
            onClick={open}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand-600 hover:bg-brand-50"
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            {user?.phone_masked ? "Edit" : "Add"}
          </button>
        )}
        <StatusPill ok={verified} label={verified ? "Done" : "Pending"} />
      </div>

      {!verified && step === "phone" && (
        <form onSubmit={sendCode} className="mt-3 grid gap-3" noValidate>
          <div>
            <label
              htmlFor="phone-input"
              className="mb-1 block text-xs font-medium text-ink-600"
            >
              Mobile number
            </label>
            <div className="flex gap-2">
              <span className="flex items-center rounded-lg border border-ink-200 bg-white px-3 text-sm text-ink-600">
                {COUNTRY_CODE}
              </span>
              <input
                id="phone-input"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                autoFocus
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98XXXXXXXX"
                className={input}
              />
            </div>
          </div>
          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className={primary}>
              {busy ? "Sending…" : "Send code"}
            </button>
            <button type="button" onClick={close} className={quiet}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {!verified && step === "otp" && (
        <form onSubmit={verifyCode} className="mt-3 grid gap-3" noValidate>
          <div>
            <label
              htmlFor="otp-input"
              className="mb-1 block text-xs font-medium text-ink-600"
            >
              Enter the 6-digit code sent to {COUNTRY_CODE} {phone}
            </label>
            <input
              id="otp-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="••••••"
              className={`${input} text-center text-lg tracking-[0.5em]`}
            />
          </div>
          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button type="submit" disabled={busy} className={primary}>
              {busy ? "Verifying…" : "Verify"}
            </button>
            <button
              type="button"
              onClick={sendCode}
              disabled={busy || cooldown > 0}
              className={`${quiet} disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep("phone");
              }}
              className={quiet}
            >
              Change number
            </button>
          </div>
        </form>
      )}
    </li>
  );
}
