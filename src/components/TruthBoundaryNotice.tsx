import { AlertTriangle } from "lucide-react";

export function TruthBoundaryNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div
      role="note"
      className={`rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-100 ${
        compact ? "p-3.5 text-xs" : "p-4 text-sm"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
        <div>
          <p className="font-semibold text-amber-200">
            Scope of Proof: Public Rate API vs. Real-World Settlement
          </p>
          <p className="mt-1 leading-relaxed text-amber-100/85">
            A RateStamp cryptographically proves what <span className="font-mono font-medium text-amber-200">fxratesapi.com</span>{" "}
            returned for this currency pair at check time. It does <strong>not</strong> prove the
            rate your bank, card issuer, fintech app, or parallel market would give, nor does it
            prove that an invoice was sent or paid.
          </p>
        </div>
      </div>
    </div>
  );
}
