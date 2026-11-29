// Comenzi implicite Farming Simulator 25.
// PC: manualul oficial GIANTS FS25 (secțiunea Controls) + lista F1 din joc pentru tastele marcate "joc".
// Xbox: manualul oficial ("Xbox Wireless Controller for Windows").
// PlayStation: aceleași funcții pe butoanele aflate în aceeași poziție (Cross=A, Circle=B, Square=X, Triangle=Y, L1/R1, L2/R2).
export type Platform = "PC" | "Xbox" | "PlayStation" | "iOS" | "Android" | "Nintendo Switch";
export type Vehicle = "toate" | "pe jos" | "tractor" | "combină" | "camion" | "remorcă" | "încărcător" | "utilaj forestier" | "construcții";

export type Keys = { [P in Platform]?: string | undefined };
export type Control = {
  id: string;
  action: string;
  keys: Keys;
  description: string;
  category: string;
  vehicles: Vehicle[];
  note?: string | undefined;
  source: "manual" | "joc";
  custom?: boolean;
};

export const CATEGORIES: { id: string; label: string; icon: string }[] = [
  { id: "tastatura", label: "Tastatură", icon: "⌨️" },
  { id: "mouse", label: "Mouse", icon: "🖱️" },
  { id: "meniu", label: "Meniuri", icon: "📋" },
  { id: "deplasare", label: "Deplasarea personajului", icon: "🚶" },
  { id: "conducere", label: "Conducerea vehiculelor", icon: "🚜" },
  { id: "combine", label: "Combine și recoltat", icon: "🌾" },
  { id: "remorci", label: "Remorci și descărcare", icon: "🚛" },
  { id: "atasare", label: "Atașarea și detașarea utilajelor", icon: "🔗" },
  { id: "incarcatoare", label: "Încărcătoare frontale și telescopice", icon: "🏗️" },
  { id: "unelte", label: "Funcțiile utilajelor (arat, semănat, cosit, balotat, forestier)", icon: "⚙️" },
  { id: "ai", label: "Pilot automat și muncitori AI", icon: "🤖" },
  { id: "lumini", label: "Lumini, claxon și motor", icon: "💡" },
  { id: "camera", label: "Cameră și interfață", icon: "🎥" },
  { id: "magazin", label: "Magazin și cumpărături", icon: "🛒" },
  { id: "constructii", label: "Construcții și plasarea obiectelor", icon: "🧱" },
  { id: "harta", label: "Hartă și navigare", icon: "🗺️" },
  { id: "radio", label: "Radio și multiplayer", icon: "📻" },
];

const c = (id: string, action: string, keys: Control["keys"], description: string, category: string, vehicles: Vehicle[], source: Control["source"] = "manual", note?: string): Control =>
  ({ id, action, keys, description, category, vehicles, source, note });

