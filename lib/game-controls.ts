import { CONTROLS, type Control, type Keys, type Platform, type Vehicle } from "./fs25-controls";

export type ControlsGame = "FS22" | "FS25" | "FS26";
export const FS22_PC_MANUAL = "https://manuals.giants-software.com/Farming_Simulator_22/Basegame/lang/en/FS22_PC_Manual_EN.pdf";
export const FS22_PS_MANUAL = "https://manuals.giants-software.com/Farming_Simulator_22/Basegame/lang/en/FS22_PS5_Manual_EN.pdf";
export const FS26_MANUAL = "https://manuals.giants-software.com/Farming_Simulator_26/Basegame/lang/en/FS26-manual_EN.pdf";

// FS22: PC manual pp. 4–6; PlayStation manual p. 2. No FS25-only actions.
const command = (id: string, action: string, keys: Keys, description: string, category: string, vehicles: Vehicle[] = ["toate"]): Control =>
  ({ id, action, keys, description, category, vehicles, source: "manual" });

export const FS22_CONTROLS: Control[] = [
  command("menu-confirm", "Selectează / confirmă", { PC: "Enter / Click / Dublu click" }, "Confirmă opțiunea selectată în meniu.", "meniu"),
  command("menu-back", "Anulează / înapoi", { PC: "Esc" }, "Revine la ecranul anterior.", "meniu"),
  command("menu-delete", "Șterge / resetează", { PC: "Backspace" }, "Șterge sau resetează selecția.", "meniu"),
  command("menu-more", "Acțiuni suplimentare", { PC: "Space" }, "Deschide acțiunile suplimentare din meniu.", "meniu"),
  command("menu-nav", "Navigare în meniu", { PC: "← ↑ → ↓" }, "Mută selecția în meniu.", "meniu"),
  command("menu-tabs", "Meniul anterior / următor", { PC: "Q / E" }, "Trece între paginile meniului.", "meniu"),
  command("move", "Mers", { PC: "W A S D", Xbox: "Stick stânga", PlayStation: "Stick stânga" }, "Deplasează personajul.", "deplasare", ["pe jos"]),
  command("look", "Privește în jur", { PC: "Săgeți / Mișcare mouse", Xbox: "Stick dreapta", PlayStation: "Stick dreapta" }, "Rotește privirea.", "deplasare", ["pe jos"]),
  command("run", "Alergare", { PC: "Shift + W A S D", Xbox: "RT", PlayStation: "R2" }, "Aleargă în direcția aleasă.", "deplasare", ["pe jos"]),
  command("jump", "Săritură", { PC: "Space", Xbox: "A", PlayStation: "Cross (✕)" }, "Personajul sare.", "deplasare", ["pe jos"]),
  command("crouch", "Ghemuire", { PC: "Ctrl" }, "Personajul se lasă jos.", "deplasare", ["pe jos"]),
  command("use", "Folosește obiectul", { PC: "R" }, "Interacționează cu obiectul din fața ta.", "deplasare", ["pe jos"]),
  command("shop", "Magazin", { PC: "P", Xbox: "View", PlayStation: "Touchpad" }, "Deschide magazinul.", "magazin"),
  command("game-menu", "Meniul jocului", { PC: "Esc", Xbox: "Menu", PlayStation: "Options" }, "Deschide meniul jocului.", "meniu"),
  command("timescale", "Schimbă viteza timpului", { PC: "7 / 8" }, "Încetinește sau accelerează trecerea timpului.", "meniu"),
  command("chat", "Chat (multiplayer)", { PC: "T" }, "Deschide chatul în jocul online.", "radio"),
  command("map", "Hartă / minihartă", { PC: "9" }, "Schimbă modul hărții de pe ecran.", "harta"),
  command("radio", "Canal anterior / pornește radio / canal următor", { PC: "4 / 5 / 6" }, "Controlează radioul.", "radio"),
  command("steer", "Direcție, accelerație, frână", { PC: "W A S D", Xbox: "Stick stânga + RT / LT", PlayStation: "Stick stânga + R2 / L2" }, "Conduce vehiculul; trăgaciul drept accelerează, cel stâng frânează sau dă înapoi.", "conducere", ["tractor", "combină", "camion", "încărcător", "utilaj forestier"]),
  command("cam-move", "Mișcă camera din vehicul", { PC: "Săgeți / Mișcare mouse", Xbox: "Stick dreapta", PlayStation: "Stick dreapta" }, "Privește în jur din vehicul.", "camera"),
  command("enter", "Urcă / coboară din vehicul", { PC: "E", Xbox: "X", PlayStation: "Square (□)" }, "Intră sau iese din vehicul.", "conducere"),
  command("camera", "Schimbă camera", { PC: "C", Xbox: "Click stick dreapta (RS)", PlayStation: "Click stick dreapta (R3)" }, "Schimbă camera vehiculului.", "camera"),
  command("zoom", "Zoom cameră", { PC: "Page Up / Page Down / rotiță", Xbox: "D-pad ↑ / ↓", PlayStation: "D-pad ↑ / ↓" }, "Apropie sau depărtează camera.", "camera"),
  command("loader", "Comandă încărcătorul frontal / telescopic", { PC: "J K N M / Click + Mișcare mouse" }, "Controlează brațul și cupa încărcătorului.", "incarcatoare", ["încărcător", "tractor"]),
  command("unload", "Descarcă", { PC: "I" }, "Descarcă încărcătura.", "remorci", ["remorcă", "camion", "combină"]),
  command("attach", "Atașează / detașează utilajul", { PC: "Q", Xbox: "A", PlayStation: "Cross (✕)" }, "Prinde sau desprinde utilajul.", "atasare", ["tractor", "camion", "încărcător"]),
  command("next-vehicle", "Vehiculul următor", { PC: "Tab", Xbox: "D-pad →", PlayStation: "D-pad →" }, "Trece în următorul vehicul.", "conducere"),
  command("prev-vehicle", "Vehiculul anterior", { Xbox: "D-pad ←", PlayStation: "D-pad ←" }, "Trece în vehiculul anterior.", "conducere"),
  command("ai", "Muncitor AI", { PC: "H", Xbox: "B", PlayStation: "Circle (○)" }, "Angajează sau oprește un muncitor.", "ai", ["tractor", "combină", "camion"]),
  command("lower", "Ridică / coboară unealta", { PC: "V" }, "Ridică sau coboară utilajul selectat.", "atasare"),
  command("tool-fn", "Funcțiile uneltei", { PC: "B, X, O, V, Z" }, "Funcțiile disponibile depind de utilaj; F1 afișează comenzile curente.", "unelte"),
  command("select-tool", "Selectează unealta atașată", { PC: "G", Xbox: "Y", PlayStation: "Triangle (△)" }, "Schimbă grupul de control.", "atasare"),
  command("refuel", "Alimentează / umple utilajul", { PC: "R", Xbox: "Click stick stânga (LS)", PlayStation: "Click stick stânga (L3)" }, "Alimentează sau umple utilajul de la sursă.", "conducere"),
  command("cruise", "Pornește pilotul de viteză", { PC: "3" }, "Activează cruise control.", "conducere"),
  command("cruise-speed", "Schimbă viteza cruise control", { PC: "1 / 2" }, "Scade sau crește viteza setată.", "conducere"),
  command("advanced", "Funcții avansate", { Xbox: "Ține LB / RB / LB + RB", PlayStation: "Ține L1 / R1 / L1 + R1" }, "Ține apăsate butoanele pentru funcțiile suplimentare ale utilajului.", "unelte"),
  command("help", "Lista de comenzi a utilajului", { PC: "F1" }, "Deschide fereastra de ajutor cu comenzile disponibile.", "unelte"),
  command("build", "Mod construcție", { PC: "Shift + P" }, "Deschide meniul de construcții.", "constructii", ["construcții"]),
  command("build-cam-ud", "Cameră sus / jos", { PC: "Z / X / rotiță" }, "Ridică sau coboară camera.", "constructii", ["construcții"]),
  command("build-rot", "Rotește camera", { PC: "Q / E / Click rotiță + Mișcare mouse" }, "Rotește camera în modul construcție.", "constructii", ["construcții"]),
  command("build-tilt", "Înclină camera", { PC: "Home / End / Click rotiță + Mișcare mouse" }, "Schimbă unghiul camerei.", "constructii", ["construcții"]),
  command("build-rotate", "Rotește obiectul", { PC: "Click dreapta + Mișcare mouse" }, "Rotește obiectul înainte de plasare.", "constructii", ["construcții"]),
  command("build-place", "Plasează obiectul", { PC: "Click stânga" }, "Plasează obiectul selectat.", "constructii", ["construcții"]),
  command("build-cancel", "Anulează", { PC: "Esc" }, "Renunță la plasare.", "constructii", ["construcții"]),
  command("build-color", "Schimbă culoarea", { PC: "N / M" }, "Schimbă culoarea obiectului.", "constructii", ["construcții"]),
];

