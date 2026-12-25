// Widget personale Scriptable v7 — GRAFICA BIANCA + REFRESH
// Se la prima riga che leggi NON dice "v7 — GRAFICA BIANCA + REFRESH", stai copiando
// una copia vecchia in cache: fermati e ricarica la pagina.
// Grafica bianca stile widget Calendario Apple: sfondo bianco, testo
// nero/grigio, accenti rosso/verde/blu, carattere di sistema.
// Layout adattivo small/medium/large/extraLarge tramite config.widgetFamily.
// Dati non sensibili aggiornati da Muse tramite JSON pubblico GitHub Pages.
// Anti-cache HTTP; cache locale/iCloud solo se la rete fallisce.
const URL_BASE = "https://leopoldotrivello-cell.github.io/widget-notion/widget-personale/dati.json";
const NOME_CACHE = "widget-personale-cache-v3.json";
const VERSIONE_CODICE = "v7";
const NOME_SCRIPT = "Prototipo";

const COL = {
  sfondo: new Color("#FFFFFF"),
  nero: new Color("#000000"),
  grigioScuro: new Color("#3C3C43"),
  grigio: new Color("#8E8E93"),
  separatore: new Color("#E5E5EA"),
  rosso: new Color("#FF3B30"),
  verde: new Color("#34C759"),
  blu: new Color("#007AFF"),
  arancio: new Color("#FF9500"),
  viola: new Color("#AF52DE")
};
const ACCENTI = [COL.rosso, COL.verde, COL.blu, COL.arancio, COL.viola];
const TINTI = ["#FFECEA", "#E6F7EA", "#E6F1FF", "#FFF3E0", "#F5EAFB"];

