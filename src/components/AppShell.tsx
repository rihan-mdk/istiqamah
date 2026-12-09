"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Clock,
  Compass,
  Home,
  Settings,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Sidebar,
  SidebarBody,
  SidebarLink,
  type SidebarLinkItem,
} from "@/components/ui/sidebar";

const BOTTOM_NAV = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/salah", label: "Salah", icon: "schedule" },
  { href: "/quran", label: "Qur'an", icon: "menu_book" },
  { href: "/dhikr", label: "Dhikr", icon: "adjust" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  const primaryLinks: SidebarLinkItem[] = [
    {
      href: "/",
      label: "Home",
      icon: <Home className="h-5 w-5" />,
      active: pathname === "/",
    },
    {
      href: "/salah",
      label: "Salah",
      icon: <Clock className="h-5 w-5" />,
      active: pathname === "/salah",
    },
    {
      href: "/quran",
      label: "Qur'an",
      icon: <BookOpen className="h-5 w-5" />,
      active: pathname === "/quran",
    },
    {
      href: "/dhikr",
      label: "Dhikr",
      icon: <Compass className="h-5 w-5" />,
      active: pathname === "/dhikr",
    },
  ];

  const secondaryLinks: SidebarLinkItem[] = [
    {
      href: "/adhkar",
      label: "Adhkar",
      icon: <Sparkles className="h-5 w-5" />,
      active: pathname === "/adhkar",
    },
    {
      href: "/progress",
      label: "Goals & Progress",
      icon: <TrendingUp className="h-5 w-5" />,
      active: pathname === "/progress",
    },
    {
      href: "/settings",
      label: "Settings",
      icon: <Settings className="h-5 w-5" />,
      active: pathname === "/settings",
    },
  ];

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen}>
        <SidebarBody className="justify-between gap-8">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden gap-6">
            <Link
              href="/"
              onClick={() => setSidebarOpen(false)}
              className="bg-light-surface rounded px-2 py-1.5 inline-flex items-center justify-center w-fit shrink-0"
            >
              <img
                src="/images/istiqamah-logo.png"
                alt="Istiqamah"
                className="h-[34px] w-auto object-contain"
              />
            </Link>

            <nav aria-label="Primary navigation" className="flex flex-col gap-1">
              {primaryLinks.map((link) => (
                <SidebarLink key={link.href} link={link} />
              ))}
            </nav>

            <nav
              aria-label="Secondary navigation"
              className="pt-4 border-t border-light-primary-deep dark:border-dark-primary-deep flex flex-col gap-1"
            >
              {secondaryLinks.map((link) => (
                <SidebarLink key={link.href} link={link} />
              ))}
            </nav>
          </div>
        </SidebarBody>
      </Sidebar>

      {/* Main Content Shell */}
      <div className="lg:pl-[68px] min-h-screen pb-[88px] lg:pb-2xl">
        {children}
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Primary mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-light-nav dark:bg-dark-nav text-light-on-nav dark:text-dark-on-nav px-sm py-sm grid grid-cols-4 items-center"
      >
        {BOTTOM_NAV.map((item) => {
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