// FS26 official manual p. 3: numbered touch HUD, not a physical controller mapping.
const touch = (id: string, action: string, number: number, input: string, description: string, category: string): Control => ({
  ...command(id, action, { iOS: input, Android: input }, description, category),
  note: `Manual oficial FS26, pagina 3, reper HUD ${number}.`,
});
export const FS26_CONTROLS: Control[] = [
  touch("help", "Deschide ajutorul", 1, "Butonul Ajutor", "Deschide fereastra cu informații suplimentare.", "meniu"),
  touch("map", "Hartă și cumpărarea terenurilor", 2, "Butonul Hartă", "Deschide harta și cumpără câmpuri pentru extinderea fermei.", "harta"),
  touch("shop", "Magazin", 4, "Butonul Magazin", "Cumpără vehicule, utilaje și alte produse.", "magazin"),
  touch("owned", "Utilaje, animale, producții și opțiuni", 5, "Butonul de administrare a fermei", "Vezi proprietățile fermei și opțiunile jocului.", "meniu"),
  touch("minimap", "Afișează / ascunde miniharta", 6, "Butonul Minihartă", "Comută afișarea unei secțiuni a locației curente.", "harta"),
  touch("steer", "Direcția vehiculului", 7, "Apasă volanul în direcția dorită", "Virează vehiculul folosind volanul de pe ecran.", "conducere"),
  touch("next-vehicle", "Schimbă vehiculul", 8, "Butonul de schimbare a vehiculului", "Trece rapid între vehiculele deținute.", "conducere"),
  touch("seed", "Schimbă semințele", 9, "Butonul pentru semințe", "Schimbă cultura de semănat; aceeași zonă afișează nivelul de umplere al utilajului.", "unelte"),
  touch("attach", "Atașează / detașează utilajul", 10, "Butonul de atașare / detașare", "Prinde sau desprinde unealta de la vehiculul folosit.", "atasare"),
  touch("tool-fn", "Pornește / oprește utilajul", 11, "Butonul funcției utilajului", "Activează sau dezactivează funcția mașinii.", "unelte"),
  touch("ai", "Muncitor AI", 12, "Butonul Muncitor AI", "Activează sau oprește ajutorul automat.", "ai"),
  touch("enter", "Urcă / coboară din vehicul", 13, "Butonul de intrare / ieșire", "Intră sau iese din vehiculul folosit.", "conducere"),
  touch("speed", "Accelerează / încetinește", 15, "Controlul de viteză de pe ecran", "Accelerează sau încetinește și vezi viteza curentă.", "conducere"),
];

