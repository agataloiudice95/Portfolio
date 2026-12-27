// Demo: tutto avviene nel browser. Il documento non viene inviato a nessun server.
// Si scaricano solo le librerie (jsDelivr) e il modello AI (Hugging Face).
// Script classico (non "module"): parte anche aprendo il file dal disco.
// estrai() e decodifica() arrivano da regole.js, caricato prima di questo file.

// Versioni fissate: aggiornale solo dopo aver riprovato la demo.
const LIBRERIA = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2";
const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/";

// TIPI DI DOCUMENTO: per aggiungerne uno basta una riga (nome e descrizione).
const TIPI = [
  ["Fattura", "fattura con imponibile, IVA, totale da pagare e scadenza di pagamento"],
  ["Preventivo", "preventivo o offerta commerciale con prezzi proposti e validità"],
  ["Ordine", "ordine di acquisto di merce con articoli, quantità e consegna"],
  ["Documento di trasporto", "documento di trasporto DDT con colli, vettore e destinazione"],
  ["Contratto", "contratto tra le parti con clausole, durata, obblighi e firme"],
  ["Assunzione", "comunicazione di assunzione di un nuovo dipendente con mansione e data di inizio"],
  ["Curriculum", "curriculum vitae con esperienze lavorative, istruzione e competenze"],
  ["Reclamo o richiesta", "email di un cliente con un reclamo, un problema o una richiesta di assistenza"]
];

const $ = (id) => document.getElementById(id);
const stato = (testo) => { $("stato-ai").textContent = testo; };
let modello, riferimenti; // conservati per non ricaricarli a ogni file

// Errore con un messaggio pensato per il visitatore (gli altri restano in console).
class Avviso extends Error {}

// Trasforma i testi in vettori: testi di significato simile hanno vettori vicini.

async function vettori(testi) {
  const uscita = await modello(testi, { pooling: "mean", normalize: true });
  return uscita.tolist();
}

// Scarica il modello al primo uso. Il modello e5 richiede i prefissi "passage:" e "query:".
async function prepara() {
  if (riferimenti) return;
  stato("Scarico il modello AI: la prima volta può richiedere qualche minuto (oltre 100 MB).");
  const { pipeline } = await import(LIBRERIA);
  modello ??= await pipeline("feature-extraction", "Xenova/multilingual-e5-small", {
    dtype: "q8",
    progress_callback: (p) => {
      if (p.status === "progress" && p.file.endsWith(".onnx")) stato(`Scarico il modello AI: ${Math.round(p.progress)}%`);
    }
  });
  riferimenti = await vettori(TIPI.map(([, d]) => "passage: " + d));
}

// Restituisce il testo di un PDF (prime 3 pagine) o di un TXT.
async function leggi(file) {
  if (file.size > 5e6) throw new Avviso("Il file supera i 5 MB.");
  if (/\.txt$/i.test(file.name)) return decodifica(await file.arrayBuffer());
  if (!/\.pdf$/i.test(file.name)) throw new Avviso("Carica un file PDF o TXT.");
  const pdfjs = await import(PDFJS + "pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.mjs";
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  let testo = "";
  for (let n = 1; n <= Math.min(pdf.numPages, 3); n++) {
    const contenuto = await (await pdf.getPage(n)).getTextContent();
    testo += contenuto.items.map((i) => i.str).join(" ") + "\n";
  }
  await pdf.destroy(); // libera la memoria
  return testo;
}

// Lo script è partito: si può scegliere il file.
$("file").disabled = false;
stato("");

// Flusso principale: lettura, riconoscimento, proposta da confermare.
$("file").addEventListener("change", async (evento) => {
  const file = evento.target.files[0];
  if (!file) return;
  evento.target.disabled = true;
  $("risultato").hidden = true;
  $("esito").textContent = "";
  try {
    stato("Leggo il documento…");
    const testo = (await leggi(file)).trim();
    if (testo.length < 30) throw new Avviso("Non trovo abbastanza testo. Le scansioni e le foto non sono ancora supportate.");
    await prepara();
    stato("Riconosco il contesto…");
    const [v] = await vettori(["query: " + testo.slice(0, 1500)]);
    const classifica = TIPI.map(([nome], i) => ({ nome, p: riferimenti[i].reduce((s, x, j) => s + x * v[j], 0) }))
      .sort((a, b) => b.p - a.p);
    // Se i primi due sono troppo vicini lo dichiariamo. Soglia da tarare sui documenti di prova.
    const incerto = classifica[0].p - classifica[1].p < 0.01;
    $("tipo").replaceChildren(...classifica.map((c) => new Option(c.nome)), new Option("Altro"));
    $("proposta").textContent = incerto
      ? `Scelta incerta: ${classifica[0].nome} o ${classifica[1].nome}?`
      : `Sembra: ${classifica[0].nome}`;
    const righe = estrai(testo).flatMap(([k, val]) => [
      Object.assign(document.createElement("dt"), { textContent: k }),
      Object.assign(document.createElement("dd"), { textContent: val })
    ]);
    $("dati").replaceChildren(...righe);
    $("risultato").hidden = false;
    stato("Fatto. Controlla la proposta e conferma.");
  } catch (errore) {
    console.error(errore);
    stato(errore instanceof Avviso ? errore.message
      : errore.name === "PasswordException" ? "Il PDF è protetto da password."
      : errore.name === "InvalidPDFException" ? "Il PDF sembra danneggiato."
      : "Qualcosa non ha funzionato. Controlla la connessione e ricarica la pagina.");
  }
  evento.target.disabled = false;
  evento.target.value = "";
});

// Se la persona cambia tipo, la conferma precedente non vale più.
$("tipo").addEventListener("change", () => { $("esito").textContent = ""; });

$("conferma").addEventListener("click", () => {
  $("esito").textContent = `Confermato come "${$("tipo").value}" (simulazione: nulla viene salvato).`;
});
