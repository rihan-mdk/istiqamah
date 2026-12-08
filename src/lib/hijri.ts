export function getTodayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDateKeyOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getTodayKey(d);
}

export function formatGregorianShort(date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function formatHijriShort(date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
    }).format(date);
    return formatted;
  } catch {
    return "";
  }
}

export function getHeaderDateLabel(showHijri: boolean, date = new Date()): string {
  const greg = formatGregorianShort(date);
  if (!showHijri) return greg;
  const hijri = formatHijriShort(date);
  return hijri ? `${hijri} · ${greg}` : greg;
}

export function getWeekdayInitial(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("en-US", { weekday: "narrow" }).format(date);
}

export function formatShortLabel(dateKey: string): string {
  const today = getTodayKey();
  const yesterday = getDateKeyOffset(-1);
  if (dateKey === today) return "Today";
  if (dateKey === yesterday) return "Yesterday";
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}
