# 🤖 Version IA générative (Groq) — Mode d'emploi

Ce dossier contient la webapp **avec un vrai chatbot IA** (Groq), via une fonction serverless Netlify qui cache la clé.

## Contenu
```
timetravel-ia-groq/
├── index.html                    ← la webapp (chatbot en mode "proxy")
├── netlify.toml                  ← config Netlify
└── netlify/functions/chat.js     ← la fonction qui appelle Groq (clé cachée)
```

## Étapes (≈ 5 min)

### 1. Obtenir une clé Groq gratuite
1. Va sur **https://console.groq.com** → connecte-toi (Google/GitHub)
2. Menu **API Keys** → **Create API Key** → copie la clé (`gsk_...`)

### 2. Déployer le dossier sur Netlify
**Méthode A — Glisser-déposer (sans GitHub)**
1. Va sur **https://app.netlify.com/drop**
2. Glisse **le dossier entier** `timetravel-ia-groq` (pas seulement index.html !)
3. Le site se déploie avec la fonction.

**Méthode B — GitHub (recommandé si tu veux du « propre »)**
1. Mets le contenu du dossier dans un repo GitHub
2. Sur Netlify → *Add new site* → *Import from GitHub* → sélectionne le repo → *Deploy*

### 3. Ajouter ta clé (étape indispensable)
1. Dans Netlify : **Site settings → Environment variables → Add a variable**
2. Key : `GROQ_API_KEY`  |  Value : ta clé `gsk_...`
3. *(facultatif : `LLM_PROVIDER` = `groq` ou `mistral`)*
4. **Redéploie** : onglet *Deploys* → *Trigger deploy* → *Deploy site*
   (ou re-glisse le dossier sur Netlify Drop)

### 4. Tester
Ouvre le chatbot Chronos et pose une question. Il répond maintenant via la **vraie IA Groq**.

> 🛟 **Filet de sécurité** : si la clé manque, si Groq est indisponible ou si le modèle a changé de nom, le chatbot **bascule automatiquement** sur sa base de connaissances. Le site ne plante jamais.

### Pour utiliser Mistral à la place
1. Clé sur **https://console.mistral.ai**
2. Variables d'environnement Netlify : `MISTRAL_API_KEY` = ta clé, et `LLM_PROVIDER` = `mistral`
3. Redéploie.

---

💡 **Rappel** : la version simple (un seul `index.html` à la racine de ton rendu, chatbot par base de connaissances) reste parfaitement valable pour le rendu. Cette version IA est un **bonus**.
