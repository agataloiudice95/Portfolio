// Logica condivisa. Ogni blocco parte solo se la pagina contiene i suoi elementi,
// così un unico file serve sia la home sia la pagina demo.

// Inserisci la tua email. Se resta vuota, il messaggio va copiato su LinkedIn.
const EMAIL = "agata.loiudice.95@gmail.com";
// Indirizzo del Worker Cloudflare (vedi README). Vuoto = il visitatore invia da WhatsApp.
const INVIO_URL = "";
// Numero per il link WhatsApp di riserva (solo cifre, con prefisso). È pubblico.
const WHATSAPP = "393388658402";
const el = (id) => document.getElementById(id);

// PULSANTI SELEZIONABILI: i testi stanno nell'HTML (data-titolo, data-testo),
// quindi per cambiarli non serve toccare il codice.
document.querySelectorAll(".scelte").forEach((gruppo) => {
  const pulsanti = gruppo.querySelectorAll("button");
  pulsanti.forEach((scelto) => scelto.addEventListener("click", () => {
    pulsanti.forEach((p) => p.setAttribute("aria-pressed", p === scelto));
    el(gruppo.dataset.titolo).textContent = scelto.dataset.titolo;
    el(gruppo.dataset.testo).textContent = scelto.dataset.testo;
  }));
});

// DEMO: mostra che nulla viene registrato senza un controllo corretto.
el("verifica")?.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const data = el("d-data").value.trim().toLowerCase();
  // Accepts "1 March", "March 1", "01/03", con anno 2027 facoltativo. Il "$" rifiuta "1/30".
  const corretta = /^((0?1|1st)(\s*march(\s+2027)?|\/0?3(\/2027)?)|march\s+(1|1st)(,?\s+2027)?)$/.test(data);
  el("esito").textContent = corretta
    ? "Recorded (simulation)."
    : "The date doesn’t match the document. Nothing was recorded.";
});

// MENU: sulla home sottolinea la sezione che si sta leggendo.
const ancore = document.querySelectorAll('nav a[href^="#"]');
const osservatore = new IntersectionObserver((voci) => {
  voci.filter((v) => v.isIntersecting).forEach((v) => {
    ancore.forEach((a) => a.hash === "#" + v.target.id
      ? a.setAttribute("aria-current", "true")
      : a.removeAttribute("aria-current"));
  });
}, { rootMargin: "-40% 0px -55% 0px" }); // considera solo la fascia centrale dello schermo
if (ancore.length) document.querySelectorAll("section[id]").forEach((s) => osservatore.observe(s));
