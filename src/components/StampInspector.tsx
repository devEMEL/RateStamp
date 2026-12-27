"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, RefreshCw, ShieldCheck, ShieldX } from "lucide-react";
import type { PublicRateStampView } from "@/lib/types";

export function StampInspector({ stamp }: { stamp: PublicRateStampView }) {
  const [copied, setCopied] = useState(false);
  const [copiedSha, setCopiedSha] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [reverifyResult, setReverifyResult] = useState<{
    valid: boolean;
    checkedAt: string;
    reason?: string;
  } | null>(
    stamp.lastReverifiedAt && typeof stamp.lastReverifyPassed === "boolean"
      ? {
          valid: stamp.lastReverifyPassed,
          checkedAt: stamp.lastReverifiedAt,
        }
      : null
  );
  const [reverifyError, setReverifyError] = useState<string | null>(null);

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard errors
    }
  }

  async function handleReverify() {
    setIsVerifying(true);
    setReverifyError(null);
    try {
      const token = new URLSearchParams(window.location.search).get("d") || undefined;
      const res = await fetch(`/api/stamps/${encodeURIComponent(stamp.stampId)}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReverifyError(data.error || "Re-verification request failed.");
        return;
      }
      setReverifyResult({
        valid: Boolean(data.valid),
        checkedAt: data.checkedAt,
        reason: data.reason,
      });
    } catch {
      setReverifyError("Network error while re-verifying stored proof.");
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleCopySha() {
    try {
      await navigator.clipboard.writeText(stamp.evidenceSha256);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 2500);
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-[#070b14] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            SHA-256 Evidence Fingerprint (canonical attestation)
          </span>
          <button
            type="button"
            onClick={handleCopySha}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0f172a] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-blue-500 transition-colors"
          >
            {copiedSha ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                Copy SHA-256
              </>
            )}
          </button>
        </div>
        <p className="mt-1.5 font-mono text-xs text-slate-200 break-all">
          {stamp.evidenceSha256}
        </p>
        <p className="mt-1.5 text-[11px] text-slate-400">
          Locally calculated from canonical JSON of the stored Primus attestation to detect
          tampering. SHA-256 alone does not prove an exchange rate.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopyUrl}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              RateStamp URL copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy shareable link
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReverify}
          disabled={isVerifying}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#070b14] px-4 py-2.5 text-sm font-semibold text-slate-200 hover:border-blue-500 transition-colors disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isVerifying ? "animate-spin" : ""}`} aria-hidden="true" />
          {isVerifying ? "Re-verifying..." : "Re-verify stored proof"}
        </button>
      </div>

      {reverifyError && (
        <p role="alert" className="text-xs text-red-400">
          {reverifyError}
        </p>
      )}

      {reverifyResult && (
        <div
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
            reverifyResult.valid
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              : "border-red-500/30 bg-red-500/10 text-red-200"
          }`}
        >
          {reverifyResult.valid ? (
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          ) : (
            <ShieldX className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          )}
          <div>
            <p className="font-semibold">
              {reverifyResult.valid
                ? "Stored attestation signature & claim binding verified"
                : "Stored attestation re-verification failed"}
            </p>
            <p className="mt-0.5 opacity-85">
              Re-checked at {new Date(reverifyResult.checkedAt).toUTCString()}
              {reverifyResult.reason ? ` — ${reverifyResult.reason}` : ""}
            </p>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-[#070b14] overflow-hidden">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold text-slate-100 hover:bg-slate-800/50 transition-colors"
        >
          <span>Attestation &amp; Proof Inspector</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          )}
        </button>

        {expanded && (
          <div className="border-t border-slate-800 bg-[#0b1120] p-4 space-y-4">
            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <p className="font-semibold uppercase tracking-wider text-slate-400">Request URL</p>
                <p className="mt-1 font-mono text-slate-200 break-all">
                  {stamp.attestationInspector.requestMethod}{" "}
                  {stamp.attestationInspector.requestUrl}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-slate-400">
                  Attestation Timestamp
                </p>
                <p className="mt-1 font-mono text-slate-200">
                  {stamp.attestationInspector.timestamp}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-slate-400">
                  Attestor Address(es)
                </p>
                <p className="mt-1 font-mono text-slate-200 break-all">
                  {stamp.attestorAddresses.length > 0
                    ? stamp.attestorAddresses.join(", ")
                    : "Included in signature"}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-slate-400">
                  ECDSA Signature(s)
                </p>
                <p className="mt-1 font-mono text-slate-200 break-all">
                  {stamp.attestationInspector.signatures.join(", ")}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Attested Extracted Data
              </p>
              <pre className="mt-1.5 overflow-x-auto rounded-lg border border-slate-800 bg-[#070b14] p-3 font-mono text-xs text-slate-200">
                {stamp.attestationInspector.data}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
