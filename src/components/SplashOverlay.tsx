"use client";

import { useEffect, useState } from "react";

export function SplashOverlay() {
  const [visible, setVisible] = useState(false);
  const [logoVisible, setLogoVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("istiqamah-splash-shown") === "1") {
        return;
      }
    } catch {
      // ignore sessionStorage errors
    }

    setVisible(true);

    const fadeLogoTimer = window.setTimeout(() => {
      setLogoVisible(true);
    }, 150);

    return () => {
      window.clearTimeout(fadeLogoTimer);
    };
  }, []);

  const handleContinue = () => {
    try {
      sessionStorage.setItem("istiqamah-splash-shown", "1");
    } catch {
      // ignore sessionStorage errors
    }
    setExiting(true);
    window.setTimeout(() => setVisible(false), 350);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Istiqamah"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-light-surface transition-opacity duration-500 ease-out ${
        exiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Background image: portrait for mobile, landscape for desktop */}
      <img
        src="/images/splash-bg-mobile.jpg"
        alt=""
        aria-hidden="true"
        className="md:hidden absolute inset-0 h-full w-full object-cover object-center"
      />
      <img
        src="/images/splash-bg-desktop.jpg"
        alt=""
        aria-hidden="true"
        className="hidden md:block absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Subtle warm cream scrim for serene contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-light-surface/35 backdrop-blur-[1px]"
      />

      {/* Smoothly fading-in Istiqamah logo + Continue button */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center gap-lg px-lg transition-all duration-1000 ease-out ${
          logoVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-2 scale-95"
        }`}
      >
        <div className="rounded-md bg-light-surface/88 px-xl py-lg border border-light-outline/60">
          <img
            src="/images/istiqamah-logo.png"
            alt="Istiqamah"
            className="h-[110px] sm:h-[130px] w-auto object-contain"
          />
        </div>

        <button
          type="button"
          onClick={handleContinue}
          className="inline-flex items-center justify-center gap-sm px-xl py-sm min-h-[44px] rounded bg-light-primary text-light-on-primary hover:bg-light-primary-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
        >
          <span className="font-label text-label-lg">Continue</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </div>
  );
}
