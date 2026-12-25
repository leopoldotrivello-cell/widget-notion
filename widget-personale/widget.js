// Widget personale Scriptable v3
// Dati non sensibili aggiornati da Muse tramite JSON pubblico GitHub Pages.
// Anti-cache HTTP; cache locale/iCloud solo se la rete fallisce.
const URL_BASE = "https://leopoldotrivello-cell.github.io/widget-notion/widget-personale/dati.json";
const NOME_CACHE = "widget-personale-cache-v3.json";
const VERSIONE_CODICE = "v3";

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
    d.voci.slice(0,4).every(v => v && typeof v.etichetta === "string" && typeof v.valore === "string");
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
    return { dati: { titolo: "La mia giornata", aggiornato: "", voci: [
      {etichetta:"Connessione", valore:"Non disponibile", dettaglio:"Nessuna cache"}
    ]}, origine: "errore" };
  }
}
function testo(stack, valore, size, colore, bold) {
  const t = stack.addText(String(valore || ""));
  t.font = bold ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  t.textColor = colore; t.lineLimit = 1; t.minimumScaleFactor = 0.65;
  return t;
}
async function creaWidget() {
  const { dati, origine } = await caricaDati();
  const w = new ListWidget();
  const gradiente = new LinearGradient();
  gradiente.colors = [new Color("#0F1B26"), new Color("#173142")];
  gradiente.locations = [0, 1];
  w.backgroundGradient = gradiente;
  w.setPadding(14, 16, 12, 16);
  w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

  const intestazione = w.addStack();
  intestazione.layoutHorizontally();
  intestazione.centerAlignContent();
  testo(intestazione, dati.titolo || "La mia giornata", 17, Color.white(), true);
  intestazione.addSpacer();
  testo(intestazione, "●", 10, new Color("#7ED3A6"), true);

  testo(w, "Codice " + VERSIONE_CODICE + " · " + origine + " · " + ora(), 10, new Color("#9FB3C8"), false);
  w.addSpacer(9);

  dati.voci.slice(0,4).forEach((v, i) => {
    if (i) w.addSpacer(7);
    const riga = w.addStack();
    riga.layoutHorizontally();
    riga.centerAlignContent();
    const sinistra = riga.addStack();
    sinistra.layoutVertically();
    testo(sinistra, v.etichetta.toUpperCase(), 9, new Color("#8FB8D8"), true);
    testo(sinistra, v.valore, 15, Color.white(), true);
    riga.addSpacer();
    if (v.dettaglio) {
      const destra = riga.addStack();
      destra.layoutVertically();
      testo(destra, v.dettaglio, 10, new Color("#D7E3F0"), false);
    }
  });

  if (dati.aggiornato) {
    w.addSpacer(8);
    testo(w, dati.aggiornato, 9, new Color("#7E93A8"), false);
  }
  return w;
}
const widget = await creaWidget();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