export type ControlsConfig = {
  game: ControlsGame;
  controls: Control[];
  platforms: Platform[];
  intro: string;
  sources: { label: string; url: string }[];
};
export const GAME_CONTROLS: Record<ControlsGame, ControlsConfig> = {
  FS22: { game: "FS22", controls: FS22_CONTROLS, platforms: ["PC", "Xbox", "PlayStation"], intro: "Comenzile implicite din manualele oficiale GIANTS FS22: PC/Mac, Xbox și PlayStation. Funcțiile uneltelor depind de utilaj; F1 afișează comenzile curente pe PC. O liniuță înseamnă că manualul nu indică un buton pentru platforma aleasă.", sources: [{ label: "Manual oficial FS22 — PC / Xbox, pag. 4–6", url: FS22_PC_MANUAL }, { label: "Manual oficial FS22 — PlayStation, pag. 2", url: FS22_PS_MANUAL }] },
  FS25: { game: "FS25", controls: CONTROLS, platforms: ["PC", "Xbox", "PlayStation"], intro: "Tastele implicite din manualul oficial GIANTS pentru Farming Simulator 25. Pe PlayStation, funcțiile sunt pe butoanele din aceeași poziție ca pe Xbox. Tastele pot diferi după utilaj, setările tale și moduri — în joc, F1 arată lista exactă pentru vehiculul tău.", sources: [] },
  FS26: { game: "FS26", controls: FS26_CONTROLS, platforms: ["iOS", "Android", "Nintendo Switch"], intro: "Comenzile tactile din manualul oficial GIANTS FS26, pagina 3. Reperele HUD indică pozițiile butoanelor din schema manualului. FS26 este disponibil pe iPhone/iPad, Android și Nintendo Switch; manualul public nu oferă o schemă a butoanelor fizice Switch.", sources: [{ label: "Manual oficial FS26 — comenzi tactile, pag. 3", url: FS26_MANUAL }] },
};

export const controlsStorageKey = (game: ControlsGame) => `fsgp-${game.toLowerCase()}-controls`;