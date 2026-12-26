"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Bell,
  CalendarDays,
  Check,
  Clipboard,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import {
  calculateDateDifference,
  formatDuration,
  formatInTimeZone,
  getTimeZoneOptions,
  parseCalendarDate,
  parseLocalDateTime,
  resolveLocalDateTime,
} from "@/components/tools/date-time-utils";
import { evaluateCalculatorExpression } from "@/components/tools/calculator-utils";
import {
  ResultLabel,
  ToolButton,
  ToolCard,
  ToolError,
  ToolField,
} from "@/components/tools/tool-ui";

type SelectOption = { value: string; label: string };

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  disabled = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  disabled?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-zinc-200"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        disabled={disabled}
        className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
      >
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function formatCalculatorNumber(value: number): string {
  return new Intl.NumberFormat(undefined, {
    maximumSignificantDigits: 12,
  }).format(value);
}

export function ScientificCalculator() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  function append(value: string) {
    setExpression((current) => current + value);
    setResult(null);
    setError("");
    setCopyStatus("");
  }

  function clear() {
    setExpression("");
    setResult(null);
    setError("");
    setCopyStatus("");
  }

  function backspace() {
    setExpression((current) => Array.from(current).slice(0, -1).join(""));
    setResult(null);
    setError("");
    setCopyStatus("");
  }

  function calculate() {
    try {
      setResult(evaluateCalculatorExpression(expression));
      setError("");
      setCopyStatus("");
    } catch (cause) {
      setResult(null);
      setCopyStatus("");
      setError(
        cause instanceof Error ? cause.message : "Could not calculate this expression.",
      );
    }
  }

  async function copyResult() {
    if (result === null) return;
    try {
      await navigator.clipboard.writeText(String(result));
      setCopyStatus("Result copied to clipboard.");
    } catch {
      setCopyStatus("Clipboard access is unavailable. Select and copy the result manually.");
    }
  }

  const keys = [
    [
      { label: "Clear", value: "clear", kind: "action" },
      { label: "⌫", value: "backspace", kind: "action" },
      { label: "(", value: "(" },
      { label: ")", value: ")" },
      { label: "√", value: "sqrt(", kind: "operator" },
    ],
    [
      { label: "7", value: "7" },
      { label: "8", value: "8" },
      { label: "9", value: "9" },
      { label: "÷", value: "/", kind: "operator" },
      { label: "%", value: "%", kind: "operator" },
    ],
    [
      { label: "4", value: "4" },
      { label: "5", value: "5" },
      { label: "6", value: "6" },
      { label: "×", value: "*", kind: "operator" },
      { label: "^", value: "^", kind: "operator" },
    ],
    [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
      { label: "3", value: "3" },
      { label: "−", value: "-", kind: "operator" },
      { label: "+", value: "+", kind: "operator" },
    ],
    [
      { label: "0", value: "0" },
      { label: ".", value: "." },
      { label: "00", value: "00" },
      { label: "=", value: "equals", kind: "equals" },
    ],
  ];

  return (
    <ToolCard>
      <label
        htmlFor="scientific-calculator-expression"
        className="mb-2 block text-sm font-medium text-zinc-200"
      >
        Expression
      </label>
      <input
        id="scientific-calculator-expression"
        type="text"
        inputMode="text"
        autoComplete="off"
        value={expression}
        onChange={(event) => {
          setExpression(event.currentTarget.value);
          setResult(null);
          setError("");
          setCopyStatus("");
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            calculate();
          } else if (event.key === "Escape") {
            clear();
          }
        }}
        placeholder="Example: (12 + 8) * 2"
        className="h-14 w-full rounded-xl border border-white/10 bg-[#111113] px-4 text-right font-mono text-xl text-white outline-none transition placeholder:text-sm placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
      />
      <p className="mt-2 min-h-5 text-right text-sm text-zinc-400" aria-live="polite">
        {result === null ? "" : `= ${formatCalculatorNumber(result)}`}
      </p>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {keys.flat().map((key) => (
          <button
            key={`${key.label}-${key.value}`}
            type="button"
            onClick={() => {
              if (key.value === "clear") clear();
              else if (key.value === "backspace") backspace();
              else if (key.value === "equals") calculate();
              else append(key.value);
            }}
            aria-label={
              key.value === "backspace"
                ? "Backspace"
                : key.value === "equals"
                  ? "Calculate"
                  : key.label
            }
            className={`min-h-12 rounded-xl border text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 ${
              key.kind === "equals"
                ? "border-violet-400/30 bg-violet-500 text-white hover:bg-violet-400"
                : key.kind === "operator"
                  ? "border-blue-400/15 bg-blue-400/[0.08] text-blue-200 hover:bg-blue-400/[0.15]"
                  : key.kind === "action"
                    ? "border-white/10 bg-white/[0.06] text-zinc-300 hover:bg-white/[0.1]"
                    : "border-white/[0.07] bg-white/[0.025] text-zinc-100 hover:bg-white/[0.08]"
            }`}
          >
            {key.label}
          </button>
        ))}
      </div>
      <ToolError>{error}</ToolError>
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton
          variant="secondary"
          onClick={copyResult}
          disabled={result === null}
        >
          <Clipboard aria-hidden="true" size={15} />
          Copy result
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {copyStatus}
      </p>
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Supports +, −, ×, ÷, percentages, powers, parentheses and square roots.
        Type an expression and press Enter; Escape clears it. No code execution
        is used.
      </p>
    </ToolCard>
  );
}

