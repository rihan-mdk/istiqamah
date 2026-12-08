"use client";

import { useState } from "react";
import Link from "next/link";
import { useIstiqamah } from "@/context/IstiqamahContext";
import { getHeaderDateLabel, getTodayKey } from "@/lib/hijri";
import { countCompletedPrayers } from "@/lib/storage";
import { SURAHS } from "@/data/quran";
import { DHIKR_PRESETS } from "@/data/dhikr";
import { MORNING_ADHKAR } from "@/data/adhkar";

export default function HomePage() {
  const { store, hydrated, schedule } = useIstiqamah();
  const [menuOpen, setMenuOpen] = useState(false);

  const today = getTodayKey();
  const todayLog = store.prayerLogs[today];
  const prayedCount = countCompletedPrayers(todayLog);
  const dateLabel = hydrated ? getHeaderDateLabel(store.settings.showHijri) : "\u00A0";

  const currentSurah =
    SURAHS.find((s) => s.number === store.quran.lastSurah) ?? SURAHS[0];
  const quranGoal = Math.max(1, store.settings.dailyQuranGoal);
  const quranPct = Math.min(
    100,
    Math.round((store.quran.todayReadAyahs / quranGoal) * 100)
  );

  const currentDhikr =
    DHIKR_PRESETS.find((d) => d.id === store.dhikr.selectedDhikrId) ??
    DHIKR_PRESETS[0];
  const dhikrPct = Math.min(
    100,
    Math.round((store.dhikr.count / Math.max(1, store.dhikr.target)) * 100)
  );

  const morningDone = MORNING_ADHKAR.filter(
    (item) => (store.adhkar.morning[item.id] ?? 0) >= item.count
  ).length;

  // Overall daily rhythm percentage across Salah (5), Qur'an goal, Dhikr goal, Morning Adhkar
  const salahRatio = prayedCount / 5;
  const quranRatio = Math.min(1, store.quran.todayReadAyahs / quranGoal);
  const dhikrRatio = Math.min(
    1,
    store.dhikr.todayTotal / Math.max(1, store.settings.dailyDhikrGoal)
  );
  const adhkarRatio = morningDone / MORNING_ADHKAR.length;
  const rhythmPct = Math.round(
    ((salahRatio * 0.5 + quranRatio * 0.2 + dhikrRatio * 0.15 + adhkarRatio * 0.15) *
      100)
  );

  const completedNames = (["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const).filter(
    (p) => todayLog?.completed[p]
  );

  const rhythmSummary =
    completedNames.length === 0
      ? "Begin your day with Fajr and morning remembrance."
      : completedNames.length === 5
      ? "All five daily prayers completed today. Alhamdulillah."
      : `${completedNames.join(", ")} completed. Continue with your daily rhythm.`;

  return (
    <div className="max-w-4xl mx-auto px-lg pt-lg flex flex-col gap-xl">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <div className="lg:hidden bg-light-surface dark:bg-light-surface rounded px-sm py-xs inline-flex items-center justify-center w-fit">
            <img
              src="/images/istiqamah-logo.png"
              alt="Istiqamah"
              className="h-[44px] w-auto object-contain"
            />
          </div>
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
            {dateLabel}
          </span>
          <h1 className="hidden lg:block font-display text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            As-salamu alaykum
          </h1>
        </div>

        <div className="relative flex items-center gap-xs lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Open Adhkar, Goals, and Settings menu"
            aria-expanded={menuOpen}
            className="inline-flex items-center justify-center w-[44px] h-[44px] rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {menuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Secondary Navigation Drawer */}
      {menuOpen && (
        <nav
          aria-label="Secondary pages"
          className="lg:hidden bg-light-surface-container dark:bg-dark-surface-container rounded p-md border border-light-outline dark:border-dark-outline"
        >
          <ul className="divide-y divide-light-outline dark:divide-dark-outline">
            <li>
              <Link
                href="/adhkar"
                onClick={() => setMenuOpen(false)}
                className="py-sm flex items-center justify-between min-h-[44px] text-light-on-surface dark:text-dark-on-surface"
              >
                <div className="flex items-center gap-md">
                  <span
                    className="material-symbols-outlined text-[20px] text-light-on-surface-muted dark:text-dark-on-surface-muted"
                    aria-hidden="true"
                  >
                    wb_twilight
                  </span>
                  <span className="font-body text-body-lg">Adhkar</span>
                </div>
                <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                  Morning · {morningDone}/{MORNING_ADHKAR.length}
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/progress"
                onClick={() => setMenuOpen(false)}
                className="py-sm flex items-center justify-between min-h-[44px] text-light-on-surface dark:text-dark-on-surface"
              >
                <div className="flex items-center gap-md">
                  <span
                    className="material-symbols-outlined text-[20px] text-light-on-surface-muted dark:text-dark-on-surface-muted"
                    aria-hidden="true"
                  >
                    insights
                  </span>
                  <span className="font-body text-body-lg">Goals &amp; Progress</span>
                </div>
                <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                  Weekly view
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/settings"
                onClick={() => setMenuOpen(false)}
                className="py-sm flex items-center justify-between min-h-[44px] text-light-on-surface dark:text-dark-on-surface"
              >
                <div className="flex items-center gap-md">
                  <span
                    className="material-symbols-outlined text-[20px] text-light-on-surface-muted dark:text-dark-on-surface-muted"
                    aria-hidden="true"
                  >
                    settings
                  </span>
                  <span className="font-body text-body-lg">Settings</span>
                </div>
                <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                  {store.settings.location.city}, {store.settings.location.country}
                </span>
              </Link>
            </li>
          </ul>
        </nav>
      )}

      {/* Unified Editorial Layout */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        {/* Left / Primary Column */}
        <div className="lg:col-span-7 flex flex-col gap-xl">
          {/* Next Prayer Hero Section */}
          <section
            aria-labelledby="next-prayer-heading"
            className="relative bg-light-surface-container dark:bg-dark-surface-container rounded-md p-lg flex flex-col gap-md overflow-hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="pointer-events-none absolute -right-4 -top-4 w-28 h-28 text-light-primary dark:text-dark-primary opacity-10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M95 10 C75 35, 60 60, 40 95" strokeLinecap="round" />
              <ellipse cx="68" cy="34" rx="10" ry="4" transform="rotate(-25 68 34)" />
              <ellipse cx="80" cy="48" rx="10" ry="4" transform="rotate(20 80 48)" />
              <ellipse cx="56" cy="58" rx="10" ry="4" transform="rotate(-30 56 58)" />
              <ellipse cx="66" cy="74" rx="9" ry="3.5" transform="rotate(15 66 74)" />
            </svg>

            <div className="flex items-center justify-between">
              <span
                id="next-prayer-heading"
                className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted"
              >
                Next Prayer
              </span>
              <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {store.settings.location.city}, {store.settings.location.country}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-md">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                {schedule.nextPrayerName} · {schedule.nextPrayerFormatted}
              </h2>
              <span className="font-mono text-mono-lg tabular-nums text-light-primary dark:text-dark-primary">
                {schedule.countdown}
              </span>
            </div>

            <div className="pt-sm border-t border-light-outline dark:border-dark-outline flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                Today&apos;s Salah · {prayedCount} of 5 prayed
              </span>
              <Link
                href="/salah"
                className="shrink-0 inline-flex items-center gap-xs font-label text-label-lg text-light-primary dark:text-dark-primary hover:text-light-primary-deep dark:hover:text-dark-primary-deep transition-colors duration-state-change ease-state-change"
              >
                <span>Prayer times</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </section>

          {/* Daily Completion */}
          <section
            aria-labelledby="daily-completion-heading"
            className="flex flex-col gap-sm pb-lg border-b border-light-outline dark:border-dark-outline"
          >
            <div className="flex items-baseline justify-between gap-md">
              <h2
                id="daily-completion-heading"
                className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
              >
                Today&apos;s rhythm
              </h2>
              <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {rhythmPct}%
              </span>
            </div>
            <div
              className="w-full h-sm rounded-full bg-light-surface-tint dark:bg-dark-surface-tint overflow-hidden"
              role="progressbar"
              aria-valuenow={rhythmPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Daily spiritual habits completion"
            >
              <div
                className="h-full bg-light-primary dark:bg-dark-primary rounded-full transition-all duration-state-change ease-state-change"
                style={{ width: `${rhythmPct}%` }}
              />
            </div>
            <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted text-pretty">
              {rhythmSummary}
            </p>
          </section>

          {/* Continue Reading */}
          <section
            aria-labelledby="quran-progress-heading"
            className="flex flex-col gap-md pb-lg border-b border-light-outline dark:border-dark-outline"
          >
            <div className="flex items-baseline justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <span
                  id="quran-progress-heading"
                  className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted"
                >
                  Qur&apos;an Reading
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Surah {currentSurah.name} · Ayah {store.quran.lastAyah}
                </h2>
              </div>
              <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {store.quran.todayReadAyahs} / {quranGoal}
              </span>
            </div>

            <div
              className="w-full h-[4px] rounded-full bg-light-surface-tint dark:bg-dark-surface-tint overflow-hidden"
              role="progressbar"
              aria-valuenow={quranPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Daily Qur'an goal"
            >
              <div
                className="h-full bg-light-primary dark:bg-dark-primary rounded-full transition-all duration-state-change ease-state-change"
                style={{ width: `${quranPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-md pt-xs">
              <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                Daily goal: {quranGoal} ayahs
              </span>
              <Link
                href="/quran"
                className="inline-flex items-center justify-center gap-sm px-lg py-sm min-h-[44px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-nav-active dark:hover:bg-dark-nav-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  menu_book
                </span>
                <span className="font-label text-label-lg">Continue Reading</span>
              </Link>
            </div>
          </section>
        </div>

        {/* Right / Secondary Column */}
        <div className="lg:col-span-5 flex flex-col gap-xl">
          {/* Dhikr Progress */}
          <section
            aria-labelledby="dhikr-progress-heading"
            className="flex flex-col gap-md pb-lg border-b border-light-outline dark:border-dark-outline"
          >
            <div className="flex items-baseline justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <span
                  id="dhikr-progress-heading"
                  className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted"
                >
                  Dhikr
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  {currentDhikr.transliteration}
                </h2>
              </div>
              <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {store.dhikr.count} / {store.dhikr.target}
              </span>
            </div>

            <div
              className="w-full h-[4px] rounded-full bg-light-surface-tint dark:bg-dark-surface-tint overflow-hidden"
              role="progressbar"
              aria-valuenow={dhikrPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Current Tasbih progress"
            >
              <div
                className="h-full bg-light-primary dark:bg-dark-primary rounded-full transition-all duration-state-change ease-state-change"
                style={{ width: `${dhikrPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-md">
              <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {store.dhikr.todayTotal} recited today
              </span>
              <Link
                href="/dhikr"
                className="inline-flex items-center gap-xs font-label text-label-lg text-light-primary dark:text-dark-primary hover:text-light-primary-deep dark:hover:text-dark-primary-deep transition-colors duration-state-change ease-state-change"
              >
                <span>Open Tasbih</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </section>

          {/* Daily Companions */}
          <section aria-labelledby="companions-heading" className="flex flex-col gap-sm">
            <span
              id="companions-heading"
              className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted"
            >
              Daily Companions
            </span>
            <ul className="divide-y divide-light-outline dark:divide-dark-outline">
              <li>
                <Link
                  href="/adhkar"
                  className="py-md flex items-center justify-between min-h-[44px] hover:opacity-80 transition-opacity duration-state-change ease-state-change"
                >
                  <div className="flex items-center gap-md">
                    <span
                      className="material-symbols-outlined text-[20px] text-light-on-surface-muted dark:text-dark-on-surface-muted"
                      aria-hidden="true"
                    >
                      wb_twilight
                    </span>
                    <span className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
                      Morning Adhkar
                    </span>
                  </div>
                  <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    {morningDone} / {MORNING_ADHKAR.length}
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/progress"
                  className="py-md flex items-center justify-between min-h-[44px] hover:opacity-80 transition-opacity duration-state-change ease-state-change"
                >
                  <div className="flex items-center gap-md">
                    <span
                      className="material-symbols-outlined text-[20px] text-light-on-surface-muted dark:text-dark-on-surface-muted"
                      aria-hidden="true"
                    >
                      insights
                    </span>
                    <span className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
                      Goals &amp; Consistency
                    </span>
                  </div>
                  <span
                    className="material-symbols-outlined text-[18px] text-light-on-surface-muted dark:text-dark-on-surface-muted"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
