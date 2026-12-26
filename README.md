# Portfolio di Agata Loiudice

Sito statico (HTML, CSS, JavaScript) per GitHub Pages. Nessuna compilazione.

## File
| File | Contenuto |
|---|---|
| `index.html` | Home |
| `demo.html`, `progetti.js` | Elenco progetti e demo del controllo umano |
| `riconosci.html`, `riconosci.js` | Demo AI (il documento resta nel browser) |
| `regole.js`, `test.js` | Estrazione dati e relativi controlli |
| `script.js` | Pulsanti, modulo di contatto, menu |
| `stile.css`, `fonts/` | Aspetto e caratteri (licenze in `fonts/`) |

## Provare in locale
`python -m http.server`, poi apri `http://localhost:8000`. Controlli: `node test.js`.

## Modifiche frequenti
- Email di contatto: `EMAIL` in `script.js` (sarà pubblica).
- Nuovo progetto: un blocco in `progetti.js`.
- Nuovo tipo di documento: una riga in `TIPI` in `riconosci.js`.
- Menu e piè di pagina: vanno aggiornati in tutti i file HTML.

## Pubblicazione
Settings → Pages → Deploy from a branch → `main`, `/ (root)`.