type Unit = {
  id: string;
  label: string;
  toBase: (value: number) => number;
  fromBase: (value: number) => number;
};
type UnitCategory = "length" | "weight" | "temperature" | "volume" | "area";

function linearUnit(id: string, label: string, factor: number): Unit {
  return {
    id,
    label,
    toBase: (value) => value * factor,
    fromBase: (value) => value / factor,
  };
}

const unitGroups: Record<UnitCategory, Unit[]> = {
  length: [
    linearUnit("m", "Meters (m)", 1),
    linearUnit("km", "Kilometers (km)", 1000),
    linearUnit("cm", "Centimeters (cm)", 0.01),
    linearUnit("mm", "Millimeters (mm)", 0.001),
    linearUnit("mi", "Miles (mi)", 1609.344),
    linearUnit("yd", "Yards (yd)", 0.9144),
    linearUnit("ft", "Feet (ft)", 0.3048),
    linearUnit("in", "Inches (in)", 0.0254),
  ],
  weight: [
    linearUnit("kg", "Kilograms (kg)", 1),
    linearUnit("g", "Grams (g)", 0.001),
    linearUnit("mg", "Milligrams (mg)", 0.000001),
    linearUnit("lb", "Pounds (lb)", 0.45359237),
    linearUnit("oz", "Ounces (oz)", 0.028349523125),
  ],
  temperature: [
    {
      id: "c",
      label: "Celsius (°C)",
      toBase: (value) => value,
      fromBase: (value) => value,
    },
    {
      id: "f",
      label: "Fahrenheit (°F)",
      toBase: (value) => ((value - 32) * 5) / 9,
      fromBase: (value) => (value * 9) / 5 + 32,
    },
    {
      id: "k",
      label: "Kelvin (K)",
      toBase: (value) => value - 273.15,
      fromBase: (value) => value + 273.15,
    },
  ],
  volume: [
    linearUnit("l", "Liters (L)", 1),
    linearUnit("ml", "Milliliters (mL)", 0.001),
    linearUnit("m3", "Cubic meters (m³)", 1000),
    linearUnit("gal-us", "US gallons (gal)", 3.785411784),
    linearUnit("cup-us", "US cups (cup)", 0.2365882365),
  ],
  area: [
    linearUnit("m2", "Square meters (m²)", 1),
    linearUnit("km2", "Square kilometers (km²)", 1_000_000),
    linearUnit("cm2", "Square centimeters (cm²)", 0.0001),
    linearUnit("mm2", "Square millimeters (mm²)", 0.000001),
    linearUnit("ha", "Hectares (ha)", 10_000),
    linearUnit("acre", "Acres (ac)", 4046.8564224),
    linearUnit("ft2", "Square feet (ft²)", 0.09290304),
  ],
};

const numberFormatter = new Intl.NumberFormat(undefined, {
  maximumSignificantDigits: 12,
});

