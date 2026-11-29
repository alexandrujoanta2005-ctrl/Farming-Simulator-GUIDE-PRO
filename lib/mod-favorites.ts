import { useCallback, useEffect, useState } from "react";
import type { ModItem } from "./modhub";

const KEY = "fsgp-mod-favorites";
const read = (): ModItem[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };

/** Favourite mods are saved on this device only. */
export function useModFavorites() {
  const [favs, setFavs] = useState<ModItem[]>([]);
  useEffect(() => {
    setFavs(read());
    const on = () => setFavs(read());
    window.addEventListener(KEY, on);
    return () => window.removeEventListener(KEY, on);
  }, []);
  const toggle = useCallback((m: ModItem) => {
    const cur = read();
    const next = cur.some((x) => x.url === m.url) ? cur.filter((x) => x.url !== m.url) : [m, ...cur];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(KEY));
  }, []);
  return { favs, isFav: (m: ModItem) => favs.some((x) => x.url === m.url), toggle };
}
