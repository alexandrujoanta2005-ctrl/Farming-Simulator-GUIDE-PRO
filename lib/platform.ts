export type DevicePlatform = "ios" | "android" | "desktop";

export function detectPlatform(userAgent: string, platform = "", maxTouchPoints = 0): DevicePlatform {
  if (/android/i.test(userAgent)) return "android";
  if (/iphone|ipad|ipod/i.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1)) return "ios";
  return "desktop";
}