export function UnitConverter() {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [value, setValue] = useState("");
  const [fromId, setFromId] = useState("m");
  const [toId, setToId] = useState("km");
  const [copyStatus, setCopyStatus] = useState("");
  const units = unitGroups[category];
  const from = units.find((unit) => unit.id === fromId) ?? units[0];
  const to = units.find((unit) => unit.id === toId) ?? units[1];

  const conversion = useMemo(() => {
    if (!value.trim()) return null;
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
      return { error: "Enter a valid finite number." };
    }
    const baseValue = from.toBase(numericValue);
    if (category === "temperature" && baseValue < -273.15) {
      return { error: "Temperature cannot be below absolute zero." };
    }
    const result = to.fromBase(baseValue);
    if (!Number.isFinite(result)) {
      return { error: "This conversion is outside the supported numeric range." };
    }
    return { result, display: numberFormatter.format(result) };
  }, [category, from, to, value]);

  async function copyResult() {
    if (!conversion || !("display" in conversion)) return;
    try {
      await navigator.clipboard.writeText(`${conversion.display} ${to.label}`);
      setCopyStatus("Result copied to clipboard.");
    } catch {
      setCopyStatus(
        "Clipboard access is unavailable. Select and copy the result manually.",
      );
    }
  }

  function clear() {
    setValue("");
    setCopyStatus("");
  }

  function changeCategory(nextCategory: UnitCategory) {
    const nextUnits = unitGroups[nextCategory];
    setCategory(nextCategory);
    setFromId(nextUnits[0].id);
    setToId(nextUnits[1].id);
    setCopyStatus("");
  }

  return (
    <ToolCard>
      <SelectField
        id="unit-category"
        label="Category"
        value={category}
        onChange={(next) => changeCategory(next as UnitCategory)}
        options={[
          { value: "length", label: "Length" },
          { value: "weight", label: "Weight / mass" },
          { value: "temperature", label: "Temperature" },
          { value: "volume", label: "Volume" },
          { value: "area", label: "Area" },
        ]}
      />
      <div className="mt-5">
        <ToolField
          label="Value"
          type="number"
          step="any"
          inputMode="decimal"
          value={value}
          onChange={(event) => {
            setValue(event.currentTarget.value);
            setCopyStatus("");
          }}
          placeholder="Enter a value"
        />
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <SelectField
          id="unit-from"
          label="From"
          value={from.id}
          onChange={(next) => {
            setFromId(next);
            setCopyStatus("");
          }}
          options={units.map((unit) => ({ value: unit.id, label: unit.label }))}
        />
        <button
          type="button"
          onClick={() => {
            setFromId(to.id);
            setToId(from.id);
            setCopyStatus("");
          }}
          aria-label="Swap units"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-violet-200 transition hover:bg-white/[0.08] sm:mb-0.5"
        >
          <ArrowLeftRight aria-hidden="true" size={17} />
        </button>
        <SelectField
          id="unit-to"
          label="To"
          value={to.id}
          onChange={(next) => {
            setToId(next);
            setCopyStatus("");
          }}
          options={units.map((unit) => ({ value: unit.id, label: unit.label }))}
        />
      </div>
      <ToolError>
        {conversion && "error" in conversion ? conversion.error : ""}
      </ToolError>
      <div
        className="mt-5 min-h-24 rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-4"
        aria-live="polite"
      >
        <ResultLabel>Converted value</ResultLabel>
        <p className="mt-2 break-words text-2xl font-semibold text-white">
          {conversion && "display" in conversion
            ? `${conversion.display} ${to.label}`
            : "Enter a value to convert."}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton
          variant="secondary"
          onClick={copyResult}
          disabled={!conversion || !("display" in conversion)}
        >
          {copyStatus === "Result copied to clipboard." ? (
            <Check aria-hidden="true" size={15} />
          ) : (
            <Clipboard aria-hidden="true" size={15} />
          )}
          Copy result
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear input
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {copyStatus}
      </p>
      <p className="mt-2 text-xs leading-5 text-zinc-500">
        Conversions update as you type. Temperature conversions use exact
        Celsius, Fahrenheit and Kelvin relationships; US customary volume
        units are used.
      </p>
    </ToolCard>
  );
}

