import { useSyncExternalStore } from "react";
import { fontSizeForTextSize, isTextSize, readTextSize, type TextSize } from "@/lib/text-size";

export type ThemePreference = "dark" | "light";
export type AccentPreference = "lime" | "emerald" | "gold";
export type NotificationPreferences = {
  enabled: boolean;
  guides: boolean;
  machines: boolean;
  messages: boolean;
  updates: boolean;
};
export type AppPreferences = {
  textSize: TextSize;
  theme: ThemePreference;
  accent: AccentPreference;
  animations: boolean;
  sounds: boolean;
  notifications: NotificationPreferences;
};

const STORAGE_KEY = "fs-guide-preferences-v1";
export const DEFAULT_PREFERENCES: AppPreferences = {
  textSize: "normal",
  theme: "dark",
  accent: "lime",
  animations: true,
  sounds: false,
  notifications: { enabled: true, guides: true, machines: true, messages: true, updates: true },
};

let cached: AppPreferences | undefined;
const listeners = new Set<() => void>();

function normalize(value: unknown): AppPreferences {
  const input = value && typeof value === "object" ? value as Partial<AppPreferences> : {};
  const notices: Partial<NotificationPreferences> = input.notifications && typeof input.notifications === "object" ? input.notifications : {};
  const savedTextSize = input.textSize;
  return {
    textSize: typeof savedTextSize === "string" && isTextSize(savedTextSize) ? savedTextSize : "normal",
    theme: input.theme === "light" ? "light" : "dark",
    accent: input.accent === "emerald" || input.accent === "gold" ? input.accent : "lime",
    animations: typeof input.animations === "boolean" ? input.animations : true,
    sounds: typeof input.sounds === "boolean" ? input.sounds : false,
    notifications: {
      enabled: typeof notices.enabled === "boolean" ? notices.enabled : true,
      guides: typeof notices.guides === "boolean" ? notices.guides : true,
      machines: typeof notices.machines === "boolean" ? notices.machines : true,
      messages: typeof notices.messages === "boolean" ? notices.messages : true,
      updates: typeof notices.updates === "boolean" ? notices.updates : true,
    },
  };
}

export function getPreferences(): AppPreferences {
  if (cached) return cached;
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    cached = saved ? normalize(JSON.parse(saved)) : { ...DEFAULT_PREFERENCES, textSize: readTextSize() };
  } catch {
    cached = DEFAULT_PREFERENCES;
  }
  return cached;
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribePreferences(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cached = undefined;
    listener();
  };
  if (listeners.size === 1 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

export function usePreferences() {
  return useSyncExternalStore(subscribePreferences, getPreferences, () => DEFAULT_PREFERENCES);
}

export function applyPreferences(preferences: AppPreferences) {
  const root = document.documentElement;
  root.dataset["theme"] = preferences.theme;
  root.dataset["accent"] = preferences.accent;
  root.dataset["animations"] = preferences.animations ? "on" : "off";
  root.dataset["textSize"] = preferences.textSize;
  root.style.fontSize = fontSizeForTextSize(preferences.textSize);
}

export function updatePreferences(patch: Partial<Omit<AppPreferences, "notifications">>) {
  const next = { ...getPreferences(), ...patch };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  cached = next;
  applyPreferences(next);
  emit();
  return next;
}

export function updateNotificationPreferences(patch: Partial<NotificationPreferences>) {
  const current = getPreferences();
  const next = { ...current, notifications: { ...current.notifications, ...patch } };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  cached = next;
  applyPreferences(next);
  emit();
  return next;
}
