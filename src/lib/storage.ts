import { getTodayKey } from "@/lib/hijri";
import type {
  DailyPrayerLog,
  IstiqamahStore,
  PrayerName,
  UserSettings,
} from "@/types/istiqamah";

export const STORAGE_KEY = "istiqamah-store-v1";
export const THEME_KEY = "istiqamah-theme";

export function createEmptyPrayerLog(date: string): DailyPrayerLog {
  return {
    date,
    completed: {
      Fajr: false,
      Dhuhr: false,
      Asr: false,
      Maghrib: false,
      Isha: false,
    },
  };
}

export function getDefaultSettings(): UserSettings {
  return {
    location: {
      city: "London",
      country: "United Kingdom",
      latitude: 51.5074,
      longitude: -0.1278,
    },
    calculationMethod: "MuslimWorldLeague",
    madhab: "Shafi",
    adjustments: {
      fajr: 0,
      dhuhr: 0,
      asr: 0,
      maghrib: 0,
      isha: 0,
    },
    customPrayerTimes: {},
    customAzanTimes: {},
    showHijri: true,
    theme: "light",
    dailyQuranGoal: 20,
    dailyDhikrGoal: 100,
    fridayKahfDone: false,
    reminders: [
      {
        id: "azan",
        label: "Azan time notifications",
        description: "Notify at each daily Azan time.",
        enabled: false,
        time: "",
      },
      {
        id: "salah",
        label: "Prayer time notifications",
        description: "Notify at each daily Salah time.",
        enabled: false,
        time: "",
      },
      {
        id: "pre_salah",
        label: "Pre-prayer reminder",
        description: "Notify 15 minutes before each Salah.",
        enabled: false,
        time: "",
        preMinutes: 15,
      },
      {
        id: "quran",
        label: "Qur'an recitation",
        description: "Daily gentle reminder for Qur'an reading.",
        enabled: false,
        time: "07:30",
      },
      {
        id: "morning_adhkar",
        label: "Morning Adhkar",
        description: "Morning remembrance after Fajr.",
        enabled: false,
        time: "06:30",
      },
      {
        id: "evening_adhkar",
        label: "Evening Adhkar",
        description: "Evening remembrance after Asr.",
        enabled: false,
        time: "17:00",
      },
      {
        id: "personal_goal",
        label: "Personal goals check-in",
        description: "Evening reflection on daily Islamic habits.",
        enabled: false,
        time: "21:00",
      },
    ],
    accountEmail: null,
  };
}

export function getDefaultStore(): IstiqamahStore {
  const today = getTodayKey();
  return {
    settings: getDefaultSettings(),
    prayerLogs: {
      [today]: createEmptyPrayerLog(today),
    },
    quran: {
      lastSurah: 1,
      lastAyah: 1,
      dailyGoalAyahs: 20,
      todayReadAyahs: 0,
      todayReadKeys: [],
      lastReadDate: today,
      history: [],
    },
    dhikr: {
      selectedDhikrId: "subhanallah",
      count: 0,
      target: 33,
      todayTotal: 0,
      lastDate: today,
      history: [],
    },
    adhkar: {
      date: today,
      morning: {},
      evening: {},
    },
  };
}

export function normalizeStoreForToday(store: IstiqamahStore): IstiqamahStore {
  const today = getTodayKey();
  const next = { ...store };

  if (!next.prayerLogs[today]) {
    next.prayerLogs = {
      ...next.prayerLogs,
      [today]: createEmptyPrayerLog(today),
    };
  }

  if (next.quran.lastReadDate !== today) {
    next.quran = {
      ...next.quran,
      todayReadAyahs: 0,
      todayReadKeys: [],
      lastReadDate: today,
    };
  }

  if (next.dhikr.lastDate !== today) {
    next.dhikr = {
      ...next.dhikr,
      todayTotal: 0,
      lastDate: today,
    };
  }

  if (next.adhkar.date !== today) {
    next.adhkar = {
      date: today,
      morning: {},
      evening: {},
    };
  }

  return next;
}

export function loadStore(): IstiqamahStore {
  if (typeof window === "undefined") return getDefaultStore();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultStore();
    const parsed = JSON.parse(raw) as Partial<IstiqamahStore>;
    const defaults = getDefaultStore();
    const merged: IstiqamahStore = {
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
        location: {
          ...defaults.settings.location,
          ...(parsed.settings?.location ?? {}),
        },
        adjustments: {
          ...defaults.settings.adjustments,
          ...(parsed.settings?.adjustments ?? {}),
        },
        customPrayerTimes: {
          ...defaults.settings.customPrayerTimes,
          ...(parsed.settings?.customPrayerTimes ?? {}),
        },
        customAzanTimes: {
          ...defaults.settings.customAzanTimes,
          ...(parsed.settings?.customAzanTimes ?? {}),
        },
        reminders: parsed.settings?.reminders?.length
          ? [
              ...defaults.settings.reminders.filter(
                (def) => !parsed.settings?.reminders?.some((r) => r.id === def.id)
              ),
              ...parsed.settings.reminders,
            ]
          : defaults.settings.reminders,
      },
      prayerLogs: parsed.prayerLogs ?? defaults.prayerLogs,
      quran: { ...defaults.quran, ...(parsed.quran ?? {}) },
      dhikr: { ...defaults.dhikr, ...(parsed.dhikr ?? {}) },
      adhkar: { ...defaults.adhkar, ...(parsed.adhkar ?? {}) },
    };
    return normalizeStoreForToday(merged);
  } catch {
    return getDefaultStore();
  }
}

export function saveStore(store: IstiqamahStore): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    localStorage.setItem(THEME_KEY, store.settings.theme);
  } catch {
    // ignore storage quota errors
  }
}

export function countCompletedPrayers(log?: DailyPrayerLog): number {
  if (!log) return 0;
  const names: PrayerName[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  return names.reduce((acc, name) => acc + (log.completed[name] ? 1 : 0), 0);
}
