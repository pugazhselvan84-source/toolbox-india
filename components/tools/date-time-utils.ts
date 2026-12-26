export type CalendarDate = { year: number; month: number; day: number };
export type LocalDateTime = CalendarDate & { hour: number; minute: number };

const DAY_MILLISECONDS = 86_400_000;

export function daysInMonth(year: number, month: number): number {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month, 0);
  return date.getUTCDate();
}

export function parseCalendarDate(value: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
  return date.year >= 1 &&
    date.month >= 1 &&
    date.month <= 12 &&
    date.day >= 1 &&
    date.day <= daysInMonth(date.year, date.month)
    ? date
    : null;
}

export function calendarDayNumber(date: CalendarDate): number {
  const utcDate = new Date(0);
  utcDate.setUTCHours(0, 0, 0, 0);
  utcDate.setUTCFullYear(date.year, date.month - 1, date.day);
  return utcDate.getTime() / DAY_MILLISECONDS;
}

function addCalendarMonths(date: CalendarDate, monthCount: number): CalendarDate {
  const monthIndex = date.month - 1 + monthCount;
  const year = date.year + Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12 + 1;
  return {
    year,
    month,
    day: Math.min(date.day, daysInMonth(year, month)),
  };
}

export function completedCalendarMonths(
  start: CalendarDate,
  end: CalendarDate,
): number {
  let months = (end.year - start.year) * 12 + end.month - start.month;
  if (calendarDayNumber(addCalendarMonths(start, months)) > calendarDayNumber(end)) {
    months -= 1;
  }
  return months;
}

export function calculateDateDifference(
  first: CalendarDate,
  second: CalendarDate,
  inclusive: boolean,
) {
  const reversed = calendarDayNumber(first) > calendarDayNumber(second);
  const start = reversed ? second : first;
  const end = reversed ? first : second;
  const elapsedDays = calendarDayNumber(end) - calendarDayNumber(start);
  const totalDays = elapsedDays + (inclusive ? 1 : 0);
  const totalMonths = completedCalendarMonths(start, end);
  return {
    start,
    end,
    reversed,
    totalDays,
    totalWeeks: totalDays / 7,
    totalMonths,
    totalYears: Math.floor(totalMonths / 12),
  };
}

export function parseLocalDateTime(value: string): LocalDateTime | null {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const date = parseCalendarDate(`${match[1]}-${match[2]}-${match[3]}`);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  if (!date || hour > 23 || minute > 59) return null;
  return { ...date, hour, minute };
}

function civilTimeAsUtc(value: LocalDateTime): number {
  const date = new Date(0);
  date.setUTCHours(value.hour, value.minute, 0, 0);
  date.setUTCFullYear(value.year, value.month - 1, value.day);
  return date.getTime();
}

function createZonedFormatter(timeZone: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

function getZonedParts(
  instant: number,
  formatter: Intl.DateTimeFormat,
): LocalDateTime {
  const parts = formatter.formatToParts(new Date(instant));
  const readPart = (type: string) => {
    const value = parts.find((part) => part.type === type)?.value;
    if (!value) throw new Error(`Time zone data is missing the ${type} field.`);
    return Number(value);
  };
  const year = readPart("year");
  const month = readPart("month");
  const day = readPart("day");
  const hour = readPart("hour");
  const minute = readPart("minute");
  if (![year, month, day, hour, minute].every(Number.isFinite)) {
    throw new Error("The browser returned invalid time zone data.");
  }

  return {
    year,
    month,
    day,
    hour: hour === 24 ? 0 : hour,
    minute,
  };
}

function sameLocalDateTime(first: LocalDateTime, second: LocalDateTime): boolean {
  return (
    first.year === second.year &&
    first.month === second.month &&
    first.day === second.day &&
    first.hour === second.hour &&
    first.minute === second.minute
  );
}

export function resolveLocalDateTime(
  local: LocalDateTime,
  timeZone: string,
): { instant: number; ambiguous: boolean } {
  const formatter = createZonedFormatter(timeZone);
  const wallClock = civilTimeAsUtc(local);
  const offsets = new Set<number>();

  for (let hours = -48; hours <= 48; hours += 6) {
    const sample = wallClock + hours * 3_600_000;
    const zonedParts = getZonedParts(sample, formatter);
    offsets.add((civilTimeAsUtc(zonedParts) - sample) / 60_000);
  }

  const instants = Array.from(offsets)
    .map((offset) => wallClock - offset * 60_000)
    .filter((instant) =>
      sameLocalDateTime(getZonedParts(instant, formatter), local),
    )
    .sort((first, second) => first - second);

  if (instants.length === 0) {
    throw new Error(
      "That local time does not exist because the clocks move forward for daylight saving time.",
    );
  }

  return { instant: instants[0], ambiguous: instants.length > 1 };
}

export function formatInTimeZone(instant: number, timeZone: string): string {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "long",
  }).format(new Date(instant));
}

export function getTimeZoneOptions(): string[] {
  const fallback = [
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
  const supported =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : [];
  return Array.from(new Set([...fallback, ...supported])).sort((a, b) =>
    a.localeCompare(b),
  );
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return [hours, minutes, remainingSeconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}
