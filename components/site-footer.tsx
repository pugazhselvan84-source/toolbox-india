import Link from "next/link";
import { Boxes, Heart } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/#home"
              className="inline-flex items-center gap-2.5 rounded-lg"
              aria-label="TOOLBOX INDIA home"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 text-white">
                <Boxes aria-hidden="true" size={16} />
              </span>
              <span className="text-xs font-bold tracking-[0.08em] text-white">
                TOOLBOX <span className="text-violet-300">INDIA</span>
              </span>
            </Link>
            <p className="mt-2 text-xs text-zinc-500">Simple Tools. Smarter Life.</p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3">
            <Link
              href="/#about"
              className="text-sm text-zinc-500 transition hover:text-white"
            >
              About
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-zinc-500 transition hover:text-white"
            >
              Privacy Policy
            </Link>
            <span className="text-sm text-zinc-600">Contact</span>
          </nav>
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-white/[0.06] pt-5 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} TOOLBOX INDIA. All rights reserved.</p>
          <p className="inline-flex items-center gap-1">
            Made for everyday life <Heart aria-hidden="true" size={12} className="text-violet-400" />
          </p>
        </div>
      </div>
    </footer>
  );
}
