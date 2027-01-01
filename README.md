# Portfolio di Agata Loiudice

Sito statico (HTML, CSS, JavaScript) per GitHub Pages. Nessuna compilazione.

## File
| File | Contenuto |
|---|---|
| `index.html` | Home |
| `demo.html` | Casi d’uso per le PMI |
| `privacy.html`, `en/` | Informativa privacy e versione inglese |
| `riconosci.html`, `riconosci.js` | Demo AI (il documento resta nel browser) |
| `regole.js`, `test.js` | Estrazione dati e relativi controlli |
| `script.js` | Pulsanti, modulo di contatto, menu |
| `stile.css`, `fonts/` | Aspetto e caratteri (licenze in `fonts/`) |

## Provare in locale
`python -m http.server`, poi apri `http://localhost:8000`. Controlli: `node test.js`.

## Modifiche frequenti
- Email di contatto: `EMAIL` in `script.js` e `en/script.js` (è pubblica).
- WhatsApp: `INVIO_URL` e `WHATSAPP` in `script.js` e `en/script.js`.
- Orari della call: `ORARI` in `prenota.js`.
- Nuovo caso d’uso: un blocco `<article>` in `demo.html` e in `en/demo.html`.
- Nuovo tipo di documento: una riga in `TIPI` in `riconosci.js`.
- Menu e piè di pagina: vanno aggiornati in tutti i file HTML.

## Pubblicazione
Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Invio automatico su WhatsApp
1. Attiva CallMeBot dal tuo WhatsApp seguendo https://www.callmebot.com/?p=4333 e annota la apikey.
2. Su Cloudflare crea un Worker, incolla `worker/invio-whatsapp.js` e pubblica.
3. In Settings → Variables and Secrets aggiungi `PHONE`, `APIKEY` (Secret) e `ORIGINE` (`https://agataloiudice95.github.io`).
4. Copia l’indirizzo del Worker in `INVIO_URL` nei due `script.js`, poi fai una prova dal sito pubblicato.

La apikey va solo su Cloudflare, mai nel repository.
