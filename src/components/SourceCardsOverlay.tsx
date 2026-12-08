"use client";

import { useEffect, useState } from "react";

const SOURCES_SEEN_KEY = "istiqamah-sources-seen";

interface ReferenceCard {
  eyebrow: string;
  title: string;
  source: string;
  description: string;
}

const REFERENCE_CARDS: ReferenceCard[] = [
  {
    eyebrow: "Verified Scripture · 1 of 3",
    title: "Qur'an Text & Meanings",
    source: "Quran.com (Uthmani Script) · Sahih International & The Clear Quran",
    description:
      "Every Surah is retrieved verbatim in Uthmani script alongside trusted translations. Verses are never generated or altered by AI.",
  },
  {
    eyebrow: "Prayer Calculation · 2 of 3",
    title: "Salah Times",
    source: "Adhan.js · MWL, ISNA, Umm al-Qura, Karachi & Egyptian",
    description:
      "Prayer times are computed locally from your chosen city or coordinates using established astronomical authorities, with support for custom masjid times.",
  },
  {
    eyebrow: "Daily Remembrance · 3 of 3",
    title: "Morning & Evening Adhkar",
    source: "Hisn al-Muslim · Sahih al-Bukhari, Muslim, Abu Dawud & at-Tirmidhi",
    description:
      "Supplications are drawn from authenticated collections with original Arabic, transliteration, meaning, and repetition counts.",
  },
];

export function SourceCardsOverlay() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    try {
      if (localStorage.getItem(SOURCES_SEEN_KEY) === "1") {
        return;
      }
    } catch {
      return;
    }

    const handleSplashClosed = () => {
      try {
        if (localStorage.getItem(SOURCES_SEEN_KEY) !== "1") {
          setOpen(true);
        }
      } catch {
        // ignore
      }
    };

    try {
      if (sessionStorage.getItem("istiqamah-splash-shown") === "1") {
        setOpen(true);
        return;
      }
    } catch {
      // ignore
    }

    window.addEventListener("istiqamah:splash-closed", handleSplashClosed);
    return () => {
      window.removeEventListener("istiqamah:splash-closed", handleSplashClosed);
    };
  }, []);

  if (!open) return null;

  const card = REFERENCE_CARDS[index];
  const isLast = index === REFERENCE_CARDS.length - 1;

  const handleNext = () => {
    if (!isLast) {
      setIndex((i) => i + 1);
    } else {
      try {
        localStorage.setItem(SOURCES_SEEN_KEY, "1");
      } catch {
        // ignore
      }
      setOpen(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trusted Islamic Sources"
      className="fixed inset-0 z-40 flex items-center justify-center p-lg bg-light-on-surface/25 dark:bg-black/45 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-md p-xl bg-light-surface/80 dark:bg-dark-surface/80 backdrop-blur-md border border-light-outline/70 dark:border-dark-outline/70 flex flex-col gap-lg">
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
            {card.eyebrow}
          </span>
          <h2 className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface">
            {card.title}
          </h2>
          <p className="font-label text-label-sm text-light-primary dark:text-dark-primary">
            {card.source}
          </p>
        </div>

        <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty">
          {card.description}
        </p>

        <div className="flex items-center justify-between pt-sm border-t border-light-outline/60 dark:border-dark-outline/60">
          <div className="flex items-center gap-xs" aria-hidden="true">
            {REFERENCE_CARDS.map((_, i) => (
              <span
                key={i}
                className={`h-[4px] rounded-full transition-all duration-state-change ${
                  i === index
                    ? "w-6 bg-light-primary dark:bg-dark-primary"
                    : "w-2 bg-light-outline dark:bg-dark-outline"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center justify-center gap-xs px-lg py-sm min-h-[40px] rounded-[2px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-deep dark:hover:bg-dark-primary-deep transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-lg">next</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
