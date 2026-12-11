"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { computePrayerSchedule, type ComputedPrayerSchedule } from "@/lib/prayer";
import { getTodayKey } from "@/lib/hijri";
import {
  createEmptyPrayerLog,
  getDefaultStore,
  loadStore,
  normalizeStoreForToday,
  saveStore,
} from "@/lib/storage";
import {
  checkAndFireDueReminders,
  registerServiceWorker,
  syncPushSubscriptionToServer,
  syncRemindersToServiceWorker,
} from "@/lib/notifications";
import type {
  IstiqamahStore,
  PrayerName,
  ReminderId,
  UserSettings,
} from "@/types/istiqamah";
import { SURAHS } from "@/data/quran";

interface IstiqamahContextValue {
  store: IstiqamahStore;
  hydrated: boolean;
  schedule: ComputedPrayerSchedule;
  togglePrayer: (prayer: PrayerName) => void;
  updateSettings: (updater: (prev: UserSettings) => UserSettings) => void;
  updateReminder: (id: ReminderId, patch: { enabled?: boolean; time?: string }) => void;
  setSelectedSurah: (surahNumber: number) => void;
  markAyahRead: (surahNumber: number, ayahNumber: number) => void;
  markSurahRead: (surahNumber: number, totalAyahs: number) => void;
  setTasbihPreset: (dhikrId: string) => void;
  setTasbihTarget: (target: number) => void;
  incrementTasbih: () => void;
  resetTasbih: () => void;
  incrementAdhkar: (period: "morning" | "evening", id: string, max: number) => void;
  toggleFridayKahf: () => void;
}

const IstiqamahContext = createContext<IstiqamahContextValue | null>(null);

