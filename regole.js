(() => { // racchiude le costanti, per non creare conflitti con altri script
// Regole senza AI né accesso alla pagina: si possono provare con "node test.js".
const MESI = "gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre|January|February|March|April|May|June|July|August|September|October|November|December";
const DATE = new RegExp(`\\b\\d{4}-\\d{2}-\\d{2}\\b|\\b\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{4}\\b|\\b\\d{1,2}°?\\s(?:${MESI})(?:\\s\\d{4})?`, "gi");
const IMPORTI = /(?:€|\bEUR)\s?\d+(?:\.\d{3})*(?:,\d{2})?|\b\d+(?:\.\d{3})*(?:,\d{2})?\s?(?:€|euro\b|EUR\b)/gi;
// Niente "lookbehind": sui Safari meno recenti bloccherebbe l'intero script.
const PIVA = /(?:P\.?\s?IVA|Partita IVA)[\s:.]*(?:IT)?(\d{11})\b/gi;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

// Restituisce coppie [etichetta, valori], solo per ciò che viene trovato.
function estrai(testo) {
  const unici = (valori) => [...new Set(valori)];
  const elenco = (v) => v.slice(0, 4).join(", ") + (v.length > 4 ? ` (e altri ${v.length - 4})` : "");
  return [
    ["Date", unici(testo.match(DATE) || [])],
    ["Importi", unici(testo.match(IMPORTI) || [])],
    ["Partita IVA", unici([...testo.matchAll(PIVA)].map((m) => m[1]))],
    ["Email", unici(testo.match(EMAIL) || [])]
  ].filter(([, v]) => v.length).map(([k, v]) => [k, elenco(v)]);
}

// Legge i TXT in UTF-8 o, se non lo sono, nel vecchio formato di Windows.
function decodifica(buffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder("windows-1252").decode(buffer);
  }
}

// Disponibili nella pagina e, per i controlli, in Node.
Object.assign(globalThis, { estrai, decodifica });
})();