export function DateDifferenceCalculator() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [inclusive, setInclusive] = useState(false);
  const [result, setResult] = useState<ReturnType<
    typeof calculateDateDifference
  > | null>(null);
  const [error, setError] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  function calculate() {
    const start = parseCalendarDate(startDate);
    const end = parseCalendarDate(endDate);
    if (!start || !end) {
      setError("Choose valid start and end dates.");
      setResult(null);
      setCopyStatus("");
      return;
    }
    setError("");
    setResult(calculateDateDifference(start, end, inclusive));
    setCopyStatus("");
  }

  async function copyResult() {
    if (!result) return;
    const text = [
      `${result.totalYears} years, ${result.totalMonths % 12} months`,
      `${result.totalDays} days`,
      `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(result.totalWeeks)} weeks`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Result copied to clipboard.");
    } catch {
      setCopyStatus("Clipboard access is unavailable. Select and copy the result manually.");
    }
  }

  function clear() {
    setStartDate("");
    setEndDate("");
    setInclusive(false);
    setResult(null);
    setError("");
    setCopyStatus("");
  }

  return (
    <ToolCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <ToolField
          label="Start date"
          type="date"
          value={startDate}
          onChange={(event) => {
            setStartDate(event.currentTarget.value);
            setResult(null);
            setError("");
            setCopyStatus("");
          }}
        />
        <ToolField
          label="End date"
          type="date"
          value={endDate}
          onChange={(event) => {
            setEndDate(event.currentTarget.value);
            setResult(null);
            setError("");
            setCopyStatus("");
          }}
        />
      </div>
      <label className="mt-4 inline-flex min-h-11 items-center gap-2.5 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={inclusive}
          onChange={(event) => {
            setInclusive(event.currentTarget.checked);
            setResult(null);
            setCopyStatus("");
          }}
          className="h-4 w-4 rounded border-white/20 bg-[#111113] accent-violet-400"
        />
        Count both start and end dates (inclusive)
      </label>
      <div className="mt-4 flex flex-wrap gap-3">
        <ToolButton onClick={calculate}>
          <CalendarDays aria-hidden="true" size={16} />
          Calculate difference
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear}>
          <RotateCcw aria-hidden="true" size={15} />
          Reset
        </ToolButton>
        <ToolButton
          variant="secondary"
          onClick={copyResult}
          disabled={result === null}
        >
          <Clipboard aria-hidden="true" size={15} />
          Copy result
        </ToolButton>
      </div>
      <ToolError>{error}</ToolError>
      {result && (
        <section
          className="mt-6 grid gap-3 sm:grid-cols-2"
          aria-live="polite"
          aria-label="Date difference results"
        >
          <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-4 sm:col-span-2">
            <ResultLabel>Calendar difference</ResultLabel>
            <p className="mt-2 text-xl font-semibold text-white">
              {result.totalYears} year{result.totalYears === 1 ? "" : "s"},{" "}
              {result.totalMonths % 12} month
              {result.totalMonths % 12 === 1 ? "" : "s"}
            </p>
            {result.reversed && (
              <p className="mt-2 text-xs text-zinc-400">
                Dates were supplied in reverse order; the elapsed interval is
                shown as a positive duration.
              </p>
            )}
          </div>
          {[
            ["Total days", result.totalDays.toLocaleString()],
            [
              "Total weeks",
              `${new Intl.NumberFormat(undefined, {
                maximumFractionDigits: 2,
              }).format(result.totalWeeks)} weeks`,
            ],
            ["Completed calendar months", result.totalMonths.toLocaleString()],
            ["Completed calendar years", result.totalYears.toLocaleString()],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
            >
              <ResultLabel>{label}</ResultLabel>
              <p className="mt-2 text-lg font-semibold text-zinc-100">{value}</p>
            </div>
          ))}
        </section>
      )}
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {copyStatus}
      </p>
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Exclusive counting measures days between dates (same-day is 0);
        inclusive counting adds both selected endpoints (same-day is 1).
        Weeks include partial weeks. Months and years are completed calendar
        intervals from the earlier date; inclusive mode changes only days and
        weeks. Leap days are handled using the Gregorian calendar.
      </p>
    </ToolCard>
  );
}