function fm() {
  try { return FileManager.iCloud(); } catch (e) { return FileManager.local(); }
}
function percorsoCache() {
  const m = fm();
  return m.joinPath(m.documentsDirectory(), NOME_CACHE);
}
async function leggiCache() {
  const m = fm(); const p = percorsoCache();
  try {
    if (m.isFileStoredIniCloud && !m.isFileDownloaded(p)) await m.downloadFileFromiCloud(p);
    if (m.fileExists(p)) return JSON.parse(m.readString(p));
  } catch (e) {}
  return null;
}
function salvaCache(dati) {
  try { fm().writeString(percorsoCache(), JSON.stringify(dati)); } catch (e) {}
}
function valido(d) {
  return d && Array.isArray(d.voci) && d.voci.length >= 1 &&
    d.voci.slice(0, 8).every(v => v && typeof v.etichetta === "string" && typeof v.valore === "string");
}
function ora() {
  const d = new Date();
  const p = n => String(n).padStart(2, "0");
  return p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
}
async function caricaDati() {
  try {
    const req = new Request(URL_BASE + "?v=" + Date.now());
    req.timeoutInterval = 10;
    req.headers = {
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Pragma": "no-cache",
      "Expires": "0"
    };
    const dati = JSON.parse(await req.loadString());
    if (!valido(dati)) throw new Error("JSON non valido");
    salvaCache(dati);
    return { dati, origine: "rete" };
  } catch (e) {
    const cache = await leggiCache();
    if (valido(cache)) return { dati: cache, origine: "cache offline" };
    return { dati: { titolo: "Promemoria importanti", aggiornato: "", voci: [
      { etichetta: "Connessione", valore: "Non disponibile", dettaglio: "Nessuna cache" }
    ] }, origine: "errore" };
  }
}
function preset(family) {
  const presets = {
    small:      { padding: 12, titolo: 15, meta: 9,  etichetta: 8,  valore: 14, dettaglio: 9,  footer: 8,  gap: 6,  maxVoci: 2, flessibile: false, barra: 3 },
    medium:     { padding: 16, titolo: 18, meta: 10, etichetta: 9,  valore: 16, dettaglio: 10, footer: 9,  gap: 8,  maxVoci: 4, flessibile: false, barra: 3 },
    large:      { padding: 24, titolo: 25, meta: 12, etichetta: 12, valore: 23, dettaglio: 13, footer: 11, gap: 14, maxVoci: 6, flessibile: true,  barra: 4 },
    extraLarge: { padding: 28, titolo: 28, meta: 13, etichetta: 13, valore: 25, dettaglio: 14, footer: 12, gap: 16, maxVoci: 8, flessibile: true,  barra: 4 }
  };
  return presets[family] || presets.medium;
}
function testo(stack, valore, size, colore, peso, destra) {
  const t = stack.addText(String(valore || ""));
  if (peso === "bold") t.font = Font.boldSystemFont(size);
  else if (peso === "semibold") t.font = Font.semiboldSystemFont(size);
  else if (peso === "medium") t.font = Font.mediumSystemFont(size);
  else t.font = Font.systemFont(size);
  t.textColor = colore;
  t.lineLimit = 2;
  t.minimumScaleFactor = 0.65;
  if (destra) t.rightAlignText();
  return t;
}
function separatore(w) {
  const s = w.addStack();
  s.backgroundColor = COL.separatore;
  s.size = new Size(0, 1);
}
async function creaWidget() {
  const family = config.widgetFamily || "large";
  const p = preset(family);
  const { dati, origine } = await caricaDati();
  const w = new ListWidget();
  w.backgroundColor = COL.sfondo;
  w.setPadding(p.padding, p.padding, p.padding, p.padding);
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
  // Fallback: toccando il widget si apre/esegue lo script in Scriptable,
  // che ricarica i dati e aggiorna la cache. Se il nome script cambia,
  // aggiorna NOME_SCRIPT qui sopra.
  w.url = "scriptable:///run?scriptName=" + encodeURIComponent(NOME_SCRIPT);

  // Intestazione stile Calendario + verifica versione inequivocabile
  testo(w, "PROMEMORIA · V7 BIANCO ✓", p.etichetta, COL.rosso, "bold");
  const intestazione = w.addStack();
  intestazione.layoutHorizontally();
  intestazione.centerAlignContent();
  testo(intestazione, dati.titolo || "Promemoria importanti", p.titolo, COL.nero, "bold");
  intestazione.addSpacer();
  // Pulsante refresh interattivo Scriptable (iPadOS 17+, famiglie supportate).
  // Se non disponibile, resta il simbolo visivo e il tocco sul widget apre lo script.
  let pulsanteRefresh = false;
  try {
    if (typeof intestazione.addRefreshButton === "function") {
      intestazione.addRefreshButton("↻ Aggiorna");
      pulsanteRefresh = true;
    }
  } catch (e) {}
  if (!pulsanteRefresh) testo(intestazione, "↻ Aggiorna", Math.max(11, p.meta), COL.blu, "semibold");
  testo(w, "Codice " + VERSIONE_CODICE + " · " + family + " · " + origine + " · " + ora(), p.meta, COL.grigio, "regular");

  if (p.flessibile) w.addSpacer(); else w.addSpacer(p.gap);

  const voci = dati.voci.slice(0, p.maxVoci);
  voci.forEach((v, i) => {
    if (i > 0) {
      if (p.flessibile) { w.addSpacer(); separatore(w); w.addSpacer(); }
      else w.addSpacer(p.gap);
    }
    const accento = ACCENTI[i % ACCENTI.length];
    const riga = w.addStack();
    riga.layoutHorizontally();
    riga.centerAlignContent();

    const barra = riga.addStack();
    barra.backgroundColor = accento;
    barra.cornerRadius = p.barra / 2;
    barra.size = new Size(p.barra, Math.round(p.valore * 1.9));
    riga.addSpacer(10);

    const sinistra = riga.addStack();
    sinistra.layoutVertically();
    testo(sinistra, v.etichetta.toUpperCase(), p.etichetta, COL.grigio, "semibold");
    sinistra.addSpacer(3);
    testo(sinistra, v.valore, p.valore, COL.nero, "semibold");
    riga.addSpacer();

    if (v.dettaglio && family !== "small") {
      const pillola = riga.addStack();
      pillola.backgroundColor = new Color(TINTI[i % TINTI.length]);
      pillola.cornerRadius = 8;
      pillola.setPadding(5, 9, 5, 9);
      testo(pillola, v.dettaglio, p.dettaglio, COL.grigioScuro, "medium", true);
    } else if (v.dettaglio) {
      sinistra.addSpacer(2);
      testo(sinistra, v.dettaglio, p.dettaglio, COL.grigio, "regular");
    }
  });

  if (p.flessibile) w.addSpacer(); else w.addSpacer(p.gap);
  if (dati.aggiornato) testo(w, dati.aggiornato, p.footer, COL.grigio, "regular");
  return w;
}
const widget = await creaWidget();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentLarge();
}
Script.complete();
