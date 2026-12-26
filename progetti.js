// I TUOI PROGETTI: un blocco per ciascuno, senza toccare l'HTML.
// Finché url è vuoto, la pagina dice che il codice è in preparazione.
const PROGETTI = [{
  nome: "Riconoscimento documenti",
  problema: "Capire di che documento si tratta senza inviarlo a un server.",
  strumenti: "JavaScript, Transformers.js, PDF.js",
  demo: "riconosci.html", // facoltativo: pagina in cui provarlo
  url: ""
}, {
  nome: "Assunzioni con controllo umano",
  problema: "Evitare di ricopiare a mano i dati di un nuovo assunto, senza registrare errori.",
  strumenti: "HTML, CSS, JavaScript (simulazione)",
  url: "" // es. "https://github.com/TUO-UTENTE/NOME-REPOSITORY"
}];
const GITHUB = ""; // indirizzo del tuo profilo GitHub

const crea = (tag, testo) => Object.assign(document.createElement(tag), { textContent: testo });
const lista = document.getElementById("lista");
PROGETTI.forEach((p) => {
  const scheda = crea("article", "");
  scheda.className = "progetto";
  let codice = crea("p", "Repository GitHub in preparazione.");
  if (p.url) {
    codice = crea("a", "Leggi il codice su GitHub");
    codice.href = p.url;
    codice.className = "pulsante";
  }
  scheda.append(crea("h3", p.nome), crea("p", p.problema), crea("p", "Strumenti: " + p.strumenti), codice);
  if (p.demo) {
    const prova = crea("a", "Prova la demo");
    prova.href = p.demo;
    scheda.append(crea("p", ""), prova);
  }
  lista.append(scheda);
});
if (GITHUB) {
  const profilo = crea("a", "Tutto il mio profilo GitHub");
  profilo.href = GITHUB;
  lista.after(profilo);
}