const commonTimeZones = [
  "UTC",
  "America/Los_Angeles",
  "America/New_York",
  "America/Toronto",
  "America/Sao_Paulo",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Europe/London",
  "Europe/Paris",
];

export function TimeZoneConverter() {
  const [dateTime, setDateTime] = useState("");
  const [sourceZone, setSourceZone] = useState("America/New_York");
  const [destinationZone, setDestinationZone] = useState("Europe/London");
  const [timeZones, setTimeZones] = useState(commonTimeZones);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    setTimeZones(getTimeZoneOptions());
  }, []);
  const timeZoneOptions = timeZones.map((zone) => ({
    value: zone,
    label: zone.replaceAll("_", " "),
  }));

  const conversion = useMemo(() => {
    if (!dateTime) return null;
    const local = parseLocalDateTime(dateTime);
    if (!local) return { error: "Enter a valid local date and time." };
    try {
      const resolved = resolveLocalDateTime(local, sourceZone);
      return {
        source: formatInTimeZone(resolved.instant, sourceZone),
        destination: formatInTimeZone(resolved.instant, destinationZone),
        ambiguous: resolved.ambiguous,
        error: "",
      };
    } catch (cause) {
      return {
        error:
          cause instanceof Error
            ? cause.message
            : "Could not convert this local time.",
      };
    }
  }, [dateTime, destinationZone, sourceZone]);

  async function copyResult() {
    if (!conversion || !("destination" in conversion)) return;
    try {
      await navigator.clipboard.writeText(
        `Source: ${conversion.source}\nConverted: ${conversion.destination}`,
      );
      setCopyStatus("Conversion copied to clipboard.");
    } catch {
      setCopyStatus("Clipboard access is unavailable. Select and copy the result manually.");
    }
  }

  function clear() {
    setDateTime("");
    setSourceZone("America/New_York");
    setDestinationZone("Europe/London");
    setCopyStatus("");
  }

  return (
    <ToolCard>
      <ToolField
        label="Date and time in source zone"
        type="datetime-local"
        value={dateTime}
        onChange={(event) => {
          setDateTime(event.currentTarget.value);
          setCopyStatus("");
        }}
      />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <SelectField
          id="timezone-source"
          label="Source time zone"
          value={sourceZone}
          onChange={(value) => {
            setSourceZone(value);
            setCopyStatus("");
          }}
          options={timeZoneOptions}
        />
        <SelectField
          id="timezone-destination"
          label="Destination time zone"
          value={destinationZone}
          onChange={(value) => {
            setDestinationZone(value);
            setCopyStatus("");
          }}
          options={timeZoneOptions}
        />
      </div>
      {conversion && "error" in conversion && conversion.error ? (
        <ToolError>{conversion.error}</ToolError>
      ) : conversion && "destination" in conversion ? (
        <section
          className="mt-5 space-y-3"
          aria-label="Time zone conversion result"
          aria-live="polite"
        >
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <ResultLabel>Source time</ResultLabel>
            <p className="mt-2 text-base font-semibold text-zinc-100">
              {conversion.source}
            </p>
          </div>
          <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-4">
            <ResultLabel>Converted time</ResultLabel>
            <p className="mt-2 text-lg font-semibold text-white">
              {conversion.destination}
            </p>
          </div>
          {conversion.ambiguous && (
            <p className="rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-4 py-3 text-sm text-amber-100">
              This local time occurs twice when daylight saving time ends. The
              earlier occurrence was selected.
            </p>
          )}
        </section>
      ) : (
        <p className="mt-5 text-sm text-zinc-500">
          Choose a date, time and both time zones to see the conversion.
        </p>
      )}
      <div className="mt-4">
        <div className="flex flex-wrap gap-3">
          <ToolButton variant="secondary" onClick={clear}>
            <RotateCcw aria-hidden="true" size={15} />
            Clear
          </ToolButton>
          <ToolButton
            variant="secondary"
            onClick={copyResult}
            disabled={!conversion || !("destination" in conversion)}
          >
            <Clipboard aria-hidden="true" size={15} />
            Copy conversion
          </ToolButton>
        </div>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {copyStatus}
      </p>
      <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
        <p className="text-xs font-semibold text-zinc-300">Example</p>
        <p className="mt-1 text-xs leading-5 text-zinc-500">
          9:00 AM in New York is 2:00 PM in London on January 15 and July 15,
          2026. Offsets can differ around seasonal clock changes.
        </p>
      </div>
      <p className="mt-4 text-xs leading-5 text-zinc-500">
        Uses the browser&apos;s IANA time-zone database. Spring-forward times
        that do not exist are rejected; repeated fall-back times use the
        earlier occurrence and are clearly identified.
      </p>
    </ToolCard>
  );
}

