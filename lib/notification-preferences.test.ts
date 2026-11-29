import { describe, expect, it } from "vitest";
import { DEFAULT_PREFERENCES } from "./preferences";
import { visibleNotifications } from "./notification-preferences";

const all = DEFAULT_PREFERENCES.notifications;
const items = [
  { title: "Ghid nou despre semănat", body: null, link: "/ghid/1" },
  { title: "Tractor FS25 adăugat", body: null, link: null },
  { title: "Mesaj de la administrator", body: null, link: "/mesaje" },
  { title: "Actualizare disponibilă", body: null, link: null },
];

describe("preferințele de notificări", () => {
  it("dezactivarea generală ascunde toate notificările", () => {
    expect(visibleNotifications(items, { ...all, enabled: false })).toEqual([]);
  });

  it("dezactivarea utilajelor păstrează celelalte notificări", () => {
    expect(visibleNotifications(items, { ...all, machines: false }).map((item) => item.title)).toEqual([
      "Ghid nou despre semănat", "Mesaj de la administrator", "Actualizare disponibilă",
    ]);
  });

  it("dezactivarea mesajelor elimină doar mesajele", () => {
    expect(visibleNotifications(items, { ...all, messages: false })).toHaveLength(3);
    expect(visibleNotifications(items, { ...all, messages: false }).some((item) => item.link === "/mesaje")).toBe(false);
  });
});
