// Controlli automatici delle regole di estrazione: node test.js
import assert from "node:assert/strict";
import { estrai, decodifica } from "./regole.js";

const r = Object.fromEntries(estrai("Del 12/03/2027 e 2027-04-01. P.IVA: IT01234567890. Totale EUR 100, poi € 1.220,00. info@ditta.it"));
assert.equal(r.Date, "12/03/2027, 2027-04-01");
assert.equal(r.Importi, "EUR 100, € 1.220,00");
assert.equal(r["Partita IVA"], "01234567890");
assert.equal(r.Email, "info@ditta.it");
assert.deepEqual(estrai("nessun dato"), []);
assert.equal(decodifica(new Uint8Array([0x70, 0x69, 0xf9])), "più");
console.log("Tutti i controlli superati.");
