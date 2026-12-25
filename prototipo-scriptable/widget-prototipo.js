// Prototipo Scriptable v2 — dati dimostrativi
// Legge JSON da GitHub Pages evitando cache HTTP; cache locale solo se la rete fallisce.
const URL_BASE = "https://leopoldotrivello-cell.github.io/widget-notion/prototipo-scriptable/dati.json";
const NOME_CACHE = "prototipo-scriptable-cache-v2.json";
const VERSIONE_CODICE = "v2";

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
  return d && Array.isArray(d.voci) && d.voci.length >= 3 &&
    d.voci.slice(0,3).every(v => v && typeof v.etichetta === "string" && typeof v.valore === "string");
}
function ora() {
  const d = new Date();
  const p = n => String(n).padStart(2, "0");
  return p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
}
async function caricaDati() {
  try {
    // Cache-buster: URL diverso a ogni esecuzione, così GitHub Pages/CDN e iOS non riusano la copia vecchia.
    const url = URL_BASE + "?v=" + Date.now();
    const req = new Request(url);
    req.timeoutInterval = 10;
    req.headers = {
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Pragma": "no-cache",
      "Expires": "0"
    };
    const testoJson = await req.loadString();
    const dati = JSON.parse(testoJson);
    if (!valido(dati)) throw new Error("JSON non valido");
    salvaCache(dati);
    return { dati, origine: "rete" };
  } catch (e) {
    const cache = await leggiCache();
    if (valido(cache)) return { dati: cache, origine: "cache offline" };
    return { dati: { titolo: "Prototipo", aggiornato: "", voci: [
      {etichetta:"Connessione", valore:"Non disponibile", dettaglio:"Nessuna cache"},
      {etichetta:"Riprova", valore:"Più tardi", dettaglio:"Controlla la rete"},
      {etichetta:"Dati", valore:"Dimostrativi", dettaglio:""}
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
  w.backgroundColor = new Color("#101820");
  w.setPadding(14, 16, 14, 16);
  // Richiesta di refresh più breve: iPadOS può comunque ritardarla.
  w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
  testo(w, dati.titolo || "Prototipo", 17, Color.white(), true);
  testo(w, "Codice " + VERSIONE_CODICE + " · " + origine + " · caricato " + ora(), 11, new Color("#9FB3C8"), false);
  if (dati.aggiornato) testo(w, dati.aggiornato, 11, new Color("#9FB3C8"), false);
  w.addSpacer(8);
  dati.voci.slice(0,3).forEach((v, i) => {
    if (i) w.addSpacer(6);
    testo(w, v.etichetta, 11, new Color("#9FB3C8"), false);
    testo(w, v.valore, 18, Color.white(), true);
    if (v.dettaglio) testo(w, v.dettaglio, 11, new Color("#D7E3F0"), false);
  });
  return w;
}
const widget = await creaWidget();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
