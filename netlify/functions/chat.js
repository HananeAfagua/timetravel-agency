// ════════════════════════════════════════════════════════════════════════
//  Fonction serverless Netlify — proxy chatbot Chronos
//  Cache la clé API (côté serveur) et évite les blocages CORS.
//  La clé se met dans Netlify → Site settings → Environment variables.
// ════════════════════════════════════════════════════════════════════════

const SYSTEM_PROMPT = `Tu es Chronos, l'assistant virtuel de TimeTravel Agency, une agence de voyage temporel de luxe.
Ton rôle : conseiller les clients sur les meilleures destinations temporelles et répondre à leurs questions.
Ton ton : professionnel mais chaleureux, passionné d'histoire, enthousiaste sans être familier, expertise crédible.
Réponds en français, de façon concise (2 à 4 phrases maximum). Tu peux suggérer une destination selon les intérêts du client.

Les 3 destinations et leurs prix :
- Paris 1889 (Belle Époque, Tour Eiffel, Exposition Universelle) — 3 jours, à partir de 14 900 €.
- Crétacé -66M (dinosaures, nature préhistorique, safari temporel) — 5 jours, à partir de 24 500 €.
- Florence 1504 (Renaissance, art, Michel-Ange, Médicis) — 4 jours, à partir de 18 700 €.

Infos clés : voyages 100% sûrs (capsule blindée, assurance temporelle incluse), observation non-interventionniste (on ne modifie pas le passé), traducteur neuronal fourni, annulation gratuite jusqu'à 72h avant.`;

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  // ── Choix du fournisseur : "groq" (défaut) ou "mistral" ──
  const PROVIDER = process.env.LLM_PROVIDER || "groq";

  const SETTINGS = {
    groq: {
      url: "https://api.groq.com/openai/v1/chat/completions",
      key: process.env.GROQ_API_KEY,
      // ⚠️ Si erreur "model not found", remplace par un modèle listé sur
      //    https://console.groq.com/docs/models (ex: "openai/gpt-oss-20b")
      model: "llama-3.3-70b-versatile",
    },
    mistral: {
      url: "https://api.mistral.ai/v1/chat/completions",
      key: process.env.MISTRAL_API_KEY,
      model: "mistral-small-latest",
    },
  };

  const cfg = SETTINGS[PROVIDER];
  if (!cfg || !cfg.key) {
    return { statusCode: 500, body: JSON.stringify({ error: "Clé API manquante. Ajoute GROQ_API_KEY (ou MISTRAL_API_KEY) dans les variables d'environnement Netlify." }) };
  }

  let messages = [];
  try { messages = (JSON.parse(event.body || "{}").messages) || []; } catch (e) {}

  try {
    const resp = await fetch(cfg.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.key },
      body: JSON.stringify({
        model: cfg.model,
        max_tokens: 400,
        temperature: 0.7,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      }),
    });
    const data = await resp.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return { statusCode: 502, body: JSON.stringify({ error: "Réponse vide du modèle", detail: data }) };
    }
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: String(err) }) };
  }
};
