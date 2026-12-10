"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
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

const RECENT_SURAHS_KEY = "istiqamah-recent-surahs";

const QUICK_LINKS = [
  { label: "Al-Kahf", surah: 18, ayah: 1 },
  { label: "Al-Mulk", surah: 67, ayah: 1 },
  { label: "Ayatul Kursi", surah: 2, ayah: 255 },
  { label: "Ya-Sin", surah: 36, ayah: 1 },
  { label: "Ar-Rahman", surah: 55, ayah: 1 },
];

export default function QuranPage() {
  const { store, setSelectedSurah, markAyahRead, markSurahRead } = useIstiqamah();
  const [view, setView] = useState<"index" | "reader">("index");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSurahs, setRecentSurahs] = useState<number[]>([1, 18]);

  const [ayahs, setAyahs] = useState<AyahItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [edition, setEdition] = useState<TranslationEdition>("sahih");
  const [mode, setMode] = useState<ReadingMode>("verses");
  const [wordByWord, setWordByWord] = useState(true);
  const [largeArabic, setLargeArabic] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [pendingScrollAyah, setPendingScrollAyah] = useState<number | null>(null);

  const activeSurah =
    SURAHS.find((s) => s.number === store.quran.lastSurah) ?? SURAHS[0];

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_SURAHS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as number[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRecentSurahs(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const recordRecentSurah = useCallback((surahNumber: number) => {
    setRecentSurahs((prev) => {
      const next = [surahNumber, ...prev.filter((n) => n !== surahNumber)].slice(0, 4);
      try {
        localStorage.setItem(RECENT_SURAHS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const openSurah = useCallback(
    (surahNumber: number, targetAyah?: number) => {
      setSelectedSurah(surahNumber);
      recordRecentSurah(surahNumber);
      setPendingScrollAyah(targetAyah ?? null);
      setOptionsOpen(false);
      setView("reader");
    },
    [setSelectedSurah, recordRecentSurah]
  );

  const loadSurah = useCallback(async () => {
    setLoading(true);
    const data = await fetchSurahAyahs(activeSurah.number, edition);
    setAyahs(data);
    setLoading(false);
  }, [activeSurah.number, edition]);

  useEffect(() => {
    if (view === "reader") {
      loadSurah();
    }
  }, [view, loadSurah]);

  useEffect(() => {
    if (view === "reader" && !loading && ayahs && pendingScrollAyah) {
      const el = document.getElementById(`ayah-${pendingScrollAyah}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setPendingScrollAyah(null);
    }
  }, [view, loading, ayahs, pendingScrollAyah]);

  const showBismillahHeader = activeSurah.number !== 9;

  const displayedAyahs = useMemo(() => {
    if (!ayahs) return null;
    if (activeSurah.number === 1 && ayahs.length > 1) {
      return ayahs.slice(1).map((a, idx) => ({
        ...a,
        numberInSurah: idx + 1,
      }));
    }
    return ayahs;
  }, [ayahs, activeSurah.number]);

  useEffect(() => {
    if (view !== "reader" || loading || !displayedAyahs || displayedAyahs.length === 0) {
      return;
    }

    const timers = new Map<number, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const raw = entry.target.getAttribute("data-ayah-num");
          const ayahNum = raw ? Number(raw) : NaN;
          if (Number.isNaN(ayahNum)) continue;

          if (entry.isIntersecting) {
            if (!timers.has(ayahNum)) {
              const t = window.setTimeout(() => {
                markAyahRead(activeSurah.number, ayahNum);
                timers.delete(ayahNum);
              }, 1500);
              timers.set(ayahNum, t);
            }
          } else {
            const existing = timers.get(ayahNum);
            if (existing !== undefined) {
              window.clearTimeout(existing);
              timers.delete(ayahNum);
            }
          }
        }
      },
      { threshold: 0.45 }
    );

    const nodes = document.querySelectorAll("[data-ayah-num]");
    nodes.forEach((n) => observer.observe(n));

    return () => {
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, [view, loading, displayedAyahs, activeSurah.number, mode, markAyahRead]);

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

  const arabicTextSize = largeArabic
    ? "text-[28px] sm:text-[32px]"
    : "text-[23px] sm:text-[26px]";

  // --------------------------------
  // INDEX VIEW (Image 1)
  // --------------------------------
  if (view === "index") {
    return (
      <div className="min-h-screen flex flex-col">
        {/* Clean Olive Top Bar */}
        <header className="bg-light-nav dark:bg-dark-nav text-light-on-nav dark:text-dark-on-nav px-lg py-md flex items-center justify-between gap-md">
          <h1 className="font-display text-headline-md text-light-on-nav dark:text-dark-on-nav">
            Al Qur&apos;an
          </h1>
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? "Close search" : "Search Surahs"}
            className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-full hover:bg-light-nav-active dark:hover:bg-dark-nav-active transition-colors"
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
        </header>

        <div className="max-w-3xl w-full mx-auto px-lg pt-lg flex flex-col gap-lg">
          {searchOpen && (
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Surah by name or number..."
              aria-label="Search Surahs"
              autoFocus
              className="w-full px-md py-sm rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-muted/70 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          )}

          {/* Last Read */}
          <section aria-labelledby="last-read-heading" className="flex flex-col gap-sm">
            <h2
              id="last-read-heading"
              className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted"
            >
              Last Read
            </h2>
            <div className="flex flex-wrap items-center gap-sm">
              {recentSurahs.map((num) => {
                const s = SURAHS.find((item) => item.number === num);
                if (!s) return null;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() =>
                      openSurah(
                        s.number,
                        s.number === store.quran.lastSurah ? store.quran.lastAyah : 1
                      )
                    }
                    className="px-md py-xs min-h-[36px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container/60 dark:bg-dark-surface-container/60 hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-body-md text-light-on-surface dark:text-dark-on-surface transition-colors"
                  >
                    {s.name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Quick Links */}
          <section aria-labelledby="quick-links-heading" className="flex flex-col gap-sm">
            <h2
              id="quick-links-heading"
              className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted"
            >
              Quick Links
            </h2>
            <div className="flex items-center gap-sm overflow-x-auto pb-xs">
              {QUICK_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => openSurah(item.surah, item.ayah)}
                  className="shrink-0 px-md py-xs min-h-[36px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container/60 dark:bg-dark-surface-container/60 hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-body-md text-light-on-surface dark:text-dark-on-surface transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          {/* Clean Surah List */}
          <section aria-label="Surah list" className="pb-xl">
            <ul className="divide-y divide-light-outline dark:divide-dark-outline border-t border-light-outline dark:border-dark-outline">
              {filteredSurahs.map((surah) => (
                <li key={surah.number}>
                  <button
                    type="button"
                    onClick={() => openSurah(surah.number)}
                    className="w-full py-md flex items-center justify-between gap-md text-left hover:bg-light-surface-container/40 dark:hover:bg-dark-surface-container/40 px-xs transition-colors"
                  >
                    <div className="flex items-center gap-md">
                      <span className="w-7 font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                        {surah.number}
                      </span>
                      <div className="flex flex-col">
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {surah.name}
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                          {surah.englishName}
                        </span>
                      </div>
                    </div>
                    <span
                      className="font-arabic text-[22px] text-light-on-surface dark:text-dark-on-surface"
                      lang="ar"
                      dir="rtl"
                    >
                      {surah.arabicName}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    );
  }

  // --------------------------------
  // READER VIEW (Image 2)
  // --------------------------------
  return (
    <div className="min-h-screen flex flex-col">
      {/* Clean Olive Reader Header */}
      <header className="sticky top-0 z-20 bg-light-nav dark:bg-dark-nav text-light-on-nav dark:text-dark-on-nav px-md sm:px-lg py-sm flex items-center justify-between gap-sm">
        <div className="flex items-center gap-xs min-w-0">
          <button
            type="button"
            onClick={() => setView("index")}
            aria-label="Back to Surah list"
            className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-full hover:bg-light-nav-active dark:hover:bg-dark-nav-active transition-colors shrink-0"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <select
            aria-label="Select Surah"
            value={activeSurah.number}
            onChange={(e) => openSurah(Number(e.target.value))}
            className="bg-transparent font-title text-title-md text-light-on-nav dark:text-dark-on-nav focus:outline-none cursor-pointer truncate pr-xs"
          >
            {SURAHS.map((s) => (
              <option
                key={s.number}
                value={s.number}
                className="bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface"
              >
                {s.number}. {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-xs shrink-0">
          <button
            type="button"
            onClick={() => setMode((m) => (m === "verses" ? "mushaf" : "verses"))}
            aria-label={mode === "verses" ? "Switch to Mushaf page view" : "Switch to verse view"}
            title={mode === "verses" ? "Mushaf page" : "Verse view"}
            className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-full hover:bg-light-nav-active dark:hover:bg-dark-nav-active transition-colors"
          >
            {mode === "verses" ? (
              <BookOpen className="h-5 w-5" />
            ) : (
              <List className="h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setOptionsOpen((v) => !v)}
            aria-label="Reading display options"
            aria-expanded={optionsOpen}
            className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-full hover:bg-light-nav-active dark:hover:bg-dark-nav-active transition-colors"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Collapsible Display Options */}
      {optionsOpen && (
        <div className="bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline dark:border-dark-outline px-lg py-md">
          <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-md">
            <div className="flex items-center gap-sm">
              <button
                type="button"
                onClick={() => setWordByWord((v) => !v)}
                className={`px-md py-xs min-h-[36px] rounded-[2px] border font-label text-label-sm transition-colors ${
                  wordByWord
                    ? "border-light-primary bg-light-primary text-light-on-primary dark:border-dark-primary dark:bg-dark-primary dark:text-dark-on-primary"
                    : "border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface"
                }`}
              >
                Word by Word
              </button>
              <button
                type="button"
                onClick={() => setLargeArabic((v) => !v)}
                className="px-md py-xs min-h-[36px] rounded-[2px] border border-light-outline dark:border-dark-outline font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
              >
                {largeArabic ? "A-" : "A+"}
              </button>
            </div>

            <select
              aria-label="Translation edition"
              value={edition}
              onChange={(e) => setEdition(e.target.value as TranslationEdition)}
              className="px-sm py-xs min-h-[36px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
            >
              {Object.entries(TRANSLATION_EDITIONS).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Scrollable Surah Content */}
      <main className="max-w-3xl w-full mx-auto px-lg py-lg flex flex-col gap-lg">
        {showBismillahHeader && (
          <div className="py-lg text-center border-b border-light-outline/60 dark:border-dark-outline/60">
            <p
              className="font-arabic text-[30px] sm:text-[36px] text-light-on-surface dark:text-dark-on-surface leading-[1.9]"
              lang="ar"
              dir="rtl"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
          </div>
        )}

        {loading ? (
          <div className="py-2xl text-center font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
            Loading Surah {activeSurah.name}...
          </div>
        ) : displayedAyahs === null ? (
          <div className="py-2xl flex flex-col items-center gap-md text-center">
            <p className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
              Unable to load Surah {activeSurah.name} while offline. Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={loadSurah}
              className="px-lg py-sm min-h-[44px] rounded-[2px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            >
              Retry
            </button>
          </div>
        ) : mode === "mushaf" ? (
          <div className="bg-light-surface-container/60 dark:bg-dark-surface-container/60 rounded-md p-lg border border-light-outline dark:border-dark-outline">
            <div
              dir="rtl"
              lang="ar"
              className={`font-arabic ${arabicTextSize} text-light-on-surface dark:text-dark-on-surface text-justify leading-[2.4]`}
            >
              {displayedAyahs.map((ayah) => {
                const isBookmarked =
                  store.quran.lastSurah === activeSurah.number &&
                  ayah.numberInSurah === store.quran.lastAyah;
                return (
                  <span
                    key={ayah.numberInSurah}
                    id={`ayah-${ayah.numberInSurah}`}
                    data-ayah-num={ayah.numberInSurah}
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
                      aria-label={`Bookmark Ayah ${ayah.numberInSurah}`}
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
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-light-outline dark:divide-dark-outline">
            {displayedAyahs.map((ayah) => {
              const isBookmarked =
                store.quran.lastSurah === activeSurah.number &&
                ayah.numberInSurah === store.quran.lastAyah;
              return (
                <article
                  key={ayah.numberInSurah}
                  id={`ayah-${ayah.numberInSurah}`}
                  data-ayah-num={ayah.numberInSurah}
                  className="py-lg flex flex-col gap-lg"
                >
                  {/* Ayah Number & Bookmark */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
                      {ayah.numberInSurah}
                    </span>

                    <button
                      type="button"
                      onClick={() => markAyahRead(activeSurah.number, ayah.numberInSurah)}
                      aria-label={`Bookmark Ayah ${ayah.numberInSurah}`}
                      className="inline-flex items-center justify-center w-[36px] h-[36px] rounded-full text-light-on-surface-muted dark:text-dark-on-surface-muted hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          isBookmarked
                            ? "fill-light-primary text-light-primary dark:fill-dark-primary dark:text-dark-primary"
                            : ""
                        }`}
                      />
                    </button>
                  </div>

                  {/* Word-by-Word or Full Arabic Verse */}
                  {wordByWord && ayah.words && ayah.words.length > 0 ? (
                    <div
                      dir="rtl"
                      className="flex flex-wrap items-start gap-x-lg gap-y-md"
                    >
                      {ayah.words.map((word, wIdx) => (
                        <div
                          key={wIdx}
                          className="flex flex-col items-center text-center gap-xs pb-xs border-b border-light-outline/40 dark:border-dark-outline/40 min-w-[48px]"
                        >
                          <span
                            lang="ar"
                            className={`font-arabic ${arabicTextSize} text-light-on-surface dark:text-dark-on-surface leading-[1.9]`}
                          >
                            {word.arabic}
                          </span>
                          <span
                            dir="ltr"
                            className="font-body text-[12px] leading-[16px] text-light-on-surface-muted dark:text-dark-on-surface-muted max-w-[110px]"
                          >
                            {word.translation}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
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
                  )}

                  {/* Full Verse Translation */}
                  <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface max-w-prose text-pretty">
                    {ayah.translation}
                  </p>
                </article>
              );
            })}
          </div>
        )}

        {!loading && displayedAyahs !== null && (
          <div className="pt-md pb-xl flex justify-center border-t border-light-outline dark:border-dark-outline">
            <button
              type="button"
              onClick={() => markSurahRead(activeSurah.number, activeSurah.ayahsCount)}
              className="px-xl py-sm min-h-[44px] rounded-[2px] border border-light-primary/40 dark:border-dark-primary/40 bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary hover:bg-light-primary/15 dark:hover:bg-dark-primary/25 font-label text-label-sm transition-colors"
            >
              Mark Surah read ({activeSurah.ayahsCount} ayahs)
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
