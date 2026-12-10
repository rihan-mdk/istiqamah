"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useIstiqamah } from "@/context/IstiqamahContext";
import { CALCULATION_METHOD_LABELS, PRESET_LOCATIONS } from "@/lib/prayer";
import {
  getNotificationStatus,
  requestNotificationPermission,
  subscribeToWebPush,
  type NotificationStatus,
} from "@/lib/notifications";
import { getSupabaseClient } from "@/lib/supabase";
import { STORAGE_KEY } from "@/lib/storage";
import type { CalculationMethodKey, MadhabKey, ReminderId } from "@/types/istiqamah";

type SectionKey =
  | "location"
  | "calculation"
  | "notifications"
  | "calendar"
  | "goals"
  | "theme";

function ToggleSwitch({
  checked,
  onToggle,
  ariaLabel,
  ariaDescribedBy,
}: {
  checked: boolean;
  onToggle: () => void;
  ariaLabel?: string;
  ariaDescribedBy?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      onClick={onToggle}
      className={`relative shrink-0 inline-flex items-center w-[48px] h-[28px] rounded-full p-xs transition-colors duration-state-change ease-state-change ${
        checked
          ? "justify-end bg-light-primary dark:bg-dark-primary"
          : "justify-start bg-light-surface-tint dark:bg-dark-surface-tint"
      }`}
    >
      <span
        className={`block w-[20px] h-[20px] rounded-full ${
          checked
            ? "bg-light-on-primary dark:bg-dark-on-primary"
            : "bg-light-surface dark:bg-dark-surface"
        }`}
      />
    </button>
  );
}

