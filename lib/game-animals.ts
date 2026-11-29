export type GameKey = "FS22" | "FS25" | "FS26";
export type Animal = { emoji: string; image: string; name: string; info: string; dlc?: string };

/** In-game animals per title. Sources: farmingsimulator.wiki.gg game pages and farming-simulator.com feature lists. */
export const GAME_ANIMALS: Record<GameKey, Animal[]> = {
  FS22: [
    { emoji: "🐄", image: "https://farmingsimulator.wiki.gg/images/FS22-Cows.jpg", name: "Vaci", info: "Holstein și Brown Swiss dau lapte; Angus și Limousin sunt pentru creștere și vânzare. Hrană: TMR, fân sau iarbă." },
    { emoji: "🐖", image: "https://farmingsimulator.wiki.gg/images/FS22-Pigs.jpg", name: "Porci", info: "Rase: German Landrace, Bentheim Black Pied, Berkshire. Hrană: porumb/sorg, grâne, proteine și rădăcinoase." },
    { emoji: "🐑", image: "https://farmingsimulator.wiki.gg/images/FS22-Sheep.jpg", name: "Oi", info: "Rase: Landrace of Bentheim, Steinschaf, Swiss Black-Brown Mountain, Black Welsh Mountain. Produc lână; mănâncă iarbă sau fân." },
    { emoji: "🐔", image: "https://farmingsimulator.wiki.gg/images/FS22-Chickens.jpg", name: "Găini", info: "Produc ouă; animalul cel mai simplu pentru început." },
    { emoji: "🐎", image: "https://farmingsimulator.wiki.gg/images/FS22-Horses.jpg", name: "Cai", info: "Se îngrijesc și se călăresc pentru a le crește valoarea." },
    { emoji: "🐝", image: "https://farmingsimulator.wiki.gg/images/FS22-Bees.jpg", name: "Albine", info: "Stupii produc miere; se pun lângă culturi înflorite." },
  ],
  FS25: [
    { emoji: "🐄", image: "https://farmingsimulator.wiki.gg/images/FS25_Cow.jpg", name: "Vaci de lapte și de carne", info: "Lapte, bălegar și creștere pentru vânzare." },
    { emoji: "🐃", image: "https://farmingsimulator.wiki.gg/images/FS25_Water_Buffalo.jpg", name: "Bivoli de apă", info: "Produc lapte de bivoliță." },
    { emoji: "🐐", image: "https://farmingsimulator.wiki.gg/images/FS25_Goat_Products_1.jpg", name: "Capre", info: "Produc lapte de capră." },
    { emoji: "🐑", image: "https://farmingsimulator.wiki.gg/images/FS25_Sheep.jpg", name: "Oi", info: "Produc lână." },
    { emoji: "🐖", image: "https://farmingsimulator.wiki.gg/images/FS25_Dynamic_Pasture_pigs.jpg", name: "Porci", info: "Crescuți pentru vânzare; hrană amestecată." },
    { emoji: "🐔", image: "https://farmingsimulator.wiki.gg/images/FS25_Chicken.jpg", name: "Găini și cocoși", info: "Produc ouă." },
    { emoji: "🐎", image: "https://farmingsimulator.wiki.gg/images/FS25_Horse.jpg", name: "Cai", info: "Îngrijire și călărie pentru valoare mai mare." },
    { emoji: "🐝", image: "https://farmingsimulator.wiki.gg/images/FS25_bees.png", name: "Albine (stupi)", info: "Produc miere." },
    { emoji: "🐂", image: "https://farmingsimulator.wiki.gg/images/FS25_Highland_Cattle_1.jpg", name: "Vite Highland", info: "Vite rezistente din expansiunea Highlands Fishing.", dlc: "Highlands Fishing Expansion" },
    { emoji: "🐄", image: "https://farmingsimulator.wiki.gg/images/FS25_Brahman_Cow.jpg", name: "Vaci Brahman", info: "Rasă adusă de expansiunea Beans & Alpacas.", dlc: "Beans & Alpacas Expansion" },
    { emoji: "🦙", image: "https://farmingsimulator.wiki.gg/images/FS25_Alpaca.jpg", name: "Alpaca", info: "Produc lână de alpaca.", dlc: "Beans & Alpacas Expansion" },
  ],
  FS26: [
    { emoji: "🐄", image: "https://www.farming-simulator.com/img/content/gamecontent/fs26/animal-cow1.jpg", name: "Vaci", info: "Au și pui (viței)." },
    { emoji: "🐑", image: "https://www.farming-simulator.com/img/content/gamecontent/fs26/animal-sheep1.jpg", name: "Oi", info: "Produc lână." },
    { emoji: "🐔", image: "https://www.farming-simulator.com/img/content/gamecontent/fs26/animal-chicken1.jpg", name: "Găini", info: "Ouăle se strâng din coteț." },
    { emoji: "🐎", image: "https://www.farming-simulator.com/img/content/gamecontent/fs26/animal-horse1.jpg", name: "Cai", info: "Disponibili la ferma de cai." },
    { emoji: "🐖", image: "https://www.farming-simulator.com/img/content/gamecontent/fs26/animal-pig1.jpg", name: "Porci", info: "Crescuți pentru vânzare." },
    { emoji: "🐐", image: "https://www.farming-simulator.com/img/content/gamecontent/fs26/animal-goat1.jpg", name: "Capre", info: "Se cresc la fermă, alături de celelalte animale." },
  ],
};

const MODHUB_TITLE: Partial<Record<GameKey, string>> = { FS22: "fs2022", FS25: "fs2025" };

/** Official ModHub search URL, or null for titles without ModHub (mobile). */
export function modHubUrl(game: GameKey, query: string): string | null {
  const title = MODHUB_TITLE[game];
  if (!title) return null;
  const q = query.trim();
  const base = `https://www.farming-simulator.com/mods.php?lang=ro&country=ro&title=${title}&filter=latest`;
  return q ? `${base}&searchMod=${encodeURIComponent(q)}` : base;
}
