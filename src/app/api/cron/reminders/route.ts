import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import * as webpush from "web-push";
import type { ReminderSetting } from "@/types/istiqamah";

function getHHMMInTimezone(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  }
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

async function handleCron(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const url = new URL(request.url);
  const querySecret = url.searchParams.get("secret");
  const authHeader = request.headers.get("authorization");
  const bearer = authHeader?.replace(/^Bearer\s+/i, "").trim();

  if (cronSecret && bearer !== cronSecret && querySecret !== cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
  const vapidSubject = process.env.VAPID_SUBJECT || "mailto:admin@istiqamah.app";

  if (!supabaseUrl || !serviceRoleKey || !vapidPublic || !vapidPrivate) {
    return NextResponse.json(
      { error: "Missing Supabase or VAPID environment variables" },
      { status: 500 }
    );
  }

  webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: rows, error } = await supabaseAdmin
    .from("reminder_settings")
    .select("user_id, reminders, push_subscription")
    .not("push_subscription", "is", null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const now = new Date();
  let sentCount = 0;

  for (const row of rows ?? []) {
    const subscription = row.push_subscription as webpush.PushSubscription | null;
    if (!subscription) continue;

    const payloadData = (row.reminders ?? {}) as {
      items?: ReminderSetting[];
      prayerTimesMap?: Record<string, string>;
      azanTimesMap?: Record<string, string>;
      timezone?: string;
    };

    const items = Array.isArray(payloadData.items) ? payloadData.items : [];
    const prayerTimesMap = payloadData.prayerTimesMap ?? {};
    const azanTimesMap = payloadData.azanTimesMap ?? prayerTimesMap;
    const timezone = payloadData.timezone || "UTC";
    const currentHHMM = getHHMMInTimezone(now, timezone);

    const notifications: Array<{ title: string; body: string; url: string }> = [];

    for (const rem of items) {
      if (!rem.enabled) continue;
      if (rem.id === "azan") {
        for (const [name, timeStr] of Object.entries(azanTimesMap)) {
          if (timeStr === currentHHMM) {
            notifications.push({
              title: `${name} Azan`,
              body: `It is time for ${name} Azan (${timeStr}).`,
              url: "/salah",
            });
          }
        }
      } else if (rem.id === "salah") {
        for (const [name, timeStr] of Object.entries(prayerTimesMap)) {
          if (timeStr === currentHHMM) {
            notifications.push({
              title: `${name} Time`,
              body: `It is time for ${name} prayer.`,
              url: "/salah",
            });
          }
        }
      } else if (rem.id === "pre_salah") {
        const offset = rem.preMinutes ?? 15;
        for (const [name, timeStr] of Object.entries(prayerTimesMap)) {
          if (subtractMinutes(timeStr, offset) === currentHHMM) {
            notifications.push({
              title: `${name} in ${offset} minutes`,
              body: `Prepare for ${name} prayer (${timeStr}).`,
              url: "/salah",
            });
          }
        }
      } else if (rem.time && rem.time === currentHHMM) {
        const urlMap: Record<string, string> = {
          quran: "/quran",
          morning_adhkar: "/adhkar",
          evening_adhkar: "/adhkar",
          personal_goal: "/progress",
        };
        notifications.push({
          title: rem.label,
          body: rem.description,
          url: urlMap[rem.id] ?? "/",
        });
      }
    }

    for (const notif of notifications) {
      try {
        await webpush.sendNotification(subscription, JSON.stringify(notif));
        sentCount += 1;
      } catch (err: unknown) {
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? (err as { statusCode: number }).statusCode
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          await supabaseAdmin
            .from("reminder_settings")
            .update({ push_subscription: null })
            .eq("user_id", row.user_id);
        }
      }
    }
  }

  return NextResponse.json({ ok: true, sent: sentCount });
}

export async function GET(request: Request) {
  return handleCron(request);
}

export async function POST(request: Request) {
  return handleCron(request);
}