export const CONTROLS: Control[] = [
  c("menu-confirm", "Selectează / confirmă", { PC: "Enter / Click" }, "Confirmă opțiunea selectată în meniu.", "meniu", ["toate"]),
  c("menu-back", "Anulează / înapoi", { PC: "Esc" }, "Închide fereastra sau revine la ecranul anterior.", "meniu", ["toate"]),
  c("menu-delete", "Șterge / resetează", { PC: "Backspace" }, "Șterge sau resetează elementul selectat.", "meniu", ["toate"]),
  c("menu-more", "Acțiuni suplimentare", { PC: "Space" }, "Afișează acțiunile în plus din meniu.", "meniu", ["toate"]),
  c("menu-nav", "Navigare în meniu", { PC: "← ↑ → ↓" }, "Mută selecția în meniu.", "meniu", ["toate"]),
  c("menu-tabs", "Meniul anterior / următor", { PC: "Q / E" }, "Trece între paginile meniului.", "meniu", ["toate"]),

  c("move", "Mers", { PC: "W A S D", Xbox: "Stick stânga", PlayStation: "Stick stânga" }, "Deplasează personajul.", "deplasare", ["pe jos"]),
  c("look", "Privește în jur", { PC: "Săgeți / Mișcare mouse", Xbox: "Stick dreapta", PlayStation: "Stick dreapta" }, "Rotește privirea.", "deplasare", ["pe jos"]),
  c("run", "Alergare", { PC: "Shift + W A S D", Xbox: "RT", PlayStation: "R2" }, "Ține apăsat în timp ce mergi ca să alergi.", "deplasare", ["pe jos"]),
  c("jump", "Săritură", { PC: "Space", Xbox: "A", PlayStation: "Cross (✕)" }, "Personajul sare.", "deplasare", ["pe jos"]),
  c("crouch", "Ghemuire", { PC: "Ctrl" }, "Personajul se lasă jos.", "deplasare", ["pe jos"]),
  c("use", "Folosește obiectul", { PC: "R" }, "Interacționează cu obiectul din fața ta.", "deplasare", ["pe jos"]),
  c("flashlight", "Lanternă", { PC: "F" }, "Pornește sau oprește lanterna.", "deplasare", ["pe jos"], "joc"),

  c("enter", "Urcă / coboară din vehicul", { PC: "E", Xbox: "X", PlayStation: "Square (□)" }, "Intri sau ieși din vehiculul din apropiere.", "conducere", ["toate"]),
  c("steer", "Direcție, accelerație, frână", { PC: "W A S D", Xbox: "Stick stânga + RT / LT", PlayStation: "Stick stânga + R2 / L2" }, "Conduci vehiculul. Pe controller, RT accelerează și LT frânează / dă înapoi.", "conducere", ["tractor", "combină", "camion", "încărcător", "utilaj forestier"]),
  c("next-vehicle", "Vehiculul următor", { PC: "Tab", Xbox: "D-pad →", PlayStation: "D-pad →" }, "Treci direct în următorul vehicul.", "conducere", ["toate"]),
  c("prev-vehicle", "Vehiculul anterior", { PC: "Shift + Tab", Xbox: "D-pad ←", PlayStation: "D-pad ←" }, "Treci în vehiculul anterior.", "conducere", ["toate"], "joc"),
  c("cruise", "Pornește pilotul de viteză", { PC: "3" }, "Activează cruise control.", "conducere", ["tractor", "combină", "camion"]),
  c("cruise-speed", "Schimbă viteza cruise control", { PC: "1 / 2" }, "Scade sau crește viteza setată.", "conducere", ["tractor", "combină", "camion"]),
  c("refuel", "Alimentează / umple utilajul", { PC: "R", Xbox: "Click stick stânga (LS)", PlayStation: "Click stick stânga (L3)" }, "Alimentezi la pompă sau umpli utilajul de la sursă.", "conducere", ["toate"]),
  c("advanced", "Funcții avansate", { Xbox: "Ține LB / RB / LB + RB", PlayStation: "Ține L1 / R1 / L1 + R1" }, "Pe controller, ținute apăsat schimbă butoanele în funcțiile utilajului.", "conducere", ["toate"]),

  c("unload", "Descarcă", { PC: "I" }, "Descarcă încărcătura remorcii sau a combinei.", "remorci", ["remorcă", "camion", "combină"]),
  c("unload-area", "Descarcă în zonă restricționată", { PC: "Ctrl + I" }, "Descarcă și unde descărcarea normală e blocată.", "remorci", ["remorcă", "camion"], "joc"),
  c("tip-side", "Alege partea de basculare", { PC: "U" }, "Schimbă partea în care basculează remorca.", "remorci", ["remorcă", "camion"], "joc"),
  c("cover", "Deschide / închide prelata", { PC: "N" }, "Deschide sau închide capacul remorcii.", "remorci", ["remorcă"], "joc"),
  c("pipe", "Scoate / strânge țeava de descărcare", { PC: "O" }, "Țeava combinei sau a remorcii de transbordare.", "combine", ["combină", "remorcă"], "joc", "Pe unele utilaje O e o funcție a uneltei."),
  c("harvest-start", "Pornește / oprește heder-ul", { PC: "B" }, "Pornește funcția principală a utilajului (la combine, recoltarea).", "combine", ["combină"], "manual", "B e funcția uneltei; denumirea exactă apare în F1."),
  c("harvest-lower", "Coboară / ridică heder-ul", { PC: "V" }, "Lasă heder-ul la sol sau îl ridică.", "combine", ["combină"]),

  c("attach", "Atașează / detașează utilajul", { PC: "Q", Xbox: "A", PlayStation: "Cross (✕)" }, "Prinde sau desprinde unealta din spate sau din față.", "atasare", ["tractor", "camion", "încărcător"]),
  c("lower", "Ridică / coboară unealta", { PC: "V" }, "Coboară sau ridică unealta selectată.", "atasare", ["tractor", "combină"]),
  c("lower-all", "Ridică / coboară toate uneltele", { PC: "Ctrl + V" }, "Acționează toate uneltele atașate deodată.", "atasare", ["tractor"], "joc"),
  c("select-tool", "Selectează unealta atașată", { PC: "G", Xbox: "Y", PlayStation: "Triangle (△)" }, "Schimbă grupul de control / unealta comandată.", "atasare", ["tractor", "camion"]),

  c("loader", "Comandă încărcătorul frontal / telescopic", { PC: "J K N M / Click + mouse" }, "Ridici, cobori și basculezi brațul și cupa.", "incarcatoare", ["încărcător", "tractor"]),

  c("tool-fn", "Funcțiile uneltei", { PC: "B, X, O, V, Z" }, "Pornești, pliezi sau schimbi modul uneltei (plug, semănătoare, cositoare, presă de baloți, utilaje forestiere).", "unelte", ["tractor", "combină", "utilaj forestier", "încărcător"], "manual", "Fiecare utilaj folosește alte taste din acest set; lista exactă e în F1 în joc."),
  c("help", "Lista de comenzi a utilajului", { PC: "F1" }, "Afișează în joc tastele pentru vehiculul în care ești.", "unelte", ["toate"], "joc"),

  c("ai", "Muncitor AI", { PC: "H", Xbox: "B", PlayStation: "Circle (○)" }, "Angajează sau concediază un muncitor pentru vehicul.", "ai", ["tractor", "combină", "camion"]),

  c("engine", "Pornește / oprește motorul", { PC: "Enter" }, "Pornește sau oprește motorul.", "lumini", ["tractor", "combină", "camion", "încărcător"], "joc"),
  c("lights", "Lumini", { PC: "F" }, "Schimbă modul luminilor.", "lumini", ["tractor", "combină", "camion", "încărcător"], "joc"),

  c("camera", "Schimbă camera", { PC: "C", Xbox: "Click stick dreapta (RS)", PlayStation: "Click stick dreapta (R3)" }, "Treci între camera din cabină și cele exterioare.", "camera", ["toate"]),
  c("zoom", "Zoom cameră", { PC: "Page Up / Page Down / rotiță", Xbox: "D-pad ↑ / ↓", PlayStation: "D-pad ↑ / ↓" }, "Apropie sau depărtează camera.", "camera", ["toate"]),
  c("cam-move", "Mișcă camera din vehicul", { PC: "Mișcare mouse" }, "Privești în jur din vehicul.", "camera", ["toate"]),
  c("game-menu", "Meniul jocului", { PC: "Esc" }, "Deschide meniul principal în joc.", "camera", ["toate"]),
  c("timescale", "Schimbă viteza timpului", { PC: "7 / 8" }, "Încetinește sau accelerează trecerea timpului.", "camera", ["toate"]),

  c("shop", "Magazin", { PC: "P" }, "Deschide magazinul.", "magazin", ["toate"]),

  c("build", "Mod construcție", { PC: "Shift + P" }, "Deschide meniul de construcții.", "constructii", ["construcții"]),
  c("build-cam-ud", "Cameră sus / jos", { PC: "Z / X / rotiță" }, "Ridici sau cobori camera în modul construcție.", "constructii", ["construcții"]),
  c("build-rot", "Rotește camera", { PC: "Q / E / click rotiță + mișcare" }, "Rotești camera în jurul locului.", "constructii", ["construcții"]),
  c("build-tilt", "Înclină camera", { PC: "Home / End" }, "Schimbi unghiul camerei.", "constructii", ["construcții"]),
  c("build-rotate", "Rotește obiectul", { PC: "Click dreapta + mișcare" }, "Rotești clădirea înainte să o pui.", "constructii", ["construcții"]),
  c("build-place", "Plasează obiectul", { PC: "Click stânga" }, "Pui clădirea sau obiectul.", "constructii", ["construcții"]),
  c("build-cancel", "Anulează", { PC: "Esc" }, "Renunți la plasare.", "constructii", ["construcții"]),
  c("build-color", "Schimbă culoarea", { PC: "N / M" }, "Schimbi culoarea obiectului.", "constructii", ["construcții"]),

  c("map", "Hartă / minihartă", { PC: "9" }, "Schimbi modul hărții de pe ecran.", "harta", ["toate"]),

  c("radio", "Canal anterior / pornește radio / canal următor", { PC: "4 / 5 / 6" }, "Controlezi radioul.", "radio", ["toate"]),
  c("chat", "Chat (multiplayer)", { PC: "T" }, "Scrii în chat în jocul online.", "radio", ["toate"]),
];

