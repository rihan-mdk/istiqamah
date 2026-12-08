"use client";

import { useState } from "react";
import Link from "next/link";
import { useIstiqamah } from "@/context/IstiqamahContext";
import { EVENING_ADHKAR, MORNING_ADHKAR } from "@/data/adhkar";

export default function AdhkarPage() {
  const { store, incrementAdhkar } = useIstiqamah();
  const [period, setPeriod] = useState<"morning" | "evening">("morning");

  const items = period === "morning" ? MORNING_ADHKAR : EVENING_ADHKAR;
  const countsMap = store.adhkar[period];
  const completedCount = items.filter(
    (item) => (countsMap[item.id] ?? 0) >= item.count
  ).length;
  const progressPct = Math.round((completedCount / items.length) * 100);

  return (
    <div className="max-w-3xl mx-auto px-lg pt-lg flex flex-col gap-xl">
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
              Daily Remembrance
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface">
              Adhkar
            </h1>
          </div>
        </div>
        <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
          {completedCount} / {items.length}
        </span>
      </header>

      {/* Morning / Evening Tabs */}
      <div className="flex flex-col gap-lg">
        <div className="flex flex-col gap-md">
          <div
            role="tablist"
            aria-label="Adhkar period"
            className="flex items-center gap-xl border-b border-light-outline dark:border-dark-outline"
          >
            <button
              type="button"
              role="tab"
              aria-selected={period === "morning"}
              onClick={() => setPeriod("morning")}
              className={`pb-sm border-b-2 transition-colors duration-state-change ease-state-change ${
                period === "morning"
                  ? "border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface"
                  : "border-transparent text-light-on-surface-muted dark:text-dark-on-surface-muted hover:text-light-on-surface dark:hover:text-dark-on-surface"
              }`}
            >
              <span className="font-label text-label-lg">Morning Adhkar</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === "evening"}
              onClick={() => setPeriod("evening")}
              className={`pb-sm border-b-2 transition-colors duration-state-change ease-state-change ${
                period === "evening"
                  ? "border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface"
                  : "border-transparent text-light-on-surface-muted dark:text-dark-on-surface-muted hover:text-light-on-surface dark:hover:text-dark-on-surface"
              }`}
            >
              <span className="font-label text-label-lg">Evening Adhkar</span>
            </button>
          </div>

          <div
            className="w-full h-[4px] rounded-full bg-light-surface-tint dark:bg-dark-surface-tint overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${period === "morning" ? "Morning" : "Evening"} Adhkar completion`}
          >
            <div
              className="h-full bg-light-primary dark:bg-dark-primary rounded-full transition-all duration-state-change ease-state-change"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Adhkar Panel */}
        <div role="tabpanel" className="flex flex-col divide-y divide-light-outline dark:divide-dark-outline">
          {items.map((item) => {
            const current = countsMap[item.id] ?? 0;
            const isDone = current >= item.count;
            return (
              <article key={item.id} className="py-lg flex flex-col gap-md">
                <div className="flex items-center justify-between gap-md">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    {item.title} · {item.count}x
                  </span>

                  <button
                    type="button"
                    onClick={() => incrementAdhkar(period, item.id, item.count)}
                    disabled={isDone}
                    aria-label={`${item.title}: ${current} of ${item.count} completed`}
                    className={`px-md py-xs min-h-[36px] rounded-full font-mono text-label-sm tabular-nums transition-colors duration-state-change ease-state-change ${
                      isDone
                        ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                        : "bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint hover:bg-light-outline dark:hover:bg-dark-outline"
                    }`}
                  >
                    {current} / {item.count}
                  </button>
                </div>

                <p
                  className="font-arabic text-headline-md text-light-on-surface dark:text-dark-on-surface text-right leading-[2.1]"
                  lang="ar"
                  dir="rtl"
                >
                  {item.arabic}
                </p>
                <p className="font-body text-body-md italic text-light-on-surface-muted dark:text-dark-on-surface-muted text-pretty">
                  {item.transliteration}
                </p>
                <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface max-w-prose text-pretty">
                  {item.meaning}
                </p>
                <span className="font-label text-label-sm text-light-on-surface-muted dark:text-dark-on-surface-muted opacity-80">
                  {item.source}
                </span>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
