"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowLeftRight,
  Baby,
  Binary,
  Braces,
  Calculator,
  CalendarDays,
  Clock,
  Code,
  Combine,
  Fingerprint,
  FileImage,
  FileOutput,
  FileText,
  Image,
  ImageDown,
  Images,
  KeyRound,
  Link as LinkIcon,
  Globe,
  MapPin,
  Minimize2,
  Monitor,
  Network,
  QrCode,
  RotateCw,
  Scaling,
  Scissors,
  Search,
  ShieldCheck,
  Type,
  Timer,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type ToolCategory =
  | "PDF Tools"
  | "Image Tools"
  | "Calculators"
  | "Date & Time Tools"
  | "Network & Web Tools"
  | "Security & Developer Tools"
  | "Student Tools"
  | "Text Tools"
  | "Developer Tools"
  | "Social Media Tools";

type Tool = {
  name: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
  iconColor: string;
  keywords: string;
  href?: string;
};

const tools: Tool[] = [
  {
    name: "Image Compressor",
    description: "Reduce image file sizes without the hassle.",
    category: "Image Tools",
    icon: ImageDown,
    iconColor: "text-sky-300 bg-sky-400/10",
    keywords: "compress optimize reduce photo jpg png",
    href: "/tools/image-compressor",
  },
  {
    name: "Image Resizer",
    description: "Resize images to the dimensions you need.",
    category: "Image Tools",
    icon: Scaling,
    iconColor: "text-blue-300 bg-blue-400/10",
    keywords: "resize dimensions pixels aspect ratio",
    href: "/tools/image-resizer",
  },
  {
    name: "JPG to PNG Converter",
    description: "Convert JPG and JPEG images into PNG files.",
    category: "Image Tools",
    icon: Images,
    iconColor: "text-emerald-300 bg-emerald-400/10",
    keywords: "convert jpeg format picture",
    href: "/tools/jpg-to-png",
  },
  {
    name: "PNG to JPG Converter",
    description: "Convert PNG images to JPG with a white background.",
    category: "Image Tools",
    icon: Images,
    iconColor: "text-amber-300 bg-amber-400/10",
    keywords: "convert format picture transparent",
    href: "/tools/png-to-jpg",
  },
  {
    name: "PDF to Image",
    description: "Turn PDF pages into easy-to-share images.",
    category: "PDF Tools",
    icon: FileImage,
    iconColor: "text-rose-300 bg-rose-400/10",
    keywords: "convert page jpg png",
    href: "/tools/pdf-to-image",
  },
  {
    name: "PDF Merger",
    description: "Combine PDFs and arrange them in the order you choose.",
    category: "PDF Tools",
    icon: Combine,
    iconColor: "text-violet-300 bg-violet-400/10",
    keywords: "merge combine join documents",
    href: "/tools/pdf-merger",
  },
  {
    name: "PDF Splitter",
    description: "Extract selected pages or ranges into a new PDF.",
    category: "PDF Tools",
    icon: Scissors,
    iconColor: "text-orange-300 bg-orange-400/10",
    keywords: "split extract pages range",
    href: "/tools/pdf-splitter",
  },
  {
    name: "PDF Compressor",
    description: "Safely optimize PDF structure and check the real size change.",
    category: "PDF Tools",
    icon: Minimize2,
    iconColor: "text-sky-300 bg-sky-400/10",
    keywords: "compress optimize reduce document",
    href: "/tools/pdf-compressor",
  },
  {
    name: "PDF Rotator",
    description: "Rotate individual pages or every page in a PDF.",
    category: "PDF Tools",
    icon: RotateCw,
    iconColor: "text-amber-300 bg-amber-400/10",
    keywords: "rotate turn page orientation",
    href: "/tools/pdf-rotator",
  },
  {
    name: "Image to PDF Converter",
    description: "Combine and arrange images into one PDF.",
    category: "PDF Tools",
    icon: Image,
    iconColor: "text-violet-300 bg-violet-400/10",
    keywords: "convert jpg png document",
    href: "/tools/image-to-pdf",
  },
  {
    name: "QR Code Generator",
    description: "Create a QR code for a link or a message.",
    category: "Social Media Tools",
    icon: QrCode,
    iconColor: "text-emerald-300 bg-emerald-400/10",
    keywords: "quick response url share",
    href: "/tools/qr-code-generator",
  },
  {
    name: "Age Calculator",
    description: "Find your age in years, months and days.",
    category: "Calculators",
    icon: Baby,
    iconColor: "text-amber-300 bg-amber-400/10",
    keywords: "birthday date of birth",
    href: "/tools/age-calculator",
  },
  {
    name: "BMI Calculator",
    description: "Calculate your body mass index in seconds.",
    category: "Calculators",
    icon: Calculator,
    iconColor: "text-blue-300 bg-blue-400/10",
    keywords: "body mass index weight health",
    href: "/tools/bmi-calculator",
  },
  {
    name: "Scientific Calculator",
    description: "Evaluate expressions with powers, percentages and roots.",
    category: "Calculators",
    icon: Calculator,
    iconColor: "text-violet-300 bg-violet-400/10",
    keywords: "math arithmetic scientific brackets square root exponent",
    href: "/tools/scientific-calculator",
  },
  {
    name: "Unit Converter",
    description: "Convert length, weight, temperature, volume and area.",
    category: "Calculators",
    icon: ArrowLeftRight,
    iconColor: "text-sky-300 bg-sky-400/10",
    keywords: "units measurement convert distance mass temperature",
    href: "/tools/unit-converter",
  },
  {
    name: "Date Difference Calculator",
    description: "Find the days, weeks, months and years between two dates.",
    category: "Date & Time Tools",
    icon: CalendarDays,
    iconColor: "text-amber-300 bg-amber-400/10",
    keywords: "date days weeks months years duration leap year",
    href: "/tools/date-difference",
  },
  {
    name: "Time Zone Converter",
    description: "Convert date and time between time zones with DST support.",
    category: "Date & Time Tools",
    icon: Clock,
    iconColor: "text-blue-300 bg-blue-400/10",
    keywords: "timezone time zone daylight saving dst world clock",
    href: "/tools/time-zone-converter",
  },
  {
    name: "Countdown Timer",
    description: "Start, pause and resume a browser-based countdown.",
    category: "Date & Time Tools",
    icon: Timer,
    iconColor: "text-fuchsia-300 bg-fuchsia-400/10",
    keywords: "timer countdown hours minutes seconds alarm",
    href: "/tools/countdown-timer",
  },
  {
    name: "Password Generator",
    description: "Generate secure passwords with custom character options.",
    category: "Security & Developer Tools",
    icon: KeyRound,
    iconColor: "text-emerald-300 bg-emerald-400/10",
    keywords: "password secure random crypto generator symbols",
    href: "/tools/password-generator",
  },
  {
    name: "Password Strength Checker",
    description: "Check password length, character variety and common patterns locally.",
    category: "Security & Developer Tools",
    icon: ShieldCheck,
    iconColor: "text-emerald-300 bg-emerald-400/10",
    keywords: "password strength checker security strong weak",
    href: "/tools/password-strength-checker",
  },
  {
    name: "UUID Generator",
    description: "Generate secure version 4 UUIDs individually or in bulk.",
    category: "Security & Developer Tools",
    icon: Fingerprint,
    iconColor: "text-violet-300 bg-violet-400/10",
    keywords: "uuid guid random identifier crypto",
    href: "/tools/uuid-generator",
  },
  {
    name: "Base64 Encoder / Decoder",
    description: "Encode or decode Base64 text, including Unicode.",
    category: "Security & Developer Tools",
    icon: Braces,
    iconColor: "text-blue-300 bg-blue-400/10",
    keywords: "base64 encode decode unicode text",
    href: "/tools/base64-encoder-decoder",
  },
  {
    name: "JSON Formatter & Validator",
    description: "Format, minify and validate JSON in your browser.",
    category: "Security & Developer Tools",
    icon: Braces,
    iconColor: "text-sky-300 bg-sky-400/10",
    keywords: "json format formatter minify validate syntax",
    href: "/tools/json-formatter-validator",
  },
  {
    name: "URL Parser",
    description: "Inspect URL components and query parameters locally.",
    category: "Network & Web Tools",
    icon: LinkIcon,
    iconColor: "text-blue-300 bg-blue-400/10",
    keywords: "url parse protocol hostname port path query hash",
    href: "/tools/url-parser",
  },
  {
    name: "HTML Entity Encoder / Decoder",
    description: "Encode or decode HTML entities without executing markup.",
    category: "Network & Web Tools",
    icon: Code,
    iconColor: "text-violet-300 bg-violet-400/10",
    keywords: "html entity encode decode escape special characters",
    href: "/tools/html-entity-encoder-decoder",
  },
  {
    name: "HTTP Status Checker",
    description: "Check a URL's response directly, subject to browser restrictions.",
    category: "Network & Web Tools",
    icon: Globe,
    iconColor: "text-sky-300 bg-sky-400/10",
    keywords: "http status code checker response cors network",
    href: "/tools/http-status-checker",
  },
  {
    name: "User Agent Viewer",
    description: "View your browser-reported user agent and platform details.",
    category: "Network & Web Tools",
    icon: Monitor,
    iconColor: "text-emerald-300 bg-emerald-400/10",
    keywords: "user agent browser platform language navigator",
    href: "/tools/user-agent-viewer",
  },
  {
    name: "Public IP Information",
    description: "Look up your public IP and approximate provider-supplied location.",
    category: "Network & Web Tools",
    icon: MapPin,
    iconColor: "text-amber-300 bg-amber-400/10",
    keywords: "public ip ipv4 ipv6 country region city isp address",
    href: "/tools/public-ip-information",
  },
  {
    name: "Word Counter",
    description: "Count words and characters in your text.",
    category: "Text Tools",
    icon: Type,
    iconColor: "text-fuchsia-300 bg-fuchsia-400/10",
    keywords: "characters writing essay student",
    href: "/tools/word-counter",
  },
  {
    name: "Text Case Converter",
    description: "Change text to uppercase, lowercase, title or sentence case.",
    category: "Text Tools",
    icon: Type,
    iconColor: "text-violet-300 bg-violet-400/10",
    keywords: "uppercase lowercase title sentence capitalize",
    href: "/tools/text-case-converter",
  },
  {
    name: "Remove Duplicate Lines",
    description: "Keep the first copy of each line in your text.",
    category: "Text Tools",
    icon: FileText,
    iconColor: "text-sky-300 bg-sky-400/10",
    keywords: "deduplicate unique repeated remove duplicates",
    href: "/tools/remove-duplicate-lines",
  },
  {
    name: "Text Sorter",
    description: "Sort lines alphabetically or reverse their order.",
    category: "Text Tools",
    icon: ArrowUpRight,
    iconColor: "text-emerald-300 bg-emerald-400/10",
    keywords: "sort alphabetical numbers reverse lines",
    href: "/tools/text-sorter",
  },
  {
    name: "Find and Replace",
    description: "Find literal text and preview its replacements.",
    category: "Text Tools",
    icon: Search,
    iconColor: "text-amber-300 bg-amber-400/10",
    keywords: "replace search text matches",
    href: "/tools/find-and-replace",
  },
  {
    name: "URL Encoder / Decoder",
    description: "Encode and decode URL components or full URLs.",
    category: "Text Tools",
    icon: LinkIcon,
    iconColor: "text-blue-300 bg-blue-400/10",
    keywords: "url encode decode percent uri component",
    href: "/tools/url-encoder-decoder",
  },
  {
    name: "Percentage Calculator",
    description: "Work out percentages without the guesswork.",
    category: "Student Tools",
    icon: FileText,
    iconColor: "text-orange-300 bg-orange-400/10",
    keywords: "math percent marks discount",
    href: "/tools/percentage-calculator",
  },
];