// Tastatura și mouse-ul sunt vederi peste aceleași comenzi.
export function inCategory(ctrl: Control, cat: string): boolean {
  const pc = ctrl.keys.PC ?? "";
  if (cat === "tastatura") return !!pc && !/^(Click|Mișcare mouse)/.test(pc);
  if (cat === "mouse") return /click|mouse|rotiță/i.test(pc);
  return ctrl.category === cat;
}

export function matches(ctrl: Control, q: string): boolean {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [ctrl.action, ctrl.description, ...Object.values(ctrl.keys)].some((v) => (v ?? "").toLowerCase().includes(s));
}

export function toCsv(list: Control[]): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const platforms: Platform[] = ["PC", "Xbox", "PlayStation", "iOS", "Android", "Nintendo Switch"];
  const head = ["id", "action", ...platforms, "description", "category", "vehicles", "note"];
  return [head.join(","), ...list.map((x) => [x.id, x.action, ...platforms.map((p) => x.keys[p] ?? ""), x.description, x.category, x.vehicles.join("|"), x.note ?? ""].map(esc).join(","))].join("\n");
}

function parseCsvLine(line: string): string[] {
  const out: string[] = []; let cur = ""; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur); return out;
}

export function fromCsv(text: string): Control[] {
  const [head, ...rows] = text.split(/\r?\n/).filter((l) => l.trim());
  const h = parseCsvLine(head ?? "");
  return rows.map((r, i) => {
    const v = parseCsvLine(r); const g = (k: string) => v[h.indexOf(k)] ?? "";
    return { id: g("id") || `import-${Date.now()}-${i}`, action: g("action"), keys: { PC: g("PC") || undefined, Xbox: g("Xbox") || undefined, PlayStation: g("PlayStation") || undefined, iOS: g("iOS") || undefined, Android: g("Android") || undefined, "Nintendo Switch": g("Nintendo Switch") || undefined }, description: g("description"), category: g("category") || "tastatura", vehicles: (g("vehicles") || "toate").split("|") as Vehicle[], note: g("note") || undefined, source: "joc" as const, custom: true };
  }).filter((x) => x.action);
}