export function IstiqamahProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<IstiqamahStore>(() => getDefaultStore());
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const loaded = loadStore();
    setStore(loaded);
    setNow(new Date());
    setHydrated(true);

    const isDark = loaded.settings.theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);

    registerServiceWorker();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveStore(store);
    document.documentElement.classList.toggle("dark", store.settings.theme === "dark");
  }, [store, hydrated]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const schedule = useMemo(() => {
    if (!now) {
      return {
        prayers: (["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as PrayerName[]).map(
          (name) => ({
            name,
            time: new Date(0),
            formattedTime: "--:--",
            azanTime: new Date(0),
            formattedAzanTime: "--:--",
            isNext: false,
            isPassed: false,
            isCustom: false,
            isCustomAzan: false,
          })
        ),
        nextPrayerName: "Fajr" as PrayerName,
        nextPrayerTime: new Date(0),
        nextPrayerFormatted: "--:--",
        countdown: "--:--:--",
      };
    }
    return computePrayerSchedule(
      store.settings.location,
      store.settings.calculationMethod,
      store.settings.madhab,
      store.settings.adjustments,
      now,
      store.settings.customPrayerTimes,
      store.settings.customAzanTimes
    );
  }, [
    store.settings.location,
    store.settings.calculationMethod,
    store.settings.madhab,
    store.settings.adjustments,
    store.settings.customPrayerTimes,
    store.settings.customAzanTimes,
    now,
  ]);

  useEffect(() => {
    if (!hydrated) return;
    const prayerTimesMap: Record<string, string> = {};
    const azanTimesMap: Record<string, string> = {};
    for (const p of schedule.prayers) {
      prayerTimesMap[p.name] = p.formattedTime;
      azanTimesMap[p.name] = p.formattedAzanTime;
    }
    syncRemindersToServiceWorker(store.settings.reminders, prayerTimesMap);
    syncPushSubscriptionToServer(store.settings.reminders, prayerTimesMap, azanTimesMap);
  }, [hydrated, store.settings.reminders, schedule.prayers]);

  useEffect(() => {
    if (!hydrated || !now) return;
    const prayerTimesMap: Record<string, string> = {};
    const azanTimesMap: Record<string, string> = {};
    for (const p of schedule.prayers) {
      prayerTimesMap[p.name] = p.formattedTime;
      azanTimesMap[p.name] = p.formattedAzanTime;
    }
    checkAndFireDueReminders(store.settings.reminders, prayerTimesMap, azanTimesMap, now);
  }, [hydrated, now, store.settings.reminders, schedule.prayers]);

  const togglePrayer = useCallback((prayer: PrayerName) => {
    setStore((prev) => {
      const normalized = normalizeStoreForToday(prev);
      const today = getTodayKey();
      const currentLog = normalized.prayerLogs[today] ?? createEmptyPrayerLog(today);
      return {
        ...normalized,
        prayerLogs: {
          ...normalized.prayerLogs,
          [today]: {
            date: today,
            completed: {
              ...currentLog.completed,
              [prayer]: !currentLog.completed[prayer],
            },
          },
        },
      };
    });
  }, []);

  const updateSettings = useCallback((updater: (prev: UserSettings) => UserSettings) => {
    setStore((prev) => {
      const nextSettings = updater(prev.settings);
      return {
        ...prev,
        settings: nextSettings,
        quran: {
          ...prev.quran,
          dailyGoalAyahs: nextSettings.dailyQuranGoal,
        },
      };
    });
  }, []);

  const updateReminder = useCallback(
    (id: ReminderId, patch: { enabled?: boolean; time?: string }) => {
      setStore((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          reminders: prev.settings.reminders.map((r) =>
            r.id === id ? { ...r, ...patch } : r
          ),
        },
      }));
    },
    []
  );

  const setSelectedSurah = useCallback((surahNumber: number) => {
    setStore((prev) => ({
      ...prev,
      quran: {
        ...prev.quran,
        lastSurah: surahNumber,
        lastAyah: prev.quran.lastSurah === surahNumber ? prev.quran.lastAyah : 1,
      },
    }));
  }, []);

  const markAyahRead = useCallback((surahNumber: number, ayahNumber: number) => {
    setStore((prev) => {
      const normalized = normalizeStoreForToday(prev);
      const today = getTodayKey();
      const surahMeta = SURAHS.find((s) => s.number === surahNumber);
      const surahName = surahMeta?.name ?? `Surah ${surahNumber}`;
      const key = `${surahNumber}:${ayahNumber}`;
      const prevKeys = normalized.quran.todayReadKeys ?? [];
      const isNewToday = !prevKeys.includes(key);
      const nextKeys = isNewToday ? [...prevKeys, key] : prevKeys;

      const existingTodayIdx = normalized.quran.history.findIndex(
        (h) => h.date === today && h.surahNumber === surahNumber
      );
      const nextHistory = [...normalized.quran.history];
      const surahCountToday = nextKeys.filter((k) =>
        k.startsWith(`${surahNumber}:`)
      ).length;

      if (existingTodayIdx >= 0) {
        const entry = nextHistory[existingTodayIdx];
        nextHistory[existingTodayIdx] = {
          ...entry,
          startAyah: Math.min(entry.startAyah, ayahNumber),
          endAyah: Math.max(entry.endAyah, ayahNumber),
          count: Math.max(entry.count, surahCountToday),
        };
      } else {
        nextHistory.unshift({
          date: today,
          surahNumber,
          surahName,
          startAyah: ayahNumber,
          endAyah: ayahNumber,
          count: Math.max(1, surahCountToday),
        });
      }

      return {
        ...normalized,
        quran: {
          ...normalized.quran,
          lastSurah: surahNumber,
          lastAyah: ayahNumber,
          todayReadKeys: nextKeys,
          todayReadAyahs: nextKeys.length,
          lastReadDate: today,
          history: nextHistory.slice(0, 30),
        },
      };
    });
  }, []);

  const markSurahRead = useCallback((surahNumber: number, totalAyahs: number) => {
    setStore((prev) => {
      const normalized = normalizeStoreForToday(prev);
      const today = getTodayKey();
      const surahMeta = SURAHS.find((s) => s.number === surahNumber);
      const surahName = surahMeta?.name ?? `Surah ${surahNumber}`;
      const existingSet = new Set(normalized.quran.todayReadKeys ?? []);
      for (let i = 1; i <= totalAyahs; i++) {
        existingSet.add(`${surahNumber}:${i}`);
      }
      const nextKeys = Array.from(existingSet);

      const existingTodayIdx = normalized.quran.history.findIndex(
        (h) => h.date === today && h.surahNumber === surahNumber
      );
      const nextHistory = [...normalized.quran.history];
      if (existingTodayIdx >= 0) {
        nextHistory[existingTodayIdx] = {
          ...nextHistory[existingTodayIdx],
          startAyah: 1,
          endAyah: totalAyahs,
          count: totalAyahs,
        };
      } else {
        nextHistory.unshift({
          date: today,
          surahNumber,
          surahName,
          startAyah: 1,
          endAyah: totalAyahs,
          count: totalAyahs,
        });
      }

      return {
        ...normalized,
        quran: {
          ...normalized.quran,
          lastSurah: surahNumber,
          lastAyah: totalAyahs,
          todayReadKeys: nextKeys,
          todayReadAyahs: nextKeys.length,
          lastReadDate: today,
          history: nextHistory.slice(0, 30),
        },
      };
    });
  }, []);

  const setTasbihPreset = useCallback((dhikrId: string) => {
    setStore((prev) => ({
      ...prev,
      dhikr: {
        ...prev.dhikr,
        selectedDhikrId: dhikrId,
        count: 0,
      },
    }));
  }, []);

  const setTasbihTarget = useCallback((target: number) => {
    setStore((prev) => ({
      ...prev,
      dhikr: {
        ...prev.dhikr,
        target: Math.max(1, target),
      },
    }));
  }, []);

  const incrementTasbih = useCallback(() => {
    setStore((prev) => {
      const normalized = normalizeStoreForToday(prev);
      const today = getTodayKey();
      const nextCount =
        normalized.dhikr.count >= normalized.dhikr.target
          ? 1
          : normalized.dhikr.count + 1;
      const nextTodayTotal = normalized.dhikr.todayTotal + 1;

      const nextHistory = [...normalized.dhikr.history];
      const idx = nextHistory.findIndex((h) => h.date === today);
      if (idx >= 0) {
        nextHistory[idx] = { date: today, count: nextTodayTotal };
      } else {
        nextHistory.unshift({ date: today, count: nextTodayTotal });
      }

      return {
        ...normalized,
        dhikr: {
          ...normalized.dhikr,
          count: nextCount,
          todayTotal: nextTodayTotal,
          lastDate: today,
          history: nextHistory.slice(0, 30),
        },
      };
    });
  }, []);

  const resetTasbih = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      dhikr: {
        ...prev.dhikr,
        count: 0,
      },
    }));
  }, []);

  const incrementAdhkar = useCallback(
    (period: "morning" | "evening", id: string, max: number) => {
      setStore((prev) => {
        const normalized = normalizeStoreForToday(prev);
        const current = normalized.adhkar[period][id] ?? 0;
        const nextVal = current >= max ? max : current + 1;
        return {
          ...normalized,
          adhkar: {
            ...normalized.adhkar,
            [period]: {
              ...normalized.adhkar[period],
              [id]: nextVal,
            },
          },
        };
      });
    },
    []
  );

  const toggleFridayKahf = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        fridayKahfDone: !prev.settings.fridayKahfDone,
      },
    }));
  }, []);

  const value: IstiqamahContextValue = {
    store,
    hydrated,
    schedule,
    togglePrayer,
    updateSettings,
    updateReminder,
    setSelectedSurah,
    markAyahRead,
    markSurahRead,
    setTasbihPreset,
    setTasbihTarget,
    incrementTasbih,
    resetTasbih,
    incrementAdhkar,
    toggleFridayKahf,
  };

  return <IstiqamahContext.Provider value={value}>{children}</IstiqamahContext.Provider>;
}

export function useIstiqamah() {
  const ctx = useContext(IstiqamahContext);
  if (!ctx) {
    throw new Error("useIstiqamah must be used within IstiqamahProvider");
  }
  return ctx;
}
