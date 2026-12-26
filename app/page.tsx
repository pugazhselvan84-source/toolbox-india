import { SiteHeader } from "@/components/site-header";
import { ToolDirectory } from "@/components/tool-directory";
import { SiteFooter } from "@/components/site-footer";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  LockKeyhole,
  MousePointer2,
  Smartphone,
  Sparkles,
  UserRoundX,
  Zap,
} from "lucide-react";

const benefits = [
  {
    title: "Free to use",
    description: "Useful tools, without a price tag.",
    icon: Sparkles,
  },
  {
    title: "Easy by design",
    description: "Straightforward tools, no learning curve.",
    icon: MousePointer2,
  },
  {
    title: "No signup needed",
    description: "Get things done without an account.",
    icon: UserRoundX,
  },
  {
    title: "Privacy focused",
    description: "Your everyday tasks deserve care.",
    icon: LockKeyhole,
  },
  {
    title: "Made for mobile",
    description: "A smooth experience on any screen.",
    icon: Smartphone,
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section
          id="home"
          className="hero-glow relative isolate overflow-hidden border-b border-white/[0.06]"
        >
          <div
            aria-hidden="true"
            className="grid-pattern pointer-events-none absolute inset-0 -z-10"
          />
          <div className="mx-auto flex min-h-[600px] max-w-7xl flex-col items-center justify-center px-5 pb-20 pt-28 text-center sm:min-h-[680px] sm:px-8 sm:pt-32">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.08] px-3.5 py-1.5 text-xs font-medium text-violet-200">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-400" />
              </span>
              A smarter way to do the little things
            </div>
            <h1 className="max-w-4xl text-balance text-4xl font-semibold leading-[1.12] tracking-[-0.045em] text-white sm:text-6xl md:text-7xl">
              Everything You Need,
              <br className="hidden sm:block" />{" "}
              <span className="bg-gradient-to-r from-violet-300 via-violet-400 to-blue-400 bg-clip-text text-transparent">
                In One Place.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-zinc-400 sm:text-lg">
              Free, simple and powerful online tools for everyday tasks.
            </p>
            <a
              href="#tools"
              className="mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_32px_rgb(139_92_246/22%)] transition hover:-translate-y-0.5 hover:bg-violet-400"
            >
              Explore the tools
              <ArrowDown aria-hidden="true" size={16} />
            </a>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <Check aria-hidden="true" size={14} className="text-violet-400" />
                Always free
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-zinc-700 sm:block" />
              <span className="inline-flex items-center gap-1.5">
                <Check aria-hidden="true" size={14} className="text-violet-400" />
                No account required
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-zinc-700 sm:block" />
              <span className="inline-flex items-center gap-1.5">
                <Check aria-hidden="true" size={14} className="text-violet-400" />
                Built for everyone
              </span>
            </div>
          </div>
          <div className="absolute bottom-0 left-1/2 h-px w-40 -translate-x-1/2 bg-gradient-to-r from-transparent via-violet-400/60 to-transparent" />
        </section>

        <ToolDirectory />

        <section id="about" className="scroll-mt-24 border-t border-white/[0.06]">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
                Simple tools. Smarter life.
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Good tools should just make sense.
              </h2>
              <p className="mt-4 text-base leading-7 text-zinc-400">
                TOOLBOX INDIA is being built to make everyday digital tasks feel
                effortless. No clutter, no hoops to jump through—just useful tools,
                thoughtfully brought together.
              </p>
            </div>
            <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {benefits.map(({ title, description, icon: Icon }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-colors hover:border-violet-400/25 hover:bg-white/[0.04]"
                >
                  <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
                    <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-500">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-label="More about TOOLBOX INDIA"
          className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28"
        >
          <div className="relative overflow-hidden rounded-3xl border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.12] via-[#18181b] to-blue-500/[0.08] px-6 py-10 sm:px-10 sm:py-12">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-violet-200">
                <Zap aria-hidden="true" size={14} />
                We&apos;re just getting started
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Your everyday toolkit, coming together.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
                Try the available tools, with PDF files and images processed
                right in your browser. More useful tools are on the way.
              </p>
              <a
                href="#tools"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-violet-200 transition hover:text-white"
              >
                See what&apos;s planned
                <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl"
            />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
