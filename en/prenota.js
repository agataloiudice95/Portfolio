// CONTATTI E CALL: prepara il messaggio da inviare per email o LinkedIn. Il sito non ha un server.
const ORARI = ["13:30", "14:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"]; // inizio call (30 min)
const FESTIVI = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26", "2027-03-29"];

(() => {
  const box = document.getElementById("modulo");
  if (!box) return;
  const en = document.documentElement.lang === "en";
  const t = en
    ? { scegli: "Enter your name and message, then choose a day and a time.", msg: (n, m, g, o) => `Hi Agata, I’m ${n}.\n${m}\nI’d like a 30-minute call on ${g} at ${o} (Italian time).`, mail: "Your email app should open: press send. If it doesn’t, copy the text below.", copia: "Message copied: paste it into a LinkedIn message.", mano: "Copy the text below and send it on LinkedIn.", oggetto: "Intro call request" }
    : { scegli: "Scrivi nome e messaggio, poi scegli giorno e orario.", msg: (n, m, g, o) => `Ciao Agata, sono ${n}.\n${m}\nVorrei fissare una call di 30 minuti ${g} alle ${o} (ora italiana).`, mail: "Si apre la tua app di posta: premi invia. Se non si apre, copia il testo qui sotto.", copia: "Messaggio copiato: incollalo in un messaggio su LinkedIn.", mano: "Copia il testo qui sotto e invialo su LinkedIn.", oggetto: "Richiesta call conoscitiva" };
  const LINKEDIN = "https://www.linkedin.com/in/agata-loiudice-427447162/";
  const [giorni, orari] = box.querySelectorAll(".opzioni");
  const esito = document.getElementById("stato"), bozza = document.getElementById("bozza");
  const scelta = {};
  const aggiungi = (dove, chiave, valore, testo) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: testo });
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      dove.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      scelta[chiave] = valore;
      esito.textContent = "";
      bozza.hidden = true;
    });
    dove.append(b);
  };
  // Prossimi 10 giorni lavorativi, da domani, secondo la data italiana.
  const d = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date()) + "T12:00:00Z");
  const formato = new Intl.DateTimeFormat(en ? "en-GB" : "it-IT", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  for (let n = 0; n < 10;) {
    d.setUTCDate(d.getUTCDate() + 1);
    const iso = d.toISOString().slice(0, 10);
    if (d.getUTCDay() % 6 === 0 || FESTIVI.includes(iso) || FESTIVI.includes(iso.slice(5))) continue;
    aggiungi(giorni, "giorno", formato.format(d), formato.format(d));
    n++;
  }
  ORARI.forEach((o) => aggiungi(orari, "ora", o, o));

  // CALCOLO del tempo in gioco: solo nelle pagine che hanno i relativi campi.
  const QUOTA = 0.7; // ipotesi di tempo recuperabile: cambiala qui
  let riepilogo = "";
  const ore = document.getElementById("ore"), costo = document.getElementById("costo");
  if (ore && costo) {
    const oreBarra = document.getElementById("ore-barra"), costoBarra = document.getElementById("costo-barra");
    const scelto = (nome) => box.querySelector(`input[name="${nome}"]:checked`).value;
    const num = (v) => Math.round(v).toLocaleString(en ? "en-GB" : "it-IT");
    const calcola = () => {
      const mese = scelto("periodo") === "mese";
      const h = Math.max(0, Number(ore.value) || 0), c = Math.max(0, Number(costo.value) || 0);
      const annue = h * (mese ? 11 : 46);
      const frase = (q) => en
        ? `${num(annue * q)} hours a year, about €${num(annue * q * c)}`
        : `${num(annue * q)} ore l’anno, circa ${num(annue * q * c)} €`;
      document.getElementById("oggi").textContent = frase(1);
      document.getElementById("recupero").textContent = frase(QUOTA);
      document.getElementById("base").textContent = en
        ? `Estimate based on your numbers, over ${mese ? "11 months" : "46 weeks"}. This is time spent, not a guaranteed saving.`
        : `Stima sui tuoi numeri, su ${mese ? "11 mesi" : "46 settimane"}. È tempo impiegato, non un risparmio garantito.`;
      riepilogo = en
        ? `My business is in: ${scelto("impresa")}.\nWhat I can’t afford: ${scelto("priorita").toLowerCase()}.\nI spend ${h} hours ${mese ? "a month" : "a week"} on the task, at an hourly cost of €${c}.\nTime at stake: ${frase(1)}.\nScenario with ${QUOTA * 100}% recovered (to be verified): ${frase(QUOTA)}.`
        : `La mia impresa è: ${scelto("impresa")}.\nNon posso permettermi: ${scelto("priorita").toLowerCase()}.\nAll’attività dedico ${h} ore ${mese ? "al mese" : "a settimana"}, con un costo orario di ${c} €.\nTempo in gioco: ${frase(1)}.\nScenario con il ${QUOTA * 100}% recuperato (ipotesi da verificare): ${frase(QUOTA)}.`;
    };
    [[ore, oreBarra], [costo, costoBarra]].forEach(([campo, barra]) => {
      campo.addEventListener("input", () => { barra.value = campo.value; });
      barra.addEventListener("input", () => { campo.value = barra.value; });
    });
    box.querySelectorAll('input[name="periodo"]').forEach((r) => r.addEventListener("change", () => {
      ore.max = oreBarra.max = r.value === "mese" ? 160 : 40;
      oreBarra.value = ore.value;
    }));
    box.addEventListener("input", calcola);
    box.addEventListener("change", calcola);
    calcola();
  }

  // Se il visitatore modifica il testo, la bozza precedente non vale più.
  box.addEventListener("input", () => { bozza.hidden = true; esito.textContent = ""; });
  box.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const nome = document.getElementById("nome").value.trim();
    const messaggio = document.getElementById("messaggio").value.trim();
    if (!nome || !messaggio || !scelta.giorno || !scelta.ora) { esito.textContent = t.scegli; return; }
    const testo = t.msg(nome, riepilogo ? `${messaggio}\n\n${riepilogo}\n` : messaggio, scelta.giorno, scelta.ora);
    bozza.value = testo;
    bozza.hidden = false;
    if (evento.submitter?.value === "mail") {
      esito.textContent = t.mail;
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(t.oggetto)}&body=${encodeURIComponent(testo)}`;
      return;
    }
    const copia = navigator.clipboard?.writeText(testo) ?? Promise.reject();
    window.open(LINKEDIN, "_blank", "noopener");
    copia.then(() => { esito.textContent = t.copia; }, () => { bozza.select(); esito.textContent = t.mano; });
  });
})();
