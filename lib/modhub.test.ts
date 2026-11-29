import { describe, expect, it } from "vitest";
import { parseModHub } from "./modhub";

const html = `<div class="mod-item"><div class="mod-item__img"><a href="mod.php?mod_id=301283&title=fs2025"><img src="https://cdn31.giants-software.com/modHub/storage/00301283/iconBig.jpg"></a></div>
<div class="mod-item__content"><h4> Government Subsidy</h4><p><span>By: Realismus Modding</span></p><div class="mod-item__rating-num">4.5&nbsp;(20985)
</div></div><a href="mod.php?mod_id=301283&title=fs2025" class="button">MORE INFO</a></div>`;

describe("ModHub", () => {
  it("citește modul cu nume, autor, poză și link oficial", () => {
    expect(parseModHub(html, "fs2025")).toEqual([{ id: "301283", title: "Government Subsidy", author: "Realismus Modding",
      image: "https://cdn31.giants-software.com/modHub/storage/00301283/iconBig.jpg", rating: "4.5 (20985)",
      url: "https://www.farming-simulator.com/mod.php?mod_id=301283&title=fs2025" }]);
  });
});
