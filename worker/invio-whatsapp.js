// Cloudflare Worker: riceve la richiesta dal sito e te la inoltra su WhatsApp con CallMeBot.
// Variabili (Settings → Variables and Secrets): PHONE (es. +393331234567) e APIKEY come "Secret",
// ORIGINE (es. https://agataloiudice95.github.io, senza percorso né barra finale).
export default {
  async fetch(richiesta, env) {
    const cors = { "Access-Control-Allow-Origin": env.ORIGINE, "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST" };
    const rispondi = (status) => new Response(null, { status, headers: cors });
    if (richiesta.headers.get("Origin") !== env.ORIGINE) return rispondi(403);
    if (richiesta.method === "OPTIONS") return rispondi(204);
    if (richiesta.method !== "POST") return rispondi(405);
    const testo = String((await richiesta.json().catch(() => null))?.testo ?? "");
    if (!testo || testo.length > 2000) return rispondi(400);
    const url = "https://api.callmebot.com/whatsapp.php?" + new URLSearchParams({ phone: env.PHONE, text: testo, apikey: env.APIKEY });
    const esito = await fetch(url);
    return rispondi(esito.ok ? 204 : 502);
  }
};
