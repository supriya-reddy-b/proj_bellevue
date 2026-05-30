"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function PortalLoginForm({ email }: { email: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "verify">("request");
  const [otp, setOtp] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function requestOtp() {
    startTransition(async () => {
      setError(null);
      const response = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email })
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error ?? "Unable to request OTP.");
        return;
      }

      setPreview(payload.otpPreview);
      setStep("verify");
    });
  }

  function verifyCode() {
    startTransition(async () => {
      setError(null);
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, code: otp })
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error ?? "Unable to verify OTP.");
        return;
      }

      router.refresh();
    });
  }

  return (
    <div className="panel mx-auto max-w-xl p-8">
      <div className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Candidate Login</div>
      <h1 className="mt-3 text-3xl font-semibold">Access your offer portal</h1>
      <p className="mt-3 text-lg text-slate">
        Sign in with a one-time code sent to <span className="font-semibold text-ink">{email}</span>.
      </p>

      {step === "request" ? (
        <button
          className="mt-8 inline-flex rounded-2xl bg-primary px-5 py-3 font-semibold text-white"
          disabled={pending}
          onClick={requestOtp}
        >
          {pending ? "Sending..." : "Send OTP"}
        </button>
      ) : (
        <div className="mt-8 space-y-4">
          <label className="block">
            <div className="mb-2 text-sm font-semibold text-slate">Enter one-time code</div>
            <input
              className="w-full rounded-2xl border border-line px-4 py-3 text-lg outline-none focus:border-primary"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              placeholder="6-digit code"
            />
          </label>
          {preview ? (
            <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-sm text-primary">
              Dev preview OTP: <span className="font-semibold">{preview}</span>
            </div>
          ) : null}
          <button
            className="inline-flex rounded-2xl bg-primary px-5 py-3 font-semibold text-white"
            disabled={pending}
            onClick={verifyCode}
          >
            {pending ? "Verifying..." : "Verify OTP"}
          </button>
        </div>
      )}

      {error ? <div className="mt-4 text-sm font-medium text-danger">{error}</div> : null}
    </div>
  );
}
