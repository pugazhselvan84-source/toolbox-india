import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

type ToolPageProps = {
  title: string;
  description: string;
  category: string;
  icon: LucideIcon;
  children: ReactNode;
};

export function ToolPage({
  title,
  description,
  category,
  icon: Icon,
  children,
}: ToolPageProps) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[calc(100vh-180px)] pt-[68px]">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
          <Link
            href="/#tools"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            All tools
          </Link>
          <div className="mx-auto mt-8 max-w-3xl">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-400/10 text-violet-300">
                <Icon aria-hidden="true" size={23} strokeWidth={1.8} />
              </span>
              <div>
                <p className="text-xs font-medium text-violet-300">{category}</p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {title}
                </h1>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-zinc-400 sm:text-base">
              {description}
            </p>
            <div className="mt-8">{children}</div>
            <Link
              href="/#tools"
              className="mt-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-violet-200"
            >
              Explore more tools
              <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
