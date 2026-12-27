import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function StampNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-400">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-white">RateStamp not found</h1>
      <p className="mt-3 text-sm text-slate-400">
        This RateStamp ID does not exist or may have been stored on another ephemeral instance.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Create a new RateStamp
      </Link>
    </div>
  );
}
