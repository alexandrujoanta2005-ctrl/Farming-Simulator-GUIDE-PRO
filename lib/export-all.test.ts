import { describe, it, expect } from "vitest";
import { collectImageUrls, imageFileName } from "./export-all";
describe("export", () => {
  it("găsește imaginile din câmpuri imbricate", () => {
    const s = collectImageUrls({ a: "https://x.com/a.png", b: ["https://y.com/b.jpg?x=1", "text"], c: { d: "https://p.co/storage/v1/object/sign/images/z" } });
    expect(s.size).toBe(3);
  });
  it("numește fișierele după tip", () => { expect(imageFileName(0, "https://a/b", "image/webp")).toBe("images/00001.webp"); });
});
