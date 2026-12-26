// Logica condivisa. Ogni blocco parte solo se la pagina contiene i suoi elementi,
// così un unico file serve sia la home sia la pagina demo.

// Inserisci la tua email. Se resta vuota, il messaggio va copiato su LinkedIn.
const EMAIL = "";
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
  // Accetta "1 marzo", "1° marzo", "01/03", con anno 2027 facoltativo. Il "$" rifiuta "1/30".
  const corretta = /^(0?1|1°)(\s*marzo(\s+2027)?|\/0?3(\/2027)?)$/.test(data);
  el("esito").textContent = corretta
    ? "Registrato (simulazione)."
    : "La data non coincide con il documento. Nulla è stato registrato.";
});

// CONTATTI: nessun server, quindi nessun dato raccolto dal sito.
el("modulo")?.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const nome = el("nome").value.trim(), messaggio = el("messaggio").value.trim();
  if (!nome || !messaggio) {
    el("stato").textContent = "Scrivi il tuo nome e l’attività da semplificare.";
    return;
  }
  const testo = `Ciao Agata, sono ${nome}.\n${messaggio}`;
  if (EMAIL) {
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Richiesta di automazione")}&body=${encodeURIComponent(testo)}`;
    return;
  }
  // Il testo resta visibile: se la copia automatica fallisce si copia a mano.
  el("bozza").value = testo;
  el("bozza").hidden = false;
  try {
    await navigator.clipboard.writeText(testo);
    el("stato").textContent = "Messaggio copiato: incollalo su LinkedIn.";
  } catch {
    el("bozza").select();
    el("stato").textContent = "Copia il testo e incollalo su LinkedIn.";
  }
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
