import Image from "next/image";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#070b14]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-slate-50 hover:opacity-85 transition-opacity"
        >
          <Image src="/logo.svg" alt="RateStamp" width={30} height={30} priority />
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold tracking-tight text-lg">RateStamp</span>
            <span className="hidden rounded-md border border-blue-500/30 bg-blue-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-300 sm:inline-block">
              zkTLS
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-3 text-sm">
          <Link
            href="/"
            className="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800/80 hover:text-white font-medium transition-colors"
          >
            Stamp a rate
          </Link>
          <Link
            href="/about"
            className="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800/80 hover:text-white font-medium transition-colors"
          >
            Methodology
          </Link>
        </nav>
      </div>
    </header>
  );
}
