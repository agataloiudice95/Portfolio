# Portfolio di Agata Loiudice

Sito statico (HTML, CSS, JavaScript) per GitHub Pages. Nessuna compilazione.

## File
| File | Contenuto |
|---|---|
| `index.html` | Home |
| `demo.html` | Casi d’uso per le PMI |
| `riconosci.html`, `riconosci.js` | Demo AI (il documento resta nel browser) |
| `regole.js`, `test.js` | Estrazione dati e relativi controlli |
| `script.js` | Pulsanti, modulo di contatto, menu |
| `stile.css`, `fonts/` | Aspetto e caratteri (licenze in `fonts/`) |

## Provare in locale
`python -m http.server`, poi apri `http://localhost:8000`. Controlli: `node test.js`.

## Modifiche frequenti
- Email di contatto: `EMAIL` in `script.js` e `en/script.js` (è pubblica).
- Orari della call: `ORARI` in `prenota.js`.
- Nuovo caso d’uso: un blocco `<article>` in `demo.html` e in `en/demo.html`.
- Nuovo tipo di documento: una riga in `TIPI` in `riconosci.js`.
- Menu e piè di pagina: vanno aggiornati in tutti i file HTML.

## Pubblicazione
Settings → Pages → Deploy from a branch → `main`, `/ (root)`.
