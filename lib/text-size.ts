export const TEXT_SIZE_OPTIONS = [
  { id: "normal", label: "Normal", fontSize: "100%" },
  { id: "large", label: "Mare", fontSize: "112.5%" },
  { id: "xl", label: "Foarte mare", fontSize: "125%" },
] as const;

export type TextSize = (typeof TEXT_SIZE_OPTIONS)[number]["id"];
const STORAGE_KEY = "fs-guide-text-size";

export function isTextSize(value: string | null): value is TextSize {
  return TEXT_SIZE_OPTIONS.some((option) => option.id === value);
}

export function fontSizeForTextSize(size: TextSize) {
  return TEXT_SIZE_OPTIONS.find((option) => option.id === size)?.fontSize ?? "100%";
}

export function readTextSize(): TextSize {
  if (typeof window === "undefined") return "normal";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isTextSize(saved) ? saved : "normal";
  } catch {
    return "normal";
  }
}

export function applyTextSize(size: TextSize) {
  document.documentElement.style.fontSize = fontSizeForTextSize(size);
  document.documentElement.dataset["textSize"] = size;
}

export function saveTextSize(size: TextSize) {
  window.localStorage.setItem(STORAGE_KEY, size);
  applyTextSize(size);
}
