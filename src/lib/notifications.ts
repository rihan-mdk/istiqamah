import type { ReminderSetting } from "@/types/istiqamah";

export type NotificationStatus = "supported" | "granted" | "denied" | "unsupported";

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

export async function sendTestNotification(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;

  if ("serviceWorker" in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification("Istiqamah", {
        body: "Reminders are active. May Allah grant consistency in your daily worship.",
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        tag: "istiqamah-test",
      });
      return true;
    } catch {
      // fall through to Notification constructor
    }
  }

  new Notification("Istiqamah", {
    body: "Reminders are active. May Allah grant consistency in your daily worship.",
    icon: "/icons/icon-192.png",
  });
  return true;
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