export function CountdownTimer() {
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const deadlineRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const isPaused = !running && remainingSeconds !== null && remainingSeconds > 0;
  const locked = running || isPaused;

  const prepareAudio = useCallback(() => {
    if (!soundEnabled || audioContextRef.current) return;
    if (typeof window.AudioContext !== "function") {
      setStatus("Audio is not supported in this browser; completion is shown on screen.");
      return;
    }
    try {
      audioContextRef.current = new window.AudioContext();
      void audioContextRef.current.resume().catch(() => {
        setStatus("The browser may block the completion sound.");
      });
    } catch {
      setStatus("The browser may block the completion sound.");
    }
  }, [soundEnabled]);

  const finish = useCallback(async () => {
    const messages = ["Time is up!"];
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      try {
        new Notification("Countdown complete", {
          body: "Your timer has finished.",
        });
      } catch {
        messages.push("Browser notification was unavailable.");
      }
    }
    if (soundEnabled) {
      const audio = audioContextRef.current;
      if (!audio) {
        messages.push("Completion sound was unavailable.");
      } else {
        try {
          await audio.resume();
          const oscillator = audio.createOscillator();
          const gain = audio.createGain();
          oscillator.frequency.value = 880;
          gain.gain.value = 0.15;
          oscillator.connect(gain);
          gain.connect(audio.destination);
          oscillator.start();
          oscillator.stop(audio.currentTime + 0.45);
        } catch {
          messages.push("The browser blocked the completion sound.");
        }
      }
    }
    setStatus(messages.join(" "));
  }, [soundEnabled]);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const deadline = deadlineRef.current;
      if (deadline === null) return;
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemainingSeconds(remaining);
      if (remaining === 0) {
        deadlineRef.current = null;
        setRunning(false);
        void finish();
      }
    };
    tick();
    const interval = window.setInterval(tick, 200);
    return () => window.clearInterval(interval);
  }, [finish, running]);

  useEffect(
    () => () => {
      if (audioContextRef.current) void audioContextRef.current.close();
    },
    [],
  );

  function startFor(duration: number) {
    prepareAudio();
    deadlineRef.current = Date.now() + duration * 1000;
    setRemainingSeconds(duration);
    setRunning(true);
    setError("");
    setStatus("Countdown started.");
  }

  function start() {
    const h = hours.trim() ? Number(hours) : 0;
    const m = minutes.trim() ? Number(minutes) : 0;
    const s = seconds.trim() ? Number(seconds) : 0;
    if (
      !Number.isInteger(h) ||
      !Number.isInteger(m) ||
      !Number.isInteger(s) ||
      h < 0 ||
      h > 9999 ||
      m < 0 ||
      m > 59 ||
      s < 0 ||
      s > 59
    ) {
      setError("Use whole hours from 0 to 9999 and whole minutes/seconds from 0 to 59.");
      return;
    }
    const duration = h * 3600 + m * 60 + s;
    if (duration < 1) {
      setError("Set a duration of at least one second.");
      return;
    }
    startFor(duration);
  }

  function pause() {
    if (deadlineRef.current === null) return;
    const remaining = Math.max(
      0,
      Math.ceil((deadlineRef.current - Date.now()) / 1000),
    );
    deadlineRef.current = null;
    setRemainingSeconds(remaining);
    setRunning(false);
    if (remaining === 0) {
      void finish();
      return;
    }
    setStatus("Countdown paused.");
  }

  function resume() {
    if (remainingSeconds === null || remainingSeconds < 1) return;
    startFor(remainingSeconds);
  }

  function reset() {
    deadlineRef.current = null;
    setRunning(false);
    setRemainingSeconds(null);
    setHours("");
    setMinutes("");
    setSeconds("");
    setError("");
    setStatus("");
    setCopyStatus("");
  }

  async function copyTime() {
    try {
      await navigator.clipboard.writeText(formatDuration(displayedSeconds));
      setCopyStatus("Timer value copied to clipboard.");
    } catch {
      setCopyStatus("Clipboard access is unavailable. Select and copy the timer value manually.");
    }
  }

  async function requestNotifications() {
    if (typeof Notification === "undefined") {
      setStatus("Notifications are not supported in this browser.");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setStatus(
        permission === "granted"
          ? "Completion notifications enabled."
          : "Notification permission was not granted; the on-screen timer will still notify you.",
      );
    } catch {
      setStatus("Could not request notification permission.");
    }
  }

  const previewDuration =
    (Number(hours) || 0) * 3600 +
    (Number(minutes) || 0) * 60 +
    (Number(seconds) || 0);
  const displayedSeconds = remainingSeconds ?? previewDuration;

  return (
    <ToolCard>
      <div className="rounded-2xl border border-violet-400/20 bg-violet-400/[0.06] p-6 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-violet-200">
          {running ? "Time remaining" : isPaused ? "Paused" : "Countdown"}
        </p>
        <p
          role="timer"
          aria-label={`Time remaining ${formatDuration(displayedSeconds)}`}
          className="mt-2 font-mono text-5xl font-semibold tracking-tight text-white sm:text-6xl"
        >
          {formatDuration(displayedSeconds)}
        </p>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        <ToolField
          label="Hours"
          type="number"
          min={0}
          max={9999}
          step={1}
          value={hours}
          disabled={locked}
          onChange={(event) => {
            setHours(event.currentTarget.value);
            setCopyStatus("");
          }}
          placeholder="0"
        />
        <ToolField
          label="Minutes"
          type="number"
          min={0}
          max={59}
          step={1}
          value={minutes}
          disabled={locked}
          onChange={(event) => {
            setMinutes(event.currentTarget.value);
            setCopyStatus("");
          }}
          placeholder="0"
        />
        <ToolField
          label="Seconds"
          type="number"
          min={0}
          max={59}
          step={1}
          value={seconds}
          disabled={locked}
          onChange={(event) => {
            setSeconds(event.currentTarget.value);
            setCopyStatus("");
          }}
          placeholder="0"
        />
      </div>
      <label className="mt-4 inline-flex min-h-11 items-center gap-2.5 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={soundEnabled}
          disabled={running}
          onChange={(event) => setSoundEnabled(event.currentTarget.checked)}
          className="h-4 w-4 rounded border-white/20 bg-[#111113] accent-violet-400"
        />
        Play a sound when the timer ends
      </label>
      <ToolError>{error}</ToolError>
      <div className="mt-4 flex flex-wrap gap-3">
        {!running && !isPaused && (
          <ToolButton onClick={start}>
            <Play aria-hidden="true" size={15} />
            Start
          </ToolButton>
        )}
        {running && (
          <ToolButton onClick={pause}>
            <Pause aria-hidden="true" size={15} />
            Pause
          </ToolButton>
        )}
        {isPaused && (
          <ToolButton onClick={resume}>
            <Play aria-hidden="true" size={15} />
            Resume
          </ToolButton>
        )}
        <ToolButton variant="secondary" onClick={reset}>
          <RotateCcw aria-hidden="true" size={15} />
          Reset
        </ToolButton>
        <ToolButton
          variant="secondary"
          onClick={copyTime}
          disabled={displayedSeconds < 1}
        >
          <Clipboard aria-hidden="true" size={15} />
          Copy time
        </ToolButton>
        <ToolButton variant="secondary" onClick={requestNotifications}>
          <Bell aria-hidden="true" size={15} />
          Enable notifications
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-zinc-300">
        {status}
      </p>
      <p role="status" aria-live="polite" className="min-h-5 text-xs text-zinc-400">
        {copyStatus}
      </p>
      <p className="mt-3 text-xs leading-5 text-zinc-500">
        The countdown uses the system clock, so it stays accurate if browser
        updates are delayed in a background tab. Sound and notifications depend
        on browser support and permissions; the completion message remains on
        screen.
      </p>
    </ToolCard>
  );
}