const availableToolCount = tools.filter((tool) => tool.href).length;

const categories: { name: ToolCategory; icon: LucideIcon; color: string }[] = [
  { name: "PDF Tools", icon: FileOutput, color: "text-rose-300 bg-rose-400/10" },
  { name: "Image Tools", icon: Image, color: "text-sky-300 bg-sky-400/10" },
  { name: "Calculators", icon: Calculator, color: "text-blue-300 bg-blue-400/10" },
  { name: "Date & Time Tools", icon: Clock, color: "text-amber-300 bg-amber-400/10" },
  { name: "Network & Web Tools", icon: Network, color: "text-sky-300 bg-sky-400/10" },
  { name: "Security & Developer Tools", icon: Braces, color: "text-emerald-300 bg-emerald-400/10" },
  { name: "Student Tools", icon: FileText, color: "text-orange-300 bg-orange-400/10" },
  { name: "Text Tools", icon: Type, color: "text-fuchsia-300 bg-fuchsia-400/10" },
  { name: "Developer Tools", icon: Binary, color: "text-emerald-300 bg-emerald-400/10" },
  { name: "Social Media Tools", icon: QrCode, color: "text-violet-300 bg-violet-400/10" },
];

export function ToolDirectory() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | null>(null);

  const filteredTools = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCategory = !selectedCategory || tool.category === selectedCategory;
      const matchesSearch =
        !query ||
        `${tool.name} ${tool.description} ${tool.category} ${tool.keywords}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const selectCategory = (category: ToolCategory | null) => {
    setSelectedCategory(category);
    document.getElementById("tools")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <section id="tools" className="scroll-mt-20">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
                Made for everyday
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Popular tools
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
                Search the full directory, try available tools, or see what&apos;s
                coming next.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              {availableToolCount} available · more coming soon
            </div>
          </div>

          <label className="mt-8 flex h-14 w-full items-center gap-3 rounded-2xl border border-white/[0.1] bg-[#111113] px-4 transition focus-within:border-violet-400/50 focus-within:ring-4 focus-within:ring-violet-500/10 sm:max-w-xl">
            <Search aria-hidden="true" size={19} className="shrink-0 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tools..."
              aria-label="Search tools"
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-zinc-600"
            />
            <kbd className="hidden rounded-md border border-white/[0.08] px-2 py-1 text-[10px] text-zinc-600 sm:block">
              {tools.length} tools
            </kbd>
          </label>

          <div className="mt-5 flex flex-wrap gap-2" aria-label="Filter tools by category">
            <button
              type="button"
              onClick={() => selectCategory(null)}
              aria-pressed={selectedCategory === null}
              className={`rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                selectedCategory === null
                  ? "border-violet-400/30 bg-violet-400/10 text-violet-200"
                  : "border-white/[0.08] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
              }`}
            >
              All tools
            </button>
            {categories.map(({ name }) => (
              <button
                type="button"
                key={name}
                onClick={() => selectCategory(name)}
                aria-pressed={selectedCategory === name}
                className={`rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                  selectedCategory === name
                    ? "border-violet-400/30 bg-violet-400/10 text-violet-200"
                    : "border-white/[0.08] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filteredTools.map((tool) => {
              const Icon = tool.icon;
              const card = (
                <article
                  className={`group flex min-h-[190px] flex-col rounded-2xl border border-white/[0.07] bg-panel p-5 transition duration-200 ${
                    tool.href
                      ? "hover:-translate-y-1 hover:border-violet-400/25 hover:bg-[#1b1b20]"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${tool.iconColor}`}
                    >
                      <Icon aria-hidden="true" size={21} strokeWidth={1.8} />
                    </span>
                    <span
                      className={`rounded-full border px-2 py-1 text-[10px] font-medium ${
                        tool.href
                          ? "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-300"
                          : "border-white/[0.07] text-zinc-500"
                      }`}
                    >
                      {tool.href ? "Available" : "Coming soon"}
                    </span>
                  </div>
                  <h3 className="mt-5 text-sm font-semibold text-zinc-100">
                    {tool.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-zinc-500">
                    {tool.description}
                  </p>
                </article>
              );
              return tool.href ? (
                <Link
                  href={tool.href}
                  key={tool.name}
                  className="rounded-2xl focus-visible:outline"
                  aria-label={`${tool.name}, available`}
                >
                  {card}
                </Link>
              ) : (
                <div key={tool.name}>{card}</div>
              );
            })}
          </div>
          {filteredTools.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center">
              <Search aria-hidden="true" size={24} className="mx-auto text-zinc-600" />
              <p className="mt-3 text-sm font-medium text-zinc-300">No tools found</p>
              <p className="mt-1 text-sm text-zinc-500">
                Try another search or choose a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory(null);
                }}
                className="mt-4 text-sm font-medium text-violet-300 transition hover:text-violet-200"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      <section
        id="categories"
        className="scroll-mt-20 border-y border-white/[0.06] bg-white/[0.015]"
      >
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
                Find your kind of tool
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Browse categories
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-zinc-500">
              Pick a category to see what&apos;s planned. More tools will be added as
              they&apos;re ready.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(({ name, icon: Icon, color }) => {
              const categoryTools = tools.filter((tool) => tool.category === name);
              const availableCount = categoryTools.filter((tool) => tool.href).length;
              const comingSoonCount = categoryTools.length - availableCount;
              const categorySummary =
                availableCount > 0 && comingSoonCount > 0
                  ? `${availableCount} available · ${comingSoonCount} coming soon`
                  : availableCount > 0
                    ? `${availableCount} available`
                    : "Coming soon";
              return (
                <button
                  type="button"
                  key={name}
                  onClick={() => selectCategory(name)}
                  className="group flex min-h-[88px] items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#111113] p-4 text-left transition hover:border-violet-400/25 hover:bg-white/[0.04]"
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
                  >
                    <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-zinc-100">
                      {name}
                    </span>
                    <span className="mt-1 block text-xs text-zinc-500">
                      {categorySummary}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    size={16}
                    className="shrink-0 text-zinc-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
