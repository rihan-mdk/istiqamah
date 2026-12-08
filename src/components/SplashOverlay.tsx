"use client";

import { useEffect, useState } from "react";

export function SplashOverlay() {
  const [visible, setVisible] = useState(false);
  const [logoVisible, setLogoVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("istiqamah-splash-shown") === "1") {
        window.dispatchEvent(new Event("istiqamah:splash-closed"));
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
    window.setTimeout(() => {
      setVisible(false);
      window.dispatchEvent(new Event("istiqamah:splash-closed"));
    }, 350);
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
      {/* Subtle warm scrim for serene contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-light-surface/25"
      />

      {/* Smoothly fading-in transparent Istiqamah logo + Continue button */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center gap-lg px-lg transition-all duration-1000 ease-out ${
          logoVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-2 scale-95"
        }`}
      >
        <img
          src="/images/istiqamah-logo.png"
          alt="Istiqamah"
          className="h-[130px] sm:h-[160px] w-auto object-contain drop-shadow-[0_2px_12px_rgba(241,232,216,0.85)]"
        />

        <button
          type="button"
          onClick={handleContinue}
          className="inline-flex items-center justify-center gap-sm px-xl py-sm min-h-[44px] rounded-[2px] bg-light-primary text-light-on-primary hover:bg-light-primary-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
        >
          <span className="font-label text-label-lg">to continue</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </div>
  );
}
