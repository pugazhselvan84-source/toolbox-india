"use client";

import { useMemo, useState } from "react";
import {
  Braces,
  Check,
  Clipboard,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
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

function secureRandomBelow(maximum: number): number {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi || typeof cryptoApi.getRandomValues !== "function") {
    throw new Error("Secure random generation is unavailable in this browser.");
  }

  const range = 0x1_0000_0000;
  const limit = range - (range % maximum);
  const value = new Uint32Array(1);
  do {
    cryptoApi.getRandomValues(value);
  } while (value[0] >= limit);
  return value[0] % maximum;
}

const passwordCharacterGroups = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?",
};

type PasswordGroup = keyof typeof passwordCharacterGroups;

function makeSecurePassword(
  length: number,
  groups: PasswordGroup[],
  excludeAmbiguous: boolean,
): string {
  const ambiguousCharacters = new Set("Il1O0");
  const characterSets = groups.map((group) =>
    Array.from(passwordCharacterGroups[group]).filter(
      (character) => !excludeAmbiguous || !ambiguousCharacters.has(character),
    ),
  );
  const alphabet = characterSets.flat();
  const characters = characterSets.map(
    (characterSet) => characterSet[secureRandomBelow(characterSet.length)],
  );

  while (characters.length < length) {
    characters.push(alphabet[secureRandomBelow(alphabet.length)]);
  }

  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomBelow(index + 1);
    [characters[index], characters[swapIndex]] = [
      characters[swapIndex],
      characters[index],
    ];
  }
  return characters.join("");
}

