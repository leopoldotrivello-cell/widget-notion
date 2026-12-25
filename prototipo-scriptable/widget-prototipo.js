// Prototipo Scriptable — dati dimostrativi
// Legge JSON da GitHub Pages, cache locale/iCloud degli ultimi dati validi.
const URL_DATI = "https://leopoldotrivello-cell.github.io/widget-notion/prototipo-scriptable/dati.json";
const NOME_CACHE = "prototipo-scriptable-cache.json";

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
async function caricaDati() {
  try {
    const req = new Request(URL_DATI);
    req.timeoutInterval = 10;
    const dati = await req.loadJSON();
    if (!valido(dati)) throw new Error("JSON non valido");
    salvaCache(dati);
    return { dati, daCache: false };
  } catch (e) {
    const cache = await leggiCache();
    if (valido(cache)) return { dati: cache, daCache: true };
    return { dati: { titolo: "Prototipo", aggiornato: "", voci: [
      {etichetta:"Connessione", valore:"Non disponibile", dettaglio:"Nessuna cache"},
      {etichetta:"Riprova", valore:"Più tardi", dettaglio:"Controlla la rete"},
      {etichetta:"Dati", valore:"Dimostrativi", dettaglio:""}
    ]}, daCache: true };
  }
}
function testo(stack, valore, size, colore, bold) {
  const t = stack.addText(String(valore || ""));
  t.font = bold ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  t.textColor = colore; t.lineLimit = 1; t.minimumScaleFactor = 0.7;
  return t;
}
async function creaWidget() {
  const { dati, daCache } = await caricaDati();
  const w = new ListWidget();
  w.backgroundColor = new Color("#101820");
  w.setPadding(16, 16, 16, 16);
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
  const titolo = testo(w, dati.titolo || "Prototipo", 17, Color.white(), true);
  testo(w, (daCache ? "Ultimi dati salvati" : "Aggiornato") + (dati.aggiornato ? " · " + dati.aggiornato : ""), 11, new Color("#9FB3C8"), false);
  w.addSpacer(10);
  dati.voci.slice(0,3).forEach((v, i) => {
    if (i) w.addSpacer(8);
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
