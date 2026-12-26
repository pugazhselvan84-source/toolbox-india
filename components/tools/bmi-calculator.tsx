"use client";

import { useState, type FormEvent } from "react";
import { Activity, RotateCcw } from "lucide-react";
import {
  ResultLabel,
  ToolButton,
  ToolCard,
  ToolError,
  ToolField,
} from "@/components/tools/tool-ui";

type BmiResult = { value: number; category: string; color: string };

function getCategory(bmi: number): Pick<BmiResult, "category" | "color"> {
  if (bmi < 18.5) return { category: "Underweight", color: "text-sky-300" };
  if (bmi < 25) return { category: "Normal weight", color: "text-emerald-300" };
  if (bmi < 30) return { category: "Overweight", color: "text-amber-300" };
  return { category: "Obesity", color: "text-rose-300" };
}

export function BmiCalculator() {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [result, setResult] = useState<BmiResult | null>(null);
  const [error, setError] = useState("");

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const weightKg = Number(weight);
    const heightCm = Number(height);
    if (
      !weight.trim() ||
      !height.trim() ||
      !Number.isFinite(weightKg) ||
      !Number.isFinite(heightCm) ||
      weightKg <= 0 ||
      heightCm <= 0
    ) {
      setError("Enter a valid weight and height greater than zero.");
      setResult(null);
      return;
    }
    const bmi = weightKg / (heightCm / 100) ** 2;
    if (!Number.isFinite(bmi)) {
      setError("Those values are outside the supported range. Please check them.");
      setResult(null);
      return;
    }
    setError("");
    setResult({ value: bmi, ...getCategory(bmi) });
  }

  function reset() {
    setWeight("");
    setHeight("");
    setResult(null);
    setError("");
  }

  return (
    <ToolCard>
      <form onSubmit={calculate}>
        <div className="grid gap-4 sm:grid-cols-2">
          <ToolField
            label="Weight (kg)"
            type="number"
            step="any"
            inputMode="decimal"
            placeholder="e.g. 68"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
          />
          <ToolField
            label="Height (cm)"
            type="number"
            step="any"
            inputMode="decimal"
            placeholder="e.g. 172"
            value={height}
            onChange={(event) => setHeight(event.target.value)}
          />
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <ToolButton type="submit">
            <Activity aria-hidden="true" size={16} />
            Calculate BMI
          </ToolButton>
          <ToolButton variant="secondary" onClick={reset}>
            <RotateCcw aria-hidden="true" size={15} />
            Reset
          </ToolButton>
        </div>
      </form>
      <ToolError>{error}</ToolError>
      {result && (
        <div
          className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.02] p-5"
          aria-live="polite"
        >
          <ResultLabel>Your BMI</ResultLabel>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl font-semibold text-white">
              {result.value.toFixed(1)}
            </span>
            <span className={`text-sm font-semibold ${result.color}`}>
              {result.category}
            </span>
          </div>
          <div className="mt-5">
            <div
              role="img"
              aria-label={`BMI ${result.value.toFixed(1)}: ${result.category}`}
              className="relative h-2 rounded-full"
              style={{
                background:
                  "linear-gradient(to right, #38bdf8 0%, #38bdf8 46.25%, #34d399 46.25%, #34d399 62.5%, #fbbf24 62.5%, #fbbf24 75%, #fb7185 75%, #fb7185 100%)",
              }}
            >
              <span
                className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#18181b] shadow"
                style={{ left: `${Math.min((result.value / 40) * 100, 100)}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-zinc-500">
              <span>Underweight</span>
              <span>Normal</span>
              <span>Overweight</span>
              <span>Obesity</span>
            </div>
          </div>
          <p className="mt-5 border-t border-white/[0.07] pt-4 text-xs leading-5 text-zinc-400">
            BMI is a screening measure based on height and weight, not a medical
            diagnosis. It does not assess body composition or individual health.
          </p>
        </div>
      )}
      <p className="mt-6 text-xs leading-5 text-zinc-500">
        Enter your weight in kilograms and height in centimetres. Standard adult
        BMI categories are used.
      </p>
    </ToolCard>
  );
}
