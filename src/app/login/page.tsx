"use client";

import Link from "next/link";
import { Auth } from "@/components/ui/auth-form-1";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-lg overflow-hidden bg-light-surface dark:bg-dark-surface">
      {/* Hero Background (responsive portrait on mobile, landscape on desktop) */}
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
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-light-surface/35 dark:bg-dark-surface/55"
      />

      {/* Centered Glassmorphic Auth Card */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-lg">
        <Link href="/" aria-label="Istiqamah Home">
          <img
            src="/images/istiqamah-logo.png"
            alt="Istiqamah"
            className="h-[104px] w-auto object-contain drop-shadow-[0_2px_10px_rgba(241,232,216,0.85)]"
          />
        </Link>

        <Auth />

        <Link
          href="/"
          className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface bg-light-surface/75 dark:bg-dark-surface/75 backdrop-blur-sm px-md py-xs rounded-[2px] border border-light-outline/60 dark:border-dark-outline/60 hover:bg-light-surface/90 dark:hover:bg-dark-surface/90 transition-colors"
        >
          Continue without account
        </Link>
      </div>
    </div>
  );
}
