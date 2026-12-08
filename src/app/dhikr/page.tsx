"use client";

import { useState } from "react";
import { useIstiqamah } from "@/context/IstiqamahContext";
import { DHIKR_PRESETS } from "@/data/dhikr";

export default function DhikrPage() {
  const { store, setTasbihPreset, setTasbihTarget, incrementTasbih, resetTasbih } =
    useIstiqamah();
  const [customOpen, setCustomOpen] = useState(false);
  const [customVal, setCustomVal] = useState(String(store.dhikr.target));

  const currentPreset =
    DHIKR_PRESETS.find((p) => p.id === store.dhikr.selectedDhikrId) ??
    DHIKR_PRESETS[0];

  const targetReached = store.dhikr.count >= store.dhikr.target;

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(customVal, 10);
    if (!Number.isNaN(parsed) && parsed > 0 && parsed <= 10000) {
      setTasbihTarget(parsed);
      setCustomOpen(false);
    }
  };

  return (
    <div className="max-w-3xl w-full mx-auto px-lg pt-lg min-h-[calc(100vh-88px)] lg:min-h-[calc(100vh-48px)] flex flex-col justify-between gap-xl">
      {/* Top Header */}
      <header className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-col">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted">
            Daily Count · <span className="tabular-nums">{store.dhikr.todayTotal}</span>
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Tasbih
          </h1>
        </div>

        {/* Target Selection */}
        <div className="flex items-center gap-xs" role="group" aria-label="Tasbih target">
          {[33, 99, 100].map((val) => {
            const active = store.dhikr.target === val && !customOpen;
            return (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setTasbihTarget(val);
                  setCustomOpen(false);
                }}
                className={`px-sm py-xs min-h-[36px] rounded font-mono text-mono-md tabular-nums transition-colors duration-state-change ease-state-change ${
                  active
                    ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint hover:bg-light-outline dark:hover:bg-dark-outline"
                }`}
              >
                {val}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setCustomVal(String(store.dhikr.target));
              setCustomOpen((v) => !v);
            }}
            className={`px-sm py-xs min-h-[36px] rounded font-label text-label-sm transition-colors duration-state-change ease-state-change ${
              customOpen || ![33, 99, 100].includes(store.dhikr.target)
                ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                : "bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint hover:bg-light-outline dark:hover:bg-dark-outline"
            }`}
          >
            Custom
          </button>
        </div>
      </header>

      {customOpen && (
        <form
          onSubmit={handleApplyCustom}
          className="flex items-center justify-end gap-sm"
        >
          <input
            type="number"
            min={1}
            max={10000}
            value={customVal}
            onChange={(e) => setCustomVal(e.target.value)}
            aria-label="Custom tasbih target"
            className="w-24 px-sm py-xs rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface"
          />
          <button
            type="submit"
            className="px-md py-xs min-h-[36px] rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
          >
            Set
          </button>
        </form>
      )}

      {/* Selected Dhikr + Large Central Counter */}
      <main className="flex flex-col items-center justify-center gap-xl py-lg">
        <div className="flex flex-col items-center text-center gap-xs">
          <span
            className="font-arabic text-headline-lg text-light-primary dark:text-dark-primary"
            lang="ar"
            dir="rtl"
          >
            {currentPreset.arabic}
          </span>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            {currentPreset.transliteration}
          </h2>
          <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
            {currentPreset.meaning}
          </span>
        </div>

        {/* Large Central Counter Tap Target */}
        <button
          type="button"
          onClick={incrementTasbih}
          aria-label="Increment Dhikr count"
          className={`w-[220px] h-[220px] rounded-full border-2 flex flex-col items-center justify-center gap-xs transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
            targetReached
              ? "bg-light-primary/10 dark:bg-dark-primary/15 border-light-primary dark:border-dark-primary"
              : "bg-light-surface-container dark:bg-dark-surface-container border-light-outline dark:border-dark-outline hover:border-light-primary dark:hover:border-dark-primary active:bg-light-surface-tint dark:active:bg-dark-surface-tint"
          }`}
        >
          <span className="font-mono text-display-lg tabular-nums text-light-on-surface dark:text-dark-on-surface">
            {store.dhikr.count}
          </span>
          <span className="font-mono text-mono-md tabular-nums text-light-on-surface-muted dark:text-dark-on-surface-muted">
            / {store.dhikr.target}
          </span>
          {targetReached && (
            <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
              Target reached
            </span>
          )}
        </button>

        {/* Dhikr Selector & Reset */}
        <div className="flex flex-col items-center gap-md w-full max-w-md">
          <div className="flex flex-wrap items-center justify-center gap-sm" role="group" aria-label="Select Dhikr">
            {DHIKR_PRESETS.map((preset) => {
              const active = preset.id === currentPreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setTasbihPreset(preset.id)}
                  className={`px-md py-xs min-h-[36px] rounded font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                    active
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint hover:bg-light-outline dark:hover:bg-dark-outline"
                  }`}
                >
                  {preset.transliteration}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={resetTasbih}
            className="inline-flex items-center justify-center gap-xs px-md py-sm min-h-[44px] rounded text-light-on-surface-muted dark:text-dark-on-surface-muted hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span className="font-label text-label-lg">Reset counter</span>
          </button>
        </div>
      </main>

      <div className="h-md" />
    </div>
  );
}
