# Birthday Surprise

Mini sito statico mobile-first realizzato con HTML, CSS e JavaScript.

## Avvio locale
Apri `index.html` nel browser. Per una prova più fedele puoi avviare un server statico dalla cartella, ad esempio:
`python -m http.server 8000`
e visitare `http://localhost:8000`.

## Pubblicazione con GitHub Pages
1. Crea una repository GitHub e carica `index.html`, `styles.css` e `app.js` nella root.
2. Vai in Settings -> Pages.
3. Seleziona Deploy from a branch, branch `main`, folder `/ (root)`.
4. Attendi la pubblicazione: GitHub mostrerà l'indirizzo pubblico HTTPS.

## QR Code
Genera un QR Code che contenga l'URL pubblico GitHub Pages. Fallo solo dopo il deploy, così il codice punterà all'indirizzo definitivo.

## Invio della scelta
Attualmente il sito mostra la scelta finale e la salva nel localStorage del browser della festeggiata. Questo NON invia automaticamente la scelta a chi ha creato il sito.
Per riceverla a distanza, configura un endpoint di un servizio come Formspree e inserisci il relativo URL in `CONFIG.submissionEndpoint` all'inizio di `app.js`. Verifica il piano e le impostazioni del servizio prima di pubblicare.
