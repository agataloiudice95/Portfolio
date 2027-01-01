// CONTATTI E CALL: prepara il messaggio da inviare per email o LinkedIn. Il sito non ha un server.
const ORARI = ["13:30", "14:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"]; // inizio call (30 min)
const FESTIVI = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26", "2027-03-29"];

(() => {
  const box = document.getElementById("modulo");
  if (!box) return;
  const en = document.documentElement.lang === "en";
  const t = en
    ? { scegli: "Enter your name and message, then choose a day and a time.", msg: (n, m, g, o) => `Hi Agata, I’m ${n}.\n${m}\nI’d like a 30-minute call on ${g} at ${o} (Italian time).`, oggetto: "Intro call request",
        prefisso: "Check the prefix: + followed by 1 to 3 digits.", numero: "The number must be exactly 10 digits, with no letters, spaces or symbols.", mail: "Enter a valid email address.", profilo: "Enter your LinkedIn name or profile link.",
        invio: "Sending…", inviato: "Request sent. I’ll reply on WhatsApp to confirm.", wa: "To send it, press send in WhatsApp.", apriWa: "Open WhatsApp", avviso: (e) => `To book, send me this message by email at ${e}`, posta: "Copy the message below and email it to me.", in: "Copy the message and send it to me on LinkedIn.", apriIn: "Open my LinkedIn profile", copiato: "Message copied." }
    : { scegli: "Scrivi nome e messaggio, poi scegli giorno e orario.", msg: (n, m, g, o) => `Ciao Agata, sono ${n}.\n${m}\nVorrei fissare una call di 30 minuti ${g} alle ${o} (ora italiana).`, oggetto: "Richiesta call conoscitiva",
        prefisso: "Controlla il prefisso: + seguito da 1 a 3 cifre.", numero: "Il numero deve avere esattamente 10 cifre, senza lettere, spazi o simboli.", mail: "Inserisci un indirizzo email valido.", profilo: "Scrivi il tuo nome o il link del profilo LinkedIn.",
        invio: "Invio in corso…", inviato: "Richiesta inviata. Ti rispondo su WhatsApp per confermare.", wa: "Per inviarla, premi invia su WhatsApp.", apriWa: "Apri WhatsApp", avviso: (e) => `Per prenotare, scrivimi una email con questo messaggio a ${e}`, posta: "Copia il messaggio qui sotto e inviamelo per email.", in: "Copia il messaggio e inviamelo su LinkedIn.", apriIn: "Apri il mio profilo LinkedIn", copiato: "Messaggio copiato." };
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
    const num = (v) => Math.round(v).toLocaleString("it-IT");
    const calcola = () => {
      const mese = scelto("periodo") === "mese";
      const h = Math.max(0, Number(ore.value) || 0), c = Math.max(0, Number(costo.value) || 0);
      const annue = h * (mese ? 11 : 46);
      const frase = (q) => en ? `${Math.round(annue * q).toLocaleString("en-GB")} hours a year, about €${Math.round(annue * q * c).toLocaleString("en-GB")}` : `${num(annue * q)} ore l’anno, circa ${num(annue * q * c)} €`;
      document.getElementById("oggi").textContent = frase(1);
      document.getElementById("recupero").textContent = frase(QUOTA);
      document.getElementById("base").textContent = en ? `Estimate on your numbers, over ${mese ? "11 months" : "46 weeks"}. It is time spent, not a guaranteed saving.` : `Stima sui tuoi numeri, su ${mese ? "11 mesi" : "46 settimane"}. È tempo impiegato, non un risparmio garantito.`;
      riepilogo = en
        ? `Time spent on the task: ${h} hours ${mese ? "a month" : "a week"} at €${c}/hour.\nYearly estimate: ${frase(1)}.`
        : `Tempo sull’attività: ${h} ore ${mese ? "al mese" : "a settimana"} a ${c} €/ora.\nStima annua: ${frase(1)}.`;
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

  const $ = (id) => document.getElementById(id);
  const canale = () => box.querySelector('input[name="canale"]:checked').value;
  const link = $("collegamento"), avviso = $("avviso");
  const pulisci = () => { bozza.hidden = link.hidden = true; esito.textContent = ""; };
  // Mostra solo il campo di recapito del canale scelto.
  const mostra = () => {
    $("c-wa").hidden = canale() !== "WhatsApp";
    $("c-mail").hidden = canale() !== "Email";
    $("c-in").hidden = canale() !== "LinkedIn";
  };
  box.addEventListener("change", (e) => { if (e.target.name === "canale") mostra(); });
  box.addEventListener("input", pulisci);
  mostra();
  const collega = (url, testo) => { link.href = url; link.textContent = testo; link.hidden = false; };
  const copia = () => (navigator.clipboard?.writeText(bozza.value) ?? Promise.reject())
    .then(() => { esito.textContent = t.copiato; }, () => bozza.select());
  $("chiudi").addEventListener("click", () => avviso.close());
  $("copia").addEventListener("click", () => { avviso.close(); copia(); });

  // Restituisce il recapito se valido, altrimenti segnala il campo e restituisce null.
  const recapito = () => {
    const errore = (id, testo) => { esito.textContent = testo; $(id).focus(); return null; };
    if (canale() === "WhatsApp") {
      const p = $("prefisso").value.trim(), n = $("numero").value.trim();
      if (!/^\+\d{1,3}$/.test(p)) return errore("prefisso", t.prefisso);
      if (!/^\d{10}$/.test(n)) return errore("numero", t.numero);
      return `${p} ${n}`;
    }
    if (canale() === "Email") {
      const m = $("mail").value.trim();
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m) ? m : errore("mail", t.mail);
    }
    return $("profilo").value.trim() || errore("profilo", t.profilo);
  };

  box.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    pulisci();
    if ($("sito").value) return; // campo trappola: lo compilano solo i bot
    const nome = $("nome").value.trim(), messaggio = $("messaggio").value.trim();
    if (!nome || !messaggio || !scelta.giorno || !scelta.ora) { esito.textContent = t.scegli; return; }
    const dove = recapito();
    if (!dove) return;
    const scelto = canale();
    const impresa = box.querySelector('input[name="impresa"]:checked').value;
    let corpo = `${messaggio}\n\n${en ? "Business" : "Impresa"}: ${impresa}\n${en ? "Reply to me on" : "Rispondimi su"} ${scelto}: ${dove}`;
    if ($("allega")?.checked) corpo += `\n\n${riepilogo}`;
    const testo = t.msg(nome, corpo, scelta.giorno, scelta.ora);

    if (scelto === "WhatsApp") {
      if (INVIO_URL) {
        const tasto = evento.submitter;
        tasto.disabled = true;
        esito.textContent = t.invio;
        try {
          const r = await fetch(INVIO_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ testo }), signal: AbortSignal.timeout(10000) });
          if (r.ok) { esito.textContent = t.inviato; return; }
        } catch { /* rete assente o servizio fermo: si passa al link */ }
        finally { tasto.disabled = false; }
      }
      // Riserva: WhatsApp con il messaggio già scritto, l'invio lo fa il visitatore.
      esito.textContent = t.wa;
      collega(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(testo)}`, t.apriWa);
      return;
    }
    bozza.value = testo;
    bozza.hidden = false;
    if (scelto === "Email") {
      esito.textContent = t.posta;
      $("avviso-testo").textContent = t.avviso(EMAIL);
      $("apri-posta").href = `mailto:${EMAIL}?subject=${encodeURIComponent(t.oggetto)}&body=${encodeURIComponent(testo)}`;
      avviso.showModal();
      return;
    }
    esito.textContent = t.in;
    collega(LINKEDIN, t.apriIn);
  });
})();
