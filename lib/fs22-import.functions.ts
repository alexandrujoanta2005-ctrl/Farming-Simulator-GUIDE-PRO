import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type CatalogEntry = {
  category: string;
  title: string;
  summary: string;
  content: string;
  brand: string;
  horsepower: number | null;
  price: number | null;
  image_url: string | null;
  gallery?: string[];
  attributes: Record<string, string>;
};

export const importFs22Catalog = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase;
    const { data: isAdmin, error: roleError } = await db.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError) throw new Error("Nu s-a putut verifica rolul administratorului.");
    if (!isAdmin) throw new Error("Doar administratorul principal poate importa catalogul FS22.");

    const [{ default: entries }, { data: categories, error: categoryError }, { data: existing, error: existingError }] = await Promise.all([
      import("./fs22-catalog.json") as Promise<{ default: CatalogEntry[] }>,
      db.from("categories").select("id,slug"),
      db.from("guides").select("title,category_id").eq("game", "FS22"),
    ]);
    if (categoryError || existingError) throw new Error("Catalogul existent nu a putut fi citit.");
    const categoryIds = new Map((categories ?? []).map((c) => [c.slug, c.id]));
    const existingTitles = new Set((existing ?? []).map((g) => `${g.category_id}:${g.title.trim().toLocaleLowerCase()}`));
    const rows = entries.flatMap((entry) => {
      const category_id = categoryIds.get(entry.category);
      const key = `${category_id}:${entry.title.trim().toLocaleLowerCase()}`;
      if (!category_id || existingTitles.has(key)) return [];
      existingTitles.add(key);
      return [{
        category_id, title: entry.title, summary: entry.summary, content: entry.content,
        brand: entry.brand, horsepower: entry.horsepower, price: entry.price,
        image_url: entry.image_url, gallery: entry.gallery ?? [], attributes: entry.attributes,
        game: "FS22", difficulty: "începător", specs: "", published: true,
      }];
    });

    let inserted = 0;
    for (let i = 0; i < rows.length; i += 50) {
      const { error } = await db.from("guides").insert(rows.slice(i, i + 50));
      if (error) throw new Error(`Importul s-a oprit după ${inserted} de intrări: ${error.message}`);
      inserted += Math.min(50, rows.length - i);
    }
    return { inserted, skipped: entries.length - rows.length, available: entries.length };
  });
