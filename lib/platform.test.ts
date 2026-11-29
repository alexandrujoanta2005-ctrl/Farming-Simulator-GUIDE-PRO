import { describe, expect, it } from "vitest";
import { detectPlatform } from "./platform";

describe("recomandarea de instalare", () => {
  it("recunoaște iPhone", () => expect(detectPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)")).toBe("ios"));
  it("recunoaște iPadOS care se prezintă ca Mac", () => expect(detectPlatform("Mozilla/5.0 (Macintosh)", "MacIntel", 5)).toBe("ios"));
  it("recunoaște Android", () => expect(detectPlatform("Mozilla/5.0 (Linux; Android 16)")).toBe("android"));
  it("folosește PC pentru celelalte dispozitive", () => expect(detectPlatform("Mozilla/5.0 (Windows NT 10.0)")).toBe("desktop"));
});
