export type ModItem = { id: string; title: string; author: string; image: string; rating: string; url: string };

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();

/** Parses the official ModHub listing HTML into mod cards. */
export function parseModHub(html: string, title: string): ModItem[] {
  const out: ModItem[] = [];
  const re = /<div class="mod-item">([\s\S]*?)MORE INFO<\/a>/g;
  for (const m of html.matchAll(re)) {
    const b = m[1] ?? "";
    const id = /mod_id=(\d+)/.exec(b)?.[1];
    const name = /<h4>([\s\S]*?)<\/h4>/.exec(b)?.[1];
    if (!id || !name) continue;
    out.push({
      id,
      title: decode(name.replace(/<[^>]+>/g, "")),
      author: decode((/<span>\s*By:\s*([\s\S]*?)<\/span>/.exec(b)?.[1] ?? "").replace(/<[^>]+>/g, "")),
      image: /<img src="(https:\/\/[^"]+)"/.exec(b)?.[1] ?? "",
      rating: decode(/mod-item__rating-num">([\s\S]*?)<\/div>/.exec(b)?.[1] ?? ""),
      url: `https://www.farming-simulator.com/mod.php?mod_id=${id}&title=${title}`,
    });
  }
  return out;
}
