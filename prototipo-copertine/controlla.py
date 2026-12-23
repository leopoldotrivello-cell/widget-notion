import json,urllib.request,datetime,sys
reg=json.load(open("registro.json")); problemi=[]
for v in reg:
 try:
  req=urllib.request.Request(v["url"],method="HEAD",headers={"User-Agent":"controllo-copertine"})
  with urllib.request.urlopen(req,timeout=20) as r: ok=r.status==200
 except Exception as e: ok=False; problemi.append(f"{v['nome']}: {v['url']} -> {e}")
 print(v["nome"],"OK" if ok else "PROBLEMA")
open("ultimo-controllo.txt","w").write(datetime.datetime.now(datetime.timezone.utc).isoformat()+"\n"+("\n".join(problemi) or "Tutto raggiungibile")+"\n")
sys.exit(1 if problemi else 0)
