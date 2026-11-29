import { describe, expect, it } from "vitest";
import { fontSizeForTextSize, isTextSize } from "./text-size";

describe("dimensiunea textului și a butoanelor", () => {
  it("păstrează dimensiunea normală la 100%", () => {
    expect(fontSizeForTextSize("normal")).toBe("100%");
  });

  it("mărește varianta Mare la 112,5%", () => {
    expect(fontSizeForTextSize("large")).toBe("112.5%");
  });

  it("mărește varianta Foarte mare la 125%", () => {
    expect(fontSizeForTextSize("xl")).toBe("125%");
  });

  it("respinge o valoare necunoscută din dispozitiv", () => {
    expect(isTextSize("enorm")).toBe(false);
  });
});
