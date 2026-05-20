import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Off the map — 404",
  description: "The page you tried to reach isn't on our route.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-navy-950 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(240,180,41,0.22), transparent 60%), radial-gradient(ellipse 60% 50% at 50% 100%, rgba(14,165,233,0.20), transparent 60%)",
        }}
      />

      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse" />
          Off the map
        </div>

        <h1 className="mt-6 font-display text-7xl sm:text-9xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-gold-300 via-gold-400 to-sky-300 bg-clip-text text-transparent">
            404
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-lg text-navy-100/80 leading-relaxed">
          The page you tried to reach isn't on any of our routes. Let's get you
          back to the gateway.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-400 px-6 py-3 font-semibold text-navy-950 transition-transform hover:scale-[1.02]"
          >
            ← Back to home
          </Link>
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3 font-semibold text-navy-50 transition-colors hover:bg-white/[0.08]"
          >
            Talk to an advisor →
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs uppercase tracking-[0.18em] text-navy-200/55">
          <Link href="/visa/tourist" className="hover:text-gold-300 transition-colors py-1.5">
            Tourist
          </Link>
          <Link href="/visa/student" className="hover:text-gold-300 transition-colors py-1.5">
            Student
          </Link>
          <Link href="/visa/work-permit" className="hover:text-gold-300 transition-colors py-1.5">
            Work
          </Link>
          <Link href="/#packages" className="hover:text-gold-300 transition-colors py-1.5">
            Packages
          </Link>
        </div>

        <div className="mt-12 font-mono text-[10px] uppercase tracking-[0.3em] text-navy-300/50">
          SKY VISALink · Your gateway to the world
        </div>
      </div>
    </main>
  );
}
