import type { ReminderSetting } from "@/types/istiqamah";
import { getSupabaseClient } from "@/lib/supabase";
import { getTodayKey } from "@/lib/hijri";

export type NotificationStatus = "supported" | "granted" | "denied" | "unsupported";

const FIRED_STORAGE_KEY = "istiqamah-fired-reminders";

export function getNotificationStatus(): NotificationStatus {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  return "supported";
}

export async function requestNotificationPermission(): Promise<NotificationStatus> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";

  const result = await Notification.requestPermission();
  if (result === "granted") return "granted";
  if (result === "denied") return "denied";
  return "supported";
}

export async function syncRemindersToServiceWorker(
  reminders: ReminderSetting[],
  prayerTimesMap: Record<string, string>
): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.ready;
    registration.active?.postMessage({
      type: "SYNC_REMINDERS",
      payload: {
        reminders,
        prayerTimesMap,
      },
    });
  } catch {
    // ignore if service worker is not ready
  }
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    return reg;
  } catch {
    return null;
  }
}

async function showAppNotification(
  title: string,
  body: string,
  url: string,
  tag: string
): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;

  if ("serviceWorker" in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, {
        body,
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        tag,
        data: { url },
      });
      return true;
    } catch {
      // fall through
    }
  }

  new Notification(title, {
    body,
    icon: "/icons/icon-192.png",
    tag,
  });
  return true;
}

export async function sendTestNotification(): Promise<boolean> {
  return showAppNotification(
    "Istiqamah",
    "Reminders are active. May Allah grant consistency in your daily worship.",
    "/",
    "istiqamah-test"
  );
}

function subtractMinutes(hhmm: string, mins: number): string {
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return "";
  let total = h * 60 + m - mins;
  if (total < 0) total += 24 * 60;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

export async function checkAndFireDueReminders(
  reminders: ReminderSetting[],
  prayerTimesMap: Record<string, string>,
  azanTimesMap: Record<string, string>,
  now = new Date()
): Promise<void> {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const today = getTodayKey(now);
  const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  let firedMap: Record<string, boolean> = {};
  try {
    const raw = localStorage.getItem(FIRED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, boolean>;
      for (const [k, v] of Object.entries(parsed)) {
        if (k.startsWith(today)) firedMap[k] = v;
      }
    }
  } catch {
    firedMap = {};
  }

  const markAndFire = async (
    key: string,
    title: string,
    body: string,
    url: string
  ) => {
    if (firedMap[key]) return;
    firedMap[key] = true;
    try {
      localStorage.setItem(FIRED_STORAGE_KEY, JSON.stringify(firedMap));
    } catch {
      // ignore
    }
    await showAppNotification(title, body, url, key);
  };

  for (const rem of reminders) {
    if (!rem.enabled) continue;

    if (rem.id === "azan") {
      for (const [prayerName, timeStr] of Object.entries(azanTimesMap)) {
        if (timeStr === currentHHMM) {
          await markAndFire(
            `${today}:azan:${prayerName}`,
            `${prayerName} Azan`,
            `It is time for ${prayerName} Azan (${timeStr}).`,
            "/salah"
          );
        }
      }
    } else if (rem.id === "salah") {
      for (const [prayerName, timeStr] of Object.entries(prayerTimesMap)) {
        if (timeStr === currentHHMM) {
          await markAndFire(
            `${today}:salah:${prayerName}`,
            `${prayerName} Time`,
            `It is time for ${prayerName} prayer.`,
            "/salah"
          );
        }
      }
    } else if (rem.id === "pre_salah") {
      const offset = rem.preMinutes ?? 15;
      for (const [prayerName, timeStr] of Object.entries(prayerTimesMap)) {
        if (subtractMinutes(timeStr, offset) === currentHHMM) {
          await markAndFire(
            `${today}:pre_salah:${prayerName}`,
            `${prayerName} in ${offset} minutes`,
            `Prepare for ${prayerName} prayer (${timeStr}).`,
            "/salah"
          );
        }
      }
    } else if (rem.time && rem.time === currentHHMM) {
      const urlMap: Record<string, string> = {
        quran: "/quran",
        morning_adhkar: "/adhkar",
        evening_adhkar: "/adhkar",
        personal_goal: "/progress",
      };
      await markAndFire(
        `${today}:${rem.id}`,
        rem.label,
        rem.description,
        urlMap[rem.id] ?? "/"
      );
    }
  }
}

export async function subscribeToWebPush(): Promise<PushSubscription | null> {
  if (
    typeof window === "undefined" ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window)
  ) {
    return null;
  }
  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!vapidPublicKey) return null;

  try {
    const reg = await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    if (existing) return existing;

    const padding = "=".repeat((4 - (vapidPublicKey.length % 4)) % 4);
    const base64 = (vapidPublicKey + padding).replace(/-/g, "+").replace(/_/g, "/");
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }

    return await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: outputArray,
    });
  } catch {
    return null;
  }
}

export async function syncPushSubscriptionToServer(
  reminders: ReminderSetting[],
  prayerTimesMap: Record<string, string>,
  azanTimesMap: Record<string, string>
): Promise<void> {
  if (typeof window === "undefined") return;
  const client = getSupabaseClient();
  if (!client) return;

  try {
    const {
      data: { session },
    } = await client.auth.getSession();
    if (!session?.access_token) return;

    const subscription = await subscribeToWebPush();
    if (!subscription) return;

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        reminders,
        prayerTimesMap,
        azanTimesMap,
        timezone,
      }),
    });
  } catch {
    // ignore background sync failures
  }
}
