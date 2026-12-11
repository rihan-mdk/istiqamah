export type PrayerName = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export type CalculationMethodKey =
  | "MuslimWorldLeague"
  | "NorthAmerica"
  | "Egyptian"
  | "UmmAlQura"
  | "Karachi"
  | "MoonsightingCommittee"
  | "Singapore"
  | "Dubai"
  | "Qatar"
  | "Kuwait"
  | "Tehran"
  | "Turkey";

export type MadhabKey = "Shafi" | "Hanafi";

export interface LocationSettings {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface PrayerAdjustments {
  fajr: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export type ReminderId =
  | "azan"
  | "salah"
  | "pre_salah"
  | "quran"
  | "morning_adhkar"
  | "evening_adhkar"
  | "personal_goal";

export interface ReminderSetting {
  id: ReminderId;
  label: string;
  description: string;
  enabled: boolean;
  time: string; // HH:mm, or "" for dynamic prayer times
  preMinutes?: number;
}

export interface DailyPrayerLog {
  date: string; // YYYY-MM-DD
  completed: Record<PrayerName, boolean>;
}

export interface QuranHistoryEntry {
  date: string; // YYYY-MM-DD
  surahNumber: number;
  surahName: string;
  startAyah: number;
  endAyah: number;
  count: number;
}

export interface QuranProgressState {
  lastSurah: number;
  lastAyah: number;
  dailyGoalAyahs: number;
  todayReadAyahs: number;
  todayReadKeys?: string[];
  lastReadDate: string;
  history: QuranHistoryEntry[];
}

export interface DhikrPreset {
  id: string;
  transliteration: string;
  arabic: string;
  meaning: string;
  defaultTarget: number;
}

export interface DhikrHistoryEntry {
  date: string;
  count: number;
}

export interface DhikrState {
  selectedDhikrId: string;
  count: number;
  target: number;
  todayTotal: number;
  lastDate: string;
  history: DhikrHistoryEntry[];
}

export interface AdhkarItem {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  source: string;
  count: number;
}

export interface AdhkarProgressState {
  date: string;
  morning: Record<string, number>;
  evening: Record<string, number>;
}

export interface UserSettings {
  location: LocationSettings;
  calculationMethod: CalculationMethodKey;
  madhab: MadhabKey;
  adjustments: PrayerAdjustments;
  customPrayerTimes: Partial<Record<PrayerName, string>>;
  customAzanTimes: Partial<Record<PrayerName, string>>;
  showHijri: boolean;
  theme: "light" | "dark";
  dailyQuranGoal: number;
  dailyDhikrGoal: number;
  fridayKahfDone: boolean;
  reminders: ReminderSetting[];
  accountEmail: string | null;
}

export interface IstiqamahStore {
  settings: UserSettings;
  prayerLogs: Record<string, DailyPrayerLog>;
  quran: QuranProgressState;
  dhikr: DhikrState;
  adhkar: AdhkarProgressState;
}
