// Widget Scriptable — Ore di pionierato Leopoldo
// Incolla in Scriptable, imposta oreFatte e obiettivo. Tocca per aggiornare.
let oreFatte = 20.7; // aggiorna qui
let obiettivo = 50;
let w = new ListWidget();
w.backgroundColor = new Color("#0b1e3a");
let t = w.addText("Ore di pionierato");
t.textColor = Color.white(); t.font = Font.boldSystemFont(16);
w.addSpacer(8);
let v = w.addText(oreFatte.toFixed(1).replace(".",",") + " / " + obiettivo + " h");
v.textColor = new Color("#7fd4ff"); v.font = Font.boldSystemFont(28);
w.addSpacer(6);
let pct = Math.min(100, Math.round(oreFatte/obiettivo*100));
let p = w.addText(pct + "%  •  mancano " + (obiettivo-oreFatte).toFixed(1).replace(".",",") + " h");
p.textColor = Color.white(); p.font = Font.systemFont(14);
// barra
w.addSpacer(10);
let bar = w.addStack(); bar.size = new Size(140,8); bar.cornerRadius = 4; bar.backgroundColor = new Color("#ffffff33");
let fill = bar.addStack(); fill.size = new Size(140*pct/100,8); fill.cornerRadius = 4; fill.backgroundColor = new Color("#7fd4ff");
Script.setWidget(w); Script.complete();
