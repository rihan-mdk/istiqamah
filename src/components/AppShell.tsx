"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useIstiqamah } from "@/context/IstiqamahContext";
import { getHeaderDateLabel } from "@/lib/hijri";

const PRIMARY_NAV = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/salah", label: "Salah", icon: "schedule" },
  { href: "/quran", label: "Qur'an", icon: "menu_book" },
  { href: "/dhikr", label: "Dhikr", icon: "adjust" },
];

const SECONDARY_NAV = [
  { href: "/adhkar", label: "Adhkar", icon: "wb_twilight" },
  { href: "/progress", label: "Goals & Progress", icon: "insights" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

const METHOD_ABBR: Record<string, string> = {
  MuslimWorldLeague: "MWL",
  NorthAmerica: "ISNA",
  Egyptian: "Egypt",
  UmmAlQura: "Umm al-Qura",
  Karachi: "Karachi",
  MoonsightingCommittee: "Moonsighting",
  Singapore: "MUIS",
  Dubai: "Dubai",
  Qatar: "Qatar",
  Kuwait: "Kuwait",
  Tehran: "Tehran",
  Turkey: "Diyanet",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { store, hydrated } = useIstiqamah();
  const dateLabel = hydrated ? getHeaderDateLabel(store.settings.showHijri) : "\u00A0";
  const methodAbbr = METHOD_ABBR[store.settings.calculationMethod] ?? "MWL";

  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body">
      {/* Desktop Left Olive Rail */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[240px] bg-light-nav dark:bg-dark-nav text-light-on-nav dark:text-dark-on-nav flex-col justify-between p-lg z-30">
        <div className="flex flex-col gap-xl">
          <div className="flex flex-col gap-sm pb-md border-b border-light-primary-deep dark:border-dark-primary-deep">
            <Link
              href="/"
              className="bg-light-surface dark:bg-light-surface rounded px-sm py-xs inline-flex items-center justify-center w-fit"
            >
              <img
                src="/images/istiqamah-logo.png"
                alt="Istiqamah"
                className="h-[40px] w-auto object-contain"
              />
            </Link>
            <span className="font-label text-label-sm text-light-on-nav dark:text-dark-on-nav opacity-80">
              {dateLabel}
            </span>
          </div>

          <nav aria-label="Primary navigation">
            <ul className="flex flex-col gap-xs">
              {PRIMARY_NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-md px-md py-sm min-h-[44px] rounded transition-colors duration-state-change ease-state-change ${
                        active
                          ? "bg-light-nav-active dark:bg-dark-nav-active text-light-on-nav dark:text-dark-on-nav"
                          : "text-light-on-nav dark:text-dark-on-nav opacity-80 hover:opacity-100 hover:bg-light-nav-active dark:hover:bg-dark-nav-active"
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-[20px]"
                        style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="font-label text-label-lg">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <nav
            aria-label="Secondary navigation"
            className="pt-md border-t border-light-primary-deep dark:border-dark-primary-deep"
          >
            <ul className="flex flex-col gap-xs">
              {SECONDARY_NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-md px-md py-sm min-h-[44px] rounded transition-colors duration-state-change ease-state-change ${
                        active
                          ? "bg-light-nav-active dark:bg-dark-nav-active text-light-on-nav dark:text-dark-on-nav"
                          : "text-light-on-nav dark:text-dark-on-nav opacity-80 hover:opacity-100 hover:bg-light-nav-active dark:hover:bg-dark-nav-active"
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-[20px]"
                        style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="font-label text-label-lg">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="pt-md border-t border-light-primary-deep dark:border-dark-primary-deep">
          <span className="font-label text-label-sm text-light-on-nav dark:text-dark-on-nav opacity-80">
            {store.settings.location.city}, {store.settings.location.country} · {methodAbbr}
          </span>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="lg:pl-[240px] min-h-screen pb-[88px] lg:pb-2xl">{children}</div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Primary mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-light-nav dark:bg-dark-nav text-light-on-nav dark:text-dark-on-nav px-sm py-sm grid grid-cols-4 items-center"
      >
        {PRIMARY_NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-xs py-xs min-h-[48px] rounded transition-opacity duration-state-change ease-state-change ${
                active
                  ? "bg-light-nav-active dark:bg-dark-nav-active text-light-on-nav dark:text-dark-on-nav"
                  : "text-light-on-nav dark:text-dark-on-nav opacity-75 hover:opacity-100"
              }`}
            >
              <span
                className="material-symbols-outlined text-[22px]"
                style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="font-label text-label-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