function AccordionButton({
  title,
  summary,
  isOpen,
  onToggle,
}: {
  title: string;
  summary: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="w-full py-md flex items-center justify-between gap-md text-left min-h-[52px] hover:opacity-85 transition-opacity"
    >
      <span className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
        {title}
      </span>
      <div className="flex items-center gap-sm shrink-0">
        <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
          {summary}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-light-on-surface-muted dark:text-dark-on-surface-muted transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { store, updateSettings, updateReminder } = useIstiqamah();
  const [openSection, setOpenSection] = useState<SectionKey | null>(null);
  const [notifStatus, setNotifStatus] = useState<NotificationStatus>("supported");
  const [geoStatus, setGeoStatus] = useState<string>("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    setNotifStatus(getNotificationStatus());
  }, []);

  const toggleSection = (key: SectionKey) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoStatus("Geolocation is not supported in this browser.");
      return;
    }
    setGeoStatus("Detecting location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let city = "Local Area";
        let country = "Detected";

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data?.address ?? {};
            city =
              addr.city ||
              addr.town ||
              addr.village ||
              addr.municipality ||
              addr.state_district ||
              addr.state ||
              city;
            country = addr.country || country;
          }
        } catch {
          let best = PRESET_LOCATIONS[0];
          let bestDist = Infinity;
          for (const loc of PRESET_LOCATIONS) {
            const d = Math.hypot(loc.latitude - lat, loc.longitude - lon);
            if (d < bestDist) {
              bestDist = d;
              best = loc;
            }
          }
          city = `Near ${best.city}`;
          country = best.country;
        }

        updateSettings((prev) => ({
          ...prev,
          location: {
            city,
            country,
            latitude: lat,
            longitude: lon,
          },
        }));
        setGeoStatus(`Updated to ${city}, ${country}.`);
      },
      () => {
        setGeoStatus("Location access denied or unavailable.");
      }
    );
  };

  const handleToggleReminder = async (id: ReminderId, currentlyEnabled: boolean) => {
    if (!currentlyEnabled) {
      const status = await requestNotificationPermission();
      setNotifStatus(status);
      if (status === "unsupported" || status === "denied") {
        return;
      }
      await subscribeToWebPush();
    }
    updateReminder(id, { enabled: !currentlyEnabled });
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setDeleteError("");
    const client = getSupabaseClient();

    try {
      if (client) {
        const {
          data: { session },
        } = await client.auth.getSession();

        if (session?.access_token) {
          const res = await fetch("/api/account", {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          });

          if (!res.ok) {
            const body = await res.json().catch(() => ({}));
            setDeleteError(
              body.error || "Unable to delete account from database."
            );
            setDeleting(false);
            return;
          }
        }

        await client.auth.signOut();
      }

      if (typeof window !== "undefined") {
        localStorage.removeItem(STORAGE_KEY);
      }

      router.push("/login");
    } catch {
      setDeleteError("An unexpected error occurred while deleting account.");
      setDeleting(false);
    }
  };

  const activeRemindersCount = store.settings.reminders.filter((r) => r.enabled).length;

  return (
    <div className="max-w-3xl mx-auto px-lg pt-lg flex flex-col gap-xl">
      <header className="flex items-center gap-sm">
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
            Preferences
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Settings
          </h1>
        </div>
      </header>

      <main className="flex flex-col gap-xl">
        <div className="divide-y divide-light-outline dark:divide-dark-outline border-t border-b border-light-outline dark:border-dark-outline">
          {/* 1. Location */}
          <div>
            <AccordionButton
              title="Location"
              summary={store.settings.location.city}
              isOpen={openSection === "location"}
              onToggle={() => toggleSection("location")}
            />
            {openSection === "location" && (
              <div className="pb-md flex flex-col gap-sm">
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    {store.settings.location.city}, {store.settings.location.country}
                  </span>
                  <div className="flex items-center gap-sm">
                    <select
                      aria-label="Select city"
                      value={
                        PRESET_LOCATIONS.some(
                          (l) => l.city === store.settings.location.city
                        )
                          ? store.settings.location.city
                          : "custom"
                      }
                      onChange={(e) => {
                        const found = PRESET_LOCATIONS.find(
                          (l) => l.city === e.target.value
                        );
                        if (found) {
                          updateSettings((prev) => ({ ...prev, location: found }));
                          setGeoStatus("");
                        }
                      }}
                      className="px-sm py-xs min-h-[40px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-body-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      {PRESET_LOCATIONS.map((loc) => (
                        <option key={loc.city} value={loc.city}>
                          {loc.city}, {loc.country}
                        </option>
                      ))}
                      {!PRESET_LOCATIONS.some(
                        (l) => l.city === store.settings.location.city
                      ) && (
                        <option value="custom">
                          {store.settings.location.city}, {store.settings.location.country}
                        </option>
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={handleUseCurrentLocation}
                      className="px-md py-xs min-h-[40px] rounded-[2px] bg-light-surface-tint dark:bg-dark-surface-tint text-light-on-surface-tint dark:text-dark-on-surface-tint font-label text-label-sm hover:bg-light-outline dark:hover:bg-dark-outline transition-colors"
                    >
                      Detect
                    </button>
                  </div>
                </div>
                {geoStatus && (
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    {geoStatus}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 2. Prayer Calculation (Calculation Method & Asr Madhab) */}
          <div>
            <AccordionButton
              title="Prayer Calculation"
              summary={`${store.settings.madhab === "Hanafi" ? "Hanafi" : "Standard"}`}
              isOpen={openSection === "calculation"}
              onToggle={() => toggleSection("calculation")}
            />
            {openSection === "calculation" && (
              <div className="pb-md flex flex-col gap-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-sm">
                  <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    Calculation method
                  </span>
                  <select
                    aria-label="Prayer calculation method"
                    value={store.settings.calculationMethod}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        calculationMethod: e.target.value as CalculationMethodKey,
                      }))
                    }
                    className="px-sm py-xs min-h-[40px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-body-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    {Object.entries(CALCULATION_METHOD_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-sm">
                  <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    Asr juristic method
                  </span>
                  <select
                    aria-label="Asr juristic method"
                    value={store.settings.madhab}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        madhab: e.target.value as MadhabKey,
                      }))
                    }
                    className="px-sm py-xs min-h-[40px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-body-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    <option value="Shafi">Standard (Shafi, Maliki, Hanbali)</option>
                    <option value="Hanafi">Hanafi</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* 3. Notifications & Reminders */}
          <div>
            <AccordionButton
              title="Notifications & Reminders"
              summary={activeRemindersCount > 0 ? `${activeRemindersCount} active` : "Off"}
              isOpen={openSection === "notifications"}
              onToggle={() => toggleSection("notifications")}
            />
            {openSection === "notifications" && (
              <div className="pb-md flex flex-col gap-sm">
                {notifStatus === "unsupported" && (
                  <p className="p-sm rounded-[2px] bg-light-surface-container dark:bg-dark-surface-container font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    Browser notifications are not supported on this device or browser.
                  </p>
                )}
                {notifStatus === "denied" && (
                  <p className="p-sm rounded-[2px] bg-light-surface-container dark:bg-dark-surface-container font-body text-body-md text-error">
                    Notification permission was denied. Enable notifications in your browser settings to receive reminders.
                  </p>
                )}
                <div className="divide-y divide-light-outline/60 dark:divide-dark-outline/60">
                  {store.settings.reminders.map((rem) => (
                    <div
                      key={rem.id}
                      className="flex items-center justify-between gap-md py-sm"
                    >
                      <div className="flex flex-col gap-xs">
                        <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                          {rem.label}
                        </span>
                        <span className="font-body text-[13px] text-light-on-surface-muted dark:text-dark-on-surface-muted">
                          {rem.description}
                        </span>
                      </div>
                      <div className="flex items-center gap-sm">
                        {rem.time !== "" && (
                          <input
                            type="time"
                            value={rem.time}
                            aria-label={`${rem.label} time`}
                            onChange={(e) =>
                              updateReminder(rem.id, { time: e.target.value })
                            }
                            className="px-xs py-xs rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface"
                          />
                        )}
                        <ToggleSwitch
                          checked={rem.enabled}
                          ariaLabel={rem.label}
                          onToggle={() => handleToggleReminder(rem.id, rem.enabled)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4. Islamic Calendar */}
          <div>
            <AccordionButton
              title="Islamic Calendar"
              summary={store.settings.showHijri ? "Umm al-Qura" : "Hidden"}
              isOpen={openSection === "calendar"}
              onToggle={() => toggleSection("calendar")}
            />
            {openSection === "calendar" && (
              <div className="pb-md flex flex-col gap-sm">
                <div className="flex items-center justify-between gap-md py-xs">
                  <span className="font-body text-body-md text-light-on-surface-muted dark:text-dark-on-surface-muted">
                    Hijri calculation
                  </span>
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    Umm al-Qura
                  </span>
                </div>
                <div className="flex items-center justify-between gap-md py-xs">
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    Show Hijri date
                  </span>
                  <ToggleSwitch
                    checked={store.settings.showHijri}
                    ariaLabel="Show Hijri date"
                    onToggle={() =>
                      updateSettings((prev) => ({
                        ...prev,
                        showHijri: !prev.showHijri,
                      }))
                    }
                  />
                </div>
              </div>
            )}
          </div>

          {/* 5. Daily Goals */}
          <div>
            <AccordionButton
              title="Daily Goals"
              summary={`${store.settings.dailyQuranGoal} ayahs · ${store.settings.dailyDhikrGoal} dhikr`}
              isOpen={openSection === "goals"}
              onToggle={() => toggleSection("goals")}
            />
            {openSection === "goals" && (
              <div className="pb-md flex flex-col gap-sm">
                <div className="flex items-center justify-between gap-md py-xs">
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    Daily Qur&apos;an goal (ayahs)
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={store.settings.dailyQuranGoal}
                    aria-label="Daily Qur'an goal in ayahs"
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!Number.isNaN(val) && val > 0) {
                        updateSettings((prev) => ({ ...prev, dailyQuranGoal: val }));
                      }
                    }}
                    className="w-24 px-sm py-xs rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-mono text-mono-md text-right text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>

                <div className="flex items-center justify-between gap-md py-xs">
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    Daily Dhikr goal
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={store.settings.dailyDhikrGoal}
                    aria-label="Daily Dhikr goal"
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!Number.isNaN(val) && val > 0) {
                        updateSettings((prev) => ({ ...prev, dailyDhikrGoal: val }));
                      }
                    }}
                    className="w-24 px-sm py-xs rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-mono text-mono-md text-right text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 6. Theme */}
          <div>
            <AccordionButton
              title="Theme"
              summary={store.settings.theme === "dark" ? "Dark" : "Light"}
              isOpen={openSection === "theme"}
              onToggle={() => toggleSection("theme")}
            />
            {openSection === "theme" && (
              <div className="pb-md grid grid-cols-2 gap-sm">
                <button
                  type="button"
                  onClick={() =>
                    updateSettings((prev) => ({ ...prev, theme: "light" }))
                  }
                  className={`min-h-[42px] px-md py-xs rounded-[2px] border font-label text-label-sm transition-colors ${
                    store.settings.theme === "light"
                      ? "border-light-primary bg-light-primary text-light-on-primary dark:border-dark-primary dark:bg-dark-primary dark:text-dark-on-primary"
                      : "border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateSettings((prev) => ({ ...prev, theme: "dark" }))
                  }
                  className={`min-h-[42px] px-md py-xs rounded-[2px] border font-label text-label-sm transition-colors ${
                    store.settings.theme === "dark"
                      ? "border-light-primary bg-light-primary text-light-on-primary dark:border-dark-primary dark:bg-dark-primary dark:text-dark-on-primary"
                      : "border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                  }`}
                >
                  Dark
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Account (Unchanged) */}
        <section aria-labelledby="account-heading" className="flex flex-col gap-md pb-xl">
          <div className="flex items-center justify-between gap-md">
            <h2
              id="account-heading"
              className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-muted dark:text-dark-on-surface-muted"
            >
              Account
            </h2>
            <Link
              href="/login"
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
            >
              Sign in
            </Link>
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="w-full min-h-[44px] px-lg py-sm rounded-[2px] border border-error/30 bg-error/10 text-error hover:bg-error/15 font-label text-label-lg transition-colors duration-state-change ease-state-change"
            >
              Delete account
            </button>
          ) : (
            <div className="flex flex-col gap-sm p-md rounded-[2px] border border-error/30 bg-error/10">
              <p className="font-body text-body-md text-error">
                This permanently deletes your account and all saved data from the database.
              </p>
              <div className="flex items-center gap-sm">
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="flex-1 min-h-[44px] px-md py-sm rounded-[2px] bg-error text-on-error hover:opacity-90 disabled:opacity-50 font-label text-label-lg transition-opacity"
                >
                  {deleting ? "Deleting..." : "Confirm delete"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                    setDeleteError("");
                  }}
                  disabled={deleting}
                  className="px-md py-sm min-h-[44px] rounded-[2px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {deleteError && (
            <p className="font-label text-label-sm text-error">{deleteError}</p>
          )}
        </section>
      </main>
    </div>
  );
}
