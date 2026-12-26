"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  ToolButton,
  ToolCard,
  ToolField,
} from "@/components/tools/tool-ui";

type Mode = "of" | "is" | "change";

const numberFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 6,
});

export function PercentageCalculator() {
  const [mode, setMode] = useState<Mode>("of");
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");

  const result = useMemo(() => {
    if (!first.trim() || !second.trim()) return null;
    const x = Number(first);
    const y = Number(second);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return { error: "Enter valid numbers in both fields." };
    }
    if ((mode === "is" || mode === "change") && y === 0) {
      return {
        error:
          mode === "is"
            ? "The total cannot be zero when finding a percentage."
            : "The starting value cannot be zero when calculating percentage change.",
      };
    }
    if (mode === "of") {
      return { label: `${numberFormat.format(x)}% of ${numberFormat.format(y)}`, value: (x / 100) * y };
    }
    if (mode === "is") {
      return {
        label: `${numberFormat.format(x)} is what percentage of ${numberFormat.format(y)}?`,
        value: (x / y) * 100,
        suffix: "%",
      };
    }
    const change = ((y - x) / Math.abs(x)) * 100;
    const direction = y === x ? "No change" : y > x ? "Increase" : "Decrease";
    return {
      label: `${direction} from ${numberFormat.format(x)} to ${numberFormat.format(y)}`,
      value: Math.abs(change),
      suffix: "%",
    };
  }, [first, mode, second]);

  function reset() {
    setFirst("");
    setSecond("");
    setMode("of");
  }

  const firstLabel =
    mode === "of" ? "Percentage (X)" : mode === "is" ? "Value (X)" : "Starting value";
  const secondLabel =
    mode === "of" ? "Number (Y)" : mode === "is" ? "Total (Y)" : "Final value";

  return (
    <ToolCard>
      <label htmlFor="percentage-mode" className="mb-2 block text-sm font-medium text-zinc-200">
        Calculation
      </label>
      <select
        id="percentage-mode"
        value={mode}
        onChange={(event) => setMode(event.target.value as Mode)}
        className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
      >
        <option value="of">What is X% of Y?</option>
        <option value="is">X is what percentage of Y?</option>
        <option value="change">Percentage increase or decrease</option>
      </select>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ToolField
          label={firstLabel}
          type="number"
          step="any"
          inputMode="decimal"
          placeholder="Enter a number"
          value={first}
          onChange={(event) => setFirst(event.target.value)}
        />
        <ToolField
          label={secondLabel}
          type="number"
          step="any"
          inputMode="decimal"
          placeholder="Enter a number"
          value={second}
          onChange={(event) => setSecond(event.target.value)}
        />
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton variant="secondary" onClick={reset}>
          <RotateCcw aria-hidden="true" size={15} />
          Reset
        </ToolButton>
      </div>
      <div className="mt-5 min-h-24" aria-live="polite">
        {result && "error" in result ? (
          <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-sm text-rose-200">
            {result.error}
          </p>
        ) : result && "value" in result ? (
          <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-4">
            <p className="text-xs font-medium text-zinc-500">Result</p>
            <p className="mt-1 text-sm text-zinc-300">{result.label}</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {numberFormat.format(result.value)}
              {"suffix" in result ? result.suffix : ""}
            </p>
          </div>
        ) : (
          <p className="pt-2 text-sm text-zinc-500">
            Enter both values to see your result instantly.
          </p>
        )}
      </div>
      <p className="mt-2 text-xs leading-5 text-zinc-500">
        For percentage change, values are measured relative to the starting
        value. The starting value must not be zero.
      </p>
    </ToolCard>
  );
}
