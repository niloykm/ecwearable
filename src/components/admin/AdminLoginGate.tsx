"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, ArrowLeft, AlertCircle, Loader2 } from "lucide-react";
import { ECWearableMark } from "@/components/brand/ECWearableLogo";

interface AdminLoginGateProps {
  configured: boolean;
}

export function AdminLoginGate({ configured }: AdminLoginGateProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured || !password.trim()) return;

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        error?: string;
      };

      if (!response.ok || !data.success) {
        setError(data.error || "Invalid admin credentials.");
        setIsSubmitting(false);
        return;
      }

      setPassword("");
      router.refresh();
    } catch {
      setError("Unable to verify admin credentials. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-[75vh] bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-6 sm:p-8 space-y-6">
        <div className="space-y-3 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>PROTECTED OPERATIONS CONSOLE</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 uppercase font-semibold">
              Admin Gate
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <ECWearableMark className="w-7 h-7 flex-shrink-0" />
            <h1 className="font-sans text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
              ECWEARABLE Command Center
            </h1>
          </div>
          <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
            Local Preview Storage Mode · Authenticated access required for catalog mutations, orders, and media uploads.
          </p>
        </div>

        {!configured && (
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-sans flex items-start gap-2.5 leading-relaxed">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Admin authentication is not configured on this server.</p>
              <p className="mt-1 font-mono text-[11px]">
                Set <code className="font-bold">ADMIN_PASSWORD</code> and{" "}
                <code className="font-bold">ADMIN_SESSION_SECRET</code> in your server environment to unlock the operations console.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-sans flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password-input"
              className="block text-zinc-600 dark:text-zinc-400 uppercase font-mono text-[10px] font-semibold mb-1.5"
            >
              Operations Passkey
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-password-input"
                type="password"
                required
                disabled={!configured || isSubmitting}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder={configured ? "Enter administrator passkey" : "Server auth unconfigured"}
                className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-sm pl-9 pr-3 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-zinc-950 dark:focus:border-white disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!configured || isSubmitting || !password.trim()}
            className="w-full py-3 px-4 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-sans uppercase tracking-wider font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Verifying Session...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Unlock Command Center</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs font-mono">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </Link>
          <span className="text-[10px] text-zinc-500 uppercase">HttpOnly HMAC Session</span>
        </div>
      </div>
    </div>
  );
}
