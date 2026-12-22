// Widget Scriptable — Prossima comitiva + meteo Mondragone
let w = new ListWidget();
w.backgroundColor = new Color("#0b1e3a");
// prossimo sabato 9:30
let now = new Date(); let d = new Date(now);
d.setHours(9,30,0,0);
let add = (6 - now.getDay() + 7) % 7;
if (add === 0 && now > d) add = 7;
d.setDate(d.getDate() + add);
let giorni = Math.ceil((d - now) / 86400000);
let t = w.addText("Prossima comitiva");
t.textColor = Color.white(); t.font = Font.boldSystemFont(16);
w.addSpacer(6);
let v = w.addText("Sabato 9:30");
v.textColor = new Color("#7fd4ff"); v.font = Font.boldSystemFont(26);
w.addSpacer(4);
let s = w.addText(giorni === 0 ? "Oggi" : giorni === 1 ? "Domani" : "Tra " + giorni + " giorni");
s.textColor = Color.white(); s.font = Font.systemFont(15);
try {
  let req = new Request("https://api.open-meteo.com/v1/forecast?latitude=41.11&longitude=13.89&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FRome");
  let j = await req.loadJSON();
  w.addSpacer(8);
  let m = w.addText("Mondragone " + Math.round(j.current.temperature_2m) + "°  •  pioggia " + j.daily.precipitation_probability_max[0] + "%");
  m.textColor = new Color("#cfeaff"); m.font = Font.systemFont(13);
} catch(e) {}
Script.setWidget(w); Script.complete();
