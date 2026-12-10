"use client";

import { useState } from "react";
import { useIstiqamah } from "@/context/IstiqamahContext";
import { CALCULATION_METHOD_LABELS } from "@/lib/prayer";
import { getTodayKey } from "@/lib/hijri";
import { countCompletedPrayers } from "@/lib/storage";
import type { PrayerName } from "@/types/istiqamah";

export default function SalahPage() {
  const { store, schedule, togglePrayer, updateSettings } = useIstiqamah();
  const [editingTimes, setEditingTimes] = useState(false);

  const today = getTodayKey();
  const todayLog = store.prayerLogs[today];
  const completedCount = countCompletedPrayers(todayLog);
  const progressPct = Math.round((completedCount / 5) * 100);
  const methodLabel =
    CALCULATION_METHOD_LABELS[store.settings.calculationMethod] ?? "Muslim World League";

  const hasAnyCustom =
    Object.values(store.settings.customPrayerTimes ?? {}).some(Boolean) ||
    Object.values(store.settings.customAzanTimes ?? {}).some(Boolean);

  const handleSetCustomSalah = (prayer: PrayerName, value: string) => {
    updateSettings((prev) => {
      const nextCustom = { ...(prev.customPrayerTimes ?? {}) };
      if (!value) {
        delete nextCustom[prayer];
      } else {
        nextCustom[prayer] = value;
      }
      return {
        ...prev,
        customPrayerTimes: nextCustom,
      };
    });
  };

  const handleSetCustomAzan = (prayer: PrayerName, value: string) => {
    updateSettings((prev) => {
      const nextAzan = { ...(prev.customAzanTimes ?? {}) };
      if (!value) {
        delete nextAzan[prayer];
      } else {
        nextAzan[prayer] = value;
      }
      return {
        ...prev,
        customAzanTimes: nextAzan,
      };
    });
  };

  const handleResetAllCustom = () => {
    updateSettings((prev) => ({
      ...prev,
      customPrayerTimes: {},
      customAzanTimes: {},
    }));
  };

  return (
    <div className="max-w-4xl mx-auto px-lg pt-lg flex flex-col gap-xl">
      <header className="flex items-center justify-between gap-md">
        <div className="flex flex-col">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
            {store.settings.location.city}, {store.settings.location.country} · {methodLabel}
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Salah
          </h1>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        {/* Next Prayer Highlight & Daily Progress */}
        <div className="lg:col-span-5 flex flex-col gap-lg">
          <section
            aria-labelledby="salah-next-label"
            className="bg-light-surface-container dark:bg-dark-surface-container rounded-md p-lg flex flex-col gap-sm"
          >
            <span
              id="salah-next-label"
              className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted"
            >
              Upcoming Prayer
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {schedule.nextPrayerName} · {schedule.nextPrayerFormatted}
            </h2>
            <span className="font-mono text-mono-lg tabular-nums text-light-primary dark:text-dark-primary">
              {schedule.countdown}
            </span>
            <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
              Remaining until {schedule.nextPrayerName} salah
            </span>
          </section>

          <section
            aria-labelledby="salah-progress-label"
            className="flex flex-col gap-sm pb-md border-b border-light-outline dark:border-dark-outline"
          >
            <div className="flex items-baseline justify-between">
              <span
                id="salah-progress-label"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Daily Prayer Progress
              </span>
              <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {completedCount} / 5
              </span>
            </div>
            <div
              className="w-full h-sm rounded-full bg-light-surface-tint dark:bg-dark-surface-tint overflow-hidden"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Daily Salah completion"
            >
              <div
                className="h-full bg-light-primary dark:bg-dark-primary rounded-full transition-all duration-state-change ease-state-change"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </section>
        </div>

        {/* Five Daily Prayers List */}
        <section aria-labelledby="prayer-list-heading" className="lg:col-span-7 flex flex-col gap-sm">
          <div className="flex items-center justify-between gap-md">
            <h2
              id="prayer-list-heading"
              className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted"
            >
              Today&apos;s Prayers
            </h2>
            <div className="flex items-center gap-sm">
              {hasAnyCustom && (
                <button
                  type="button"
                  onClick={handleResetAllCustom}
                  className="px-md py-xs min-h-[36px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-muted dark:text-dark-on-surface-muted hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-sm transition-colors"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setEditingTimes((v) => !v)}
                aria-expanded={editingTimes}
                className="px-md py-xs min-h-[36px] rounded-[2px] border border-light-primary/40 dark:border-dark-primary/40 bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary hover:bg-light-primary/15 dark:hover:bg-dark-primary/25 font-label text-label-sm transition-colors"
              >
                {editingTimes ? "Done" : "Custom times"}
              </button>
            </div>
          </div>

          <ul className="divide-y divide-light-outline dark:divide-dark-outline">
            {schedule.prayers.map((prayer) => {
              const isDone = Boolean(todayLog?.completed[prayer.name]);
              const customSalah = store.settings.customPrayerTimes?.[prayer.name] ?? "";
              const customAzan = store.settings.customAzanTimes?.[prayer.name] ?? "";
              return (
                <li
                  key={prayer.name}
                  className={
                    prayer.isNext
                      ? "py-md px-md -mx-md rounded bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-between gap-md"
                      : "py-md flex items-center justify-between gap-md"
                  }
                >
                  <div className="flex flex-col gap-xs">
                    <div className="flex items-center gap-sm">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {prayer.name}
                      </span>
                      {prayer.isNext && (
                        <span className="px-sm py-xs rounded-full bg-light-surface-tint dark:bg-dark-surface-tint font-label text-label-sm text-light-on-surface-tint dark:text-dark-on-surface-tint">
                          Next
                        </span>
                      )}
                      {(prayer.isCustom || prayer.isCustomAzan) && (
                        <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                          Custom
                        </span>
                      )}
                    </div>

                    {editingTimes ? (
                      <div className="flex flex-wrap items-center gap-md pt-xs">
                        <label className="flex items-center gap-xs">
                          <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                            Azan
                          </span>
                          <input
                            type="time"
                            value={customAzan || prayer.formattedAzanTime}
                            aria-label={`Azan time for ${prayer.name}`}
                            onChange={(e) =>
                              handleSetCustomAzan(prayer.name, e.target.value)
                            }
                            className="px-sm py-xs min-h-[36px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface"
                          />
                        </label>
                        <label className="flex items-center gap-xs">
                          <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                            Salah
                          </span>
                          <input
                            type="time"
                            value={customSalah || prayer.formattedTime}
                            aria-label={`Salah time for ${prayer.name}`}
                            onChange={(e) =>
                              handleSetCustomSalah(prayer.name, e.target.value)
                            }
                            className="px-sm py-xs min-h-[36px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface"
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-md">
                        <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                          Azan {prayer.formattedAzanTime}
                        </span>
                        <span
                          className={`font-mono text-mono-md tabular-nums ${
                            prayer.isNext
                              ? "text-light-primary dark:text-dark-primary"
                              : "text-light-on-surface dark:text-dark-on-surface"
                          }`}
                        >
                          Salah {prayer.formattedTime}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => togglePrayer(prayer.name)}
                    aria-pressed={isDone}
                    aria-label={isDone ? `${prayer.name} completed` : `Mark ${prayer.name} complete`}
                    className={`shrink-0 inline-flex items-center justify-center w-[44px] h-[44px] rounded-full transition-colors duration-state-change ease-state-change ${
                      isDone
                        ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-nav-active dark:hover:bg-dark-nav-active"
                        : "border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface-muted dark:text-dark-on-surface-muted hover:bg-light-surface-tint dark:hover:bg-dark-surface-tint"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      check
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
