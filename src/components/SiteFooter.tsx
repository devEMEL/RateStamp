import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#0b1120]/90 mt-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <Image src="/logo.svg" alt="" width={22} height={22} className="mt-0.5 shrink-0 opacity-90" />
          <div>
            <p className="font-semibold text-slate-100">
              RateStamp — Verifiable FX proofs for invoice settlement
            </p>
            <p className="mt-1">
              Powered by Primus zkTLS. Stamps prove what the public rate API returned at check time — not bank, card, or parallel-market rates.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <Link href="/about" className="font-medium text-blue-400 hover:text-blue-300 hover:underline underline-offset-4">
            About &amp; limitations
          </Link>
          <Link href="/api/health" className="font-medium text-slate-400 hover:text-slate-200 hover:underline underline-offset-4">
            Service status
          </Link>
        </div>
      </div>
    </footer>
  );
}
