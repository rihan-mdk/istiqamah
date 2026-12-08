"use client";

import { useEffect, useMemo, useState } from "react";
import { useIstiqamah } from "@/context/IstiqamahContext";
import { fetchSurahAyahs, SURAHS, type AyahItem } from "@/data/quran";

const PAGE_SIZE = 4;

export default function QuranPage() {
  const { store, setSelectedSurah, markAyahRead } = useIstiqamah();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageStartIdx, setPageStartIdx] = useState(0);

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

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchSurahAyahs(activeSurah.number).then((data) => {
      if (cancelled) return;
      setAyahs(data);
      const targetIdx = data.findIndex(
        (a) => a.numberInSurah >= store.quran.lastAyah
      );
      const safeIdx = targetIdx >= 0 ? Math.floor(targetIdx / PAGE_SIZE) * PAGE_SIZE : 0;
      setPageStartIdx(safeIdx);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [activeSurah.number]);

  const visibleAyahs = ayahs.slice(pageStartIdx, pageStartIdx + PAGE_SIZE);
  const firstVisible = visibleAyahs[0]?.numberInSurah ?? 1;
  const lastVisible = visibleAyahs[visibleAyahs.length - 1]?.numberInSurah ?? firstVisible;

  const dailyGoal = Math.max(1, store.settings.dailyQuranGoal);
  const goalPct = Math.min(
    100,
    Math.round((store.quran.todayReadAyahs / dailyGoal) * 100)
  );

  const handleSelectSurah = (surahNumber: number) => {
    setSelectedSurah(surahNumber);
    setDrawerOpen(false);
  };

  const handleContinueReading = () => {
    const targetIdx = ayahs.findIndex(
      (a) => a.numberInSurah >= store.quran.lastAyah
    );
    if (targetIdx >= 0) {
      setPageStartIdx(Math.floor(targetIdx / PAGE_SIZE) * PAGE_SIZE);
    }
  };

  const handleNextPage = () => {
    if (pageStartIdx + PAGE_SIZE < ayahs.length) {
      setPageStartIdx(pageStartIdx + PAGE_SIZE);
    }
  };

  const handlePrevPage = () => {
    if (pageStartIdx - PAGE_SIZE >= 0) {
      setPageStartIdx(pageStartIdx - PAGE_SIZE);
    }
  };

  const handleMarkNextRead = () => {
    const nextAyahNum = Math.min(activeSurah.ayahsCount, store.quran.lastAyah + 1);
    markAyahRead(activeSurah.number, nextAyahNum);
    const idx = ayahs.findIndex((a) => a.numberInSurah === nextAyahNum);
    if (idx >= 0 && (idx < pageStartIdx || idx >= pageStartIdx + PAGE_SIZE)) {
      setPageStartIdx(Math.floor(idx / PAGE_SIZE) * PAGE_SIZE);
    }
  };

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
        <div className="flex items-baseline justify-between gap-md">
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
              onClick={handleContinueReading}
              className="hidden sm:inline-flex items-center gap-xs font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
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
          } lg:flex lg:col-span-4 flex-col gap-sm pb-lg lg:pb-0 border-b lg:border-b-0 border-light-outline dark:border-dark-outline`}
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
          <ul className="divide-y divide-light-outline dark:divide-dark-outline max-h-[420px] overflow-y-auto pr-xs">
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

        {/* Minimal Reading Interface */}
        <section
          aria-labelledby="reading-view-heading"
          className="lg:col-span-8 flex flex-col gap-xl"
        >
          <div className="flex items-center justify-between pb-md border-b border-light-outline dark:border-dark-outline">
            <div className="flex flex-col gap-xs">
              <h2
                id="reading-view-heading"
                className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Surah {activeSurah.name}
              </h2>
              <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                {activeSurah.revelationType} · Ayahs {firstVisible}–{lastVisible} of{" "}
                {activeSurah.ayahsCount}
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

          {loading ? (
            <div className="py-xl text-center font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
              Loading Surah {activeSurah.name}...
            </div>
          ) : (
            <div className="flex flex-col gap-xl">
              {visibleAyahs.map((ayah) => {
                const isBookmarked = ayah.numberInSurah === store.quran.lastAyah;
                return (
                  <article
                    key={ayah.numberInSurah}
                    className="flex flex-col gap-md pb-lg border-b border-light-outline dark:border-dark-outline"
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
                      className="font-arabic text-headline-md text-light-on-surface dark:text-dark-on-surface text-right leading-[2.1]"
                      lang="ar"
                      dir="rtl"
                    >
                      {ayah.arabic}
                    </p>
                    <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface max-w-prose text-pretty">
                      {ayah.translation}
                    </p>
                  </article>
                );
              })}
            </div>
          )}

          {/* Reading Controls */}
          <div className="flex items-center justify-between gap-md">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={pageStartIdx === 0}
              className="inline-flex items-center justify-center gap-xs px-md py-sm min-h-[44px] rounded bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint hover:bg-light-outline dark:hover:bg-dark-outline disabled:opacity-40 transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chevron_left
              </span>
              <span className="font-label text-label-lg">Previous</span>
            </button>

            <button
              type="button"
              onClick={handleMarkNextRead}
              className="inline-flex items-center justify-center gap-xs px-lg py-sm min-h-[44px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-nav-active dark:hover:bg-dark-nav-active transition-colors duration-state-change ease-state-change"
            >
              <span className="font-label text-label-lg">Mark Ayah Read</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={pageStartIdx + PAGE_SIZE >= ayahs.length}
              className="inline-flex items-center justify-center gap-xs px-md py-sm min-h-[44px] rounded bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint hover:bg-light-outline dark:hover:bg-dark-outline disabled:opacity-40 transition-colors duration-state-change ease-state-change"
            >
              <span className="font-label text-label-lg">Next</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
