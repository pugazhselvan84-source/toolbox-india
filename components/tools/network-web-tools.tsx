"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Clipboard,
  Globe,
  LoaderCircle,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  ResultLabel,
  ToolButton,
  ToolCard,
  ToolError,
  ToolField,
} from "@/components/tools/tool-ui";

type QueryParameter = { name: string; value: string };
type ParsedUrl = {
  protocol: string;
  hostname: string;
  port: string;
  pathname: string;
  query: string;
  hash: string;
  parameters: QueryParameter[];
};

function formatParsedUrl(parsed: ParsedUrl): string {
  return JSON.stringify(
    {
      protocol: parsed.protocol,
      hostname: parsed.hostname,
      port: parsed.port,
      pathname: parsed.pathname,
      query: parsed.query,
      hash: parsed.hash,
      queryParameters: parsed.parameters,
    },
    null,
    2,
  );
}

export function UrlParser() {
  const [input, setInput] = useState("");
  const [parsed, setParsed] = useState<ParsedUrl | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function parseUrl() {
    if (!input.trim()) {
      setParsed(null);
      setError("Enter an absolute URL, including its protocol.");
      setStatus("");
      return;
    }
    try {
      const url = new URL(input.trim());
      setParsed({
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port,
        pathname: url.pathname,
        query: url.search,
        hash: url.hash,
        parameters: Array.from(url.searchParams, ([name, value]) => ({
          name,
          value,
        })),
      });
      setError("");
      setStatus("URL parsed successfully.");
    } catch {
      setParsed(null);
      setError("Enter a valid absolute URL, for example https://example.com/path?key=value#section.");
      setStatus("");
    }
  }

  async function copyValue(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(`${label} copied to the clipboard.`);
      setError("");
    } catch {
      setStatus("Clipboard access is unavailable. Select and copy the value manually.");
    }
  }

  function clear() {
    setInput("");
    setParsed(null);
    setError("");
    setStatus("");
  }

  const rows: { label: string; value: string }[] = parsed
    ? [
        { label: "Protocol", value: parsed.protocol },
        { label: "Hostname", value: parsed.hostname },
        { label: "Port", value: parsed.port },
        { label: "Pathname", value: parsed.pathname },
        { label: "Query string", value: parsed.query },
        { label: "Hash", value: parsed.hash },
      ]
    : [];

  return (
    <ToolCard>
      <ToolField
        label="URL"
        type="url"
        value={input}
        onChange={(event) => {
          setInput(event.currentTarget.value);
          setParsed(null);
          setError("");
          setStatus("");
        }}
        placeholder="https://example.com/path?key=value#section"
        hint="Parsing happens locally. URL credentials are not included in the displayed results."
      />
      <ToolError>{error}</ToolError>
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton onClick={parseUrl}>Parse URL</ToolButton>
        <ToolButton variant="secondary" onClick={clear}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear
        </ToolButton>
        <ToolButton
          variant="secondary"
          onClick={() =>
            parsed && copyValue(formatParsedUrl(parsed), "Parsed results")
          }
          disabled={!parsed}
        >
          <Clipboard aria-hidden="true" size={15} />
          Copy all results
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {parsed && (
        <div className="mt-4 space-y-2">
          {rows.map(({ label, value }) => (
            <div
              key={label}
              className="flex min-w-0 flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 sm:flex-row sm:items-center"
            >
              <span className="w-28 shrink-0 text-xs font-medium text-zinc-500">
                {label}
              </span>
              <code className="min-w-0 flex-1 break-all font-mono text-sm text-zinc-100">
                {value || "—"}
              </code>
              <ToolButton
                variant="secondary"
                ariaLabel={`Copy ${label.toLowerCase()}`}
                onClick={() => copyValue(value, label)}
              >
                <Clipboard aria-hidden="true" size={15} />
                <span className="sr-only">Copy</span>
              </ToolButton>
            </div>
          ))}
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <ResultLabel>Query parameters</ResultLabel>
            {parsed.parameters.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {parsed.parameters.map(({ name, value }, index) => (
                  <li
                    key={`${name}-${index}`}
                    className="flex min-w-0 flex-col gap-2 border-t border-white/[0.06] pt-2 sm:flex-row sm:items-center"
                  >
                    <span className="min-w-0 flex-1 break-all text-sm text-zinc-300">
                      <code className="font-mono text-violet-200">{name}</code>
                      <span className="mx-2 text-zinc-600">=</span>
                      <code className="font-mono text-zinc-100">
                        {value || "—"}
                      </code>
                    </span>
                    <ToolButton
                      variant="secondary"
                      ariaLabel={`Copy query parameter ${name}`}
                      onClick={() => copyValue(value, `Query parameter ${name}`)}
                    >
                      <Clipboard aria-hidden="true" size={15} />
                      <span className="sr-only">Copy value</span>
                    </ToolButton>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-zinc-500">
                This URL has no query parameters.
              </p>
            )}
          </div>
        </div>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        The URL parser does not make a network request. Query values are shown
        as text and are not visited or executed.
      </p>
    </ToolCard>
  );
}

const htmlEntities: Record<string, string> = {
  amp: "&",
  apos: "'",
  copy: "©",
  gt: ">",
  hellip: "…",
  lt: "<",
  mdash: "—",
  nbsp: "\u00a0",
  ndash: "–",
  quot: '"',
  reg: "®",
  trade: "™",
};

function encodeHtmlEntities(text: string): string {
  const replacements: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return text.replace(/[&<>"']/g, (character) => replacements[character]);
}

function decodeHtmlEntities(text: string): string {
  return text.replace(
    /&(#(?:x[0-9a-f]+|[0-9]+)|[a-z][a-z0-9]+);/gi,
    (entity, reference: string) => {
      if (reference[0] !== "#") {
        return htmlEntities[reference.toLowerCase()] ?? entity;
      }
      const hexadecimal = reference[1]?.toLowerCase() === "x";
      const codePoint = Number.parseInt(
        reference.slice(hexadecimal ? 2 : 1),
        hexadecimal ? 16 : 10,
      );
      if (
        !Number.isInteger(codePoint) ||
        codePoint <= 0 ||
        codePoint > 0x10ffff ||
        (codePoint >= 0xd800 && codePoint <= 0xdfff)
      ) {
        return entity;
      }
      return String.fromCodePoint(codePoint);
    },
  );
}

export function HtmlEntityEncoderDecoder() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function process() {
    if (!input) {
      setOutput("");
      setError(mode === "encode" ? "Enter text to encode." : "Enter text to decode.");
      setStatus("");
      return;
    }
    setOutput(
      mode === "encode"
        ? encodeHtmlEntities(input)
        : decodeHtmlEntities(input),
    );
    setError("");
    setStatus(mode === "encode" ? "HTML entities encoded." : "HTML entities decoded.");
  }

  async function copyOutput() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setStatus("Result copied to the clipboard.");
      setError("");
    } catch {
      setStatus("Clipboard access is unavailable. Select and copy the result manually.");
    }
  }

  function clear() {
    setInput("");
    setOutput("");
    setError("");
    setStatus("");
  }

  function changeMode(nextMode: "encode" | "decode") {
    setMode(nextMode);
    setOutput("");
    setError("");
    setStatus("");
  }

  return (
    <ToolCard>
      <div className="grid grid-cols-2 gap-2">
        {(["encode", "decode"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            onClick={() => changeMode(option)}
            className={`min-h-11 rounded-xl border px-4 text-sm font-semibold capitalize transition ${
              mode === option
                ? "border-violet-400/30 bg-violet-500/15 text-violet-200"
                : "border-white/10 bg-white/[0.02] text-zinc-400 hover:bg-white/[0.06]"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <label
        htmlFor="html-entity-input"
        className="mb-2 mt-5 block text-sm font-medium text-zinc-200"
      >
        {mode === "encode" ? "Text to encode" : "Text with HTML entities"}
      </label>
      <textarea
        id="html-entity-input"
        value={input}
        onChange={(event) => {
          setInput(event.currentTarget.value);
          setOutput("");
          setError("");
          setStatus("");
        }}
        placeholder="Type or paste text…"
        className="min-h-40 w-full resize-y rounded-xl border border-white/10 bg-[#111113] p-4 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
      />
      <ToolError>{error}</ToolError>
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton onClick={process}>
          {mode === "encode" ? "Encode entities" : "Decode entities"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear
        </ToolButton>
        <ToolButton
          variant="secondary"
          onClick={copyOutput}
          disabled={!output}
        >
          <Clipboard aria-hidden="true" size={15} />
          Copy output
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {output && (
        <div className="mt-4">
          <label
            htmlFor="html-entity-output"
            className="mb-2 block text-sm font-medium text-zinc-200"
          >
            Output
          </label>
          <textarea
            id="html-entity-output"
            readOnly
            value={output}
            className="min-h-32 w-full resize-y rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-6 text-zinc-200 outline-none"
          />
        </div>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Encodes common HTML special characters and decodes supported named and
        numeric entities. User-provided HTML is treated only as text and is
        never executed.
      </p>
    </ToolCard>
  );
}

type HttpStatusResult = {
  status: number;
  statusText: string;
  responseTime: number;
};

export function HttpStatusChecker() {
  const [urlInput, setUrlInput] = useState("");
  const [result, setResult] = useState<HttpStatusResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      const controller = controllerRef.current;
      controllerRef.current = null;
      controller?.abort();
    },
    [],
  );

  async function checkStatus() {
    let url: URL;
    try {
      url = new URL(urlInput.trim());
    } catch {
      setResult(null);
      setError("Enter a valid absolute URL, such as https://example.com.");
      return;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      setResult(null);
      setError("Only HTTP and HTTPS URLs can be checked.");
      return;
    }
    if (url.username || url.password) {
      setResult(null);
      setError("URLs containing a username or password are not accepted.");
      return;
    }

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const startedAt = performance.now();
    const timeoutId = window.setTimeout(() => controller.abort(), 12_000);
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(url.toString(), {
        method: "GET",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        redirect: "follow",
        signal: controller.signal,
      });
      const responseTime = Math.round(performance.now() - startedAt);
      if (response.body) {
        void response.body.cancel().catch(() => undefined);
      }
      setResult({
        status: response.status,
        statusText: response.statusText,
        responseTime,
      });
    } catch (cause) {
      if (controller.signal.aborted) {
        if (controllerRef.current === controller) {
          setError("The request timed out or was canceled by the browser.");
        }
      } else if (cause instanceof TypeError) {
        setError(
          "The browser could not read a response. CORS, mixed-content protection, DNS/TLS, or network restrictions may have blocked the request. No proxy is used.",
        );
      } else {
        setError("The browser could not complete this request.");
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setLoading(false);
      }
    }
  }

  function clear() {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setUrlInput("");
    setResult(null);
    setError("");
    setLoading(false);
  }

  return (
    <ToolCard>
      <ToolField
        label="HTTP or HTTPS URL"
        type="url"
        value={urlInput}
        disabled={loading}
        onChange={(event) => {
          setUrlInput(event.currentTarget.value);
          setResult(null);
          setError("");
        }}
        placeholder="https://example.com"
      />
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton onClick={checkStatus} disabled={loading}>
          {loading ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
          ) : (
            <Globe aria-hidden="true" size={16} />
          )}
          {loading ? "Checking…" : "Check status"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear} disabled={loading}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" aria-busy={loading} className="mt-3 min-h-5 text-xs text-zinc-400">
        {loading ? "Contacting the URL directly from this browser…" : ""}
      </p>
      <ToolError>{error}</ToolError>
      {result && (
        <div className="mt-4 grid gap-3 sm:grid-cols-3" aria-live="polite">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <ResultLabel>Status code</ResultLabel>
            <p className="mt-2 text-2xl font-semibold text-white">
              {result.status}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <ResultLabel>Status text</ResultLabel>
            <p className="mt-2 break-words text-sm font-medium text-zinc-100">
              {result.statusText || "Not provided"}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <ResultLabel>Response time</ResultLabel>
            <p className="mt-2 text-2xl font-semibold text-white">
              {result.responseTime} ms
            </p>
          </div>
        </div>
      )}
      <p className="mt-5 flex gap-2 text-xs leading-5 text-zinc-500">
        <ShieldCheck aria-hidden="true" className="mt-0.5 shrink-0 text-amber-300" size={15} />
        This sends a GET request directly to the URL you enter; that server may
        see your public IP address. Browser CORS and mixed-content rules can
        prevent the response from being read. A blocked request is not proof
        that a server is down. This tool does not use a proxy.
      </p>
    </ToolCard>
  );
}

type UserAgentInfo = {
  userAgent: string;
  browser: string;
  platform: string;
  language: string;
  languages: string[];
  online: boolean;
};

type NavigatorWithUserAgentData = Navigator & {
  userAgentData?: {
    brands?: { brand: string; version: string }[];
    platform?: string;
  };
};

function inferBrowser(userAgent: string, brands?: { brand: string; version: string }[]) {
  const reported = brands?.find(
    ({ brand }) => !/not.?a.?brand/i.test(brand),
  );
  if (reported) return `${reported.brand} ${reported.version} (browser-reported)`;

  const patterns: [RegExp, string][] = [
    [/Edg\/([\d.]+)/, "Microsoft Edge"],
    [/OPR\/([\d.]+)/, "Opera"],
    [/Firefox\/([\d.]+)/, "Mozilla Firefox"],
    [/Chrome\/([\d.]+)/, "Google Chrome"],
    [/Version\/([\d.]+).*Safari/, "Safari"],
  ];
  for (const [pattern, name] of patterns) {
    const match = pattern.exec(userAgent);
    if (match) return `${name} ${match[1]} (best-effort user-agent estimate)`;
  }
  return "Could not reliably identify this browser from the available data.";
}

export function UserAgentViewer() {
  const [info, setInfo] = useState<UserAgentInfo | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const browserNavigator = window.navigator as NavigatorWithUserAgentData;
    const updateOnlineStatus = () => {
      setInfo((current) =>
        current ? { ...current, online: navigator.onLine } : current,
      );
    };
    const userAgent = browserNavigator.userAgent;
    setInfo({
      userAgent,
      browser: inferBrowser(userAgent, browserNavigator.userAgentData?.brands),
      platform:
        browserNavigator.userAgentData?.platform ||
        browserNavigator.platform ||
        "Not exposed by this browser",
      language: browserNavigator.language || "Not exposed by this browser",
      languages: browserNavigator.languages?.length
        ? Array.from(browserNavigator.languages)
        : browserNavigator.language
          ? [browserNavigator.language]
          : [],
      online: browserNavigator.onLine,
    });
    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);
    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
    };
  }, []);

  async function copyUserAgent() {
    if (!info) return;
    try {
      await navigator.clipboard.writeText(info.userAgent);
      setStatus("User-agent string copied to the clipboard.");
    } catch {
      setStatus("Clipboard access is unavailable. Select and copy the string manually.");
    }
  }

  return (
    <ToolCard>
      {info ? (
        <>
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              ["Browser (best effort)", info.browser],
              ["Platform reported by browser", info.platform],
              ["Preferred language", info.language],
              ["Available languages", info.languages.join(", ") || "Not exposed"],
              [
                "Network status",
                info.online
                  ? "Online (browser reports a network connection)"
                  : "Offline (browser reports no network connection)",
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
              >
                <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  {label}
                </dt>
                <dd className="mt-2 break-words text-sm text-zinc-100">{value}</dd>
              </div>
            ))}
          </dl>
          <label
            htmlFor="user-agent-string"
            className="mb-2 mt-5 block text-sm font-medium text-zinc-200"
          >
            Browser user-agent string
          </label>
          <textarea
            id="user-agent-string"
            readOnly
            value={info.userAgent}
            className="min-h-28 w-full resize-y rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 font-mono text-xs leading-5 text-zinc-300 outline-none"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <ToolButton variant="secondary" onClick={copyUserAgent}>
              {status ? (
                <Check aria-hidden="true" size={15} />
              ) : (
                <Clipboard aria-hidden="true" size={15} />
              )}
              Copy user agent
            </ToolButton>
          </div>
          <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
            {status}
          </p>
          <p className="mt-2 text-xs leading-5 text-zinc-500">
            Browser and platform labels are best-effort. User-agent strings can
            be reduced or changed for privacy, and online status does not prove
            internet access. This tool makes no external request.
          </p>
        </>
      ) : (
        <p role="status" className="text-sm text-zinc-400">
          Reading browser information…
        </p>
      )}
    </ToolCard>
  );
}

type IpLookupRecord = Record<string, unknown>;
type PublicIpInfo = {
  ip: string;
  version: string;
  country: string;
  region: string;
  city: string;
  organization: string;
};

function isRecord(value: unknown): value is IpLookupRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function recordString(record: IpLookupRecord, key: string): string {
  const value = record[key];
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

export function PublicIpInformation() {
  const [info, setInfo] = useState<PublicIpInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      const controller = controllerRef.current;
      controllerRef.current = null;
      controller?.abort();
    },
    [],
  );

  async function lookupIp() {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 12_000);
    setLoading(true);
    setInfo(null);
    setError("");
    setStatus("");

    try {
      const response = await fetch(
        "https://ipwho.is/?fields=success,message,ip,type,country,region,city,connection.isp,connection.org",
        {
          method: "GET",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          cache: "no-store",
          signal: controller.signal,
        },
      );
      if (!response.ok) {
        throw new Error(`IP lookup provider returned HTTP ${response.status}.`);
      }
      const data: unknown = await response.json();
      if (!isRecord(data)) {
        throw new Error("The IP lookup provider returned an unexpected response.");
      }
      if (data.success !== true) {
        const message = recordString(data, "message");
        throw new Error(
          message || "The IP lookup provider could not complete the lookup.",
        );
      }

      const ip = recordString(data, "ip");
      if (!ip) {
        throw new Error("The IP lookup provider did not return an IP address.");
      }
      const connection = isRecord(data.connection) ? data.connection : {};
      const reportedVersion = recordString(data, "type");
      setInfo({
        ip,
        version:
          reportedVersion ||
          (ip.includes(":") ? "IPv6" : ip.includes(".") ? "IPv4" : "Unknown"),
        country: recordString(data, "country"),
        region: recordString(data, "region"),
        city: recordString(data, "city"),
        organization:
          recordString(connection, "isp") ||
          recordString(connection, "org"),
      });
      setStatus("Lookup completed by ipwho.is.");
    } catch (cause) {
      if (controller.signal.aborted) {
        if (controllerRef.current === controller) {
          setError("The lookup timed out or was canceled by the browser. You can retry.");
        }
      } else if (cause instanceof TypeError) {
        setError(
          "Could not reach ipwho.is. Browser CORS, network or provider restrictions may have blocked the lookup. You can retry later.",
        );
      } else {
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not retrieve public IP information. Check the connection and retry.",
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setLoading(false);
      }
    }
  }

  async function copyIp() {
    if (!info) return;
    try {
      await navigator.clipboard.writeText(info.ip);
      setStatus("Public IP copied to the clipboard.");
    } catch {
      setStatus("Clipboard access is unavailable. Select and copy the IP manually.");
    }
  }

  return (
    <ToolCard>
      <p className="text-sm leading-6 text-zinc-400">
        Look up the public IP address seen by the provider. Nothing is requested
        until you press the button.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton onClick={lookupIp} disabled={loading}>
          {loading ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
          ) : (
            <Globe aria-hidden="true" size={16} />
          )}
          {loading
            ? "Looking up…"
            : error || info
              ? "Retry lookup"
              : "Look up my IP"}
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" aria-busy={loading} className="mt-3 min-h-5 text-xs text-zinc-400">
        {loading ? "Requesting IP information from ipwho.is…" : status}
      </p>
      <ToolError>{error}</ToolError>
      {info && (
        <div className="mt-4">
          <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-4">
            <ResultLabel>Public IP address</ResultLabel>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <code className="break-all font-mono text-xl font-semibold text-white">
                {info.ip}
              </code>
              <ToolButton
                variant="secondary"
                onClick={copyIp}
                ariaLabel="Copy public IP address"
              >
                {status === "Public IP copied to the clipboard." ? (
                  <Check aria-hidden="true" size={15} />
                ) : (
                  <Clipboard aria-hidden="true" size={15} />
                )}
                Copy IP
              </ToolButton>
            </div>
            <p className="mt-2 text-xs text-zinc-400">{info.version}</p>
          </div>
          {(info.country || info.region || info.city || info.organization) && (
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                ["Country", info.country],
                ["Region", info.region],
                ["City", info.city],
                ["ISP / organization", info.organization],
              ]
                .filter(([, value]) => Boolean(value))
                .map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                  >
                    <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                      {label}
                    </dt>
                    <dd className="mt-2 break-words text-sm text-zinc-100">
                      {value}
                    </dd>
                  </div>
                ))}
            </dl>
          )}
        </div>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        This request goes directly from your browser to{" "}
        <a
          href="https://ipwhois.io/documentation"
          target="_blank"
          rel="noreferrer"
          className="text-violet-300 underline decoration-white/20 underline-offset-2 hover:text-violet-200"
        >
          ipwho.is
        </a>
        , which receives the request and can see your public IP. TOOLBOX INDIA
        does not store it. Approximate IP-derived location can be wrong or point
        to a VPN/ISP exit; it is not precise location data. Availability and
        rate limits are controlled by the provider.
      </p>
    </ToolCard>
  );
}