export function PasswordGenerator() {
  const [length, setLength] = useState("20");
  const [quantity, setQuantity] = useState("5");
  const [selectedGroups, setSelectedGroups] = useState<
    Record<PasswordGroup, boolean>
  >({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const groups = [
    ["uppercase", "Uppercase letters (A–Z)"],
    ["lowercase", "Lowercase letters (a–z)"],
    ["numbers", "Numbers (0–9)"],
    ["symbols", "Symbols (!@#$…)"],
  ] as const;

  function generate() {
    const parsedLength = Number(length);
    const parsedQuantity = Number(quantity);
    const activeGroups = (Object.keys(selectedGroups) as PasswordGroup[]).filter(
      (group) => selectedGroups[group],
    );

    if (!Number.isInteger(parsedLength) || parsedLength < 8 || parsedLength > 128) {
      setPasswords([]);
      setError("Choose a password length from 8 to 128 characters.");
      setStatus("");
      return;
    }
    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 20
    ) {
      setPasswords([]);
      setError("Choose between 1 and 20 passwords per batch.");
      setStatus("");
      return;
    }
    if (activeGroups.length === 0) {
      setPasswords([]);
      setError("Select at least one character group.");
      setStatus("");
      return;
    }
    if (activeGroups.length > parsedLength) {
      setPasswords([]);
      setError("Password length must fit at least one character from each selected group.");
      setStatus("");
      return;
    }

    try {
      const generated = Array.from({ length: parsedQuantity }, () =>
        makeSecurePassword(parsedLength, activeGroups, excludeAmbiguous),
      );
      setPasswords(generated);
      setError("");
      setStatus(`${generated.length} secure password${generated.length === 1 ? "" : "s"} generated.`);
    } catch (cause) {
      setPasswords([]);
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not generate passwords securely.",
      );
      setStatus("");
    }
  }

  async function copyPassword(password: string, index: number) {
    try {
      await navigator.clipboard.writeText(password);
      setStatus(`Password ${index + 1} copied to the clipboard.`);
      setError("");
    } catch {
      setStatus("Clipboard access is unavailable. Select and copy the password manually.");
    }
  }

  async function copyAll() {
    if (passwords.length === 0) return;
    try {
      await navigator.clipboard.writeText(passwords.join("\n"));
      setStatus("All generated passwords copied to the clipboard.");
      setError("");
    } catch {
      setStatus("Clipboard access is unavailable. Select and copy the passwords manually.");
    }
  }

  function clear() {
    setPasswords([]);
    setError("");
    setStatus("");
  }

  return (
    <ToolCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <ToolField
          label="Password length"
          type="number"
          min={8}
          max={128}
          step={1}
          value={length}
          onChange={(event) => {
            setLength(event.currentTarget.value);
            setPasswords([]);
            setError("");
            setStatus("");
          }}
        />
        <ToolField
          label="Passwords to generate (1–20)"
          type="number"
          min={1}
          max={20}
          step={1}
          value={quantity}
          onChange={(event) => {
            setQuantity(event.currentTarget.value);
            setPasswords([]);
            setError("");
            setStatus("");
          }}
        />
      </div>
      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-zinc-200">
          Include character groups
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {groups.map(([group, label]) => (
            <label
              key={group}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 text-sm text-zinc-300"
            >
              <input
                type="checkbox"
                checked={selectedGroups[group]}
                onChange={(event) => {
                  const checked = event.currentTarget.checked;
                  setSelectedGroups((current) => ({
                    ...current,
                    [group]: checked,
                  }));
                  setPasswords([]);
                  setError("");
                  setStatus("");
                }}
                className="h-4 w-4 rounded border-white/20 bg-[#111113] accent-violet-400"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 inline-flex min-h-11 items-center gap-2.5 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={excludeAmbiguous}
          onChange={(event) => {
            setExcludeAmbiguous(event.currentTarget.checked);
            setPasswords([]);
            setError("");
            setStatus("");
          }}
          className="h-4 w-4 rounded border-white/20 bg-[#111113] accent-violet-400"
        />
        Exclude ambiguous characters (I, l, 1, O, 0)
      </label>
      <ToolError>{error}</ToolError>
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton onClick={generate}>
          <KeyRound aria-hidden="true" size={16} />
          {passwords.length ? "Regenerate" : "Generate passwords"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear results
        </ToolButton>
        <ToolButton
          variant="secondary"
          onClick={copyAll}
          disabled={passwords.length === 0}
        >
          <Clipboard aria-hidden="true" size={15} />
          Copy all
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {passwords.length > 0 && (
        <ul className="mt-4 space-y-2">
          {passwords.map((password, index) => (
            <li
              key={`${index}-${password}`}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
            >
              <code className="min-w-0 flex-1 break-all font-mono text-sm text-zinc-100">
                {password}
              </code>
              <ToolButton
                variant="secondary"
                ariaLabel={`Copy password ${index + 1}`}
                onClick={() => copyPassword(password, index)}
              >
                <Clipboard aria-hidden="true" size={15} />
                <span className="sr-only">Copy</span>
              </ToolButton>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Passwords are generated locally with the browser&apos;s cryptographic
        random number generator. They remain in this page&apos;s memory until
        cleared or you leave the page. Copying writes them to your browser
        clipboard at your request.
      </p>
    </ToolCard>
  );
}

const commonPasswordFragments = [
  "password",
  "qwerty",
  "letmein",
  "welcome",
  "admin",
  "iloveyou",
  "abc123",
  "123456",
  "monkey",
];

function assessPassword(password: string) {
  if (!password) {
    return {
      score: 0,
      label: "Enter a password to check",
      suggestions: [] as string[],
    };
  }

  const characters = Array.from(password);
  const length = characters.length;
  const variety = [
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/u.test(password),
  ].filter(Boolean).length;
  const normalized = password.toLowerCase();
  const commonPattern = commonPasswordFragments.some((fragment) =>
    normalized.includes(fragment),
  );
  const sequentialPattern = [
    "012345",
    "123456",
    "abcdef",
    "qwerty",
    "asdf",
    "zxcv",
    "654321",
  ].some((sequence) => normalized.includes(sequence));
  const repeatedPattern = /(.)\1{3,}/u.test(password);
  const whitespaceOnly = /^\s+$/u.test(password);

  let score = Number(length >= 8);
  score += Number(length >= 12);
  score += Number(length >= 16);
  score += Math.max(0, variety - 1);
  if (commonPattern || sequentialPattern || repeatedPattern) score -= 2;
  score = Math.max(0, Math.min(4, score));
  if (length < 8) score = Math.min(score, 1);
  if (whitespaceOnly) score = 0;

  const labels = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];
  const suggestions: string[] = [];
  if (length < 12) {
    suggestions.push("Use at least 12 characters; 16 or more is better.");
  } else if (length < 16) {
    suggestions.push("Consider making it at least 16 characters long.");
  }
  if (variety < 3) {
    suggestions.push("Mix at least three character types.");
  }
  if (commonPattern || sequentialPattern) {
    suggestions.push("Avoid common words, keyboard patterns, and sequences.");
  }
  if (repeatedPattern) {
    suggestions.push("Avoid long runs of repeated characters.");
  }
  if (whitespaceOnly) {
    suggestions.push("Use characters other than spaces alone.");
  }
  if (suggestions.length === 0) {
    suggestions.push("Use a unique password for every account.");
  }

  return { score, label: labels[score], suggestions };
}

export function PasswordStrengthChecker() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const assessment = useMemo(() => assessPassword(password), [password]);

  function clear() {
    setPassword("");
    setVisible(false);
  }

  return (
    <ToolCard>
      <label
        htmlFor="password-strength-input"
        className="mb-2 block text-sm font-medium text-zinc-200"
      >
        Password to check
      </label>
      <div className="flex gap-2">
        <input
          id="password-strength-input"
          type={visible ? "text" : "password"}
          autoComplete="off"
          spellCheck={false}
          value={password}
          onChange={(event) => setPassword(event.currentTarget.value)}
          className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
          placeholder="Enter a password to check"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={17} />
          ) : (
            <Eye aria-hidden="true" size={17} />
          )}
        </button>
      </div>
      <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
        <div className="flex items-center justify-between gap-3">
          <ResultLabel>Estimated strength</ResultLabel>
          <span className="text-sm font-semibold text-zinc-100">
            {assessment.label}
          </span>
        </div>
        <div
          role="meter"
          aria-label="Estimated password strength"
          aria-valuemin={0}
          aria-valuemax={4}
          aria-valuenow={assessment.score}
          aria-valuetext={assessment.label}
          className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
        >
          <div
            className={`h-full rounded-full transition-[width] ${
              assessment.score < 2
                ? "bg-rose-400"
                : assessment.score < 3
                  ? "bg-amber-300"
                  : assessment.score < 4
                    ? "bg-blue-400"
                    : "bg-emerald-400"
            }`}
            style={{ width: `${assessment.score * 25}%` }}
          />
        </div>
      </div>
      <div className="mt-5">
        <ResultLabel>Suggestions</ResultLabel>
        {password ? (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-zinc-300">
            {assessment.suggestions.map((suggestion) => (
              <li key={suggestion}>{suggestion}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-zinc-500">
            Your password is evaluated locally as you type.
          </p>
        )}
      </div>
      <ToolButton variant="secondary" onClick={clear} disabled={!password}>
        <RotateCcw aria-hidden="true" size={15} />
        Clear password
      </ToolButton>
      <p className="mt-4 flex gap-2 text-xs leading-5 text-zinc-500">
        <ShieldCheck aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-300" size={15} />
        This estimate checks length, character variety and common patterns in
        your browser. It is not a guarantee against attacks. The password is not
        sent or saved by this tool.
      </p>
    </ToolCard>
  );
}

function secureUuid(): string {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi || typeof cryptoApi.getRandomValues !== "function") {
    throw new Error("Secure UUID generation is unavailable in this browser.");
  }
  if (typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function UuidGenerator() {
  const [quantity, setQuantity] = useState("10");
  const [uuids, setUuids] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function generate() {
    const count = Number(quantity);
    if (!Number.isInteger(count) || count < 1 || count > 100) {
      setUuids([]);
      setError("Choose a quantity from 1 to 100.");
      setStatus("");
      return;
    }
    try {
      setUuids(Array.from({ length: count }, secureUuid));
      setError("");
      setStatus(`${count} secure UUID${count === 1 ? "" : "s"} generated.`);
    } catch (cause) {
      setUuids([]);
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not generate UUIDs securely.",
      );
      setStatus("");
    }
  }

  async function copyUuid(uuid: string, index: number) {
    try {
      await navigator.clipboard.writeText(uuid);
      setStatus(`UUID ${index + 1} copied to the clipboard.`);
      setError("");
    } catch {
      setStatus("Clipboard access is unavailable. Select and copy the UUID manually.");
    }
  }

  async function copyAll() {
    if (uuids.length === 0) return;
    try {
      await navigator.clipboard.writeText(uuids.join("\n"));
      setStatus("All UUIDs copied to the clipboard.");
      setError("");
    } catch {
      setStatus("Clipboard access is unavailable. Select and copy the UUIDs manually.");
    }
  }

  function reset() {
    setQuantity("10");
    setUuids([]);
    setError("");
    setStatus("");
  }

  return (
    <ToolCard>
      <ToolField
        label="UUIDs to generate (1–100)"
        type="number"
        min={1}
        max={100}
        step={1}
        value={quantity}
        onChange={(event) => {
          setQuantity(event.currentTarget.value);
          setUuids([]);
          setError("");
          setStatus("");
        }}
        hint="Generates standard version 4 UUIDs using Web Crypto."
      />
      <ToolError>{error}</ToolError>
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton onClick={generate}>
          <Fingerprint aria-hidden="true" size={16} />
          Generate UUIDs
        </ToolButton>
        <ToolButton variant="secondary" onClick={reset}>
          <RotateCcw aria-hidden="true" size={15} />
          Reset
        </ToolButton>
        <ToolButton
          variant="secondary"
          onClick={copyAll}
          disabled={uuids.length === 0}
        >
          <Clipboard aria-hidden="true" size={15} />
          Copy all
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {uuids.length > 0 && (
        <ol className="mt-4 max-h-96 space-y-2 overflow-y-auto">
          {uuids.map((uuid, index) => (
            <li
              key={uuid}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
            >
              <code className="min-w-0 flex-1 break-all font-mono text-sm text-zinc-100">
                {uuid}
              </code>
              <ToolButton
                variant="secondary"
                ariaLabel={`Copy UUID ${index + 1}`}
                onClick={() => copyUuid(uuid, index)}
              >
                <Clipboard aria-hidden="true" size={15} />
                <span className="sr-only">Copy</span>
              </ToolButton>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        UUIDs are generated locally with the browser&apos;s cryptographic random
        API. No insecure random fallback is used.
      </p>
    </ToolCard>
  );
}

function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    chunks.push(
      String.fromCharCode(...bytes.subarray(offset, offset + 0x8000)),
    );
  }
  return btoa(chunks.join(""));
}

function decodeBase64(value: string): string {
  const compact = value.replace(/[\t\n\r ]/g, "");
  if (!compact) throw new Error("Enter Base64 text to decode.");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) {
    throw new Error("Input contains invalid Base64 characters or padding.");
  }

  const paddingIndex = compact.indexOf("=");
  if (paddingIndex !== -1) {
    const padding = compact.length - paddingIndex;
    if (
      compact.length % 4 !== 0 ||
      (padding === 2 && paddingIndex % 4 !== 2) ||
      (padding === 1 && paddingIndex % 4 !== 3)
    ) {
      throw new Error("Base64 padding is invalid.");
    }
  } else if (compact.length % 4 === 1) {
    throw new Error("Base64 input has an invalid length.");
  }

  const padded = compact + "=".repeat((4 - (compact.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error("Could not decode this Base64 input.");
  }
  const bytes = Uint8Array.from(binary, (character) =>
    character.charCodeAt(0),
  );
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("Base64 decoded to bytes that are not valid UTF-8 text.");
  }
}

export function Base64EncoderDecoder() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function process() {
    if (!input) {
      setOutput("");
      setError(mode === "encode" ? "Enter text to encode." : "Enter Base64 text to decode.");
      setStatus("");
      return;
    }
    try {
      setOutput(mode === "encode" ? encodeBase64(input) : decodeBase64(input));
      setError("");
      setStatus(mode === "encode" ? "Text encoded successfully." : "Base64 decoded successfully.");
    } catch (cause) {
      setOutput("");
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not process this input.",
      );
      setStatus("");
    }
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
        htmlFor="base64-input"
        className="mb-2 mt-5 block text-sm font-medium text-zinc-200"
      >
        {mode === "encode" ? "Text to encode" : "Base64 to decode"}
      </label>
      <textarea
        id="base64-input"
        value={input}
        onChange={(event) => {
          setInput(event.currentTarget.value);
          setOutput("");
          setError("");
          setStatus("");
        }}
        spellCheck={false}
        placeholder={mode === "encode" ? "Type or paste text…" : "Paste Base64 text…"}
        className="min-h-40 w-full resize-y rounded-xl border border-white/10 bg-[#111113] p-4 font-mono text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
      />
      <ToolError>{error}</ToolError>
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton onClick={process}>
          <Braces aria-hidden="true" size={16} />
          {mode === "encode" ? "Encode to Base64" : "Decode Base64"}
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
          Copy result
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {output && (
        <div className="mt-4">
          <label
            htmlFor="base64-output"
            className="mb-2 block text-sm font-medium text-zinc-200"
          >
            Result
          </label>
          <textarea
            id="base64-output"
            readOnly
            value={output}
            className="min-h-32 w-full resize-y rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 font-mono text-sm leading-6 text-zinc-200 outline-none"
          />
        </div>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Uses standard Base64 and UTF-8, including Unicode text. Processing
        happens entirely in this browser.
      </p>
    </ToolCard>
  );
}

function transformJsonWhitespace(
  source: string,
  indentation: 2 | 4 | null,
): string {
  let output = "";
  let depth = 0;
  let inString = false;
  let escaped = false;
  let previousSignificant = "";

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (inString) {
      output += character;
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }
      continue;
    }

    if (/\s/.test(character)) continue;
    if (character === '"') {
      inString = true;
      output += character;
      previousSignificant = character;
      continue;
    }
    if (character === "{" || character === "[") {
      output += character;
      depth += 1;
      const closingCharacter = character === "{" ? "}" : "]";
      const nextSignificant = source
        .slice(index + 1)
        .match(/\S/)?.[0];
      if (indentation !== null && nextSignificant !== closingCharacter) {
        output += `\n${" ".repeat(depth * indentation)}`;
      }
      previousSignificant = character;
      continue;
    }
    if (character === "}" || character === "]") {
      depth -= 1;
      if (
        indentation !== null &&
        previousSignificant !== (character === "}" ? "{" : "[")
      ) {
        output += `\n${" ".repeat(depth * indentation)}`;
      }
      output += character;
      previousSignificant = character;
      continue;
    }
    if (character === ",") {
      output += indentation === null
        ? ","
        : `,\n${" ".repeat(depth * indentation)}`;
      previousSignificant = character;
      continue;
    }
    if (character === ":") {
      output += indentation === null ? ":" : ": ";
      previousSignificant = character;
      continue;
    }
    output += character;
    previousSignificant = character;
  }
  return output;
}

export function JsonFormatterValidator() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [indentation, setIndentation] = useState<2 | 4>(2);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function process(action: "format" | "minify" | "validate") {
    if (!input.trim()) {
      setOutput("");
      setError("Enter JSON to process.");
      setStatus("");
      return;
    }

    try {
      JSON.parse(input);
      if (action === "validate") {
        setOutput("");
        setError("");
        setStatus("Valid JSON.");
        return;
      }
      setOutput(
        transformJsonWhitespace(
          input,
          action === "format" ? indentation : null,
        ),
      );
      setError("");
      setStatus(action === "format" ? "JSON formatted." : "JSON minified.");
    } catch (cause) {
      setOutput("");
      setError(
        cause instanceof Error
          ? `Invalid JSON: ${cause.message}`
          : "Invalid JSON syntax.",
      );
      setStatus("");
    }
  }

  async function copyOutput() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setStatus("JSON output copied to the clipboard.");
      setError("");
    } catch {
      setStatus("Clipboard access is unavailable. Select and copy the output manually.");
    }
  }

  function clear() {
    setInput("");
    setOutput("");
    setError("");
    setStatus("");
  }

  return (
    <ToolCard>
      <label
        htmlFor="json-input"
        className="mb-2 block text-sm font-medium text-zinc-200"
      >
        JSON input
      </label>
      <textarea
        id="json-input"
        value={input}
        onChange={(event) => {
          setInput(event.currentTarget.value);
          setOutput("");
          setError("");
          setStatus("");
        }}
        spellCheck={false}
        placeholder={'Paste JSON here, for example: {"name":"Toolbox"}'}
        className="min-h-56 w-full resize-y rounded-xl border border-white/10 bg-[#111113] p-4 font-mono text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
      />
      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label
            htmlFor="json-indentation"
            className="mb-2 block text-sm font-medium text-zinc-200"
          >
            Indentation
          </label>
          <select
            id="json-indentation"
            value={indentation}
            onChange={(event) => {
              const value = Number(event.currentTarget.value);
              if (value === 2 || value === 4) setIndentation(value);
            }}
            className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <ToolButton onClick={() => process("format")}>Format</ToolButton>
          <ToolButton
            variant="secondary"
            onClick={() => process("minify")}
          >
            Minify
          </ToolButton>
          <ToolButton
            variant="secondary"
            onClick={() => process("validate")}
          >
            Validate
          </ToolButton>
        </div>
      </div>
      <ToolError>{error}</ToolError>
      <div className="mt-3 flex flex-wrap gap-3">
        <ToolButton variant="secondary" onClick={clear}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear
        </ToolButton>
        <ToolButton
          variant="secondary"
          onClick={copyOutput}
          disabled={!output}
        >
          {status === "JSON output copied to the clipboard." ? (
            <Check aria-hidden="true" size={15} />
          ) : (
            <Clipboard aria-hidden="true" size={15} />
          )}
          Copy output
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {output && (
        <div className="mt-4">
          <label
            htmlFor="json-output"
            className="mb-2 block text-sm font-medium text-zinc-200"
          >
            Output
          </label>
          <textarea
            id="json-output"
            readOnly
            value={output}
            className="min-h-56 w-full resize-y rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 font-mono text-sm leading-6 text-zinc-200 outline-none"
          />
        </div>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        JSON is validated in your browser. Formatting changes whitespace only,
        preserving strings, duplicate keys and numeric literals exactly.
      </p>
    </ToolCard>
  );
}
