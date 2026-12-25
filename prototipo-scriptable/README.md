# Prototipo Scriptable v2

Dati dimostrativi letti da `dati.json` su GitHub Pages.

## Correzione cache
La v2 aggiunge a ogni esecuzione un parametro univoco all'URL (`?v=timestamp`), header `Cache-Control: no-cache`, refresh richiesto dopo 5 minuti e riga di verifica nel widget: `Codice v2 · rete/cache offline · caricato HH:MM:SS`.
La cache locale viene usata solo se la richiesta di rete fallisce.

## Installazione una sola volta
1. Aprire `widget-prototipo.js` su GitHub Pages e copiare tutto il codice.
2. In Scriptable aprire lo script `Prototipo`, selezionare tutto il vecchio codice, cancellarlo e incollare il nuovo.
3. Eseguire lo script una volta: deve comparire `Codice v2` e origine `rete`.
4. Tornare alla Home e controllare il widget nero.

Dopo questa sostituzione, gli aggiornamenti dei dati avvengono modificando solo `dati.json`; non serve toccare il codice. iPadOS può comunque ritardare il refresh del widget: la riga con orario di caricamento permette di verificare quando è stato rieseguito.
