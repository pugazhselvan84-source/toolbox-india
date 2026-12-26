"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, RotateCcw } from "lucide-react";
import {
  ResultLabel,
  ToolButton,
  ToolCard,
  ToolError,
  ToolField,
} from "@/components/tools/tool-ui";

type DateParts = { year: number; month: number; day: number };

type AgeResult = {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  nextBirthdayDays: number;
};

function daysInMonth(year: number, month: number): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month, 0);
  return date.getUTCDate();
}

function addMonths(date: DateParts, monthCount: number): DateParts {
  const targetMonthIndex = date.month - 1 + monthCount;
  const year = date.year + Math.floor(targetMonthIndex / 12);
  const month = ((targetMonthIndex % 12) + 12) % 12 + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

function dayNumber(date: DateParts): number {
  const utcDate = new Date(0);
  utcDate.setUTCFullYear(date.year, date.month - 1, date.day);
  return utcDate.getTime() / 86_400_000;
}

function parseDate(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  return date.year >= 1 &&
    date.month >= 1 &&
    date.month <= 12 &&
    date.day >= 1 &&
    date.day <= daysInMonth(date.year, date.month)
    ? date
    : null;
}

function getAge(birthDate: DateParts, today: DateParts): AgeResult {
  const totalDays = dayNumber(today) - dayNumber(birthDate);
  let totalMonths =
    (today.year - birthDate.year) * 12 + today.month - birthDate.month;
  if (dayNumber(addMonths(birthDate, totalMonths)) > dayNumber(today)) {
    totalMonths -= 1;
  }

  const elapsedAtLastMonth = addMonths(birthDate, totalMonths);
  const birthdayThisYear = addMonths(
    birthDate,
    (today.year - birthDate.year) * 12,
  );
  const nextBirthday =
    dayNumber(birthdayThisYear) >= dayNumber(today)
      ? birthdayThisYear
      : addMonths(birthDate, (today.year - birthDate.year + 1) * 12);

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days: dayNumber(today) - dayNumber(elapsedAtLastMonth),
    totalMonths,
    totalWeeks: Math.floor(totalDays / 7),
    totalDays,
    nextBirthdayDays: dayNumber(nextBirthday) - dayNumber(today),
  };
}

function localToday(): DateParts {
  const today = new Date();
  return {
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    day: today.getDate(),
  };
}

export function AgeCalculator() {
  const [birthDate, setBirthDate] = useState("");
  const [result, setResult] = useState<AgeResult | null>(null);
  const [error, setError] = useState("");

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseDate(birthDate);
    if (!parsed) {
      setError("Enter a valid date of birth.");
      setResult(null);
      return;
    }
    const today = localToday();
    if (dayNumber(parsed) > dayNumber(today)) {
      setError("Date of birth cannot be in the future.");
      setResult(null);
      return;
    }
    setError("");
    setResult(getAge(parsed, today));
  }

  function reset() {
    setBirthDate("");
    setResult(null);
    setError("");
  }

  return (
    <ToolCard>
      <form onSubmit={calculate}>
        <ToolField
          label="Date of birth"
          type="date"
          value={birthDate}
          onChange={(event) => setBirthDate(event.target.value)}
        />
        <p className="mt-2 text-xs text-zinc-500">
          For February 29 birthdays, February 28 is used in non-leap years.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ToolButton type="submit">
            <CalendarDays aria-hidden="true" size={16} />
            Calculate age
          </ToolButton>
          <ToolButton variant="secondary" onClick={reset}>
            <RotateCcw aria-hidden="true" size={15} />
            Reset
          </ToolButton>
        </div>
      </form>
      <ToolError>{error}</ToolError>
      {result && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2" aria-live="polite">
          <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-4 sm:col-span-2">
            <ResultLabel>Your age</ResultLabel>
            <p className="mt-2 text-2xl font-semibold text-white">
              {result.years} years, {result.months} months, {result.days} days
            </p>
          </div>
          {[
            ["Total months", result.totalMonths.toLocaleString()],
            ["Total weeks", result.totalWeeks.toLocaleString()],
            ["Total days", result.totalDays.toLocaleString()],
            ["Next birthday", `${result.nextBirthdayDays} days`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <ResultLabel>{label}</ResultLabel>
              <p className="mt-2 text-lg font-semibold text-zinc-100">{value}</p>
            </div>
          ))}
        </div>
      )}
      <p className="mt-6 text-xs leading-5 text-zinc-500">
        Enter your date of birth and choose Calculate. Your date is used only in
        this browser.
      </p>
    </ToolCard>
  );
}
