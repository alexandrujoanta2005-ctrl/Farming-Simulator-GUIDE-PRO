import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parseModHub } from "./modhub";

/** Reads the public official ModHub listing (search or most downloaded). */
export const searchModHub = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ title: z.enum(["fs2022", "fs2025"]), q: z.string().max(80).default("") }).parse(d))
  .handler(async ({ data }) => {
    const q = data.q.trim();
    const url = `https://www.farming-simulator.com/mods.php?lang=ro&country=ro&title=${data.title}&filter=${q ? "latest" : "mostDownloaded"}&page=0${q ? `&searchMod=${encodeURIComponent(q)}` : ""}`;
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; FSGuidePro)", Referer: "https://www.farming-simulator.com/" } });
    if (!res.ok) throw new Error(`ModHub nu răspunde (${res.status})`);
    return parseModHub(await res.text(), data.title);
  });
