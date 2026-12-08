"use client";

import Link from "next/link";
import { useIstiqamah } from "@/context/IstiqamahContext";
import {
  formatShortLabel,
  getDateKeyOffset,
  getTodayKey,
  getWeekdayInitial,
} from "@/lib/hijri";
import { countCompletedPrayers } from "@/lib/storage";

export default function ProgressPage() {
  const { store, toggleFridayKahf } = useIstiqamah();
  const today = getTodayKey();

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const key = getDateKeyOffset(i - 6);
    const log = store.prayerLogs[key];
    const done = countCompletedPrayers(log);
    return {
      key,
      label: getWeekdayInitial(key),
      done,
      pct: Math.round((done / 5) * 100),
      isToday: key === today,
    };
  });

  const weeklyPrayersDone = last7Days.reduce((acc, d) => acc + d.done, 0);

  return (
    <div className="max-w-4xl mx-auto px-lg pt-lg flex flex-col gap-xl">
      <header className="flex items-center justify-between gap-md">
        <div className="flex items-center gap-sm">
          <Link
            href="/"
            aria-label="Back to Home"
            className="lg:hidden inline-flex items-center justify-center w-[44px] h-[44px] -ml-sm rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              arrow_back
            </span>
          </Link>
          <div className="flex flex-col">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
              Last 7 Days
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface">
              Goals &amp; Progress
            </h1>
          </div>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        {/* Salah Consistency */}
        <section
          aria-labelledby="salah-consistency-heading"
          className="lg:col-span-7 flex flex-col gap-md pb-lg border-b border-light-outline dark:border-dark-outline"
        >
          <div className="flex items-baseline justify-between gap-md">
            <h2
              id="salah-consistency-heading"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Salah consistency
            </h2>
            <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
              {weeklyPrayersDone} / 35 this week
            </span>
          </div>

          <div className="grid grid-cols-7 gap-sm pt-xs">
            {last7Days.map((day) => (
              <div key={day.key} className="flex flex-col items-center gap-xs">
                <div
                  className="w-full h-sm rounded-full bg-light-surface-tint dark:bg-dark-surface-tint overflow-hidden"
                  title={`${day.done} / 5 prayers`}
                >
                  <div
                    className="h-full bg-light-primary dark:bg-dark-primary rounded-full"
                    style={{ width: `${day.pct}%` }}
                  />
                </div>
                <span
                  className={`font-label text-label-sm ${
                    day.isToday
                      ? "text-light-primary dark:text-dark-primary"
                      : "text-light-on-surface-muted dark:text-dark-on-surface-muted"
                  }`}
                >
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Personal Islamic Goals */}
        <section
          aria-labelledby="personal-goals-heading"
          className="lg:col-span-5 flex flex-col gap-sm pb-lg border-b border-light-outline dark:border-dark-outline"
        >
          <h2
            id="personal-goals-heading"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            Personal goals
          </h2>
          <ul className="divide-y divide-light-outline dark:divide-dark-outline">
            <li className="py-md flex items-center justify-between gap-md">
              <span className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
                Daily Qur&apos;an
              </span>
              <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {store.quran.todayReadAyahs} / {store.settings.dailyQuranGoal} ayahs
              </span>
            </li>
            <li className="py-md flex items-center justify-between gap-md">
              <span className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
                Daily Dhikr
              </span>
              <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {store.dhikr.todayTotal} / {store.settings.dailyDhikrGoal} counts
              </span>
            </li>
            <li className="py-md flex items-center justify-between gap-md">
              <span className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
                Friday Al-Kahf
              </span>
              <button
                type="button"
                onClick={toggleFridayKahf}
                className={`font-label text-label-sm px-sm py-xs rounded transition-colors duration-state-change ease-state-change ${
                  store.settings.fridayKahfDone
                    ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint"
                }`}
              >
                {store.settings.fridayKahfDone ? "Completed" : "Mark done"}
              </button>
            </li>
          </ul>
        </section>

        {/* Qur'an Reading History */}
        <section
          aria-labelledby="quran-history-heading"
          className="lg:col-span-6 flex flex-col gap-sm pb-lg border-b border-light-outline dark:border-dark-outline"
        >
          <h2
            id="quran-history-heading"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            Qur&apos;an reading history
          </h2>
          {store.quran.history.length === 0 ? (
            <p className="py-md font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
              No reading sessions recorded yet. Open Qur&apos;an to mark ayahs read.
            </p>
          ) : (
            <ul className="divide-y divide-light-outline dark:divide-dark-outline">
              {store.quran.history.slice(0, 5).map((entry, idx) => (
                <li
                  key={`${entry.date}-${entry.surahNumber}-${idx}`}
                  className="py-sm flex items-center justify-between gap-md"
                >
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {formatShortLabel(entry.date)} · {entry.surahName} {entry.startAyah}–
                    {entry.endAyah}
                  </span>
                  <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    {entry.count} ayahs
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Dhikr History */}
        <section
          aria-labelledby="dhikr-history-heading"
          className="lg:col-span-6 flex flex-col gap-sm pb-lg border-b border-light-outline dark:border-dark-outline"
        >
          <h2
            id="dhikr-history-heading"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            Dhikr history
          </h2>
          {store.dhikr.history.length === 0 ? (
            <p className="py-md font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
              No tasbih sessions recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-light-outline dark:divide-dark-outline">
              {store.dhikr.history.slice(0, 5).map((entry) => (
                <li
                  key={entry.date}
                  className="py-sm flex items-center justify-between gap-md"
                >
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {formatShortLabel(entry.date)}
                  </span>
                  <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    {entry.count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
