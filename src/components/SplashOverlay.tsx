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
      sessionStorage.setItem("istiqamah-splash-shown", "1");
    } catch {
      // ignore sessionStorage errors
    }

    setVisible(true);

    const fadeLogoTimer = window.setTimeout(() => {
      setLogoVisible(true);
    }, 120);

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1900);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 2450);

    return () => {
      window.clearTimeout(fadeLogoTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Istiqamah loading"
      onClick={() => {
        setExiting(true);
        window.setTimeout(() => setVisible(false), 300);
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-light-surface transition-opacity duration-500 ease-out cursor-pointer ${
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
        className="absolute inset-0 bg-light-surface/45 backdrop-blur-[1px]"
      />
      {/* Smoothly fading-in Istiqamah logo */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center px-lg transition-all duration-1000 ease-out ${
          logoVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-2 scale-95"
        }`}
      >
        <div className="rounded-md bg-light-surface/85 px-xl py-lg border border-light-outline/60">
          <img
            src="/images/istiqamah-logo.png"
            alt="Istiqamah"
            className="h-[110px] sm:h-[130px] w-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
}
