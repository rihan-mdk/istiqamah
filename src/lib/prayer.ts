import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  Madhab,
  PrayerTimes,
} from "adhan";
import type {
  CalculationMethodKey,
  LocationSettings,
  MadhabKey,
  PrayerAdjustments,
  PrayerName,
} from "@/types/istiqamah";

export const CALCULATION_METHOD_LABELS: Record<CalculationMethodKey, string> = {
  MuslimWorldLeague: "Muslim World League",
  NorthAmerica: "ISNA (North America)",
  Egyptian: "Egyptian General Authority",
  UmmAlQura: "Umm al-Qura University, Makkah",
  Karachi: "University of Islamic Sciences, Karachi",
  MoonsightingCommittee: "Moonsighting Committee",
  Singapore: "MUIS (Singapore)",
  Dubai: "Dubai",
  Qatar: "Qatar",
  Kuwait: "Kuwait",
  Tehran: "Institute of Geophysics, Tehran",
  Turkey: "Diyanet (Turkey)",
};

export const PRESET_LOCATIONS: LocationSettings[] = [
  { city: "London", country: "United Kingdom", latitude: 51.5074, longitude: -0.1278 },
  { city: "Makkah", country: "Saudi Arabia", latitude: 21.4225, longitude: 39.8262 },
  { city: "Madinah", country: "Saudi Arabia", latitude: 24.4672, longitude: 39.6111 },
  { city: "New York", country: "United States", latitude: 40.7128, longitude: -74.006 },
  { city: "Toronto", country: "Canada", latitude: 43.6532, longitude: -79.3832 },
  { city: "Dubai", country: "UAE", latitude: 25.2048, longitude: 55.2708 },
  { city: "Istanbul", country: "Turkey", latitude: 41.0082, longitude: 28.9784 },
  { city: "Kuala Lumpur", country: "Malaysia", latitude: 3.139, longitude: 101.6869 },
  { city: "Jakarta", country: "Indonesia", latitude: -6.2088, longitude: 106.8456 },
  { city: "Cairo", country: "Egypt", latitude: 30.0444, longitude: 31.2357 },
  { city: "Kochi", country: "India", latitude: 9.9312, longitude: 76.2673 },
  { city: "Sydney", country: "Australia", latitude: -33.8688, longitude: 151.2093 },
];

function getMethodParams(method: CalculationMethodKey, madhab: MadhabKey, adjustments: PrayerAdjustments): CalculationParameters {
  const params = CalculationMethod[method]();
  params.madhab = madhab === "Hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  params.adjustments = {
    fajr: adjustments.fajr,
    sunrise: 0,
    dhuhr: adjustments.dhuhr,
    asr: adjustments.asr,
    maghrib: adjustments.maghrib,
    isha: adjustments.isha,
  };
  return params;
}

export interface ComputedPrayerItem {
  name: PrayerName;
  time: Date;
  formattedTime: string;
  azanTime: Date;
  formattedAzanTime: string;
  isNext: boolean;
  isPassed: boolean;
  isCustom: boolean;
  isCustomAzan: boolean;
}

export interface ComputedPrayerSchedule {
  prayers: ComputedPrayerItem[];
  nextPrayerName: PrayerName;
  nextPrayerTime: Date;
  nextPrayerFormatted: string;
  countdown: string;
}

function parseTimeOnDate(baseDate: Date, hhmm: string): Date | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  const d = new Date(baseDate);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

export function formatTime24(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, "0")).join(":");
}

export function computePrayerSchedule(
  location: LocationSettings,
  method: CalculationMethodKey,
  madhab: MadhabKey,
  adjustments: PrayerAdjustments,
  now = new Date(),
  customPrayerTimes?: Partial<Record<PrayerName, string>>,
  customAzanTimes?: Partial<Record<PrayerName, string>>
): ComputedPrayerSchedule {
  const coords = new Coordinates(location.latitude, location.longitude);
  const params = getMethodParams(method, madhab, adjustments);
  const times = new PrayerTimes(coords, now, params);

  const baseOrdered: { name: PrayerName; time: Date }[] = [
    { name: "Fajr", time: times.fajr },
    { name: "Dhuhr", time: times.dhuhr },
    { name: "Asr", time: times.asr },
    { name: "Maghrib", time: times.maghrib },
    { name: "Isha", time: times.isha },
  ];

  const ordered = baseOrdered.map((item) => {
    const customStr = customPrayerTimes?.[item.name];
    const customDate = customStr ? parseTimeOnDate(now, customStr) : null;
    const customAzanStr = customAzanTimes?.[item.name];
    const customAzanDate = customAzanStr ? parseTimeOnDate(now, customAzanStr) : null;
    return {
      name: item.name,
      time: customDate ?? item.time,
      azanTime: customAzanDate ?? item.time,
      isCustom: Boolean(customDate),
      isCustomAzan: Boolean(customAzanDate),
    };
  });

  const upcomingToday = ordered.find((item) => item.time.getTime() > now.getTime());

  let nextPrayerName: PrayerName;
  let nextPrayerTime: Date;

  if (upcomingToday) {
    nextPrayerName = upcomingToday.name;
    nextPrayerTime = upcomingToday.time;
  } else {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = new PrayerTimes(coords, tomorrow, params);
    const customFajr = customPrayerTimes?.Fajr
      ? parseTimeOnDate(tomorrow, customPrayerTimes.Fajr)
      : null;
    nextPrayerName = "Fajr";
    nextPrayerTime = customFajr ?? tomorrowTimes.fajr;
  }

  const prayers: ComputedPrayerItem[] = ordered.map((item) => ({
    name: item.name,
    time: item.time,
    formattedTime: formatTime24(item.time),
    azanTime: item.azanTime,
    formattedAzanTime: formatTime24(item.azanTime),
    isNext: item.name === nextPrayerName && item.time.getTime() > now.getTime(),
    isPassed: item.time.getTime() <= now.getTime(),
    isCustom: item.isCustom,
    isCustomAzan: item.isCustomAzan,
  }));

  return {
    prayers,
    nextPrayerName,
    nextPrayerTime,
    nextPrayerFormatted: formatTime24(nextPrayerTime),
    countdown: formatCountdown(nextPrayerTime.getTime() - now.getTime()),
  };
}
