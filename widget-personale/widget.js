// Widget personale Scriptable v4
// Layout adattivo small/medium/large/extraLarge tramite config.widgetFamily.
// Dati non sensibili aggiornati da Muse tramite JSON pubblico GitHub Pages.
// Anti-cache HTTP; cache locale/iCloud solo se la rete fallisce.
const URL_BASE = "https://leopoldotrivello-cell.github.io/widget-notion/widget-personale/dati.json";
const NOME_CACHE = "widget-personale-cache-v3.json";
const VERSIONE_CODICE = "v4";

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
    small:      { padding: 12, titolo: 15, meta: 9,  etichetta: 8,  valore: 14, dettaglio: 9,  footer: 8,  gap: 6,  maxVoci: 2, flessibile: false },
    medium:     { padding: 16, titolo: 18, meta: 10, etichetta: 9,  valore: 16, dettaglio: 10, footer: 9,  gap: 8,  maxVoci: 4, flessibile: false },
    large:      { padding: 24, titolo: 25, meta: 12, etichetta: 12, valore: 23, dettaglio: 13, footer: 11, gap: 14, maxVoci: 6, flessibile: true },
    extraLarge: { padding: 28, titolo: 28, meta: 13, etichetta: 13, valore: 25, dettaglio: 14, footer: 12, gap: 16, maxVoci: 8, flessibile: true }
  };
  return presets[family] || presets.medium;
}
function testo(stack, valore, size, colore, bold, destra) {
  const t = stack.addText(String(valore || ""));
  t.font = bold ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  t.textColor = colore;
  t.lineLimit = 2;
  t.minimumScaleFactor = 0.65;
  if (destra) t.rightAlignText();
  return t;
}
function separatore(w) {
  const s = w.addStack();
  s.backgroundColor = new Color("#FFFFFF", 0.14);
  s.size = new Size(0, 1);
}
async function creaWidget() {
  const family = config.widgetFamily || "large";
  const p = preset(family);
  const { dati, origine } = await caricaDati();
  const w = new ListWidget();
  const gradiente = new LinearGradient();
  gradiente.colors = [new Color("#0F1B26"), new Color("#173142")];
  gradiente.locations = [0, 1];
  w.backgroundGradient = gradiente;
  w.setPadding(p.padding, p.padding, p.padding, p.padding);
  w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

  const intestazione = w.addStack();
  intestazione.layoutHorizontally();
  intestazione.centerAlignContent();
  testo(intestazione, dati.titolo || "Promemoria importanti", p.titolo, Color.white(), true);
  intestazione.addSpacer();
  testo(intestazione, "●", Math.max(10, p.meta), new Color("#7ED3A6"), true);
  testo(w, "Codice " + VERSIONE_CODICE + " · " + family + " · " + origine + " · " + ora(), p.meta, new Color("#9FB3C8"), false);

  if (p.flessibile) w.addSpacer(); else w.addSpacer(p.gap);

  const voci = dati.voci.slice(0, p.maxVoci);
  voci.forEach((v, i) => {
    if (i > 0) {
      if (p.flessibile) { w.addSpacer(); separatore(w); w.addSpacer(); }
      else w.addSpacer(p.gap);
    }
    const riga = w.addStack();
    riga.layoutHorizontally();
    riga.centerAlignContent();
    const sinistra = riga.addStack();
    sinistra.layoutVertically();
    testo(sinistra, v.etichetta.toUpperCase(), p.etichetta, new Color("#8FB8D8"), true);
    sinistra.addSpacer(3);
    testo(sinistra, v.valore, p.valore, Color.white(), true);
    riga.addSpacer();
    if (v.dettaglio && family !== "small") {
      const destra = riga.addStack();
      destra.layoutVertically();
      testo(destra, v.dettaglio, p.dettaglio, new Color("#D7E3F0"), false, true);
    } else if (v.dettaglio) {
      sinistra.addSpacer(2);
      testo(sinistra, v.dettaglio, p.dettaglio, new Color("#D7E3F0"), false);
    }
  });

  if (p.flessibile) w.addSpacer(); else w.addSpacer(p.gap);
  if (dati.aggiornato) testo(w, dati.aggiornato, p.footer, new Color("#7E93A8"), false);
  return w;
}
const widget = await creaWidget();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentLarge();
}
Script.complete();
