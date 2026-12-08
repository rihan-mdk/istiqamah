"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useIstiqamah } from "@/context/IstiqamahContext";
import {
  fetchSurahAyahs,
  SURAHS,
  toArabicIndicDigits,
  TRANSLATION_EDITIONS,
  type AyahItem,
  type TranslationEdition,
} from "@/data/quran";

type ReadingMode = "verses" | "mushaf";

export default function QuranPage() {
  const { store, setSelectedSurah, markAyahRead } = useIstiqamah();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [ayahs, setAyahs] = useState<AyahItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [edition, setEdition] = useState<TranslationEdition>("sahih");
  const [mode, setMode] = useState<ReadingMode>("verses");
  const [largeArabic, setLargeArabic] = useState(false);
  const [jumpAyah, setJumpAyah] = useState("");

  const activeSurah =
    SURAHS.find((s) => s.number === store.quran.lastSurah) ?? SURAHS[0];

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [searchQuery]);

  const loadSurah = useCallback(async () => {
    setLoading(true);
    const data = await fetchSurahAyahs(activeSurah.number, edition);
    setAyahs(data);
    setLoading(false);
  }, [activeSurah.number, edition]);

  useEffect(() => {
    loadSurah();
  }, [loadSurah]);

  const scrollToAyah = useCallback((ayahNum: number) => {
    const el = document.getElementById(`ayah-${ayahNum}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const handleSelectSurah = (surahNumber: number) => {
    setSelectedSurah(surahNumber);
    setDrawerOpen(false);
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpAyah, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= activeSurah.ayahsCount) {
      scrollToAyah(num);
      setJumpAyah("");
    }
  };

  const dailyGoal = Math.max(1, store.settings.dailyQuranGoal);
  const goalPct = Math.min(
    100,
    Math.round((store.quran.todayReadAyahs / dailyGoal) * 100)
  );

  const showBismillahHeader =
    activeSurah.number !== 1 && activeSurah.number !== 9;

  const arabicTextSize = largeArabic
    ? "text-[28px] sm:text-[32px]"
    : "text-[22px] sm:text-[26px]";

  return (
    <div className="max-w-4xl mx-auto px-lg pt-lg flex flex-col gap-xl">
      <header className="flex items-center justify-between gap-md">
        <div className="flex flex-col">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
            Daily Goal · {store.quran.todayReadAyahs} / {dailyGoal} Ayahs
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Qur&apos;an
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          aria-expanded={drawerOpen}
          className="lg:hidden inline-flex items-center justify-center gap-xs px-md py-sm min-h-[44px] rounded bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint hover:bg-light-outline dark:hover:bg-dark-outline transition-colors duration-state-change ease-state-change"
        >
          <span className="font-label text-label-lg">Surahs</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {drawerOpen ? "expand_less" : "expand_more"}
          </span>
        </button>
      </header>

      {/* Reading Progress Bar & Continue Reading Summary */}
      <section
        aria-labelledby="quran-summary-heading"
        className="flex flex-col gap-md pb-lg border-b border-light-outline dark:border-dark-outline"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <span
              id="quran-summary-heading"
              className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted"
            >
              Last Read
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Surah {activeSurah.name} ({activeSurah.number}) · Ayah {store.quran.lastAyah}
            </h2>
          </div>
          <div className="flex items-center gap-md">
            <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
              {goalPct}%
            </span>
            <button
              type="button"
              onClick={() => scrollToAyah(store.quran.lastAyah)}
              className="inline-flex items-center gap-xs font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
            >
              Continue Reading
            </button>
          </div>
        </div>

        <div
          className="w-full h-sm rounded-full bg-light-surface-tint dark:bg-dark-surface-tint overflow-hidden"
          role="progressbar"
          aria-valuenow={goalPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Daily Qur'an reading progress"
        >
          <div
            className="h-full bg-light-primary dark:bg-dark-primary rounded-full transition-all duration-state-change ease-state-change"
            style={{ width: `${goalPct}%` }}
          />
        </div>
      </section>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        {/* Surah Selection List */}
        <aside
          className={`${
            drawerOpen ? "flex" : "hidden"
          } lg:flex lg:col-span-4 lg:sticky lg:top-lg flex-col gap-sm pb-lg lg:pb-0 border-b lg:border-b-0 border-light-outline dark:border-dark-outline`}
        >
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
            Select Surah
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or number..."
            aria-label="Search Surahs"
            className="w-full px-md py-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-muted/70 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <ul className="divide-y divide-light-outline dark:divide-dark-outline max-h-[460px] overflow-y-auto pr-xs">
            {filteredSurahs.map((surah) => {
              const isSelected = surah.number === activeSurah.number;
              return (
                <li key={surah.number}>
                  <button
                    type="button"
                    onClick={() => handleSelectSurah(surah.number)}
                    className={`w-full text-left py-sm px-sm rounded flex items-center justify-between gap-md transition-colors duration-state-change ease-state-change ${
                      isSelected
                        ? "bg-light-surface-container dark:bg-dark-surface-container"
                        : "hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span
                        className={`font-title text-title-md ${
                          isSelected
                            ? "text-light-primary dark:text-dark-primary"
                            : "text-light-on-surface dark:text-dark-on-surface"
                        }`}
                      >
                        {surah.name}
                      </span>
                      <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                        {surah.englishName} · {surah.ayahsCount} Ayahs
                      </span>
                    </div>
                    <span
                      className={`font-mono text-mono-md tabular-nums ${
                        isSelected
                          ? "text-light-primary dark:text-dark-primary"
                          : "text-light-on-surface-muted dark:text-dark-on-surface-muted"
                      }`}
                    >
                      {surah.number}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Scrollable Mushaf / Verse Reading Page */}
        <section
          aria-labelledby="reading-view-heading"
          className="lg:col-span-8 flex flex-col gap-lg"
        >
          {/* Surah Header */}
          <div className="flex items-center justify-between pb-md border-b border-light-outline dark:border-dark-outline">
            <div className="flex flex-col gap-xs">
              <h2
                id="reading-view-heading"
                className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Surah {activeSurah.name}
              </h2>
              <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {activeSurah.revelationType} · {activeSurah.ayahsCount} Ayahs
              </span>
            </div>
            <span
              className="font-arabic text-headline-md text-light-primary dark:text-dark-primary"
              lang="ar"
              dir="rtl"
            >
              سورة {activeSurah.arabicName}
            </span>
          </div>

          {/* Reading Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-sm pb-md border-b border-light-outline dark:border-dark-outline">
            <div className="flex items-center gap-xs" role="group" aria-label="Reading layout">
              <button
                type="button"
                onClick={() => setMode("verses")}
                className={`px-sm py-xs min-h-[36px] rounded font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                  mode === "verses"
                    ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint"
                }`}
              >
                Verse by Verse
              </button>
              <button
                type="button"
                onClick={() => setMode("mushaf")}
                className={`px-sm py-xs min-h-[36px] rounded font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                  mode === "mushaf"
                    ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint"
                }`}
              >
                Mushaf Page
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-sm">
              <select
                aria-label="Translation edition"
                value={edition}
                onChange={(e) => setEdition(e.target.value as TranslationEdition)}
                className="px-sm py-xs min-h-[36px] rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
              >
                {Object.entries(TRANSLATION_EDITIONS).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setLargeArabic((v) => !v)}
                aria-pressed={largeArabic}
                className="px-sm py-xs min-h-[36px] rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
              >
                {largeArabic ? "A-" : "A+"}
              </button>

              <form onSubmit={handleJumpSubmit} className="flex items-center gap-xs">
                <input
                  type="number"
                  min={1}
                  max={activeSurah.ayahsCount}
                  value={jumpAyah}
                  onChange={(e) => setJumpAyah(e.target.value)}
                  placeholder="Ayah #"
                  aria-label="Jump to Ayah number"
                  className="w-20 px-xs py-xs min-h-[36px] rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-mono text-label-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </form>
            </div>
          </div>

          {/* Bismillah Header (Surahs 2–8, 10–114) */}
          {showBismillahHeader && (
            <div className="py-md text-center border-b border-light-outline/60 dark:border-dark-outline/60">
              <p
                className="font-arabic text-[24px] sm:text-[28px] text-light-primary dark:text-dark-primary"
                lang="ar"
                dir="rtl"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
            </div>
          )}

          {/* Surah Body */}
          {loading ? (
            <div className="py-xl text-center font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
              Loading Surah {activeSurah.name}...
            </div>
          ) : ayahs === null ? (
            <div className="py-xl flex flex-col items-center gap-md text-center">
              <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                Unable to load Surah {activeSurah.name} while offline. Please check your connection and try again.
              </p>
              <button
                type="button"
                onClick={loadSurah}
                className="px-lg py-sm min-h-[44px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
              >
                Retry
              </button>
            </div>
          ) : mode === "mushaf" ? (
            /* Mushaf Continuous Page Flow */
            <div className="bg-light-surface-container/60 dark:bg-dark-surface-container/60 rounded-md p-lg border border-light-outline dark:border-dark-outline">
              <div
                dir="rtl"
                lang="ar"
                className={`font-arabic ${arabicTextSize} text-light-on-surface dark:text-dark-on-surface text-justify leading-[2.4]`}
              >
                {ayahs.map((ayah) => {
                  const isBookmarked = ayah.numberInSurah === store.quran.lastAyah;
                  return (
                    <span
                      key={ayah.numberInSurah}
                      id={`ayah-${ayah.numberInSurah}`}
                      className={
                        isBookmarked
                          ? "bg-light-primary/15 dark:bg-dark-primary/20 rounded px-xs"
                          : undefined
                      }
                    >
                      {ayah.arabic}{" "}
                      <button
                        type="button"
                        onClick={() => markAyahRead(activeSurah.number, ayah.numberInSurah)}
                        title={`Mark Ayah ${ayah.numberInSurah} as read`}
                        aria-label={`Mark Ayah ${ayah.numberInSurah} as read`}
                        className={`inline-flex items-center justify-center mx-1 font-arabic text-[0.82em] transition-colors ${
                          isBookmarked
                            ? "text-light-primary dark:text-dark-primary font-bold"
                            : "text-light-on-surface-muted dark:text-dark-on-surface-muted hover:text-light-primary dark:hover:text-dark-primary"
                        }`}
                      >
                        ﴿{toArabicIndicDigits(ayah.numberInSurah)}﴾
                      </button>{" "}
                    </span>
                  );
                })}
              </div>
              <p className="mt-lg pt-md border-t border-light-outline dark:border-dark-outline font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                Tap any verse marker ﴿١﴾ to bookmark and count it toward your daily reading goal.
              </p>
            </div>
          ) : (
            /* Scrollable Verse-by-Verse Flow */
            <div className="flex flex-col divide-y divide-light-outline dark:divide-dark-outline">
              {ayahs.map((ayah) => {
                const isBookmarked = ayah.numberInSurah === store.quran.lastAyah;
                return (
                  <article
                    key={ayah.numberInSurah}
                    id={`ayah-${ayah.numberInSurah}`}
                    className="py-lg flex flex-col gap-md"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-mono-md tabular-nums ${
                          isBookmarked
                            ? "text-light-primary dark:text-dark-primary"
                            : "text-light-on-surface-muted dark:text-dark-on-surface-muted"
                        }`}
                      >
                        {activeSurah.number}:{ayah.numberInSurah}
                        {isBookmarked ? " · Bookmarked" : ""}
                      </span>

                      <button
                        type="button"
                        onClick={() => markAyahRead(activeSurah.number, ayah.numberInSurah)}
                        aria-label={`Bookmark Ayah ${ayah.numberInSurah} as last read`}
                        className="inline-flex items-center gap-xs px-sm py-xs rounded text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
                      >
                        <span className="font-label text-label-sm">
                          {isBookmarked ? "Saved" : "Mark read"}
                        </span>
                        <span
                          className="material-symbols-outlined text-[20px]"
                          style={
                            isBookmarked ? { fontVariationSettings: "'FILL' 1" } : undefined
                          }
                          aria-hidden="true"
                        >
                          bookmark
                        </span>
                      </button>
                    </div>

                    <p
                      className={`font-arabic ${arabicTextSize} text-light-on-surface dark:text-dark-on-surface text-right leading-[2.3]`}
                      lang="ar"
                      dir="rtl"
                    >
                      {ayah.arabic}{" "}
                      <span className="text-light-primary dark:text-dark-primary text-[0.85em]">
                        ﴿{toArabicIndicDigits(ayah.numberInSurah)}﴾
                      </span>
                    </p>
                    <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface max-w-prose text-pretty">
                      {ayah.translation}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
