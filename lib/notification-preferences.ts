import type { NotificationPreferences } from "@/lib/preferences";

export type NotificationLike = { title: string; body: string | null; link: string | null };
type NotificationKind = keyof Omit<NotificationPreferences, "enabled">;

export function notificationKind(notification: NotificationLike): NotificationKind {
  const text = `${notification.title} ${notification.body ?? ""} ${notification.link ?? ""}`.toLocaleLowerCase("ro");
  if (/mesaj|\/mesaje|\/chat/.test(text)) return "messages";
  if (/utilaj|tractor|combin|remorc|fs25|fs26/.test(text)) return "machines";
  if (/ghid|lectur|tutorial/.test(text)) return "guides";
  return "updates";
}

export function visibleNotifications<T extends NotificationLike>(notifications: T[], preferences: NotificationPreferences): T[] {
  if (!preferences.enabled) return [];
  return notifications.filter((notification) => preferences[notificationKind(notification)]);
}
