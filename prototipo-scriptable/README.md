# Prototipo Scriptable

Widget dimostrativo per iPad: legge `dati.json` da GitHub Pages, mostra 3 informazioni, usa cache se la rete o il JSON falliscono.

## Installazione su iPad
1. Installa Scriptable da App Store.
2. Apri `widget-prototipo.js` in GitHub, copia tutto il codice.
3. In Scriptable tocca `+`, incolla, rinomina `Prototipo`.
4. Esegui una volta in Scriptable per anteprima e prima cache.
5. Schermata Home: aggiungi widget Scriptable medio, tocca/modifica e scegli script `Prototipo`.

## Aggiornare i dati
Modifica solo `dati.json` in questa cartella: titolo, aggiornato, tre voci con etichetta/valore/dettaglio. Non serve modificare il codice. GitHub Pages può impiegare qualche minuto; iPadOS decide quando aggiornare il widget, il codice chiede refresh dopo circa 30 minuti.

## Cache ed errori
Ogni JSON valido viene salvato come `prototipo-scriptable-cache.json` nei documenti Scriptable/iCloud. Se richiesta, timeout o validazione falliscono, il widget mostra cache con dicitura "Ultimi dati salvati". Senza cache mostra messaggio di connessione non disponibile.

## Limiti
Aggiornamento widget non istantaneo e non garantito da iPadOS; niente interazione complessa nel widget; rete richiesta per dati nuovi; prima prova reale su iPad ancora da fare da Leopoldo.
