// Demo: tutto avviene nel browser. Il documento non viene inviato a nessun server.
// Si scaricano solo le librerie (jsDelivr) e il modello AI (Hugging Face).
// Script classico (non "module"): parte anche aprendo il file dal disco.
// estrai() e decodifica() arrivano da regole.js, caricato prima di questo file.

// Versioni fissate: aggiornale solo dopo aver riprovato la demo.
const LIBRERIA = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2";
const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/";

// TIPI DI DOCUMENTO: per aggiungerne uno basta una riga (nome e descrizione).
const TIPI = [
  ["Invoice", "invoice with taxable amount, VAT, total due and payment date"],
  ["Quote", "quote or commercial offer with proposed prices and validity"],
  ["Purchase order", "purchase order for goods with items, quantities and delivery"],
  ["Delivery note", "delivery note with packages, carrier and destination"],
  ["Contract", "contract between parties with clauses, duration, obligations and signatures"],
  ["Hiring notice", "notice of hiring a new employee with role and start date"],
  ["CV", "curriculum vitae with work experience, education and skills"],
  ["Complaint or request", "customer email with a complaint, a problem or a support request"]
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
  stato("Downloading the AI model: the first time can take a few minutes (over 100 MB).");
  const { pipeline } = await import(LIBRERIA);
  modello ??= await pipeline("feature-extraction", "Xenova/multilingual-e5-small", {
    dtype: "q8",
    progress_callback: (p) => {
      if (p.status === "progress" && p.file.endsWith(".onnx")) stato(`Downloading the AI model: ${Math.round(p.progress)}%`);
    }
  });
  riferimenti = await vettori(TIPI.map(([, d]) => "passage: " + d));
}

// Restituisce il testo di un PDF (prime 3 pagine) o di un TXT.
async function leggi(file) {
  if (file.size > 5e6) throw new Avviso("The file is larger than 5 MB.");
  if (/\.txt$/i.test(file.name)) return decodifica(await file.arrayBuffer());
  if (!/\.pdf$/i.test(file.name)) throw new Avviso("Upload a PDF or TXT file.");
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
    stato("Reading the document…");
    const testo = (await leggi(file)).trim();
    if (testo.length < 30) throw new Avviso("Not enough text found. Scans and photos are not supported yet.");
    await prepara();
    stato("Recognising the context…");
    const [v] = await vettori(["query: " + testo.slice(0, 1500)]);
    const classifica = TIPI.map(([nome], i) => ({ nome, p: riferimenti[i].reduce((s, x, j) => s + x * v[j], 0) }))
      .sort((a, b) => b.p - a.p);
    // Se i primi due sono troppo vicini lo dichiariamo. Soglia da tarare sui documenti di prova.
    const incerto = classifica[0].p - classifica[1].p < 0.01;
    $("tipo").replaceChildren(...classifica.map((c) => new Option(c.nome)), new Option("Other"));
    $("proposta").textContent = incerto
      ? `Uncertain: ${classifica[0].nome} or ${classifica[1].nome}?`
      : `Looks like: ${classifica[0].nome}`;
    const righe = estrai(testo).flatMap(([k, val]) => [
      Object.assign(document.createElement("dt"), { textContent: ({Date:"Dates",Importi:"Amounts","Partita IVA":"VAT number"})[k] || k }),
      Object.assign(document.createElement("dd"), { textContent: val })
    ]);
    $("dati").replaceChildren(...righe);
    $("risultato").hidden = false;
    stato("Done. Check the suggestion and confirm.");
  } catch (errore) {
    console.error(errore);
    stato(errore instanceof Avviso ? errore.message
      : errore.name === "PasswordException" ? "The PDF is password protected."
      : errore.name === "InvalidPDFException" ? "The PDF seems damaged."
      : "Something went wrong. Check your connection and reload.");
  }
  evento.target.disabled = false;
  evento.target.value = "";
});

// Se la persona cambia tipo, la conferma precedente non vale più.
$("tipo").addEventListener("change", () => { $("esito").textContent = ""; });

$("conferma").addEventListener("click", () => {
  $("esito").textContent = `Confirmed as "${$("tipo").value}" (simulation: nothing is saved).`;
});
