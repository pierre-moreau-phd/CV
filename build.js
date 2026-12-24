/* ============================================================
   build.js — source unique du site.
   Édite SEO / CONTENT ci-dessous (et cv.js pour le CV) puis lance :
     node build.js        → index.html (EN), index-fr.html (FR), cv/cv-*.html
     node build.js --pdf  → + Pierre_Moreau_CV_FR.pdf et _EN.pdf (Chrome headless)
   L'expérience, les compétences, la formation et les langues viennent de
   cv.js : le site et le PDF disent la même chose.
   Design : styles.css   |   Interactions : script.js
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");
const { CV, cvHtml } = require("./cv.js");

/* ---------- helpers ---------- */
const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
const list = (arr, fn) => arr.map(fn).join("");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ext = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;

/* ============================================================
   SEO (par langue)
   ============================================================ */
const SITE = "https://pierre-moreau-phd.github.io/CV";
const COMMON = {
  email: "pierre.moreau.phd@gmail.com",
  telephone: "+33611805832",
  image: SITE + "/og-image.png",
  sameAs: ["https://www.linkedin.com/in/pierre-moreau-phd/", "https://github.com/pierre-moreau-phd"],
};

const SEO = {
  en: {
    title: "Pierre Moreau — PhD, ML Engineer in healthcare AI (LLMs, speech-to-text)",
    description:
      "ML Engineer with a PhD in computer science: 7 years of AI applied to healthcare, from model to deployed product. LLMs and speech-to-text (Whisper, RAG, fine-tuning), predictive models on real hospital data, MLOps. Amiens, France.",
    keywords:
      "Pierre Moreau, ML Engineer, machine learning engineer, healthcare AI, LLM, speech-to-text, Whisper, RAG, MLOps, Amiens",
    canonical: SITE + "/index.html",
    jobTitle: "ML Engineer",
    personDesc:
      "ML Engineer with a PhD in computer science, specialised in healthcare AI: LLMs, speech-to-text and predictive models.",
    org: "University of Picardie Jules Verne",
    knowsAbout: [
      "Machine Learning", "Deep Learning", "Large Language Models", "Speech-to-Text", "Whisper",
      "Retrieval-Augmented Generation", "Healthcare AI", "Predictive Modelling", "MLOps", "Explainable AI",
    ],
    knowsLanguage: [
      { name: "French", alternateName: "fr" },
      { name: "English", alternateName: "en" },
    ],
    ogUrl: SITE + "/",
    ogDesc: "ML Engineer in healthcare AI: LLMs, speech-to-text and predictive models on real hospital data.",
    ogLocale: "en_US",
    ogLocaleAlt: "fr_FR",
  },
  fr: {
    title: "Pierre Moreau — Docteur en informatique, ML Engineer en IA santé",
    description:
      "ML Engineer et docteur en informatique : 7 ans d'IA appliquée à la santé, du modèle au produit déployé. LLM et speech-to-text (Whisper, RAG, fine-tuning), modèles prédictifs sur données hospitalières réelles, MLOps. Amiens.",
    keywords:
      "Pierre Moreau, ML Engineer, ingénieur machine learning, IA santé, LLM, speech-to-text, Whisper, RAG, MLOps, Amiens",
    canonical: SITE + "/index-fr.html",
    jobTitle: "ML Engineer",
    personDesc:
      "ML Engineer et docteur en informatique, spécialisé en IA santé : LLM, speech-to-text et modèles prédictifs.",
    org: "Université de Picardie Jules Verne",
    knowsAbout: [
      "Machine Learning", "Deep Learning", "Large Language Models", "Speech-to-Text", "Whisper",
      "Retrieval-Augmented Generation", "IA santé", "Modèles prédictifs", "MLOps", "IA explicable",
    ],
    knowsLanguage: [
      { name: "Français", alternateName: "fr" },
      { name: "Anglais", alternateName: "en" },
    ],
    ogUrl: SITE + "/index-fr.html",
    ogDesc: "ML Engineer en IA santé : LLM, speech-to-text et modèles prédictifs sur données hospitalières réelles.",
    ogLocale: "fr_FR",
    ogLocaleAlt: "en_US",
  },
};

/* ============================================================
   CONTENU propre au site (par langue)
   ============================================================ */
const GH = "https://github.com/pierre-moreau-phd/";
// Jeux appris par l'IA. repo = nom du dépôt GitHub public (sinon pas de lien).
// Chaque jeu a une image (img/games/<slug>.jpg) et une boucle muette de 6 s (<slug>.mp4).
const GAMES = [
  { slug: "mario-ai", name: "Mario-AI", repo: "Mario-AI", tech: "PPO, Python",
    en: "A PPO agent learns to finish level 1-1 of Super Mario Bros. on an emulator, from the screen alone: 5 out of 5 on replay.",
    fr: "Une IA (PPO) apprend à finir le niveau 1-1 de Super Mario Bros. sur émulateur, à partir de l'écran seul : 5 réussites sur 5 au rejeu." },
  { slug: "breakout-ai", name: "Breakout-AI", tech: "DQN, PyTorch",
    en: "A DQN learns Breakout. With a revised reward, it digs the tunnel that sends the ball behind the wall in 40% of games.",
    fr: "Un DQN apprend Breakout. Avec une récompense revue, il creuse le tunnel qui envoie la balle derrière le mur dans 40 % des parties." },
  { slug: "football-ai", name: "Football-AI", repo: "Football-AI", tech: "PPO, Python",
    en: "Small agents learn 1v1 and team football by reinforcement: shooting, dribbling and saves emerge on their own.",
    fr: "Des mini-agents apprennent le foot en 1v1 et en équipe par renforcement : tir, dribble et parade émergent seuls." },
  { slug: "tower-ai", name: "Tower-AI", tech: { en: "Neuroevolution, Python", fr: "Neuro-évolution, Python" },
    en: "Four AIs fight over a board. Only the reward changes, and it shapes three personalities: settler, hunter, scavenger.",
    fr: "Quatre IA se disputent un plateau. Seul le barème de récompense change, et il fait naître trois personnalités : colon, chasseur, charognard." },
  { slug: "penalty-ai", name: "Penalty-AI", repo: "Penalty-AI", tech: "Self-play, RL",
    en: "Shooter and keeper trained by self-play converge to the game-theoretic Nash equilibrium.",
    fr: "Tireur et gardien entraînés en self-play convergent vers l'équilibre de Nash." },
  { slug: "flappy-neat", name: "Flappy-NEAT", repo: "Flappy-NEAT", tech: "NEAT, Python",
    en: "100 agents learn Flappy Bird from scratch through NEAT neuroevolution.",
    fr: "100 agents apprennent Flappy Bird de zéro par neuro-évolution NEAT." },
  { slug: "spaceinvaders-ai", name: "SpaceInvaders-AI", repo: "SpaceInvaders-AI", tech: "RL, NumPy",
    en: "An RL agent plays Space Invaders while its neural network is drawn live.",
    fr: "Un agent RL joue à Space Invaders pendant que son réseau de neurones s'affiche en direct." },
  { slug: "pacman-ai", name: "Pacman-AI", repo: "Pacman-AI", tech: "DQN, Gymnasium",
    en: "A Deep Q-Network agent learns Pac-Man from the raw game state.",
    fr: "Un agent Deep Q-Network apprend Pac-Man depuis l'état brut du jeu." },
  { slug: "snake", name: "Snake", repo: "Snake", tech: "Deep Q-Learning",
    en: "Snake mastered by Deep Q-Learning, with several agents compared side by side.",
    fr: "Snake maîtrisé par Deep Q-Learning, avec plusieurs agents comparés côte à côte." },
  { slug: "petri-ai", name: "Petri-AI", repo: "Petri-AI", tech: { en: "Neuroevolution, Python", fr: "Neuro-évolution, Python" },
    en: "Cells driven by tiny neural networks reproduce, mutate and evolve by natural selection.",
    fr: "Des cellules pilotées par de petits réseaux de neurones se reproduisent, mutent et évoluent par sélection naturelle." },
  { slug: "agar-ai", name: "Agar-AI", tech: { en: "Neuroevolution, artificial life", fr: "Neuro-évolution, vie artificielle" },
    en: "As in Agar.io, you eat smaller cells and eating makes you grow: an arms race makes gigantism emerge.",
    fr: "Comme dans Agar.io, on mange plus petit que soi et manger fait grossir : une course aux armements fait émerger le gigantisme." },
  { slug: "pixelwar", name: "PixelWar", tech: { en: "Neuroevolution, self-play", fr: "Neuro-évolution, self-play" },
    en: "Two teams of three AIs repaint the screen with every shot: the coloured area is the score.",
    fr: "Deux équipes de trois IA repeignent l'écran à chaque tir : la surface colorée est le score." },
];

const CONTENT = {
  en: {
    nav: [
      { id: "experience", label: "Experience" },
      { id: "projects", label: "Projects" },
      { id: "skills", label: "Skills" },
      { id: "contact", label: "Contact" },
    ],
    ui: {
      skip: "Skip to content", lang: "Language", cv: "Resume (PDF)", cvHref: "Pierre_Moreau_CV_EN.pdf",
      cvLong: "Full resume (PDF, 2 pages)", cvCourt: "One-page resume (PDF)", cvCourtHref: "Pierre_Moreau_CV_EN_1page.pdf", cvMenuLong: "Full, 2 pages", cvMenuCourt: "One page", contact: "Get in touch", now: "Currently", top: "Back to top",
    },
    hero: {
      title: ["PhD in computer science", "ML Engineer in healthcare AI"],
      lede:
        "LLMs, speech‑to‑text and predictive models on real hospital data: I have been working on AI applied to healthcare since 2019, from model to deployed product. Now a postdoc with Amiens-Picardie University Hospital, building prediction models on more than 200,000 emergency visits. Before that, AI lead for healthcare at Capgemini Engineering, managing a team of 20 people.",
      place: "Amiens, France, remote or hybrid",
      now: [
        { title: "Postdoc on the RAUC project", desc: "Predicting emergency surgery and 30-day readmission at emergency-department discharge." },
        { title: "ReapIt", desc: "A fully local strength-training app on Google Play, built with Flutter." },
      ],
    },
    experience: { title: "Experience" },
    projects: {
      title: "Projects",
      items: [
        {
          name: "ReapIt, strength-training app", status: "Published on Google Play", year: "2025 – present",
          desc: "Fully local Flutter app: no server, no account, the data stays on the phone. In-app Premium purchase (Google Play Billing), more than 3,500 automated tests and continuous integration.",
          tech: "Flutter, Dart, Google Play Billing, GitHub Actions",
        },
        {
          name: "Medic, prescriptions written by an AI agent", status: "Proof of concept, archived", year: "2026",
          desc: "Structured French prescriptions generated from voice dictation (local whisper.cpp) by a Claude agent driving an MCP tool server: regulated home-care forms, access control (RBAC) and interaction checks. Mock data only.",
          tech: "Claude, MCP, whisper.cpp, Next.js, TypeScript, Prisma, Docker", href: "https://github.com/pierre-moreau-phd/medic-demo", hrefLabel: "Code on GitHub",
        },
        {
          name: "Dernier Cercle, a 3D battle royale in the browser", status: "Personal project", year: "2026",
          desc: "Six squads of three, with bot enemies and allies, four heroes with abilities, first- or third-person view. Built by directing AI agents (Claude Code): scoping, plan, 107 automated tests, in-browser test bench and independent review.",
          tech: "three.js, JavaScript, Claude Code", href: "https://pierre-moreau-phd.github.io/Dernier-Cercle-3D/", hrefLabel: "Play in the browser", href2: "https://github.com/pierre-moreau-phd/Dernier-Cercle-3D", hrefLabel2: "Code on GitHub",
        },
        {
          name: "Solis, ERP with an AI assistant", status: "Independent product, stopped", year: "2024 – 2026",
          desc: "ERP for French artisans and small businesses, designed and built alone: quotes, invoices, e-invoicing (Factur-X), Stripe payments, OCR, voice dictation (Whisper) and a conversational assistant. No longer online.",
          tech: "Django REST, Next.js, Docker, Claude API, Whisper, Stripe",
        },
        {
          name: "Vesta, radiology scheduling", status: "Personal project", year: "2024",
          desc: "Web app that builds a radiology department's monthly schedule: 5 specialties, 6-week rotation, manual locks with automatic regeneration. Runs entirely in the browser.",
          tech: "React, Vite, TypeScript", href: "https://pierre-moreau-phd.github.io/Vesta/", hrefLabel: "Open the demo",
        },
      ],
    },
    games: {
      title: "Games learned by AI",
      sub: "Python projects where an agent learns to play, or a population learns to survive, from scratch. Hover over a game to watch it; the linked ones are open source.",
      code: "Code on GitHub",
    },
    skills: { title: "Skills" },
    education: {
      title: "Education and publications", pubTitle: "Publications", langTitle: "Languages and certifications",
      pubs: [
        { year: "2023", title: "Two-branch neural network using two data types for human activity recognition", venue: "IEEE Sensors Journal" },
        { year: "2021", title: "A motion recognition technique based on linear matrix representation to improve Parkinson's disease treatments", venue: "9th International Conference on Systems and Control (ICSC)" },
        { year: "2020", title: "A motion recognition algorithm using polytopic modeling", venue: "7th International Conference on Control, Decision and Information Technologies (CoDIT)" },
      ],
    },
    contact: {
      title: "Contact",
      lead: "For a project, a question about applied AI or a role, write to me.",
    },
    footer: "Static site, generated by build.js. On a computer, the faint dots that follow your cursor are small neural networks, trained by neuroevolution to reach your cursor without crossing the text; they keep evolving during your visit.",
  },

  fr: {
    nav: [
      { id: "experience", label: "Expérience" },
      { id: "projects", label: "Projets" },
      { id: "skills", label: "Compétences" },
      { id: "contact", label: "Contact" },
    ],
    ui: {
      skip: "Aller au contenu", lang: "Langue", cv: "CV (PDF)", cvHref: "Pierre_Moreau_CV_FR.pdf",
      cvLong: "CV complet (PDF, 2 pages)", cvCourt: "CV court (PDF, 1 page)", cvCourtHref: "Pierre_Moreau_CV_FR_1page.pdf", cvMenuLong: "Complet, 2 pages", cvMenuCourt: "Court, 1 page", contact: "Me contacter", now: "En ce moment", top: "Haut de page",
    },
    hero: {
      title: ["Docteur en informatique", "ML Engineer en IA santé"],
      lede:
        "LLM, speech‑to‑text et modèles prédictifs sur données hospitalières réelles : je fais de l'IA appliquée à la santé depuis 2019, du modèle au produit déployé. Aujourd'hui en post-doc avec le CHU Amiens-Picardie, je construis des modèles de prédiction sur plus de 200 000 passages aux urgences. Avant, responsable IA santé chez Capgemini Engineering, avec une équipe de 20 personnes.",
      place: "Amiens, télétravail ou hybride",
      now: [
        { title: "Post-doc sur le projet RAUC", desc: "Prédire le passage au bloc en urgence et la réhospitalisation à 30 jours dès la sortie des urgences." },
        { title: "ReapIt", desc: "Une appli de musculation 100 % locale sur Google Play, en Flutter." },
      ],
    },
    experience: { title: "Expérience" },
    projects: {
      title: "Projets",
      items: [
        {
          name: "ReapIt, appli de musculation", status: "Publiée sur Google Play", year: "2025 – aujourd'hui",
          desc: "Appli Flutter 100 % locale : aucun serveur, aucun compte, les données restent sur le téléphone. Achat Premium intégré (Google Play Billing), plus de 3 500 tests automatisés et intégration continue.",
          tech: "Flutter, Dart, Google Play Billing, GitHub Actions",
        },
        {
          name: "Medic, ordonnances rédigées par un agent IA", status: "Preuve de concept, archivée", year: "2026",
          desc: "Ordonnances structurées générées depuis une dictée vocale (whisper.cpp en local) par un agent Claude qui pilote un serveur d'outils MCP : formulaires réglementés (PERFADOM, OAH), contrôle des droits (RBAC) et des interactions. Données fictives uniquement.",
          tech: "Claude, MCP, whisper.cpp, Next.js, TypeScript, Prisma, Docker", href: "https://github.com/pierre-moreau-phd/medic-demo", hrefLabel: "Code sur GitHub",
        },
        {
          name: "Dernier Cercle, battle royale 3D dans le navigateur", status: "Projet personnel", year: "2026",
          desc: "Six escouades de trois, dont les adversaires et les alliés sont des bots, quatre héros à capacités, vue à la première ou à la troisième personne. Développé en pilotant des agents IA (Claude Code) : cadrage, plan, 107 tests automatisés, banc d'essai dans le navigateur et relecture indépendante.",
          tech: "three.js, JavaScript, Claude Code", href: "https://pierre-moreau-phd.github.io/Dernier-Cercle-3D/", hrefLabel: "Jouer dans le navigateur", href2: "https://github.com/pierre-moreau-phd/Dernier-Cercle-3D", hrefLabel2: "Code sur GitHub",
        },
        {
          name: "Solis, ERP avec assistant IA", status: "Produit indépendant, arrêté", year: "2024 – 2026",
          desc: "ERP pour artisans et TPE, conçu et développé seul : devis, factures, facturation électronique (Factur-X), paiements Stripe, OCR, dictée vocale (Whisper) et assistant conversationnel. N'est plus en ligne.",
          tech: "Django REST, Next.js, Docker, Claude API, Whisper, Stripe",
        },
        {
          name: "Vesta, planning de radiologie", status: "Projet personnel", year: "2024",
          desc: "Application web qui construit le planning mensuel d'un service de radiologie : 5 spécialités, rotation sur 6 semaines, verrous manuels avec régénération automatique. Tourne entièrement dans le navigateur.",
          tech: "React, Vite, TypeScript", href: "https://pierre-moreau-phd.github.io/Vesta/", hrefLabel: "Ouvrir la démo",
        },
      ],
    },
    games: {
      title: "Jeux appris par l'IA",
      sub: "Projets Python où un agent apprend à jouer, ou une population à survivre, en partant de zéro. Survolez un jeu pour le voir jouer ; ceux avec un lien sont open source.",
      code: "Code sur GitHub",
    },
    skills: { title: "Compétences" },
    education: {
      title: "Formation et publications", pubTitle: "Publications", langTitle: "Langues et certifications",
      pubs: [
        { year: "2023", title: "Two-branch neural network using two data types for human activity recognition", venue: "IEEE Sensors Journal" },
        { year: "2021", title: "A motion recognition technique based on linear matrix representation to improve Parkinson's disease treatments", venue: "9th International Conference on Systems and Control (ICSC)" },
        { year: "2020", title: "A motion recognition algorithm using polytopic modeling", venue: "7th International Conference on Control, Decision and Information Technologies (CoDIT)" },
      ],
    },
    contact: {
      title: "Contact",
      lead: "Pour un projet, une question sur l'IA appliquée ou un poste, écrivez-moi.",
    },
    footer: "Site statique, généré par build.js. Sur ordinateur, les points pâles qui suivent la souris sont de petits réseaux de neurones, entraînés par neuro-évolution à rejoindre la souris sans traverser le texte ; ils continuent d'évoluer pendant la visite.",
  },
};

/* Texte « À propos » : brouillon à faire valider par Pierre (caractère). */
const ABOUT = {
  en: {
    title: "About me",
    paras: [
      "What drives me is going from a real problem to a tool people actually use: understand the need, build, measure honestly, then ship. I am demanding about evaluation: protocol written before testing, confidence intervals, and I prefer a solid negative result to a fragile gain.",
      "I am autonomous and curious about everything. Outside work, I build apps for my own needs (ReapIt came out of my strength-training sessions) and I teach AIs to play video games for short explainer videos.",
    ],
  },
  fr: {
    title: "À propos",
    paras: [
      "Ce qui me motive, c'est d'aller du problème réel jusqu'à l'outil qu'on utilise vraiment : comprendre le besoin, construire, mesurer honnêtement, puis livrer. Je suis exigeant sur l'évaluation : protocole écrit avant les tests, intervalles de confiance, et je préfère un résultat négatif solide à un gain fragile.",
      "Je suis autonome et curieux de tout. En dehors du travail, je développe des applis pour mes propres besoins (ReapIt est née de mes séances de musculation) et je fais apprendre des jeux vidéo à des IA pour des vidéos de vulgarisation.",
    ],
  },
};

/* Mini-simulation de l'en-tête (script.js) : une vraie neuro-évolution, rien de précalculé. */
const SIM = {
  en: {
    caption: "60 agents learn to get through the obstacles by neuroevolution, live in your browser.",
    gen: "Generation", best: "record", unit: "obstacles", fast: "Speed up", normal: "Normal speed", reset: "New population", play: "Play the simulation",
  },
  fr: {
    caption: "60 agents apprennent à franchir les obstacles par neuro-évolution, en direct dans votre navigateur.",
    gen: "Génération", best: "record", unit: "obstacles", fast: "Accélérer", normal: "Vitesse normale", reset: "Nouvelle population", play: "Lancer la simulation",
  },
};

/* ============================================================
   <head>
   ============================================================ */
function jsonLd(s) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Pierre Moreau",
    givenName: "Pierre",
    familyName: "Moreau",
    jobTitle: s.jobTitle,
    description: s.personDesc,
    url: SITE + "/",
    email: "mailto:" + COMMON.email,
    telephone: COMMON.telephone,
    image: COMMON.image,
    address: { "@type": "PostalAddress", addressLocality: "Amiens", addressCountry: "FR" },
    alumniOf: { "@type": "CollegeOrUniversity", name: s.org, url: "https://www.u-picardie.fr/" },
    worksFor: { "@type": "Organization", name: s.org },
    sameAs: COMMON.sameAs,
    knowsAbout: s.knowsAbout,
    knowsLanguage: s.knowsLanguage.map((l) => ({ "@type": "Language", name: l.name, alternateName: l.alternateName })),
  };
  return JSON.stringify(data, null, 2);
}

function head(lang) {
  const s = SEO[lang];
  return `  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(s.title)}</title>
  <meta name="description" content="${esc(s.description)}">
  <meta name="author" content="Pierre Moreau">
  <meta name="keywords" content="${esc(s.keywords)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${s.canonical}">
  <link rel="alternate" hreflang="en" href="${SITE}/index.html">
  <link rel="alternate" hreflang="fr" href="${SITE}/index-fr.html">
  <link rel="alternate" hreflang="x-default" href="${SITE}/">
  <script type="application/ld+json">
${jsonLd(s)}
  </script>
  <meta property="og:type" content="website">
  <meta property="og:url" content="${s.ogUrl}">
  <meta property="og:title" content="${esc(s.title)}">
  <meta property="og:description" content="${esc(s.ogDesc)}">
  <meta property="og:image" content="${COMMON.image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(s.title)}">
  <meta property="og:locale" content="${s.ogLocale}">
  <meta property="og:locale:alternate" content="${s.ogLocaleAlt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(s.title)}">
  <meta name="twitter:description" content="${esc(s.ogDesc)}">
  <meta name="twitter:image" content="${COMMON.image}">
  <meta name="theme-color" content="#121726">
  <link rel="icon" type="image/svg+xml" href="favicon.svg">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Mono&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
  <script src="script.js" defer></script>`;
}

/* ============================================================
   <body>
   ============================================================ */
function header(lang, t) {
  return `<a class="skip" href="#main">${esc(t.ui.skip)}</a>
<header class="top" id="top">
  <nav class="nav wrap">
    <a href="#top" class="brand">Pierre Moreau</a>
    <div class="nav-links">${list(t.nav, (n) => `<a href="#${n.id}" data-nav="${n.id}">${esc(n.label)}</a>`)}</div>
    <div class="nav-tools">
      <div class="lang-switch" role="group" aria-label="${esc(t.ui.lang)}">
        <a href="index-fr.html" hreflang="fr" lang="fr" title="Français"${lang === "fr" ? ' aria-current="page"' : ""}>FR</a>
        <a href="index.html" hreflang="en" lang="en" title="English"${lang === "en" ? ' aria-current="page"' : ""}>EN</a>
      </div>
      <details class="cv-menu">
        <summary class="btn btn-small">${esc(t.ui.cv)}</summary>
        <div class="cv-menu-list">
          <a href="${esc(t.ui.cvHref)}" download>${esc(t.ui.cvMenuLong)}</a>
          <a href="${esc(t.ui.cvCourtHref)}" download>${esc(t.ui.cvMenuCourt)}</a>
        </div>
      </details>
    </div>
  </nav>
</header>`;
}

function hero(lang, t) {
  const h = t.hero;
  return `<section class="hero wrap">
  <div class="hero-main">
    <h1>Pierre Moreau</h1>
    <p class="hero-title">${h.title.map((l) => `<span>${esc(l)}</span>`).join(" ")}</p>
    <p class="hero-lede">${esc(h.lede)}</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="#contact">${esc(t.ui.contact)}</a>
      <a class="btn" href="${esc(t.ui.cvHref)}" download>${esc(t.ui.cvLong)}</a>
      <a class="btn" href="${esc(t.ui.cvCourtHref)}" download>${esc(t.ui.cvCourt)}</a>
    </div>
    <p class="hero-place">${esc(h.place)}</p>
  </div>
  <div class="hero-side">
    ${sim(lang)}
    <aside class="now" aria-labelledby="now-title">
      <h2 id="now-title">${esc(t.ui.now)}</h2>
      <ul>${list(h.now, (n) => `<li><h3>${esc(n.title)}</h3><p>${esc(n.desc)}</p></li>`)}</ul>
    </aside>
  </div>
</section>`;
}

function sim(lang) {
  const m = SIM[lang];
  const data = ["gen", "best", "unit", "fast", "normal", "reset", "play"].map((k) => ` data-l-${k}="${esc(m[k])}"`).join("");
  return `<figure class="sim" data-sim${data}>
      <canvas aria-hidden="true"></canvas>
      <figcaption>
        <span class="sim-cap">${esc(m.caption)}</span>
        <span class="sim-bar"><span class="sim-stats" data-sim-stats>${esc(m.gen)} 1</span><button type="button" class="sim-speed" data-sim-speed hidden>${esc(m.fast)}</button></span>
      </figcaption>
    </figure>`;
}

function about(lang) {
  const a = ABOUT[lang];
  return section("about", a.title, list(a.paras, (p) => `    <p class="about-p">${esc(p)}</p>
`));
}

const section = (id, title, body, extra = "") =>
  `<section class="sec wrap${extra}" id="${id}" aria-labelledby="${id}-title">
  <h2 class="sec-title" id="${id}-title">${esc(title)}</h2>
  <div class="sec-body">
${body}
  </div>
</section>`;

function experience(lang, t) {
  const body = list(CV[lang].experience, (e) => `    <article class="entry">
      <div class="entry-head"><h3>${esc(e.role)}</h3><p class="date">${esc(e.date)}</p></div>
      <p class="entry-org">${esc(e.org)}, ${esc(e.place)}</p>
      ${e.intro ? `<p class="entry-intro">${esc(e.intro)}</p>` : ""}
      <ul class="entry-list">${list(e.bullets, (b) => `<li>${esc(b)}</li>`)}</ul>
    </article>
`);
  return section("experience", t.experience.title, body);
}

function projects(t) {
  const body = list(t.projects.items, (p) => `    <article class="entry">
      <div class="entry-head"><h3>${esc(p.name)}</h3><p class="date">${esc(p.year)}</p></div>
      <p class="entry-org">${esc(p.status)}</p>
      <p class="entry-intro">${esc(p.desc)}</p>
      <p class="entry-tech">${esc(p.tech)}</p>
      ${p.href ? `<p class="entry-link">${ext(p.href, p.hrefLabel)}${p.href2 ? ` ${ext(p.href2, p.hrefLabel2)}` : ""}</p>` : ""}
    </article>
`);
  return section("projects", t.projects.title, body);
}

function games(lang, t) {
  const g = t.games;
  const cards = list(GAMES, (x) => {
    const tech = typeof x.tech === "string" ? x.tech : x.tech[lang];
    const video = fs.existsSync(path.join(__dirname, "img/games", x.slug + ".mp4"))
      ? `<video src="img/games/${x.slug}.mp4" muted loop playsinline preload="none" aria-hidden="true"></video>` : "";
    return `      <article class="game">
        <div class="game-media">
          <img src="img/games/${x.slug}.jpg" alt="" loading="lazy" width="640" height="400">
          ${video}
        </div>
        <h3>${x.repo ? ext(GH + x.repo, x.name) : esc(x.name)}</h3>
        <p>${esc(x[lang])}</p>
        <p class="game-tech">${esc(tech)}</p>
      </article>
`;
  });
  const body = `    <p class="sec-sub">${esc(g.sub)}</p>
    <div class="games">
${cards}    </div>`;
  return section("games", g.title, body, " sec-wide");
}

function skills(lang, t) {
  const body = `    <dl class="skills">
${list(CV[lang].skills, ([k, v]) => `      <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>\n`)}    </dl>`;
  return section("skills", t.skills.title, body);
}

function education(lang, t) {
  const e = t.education;
  const c = CV[lang];
  const body = `${list(c.education, (d) => `    <article class="entry entry-tight">
      <div class="entry-head"><h3>${esc(d.degree)}</h3><p class="date">${esc(d.date)}</p></div>
      <p class="entry-org">${d.note ? esc(cap(d.note.replace(/^\(|\)$/g, ""))) + ", " : ""}${esc(d.org)}</p>
    </article>
`)}    <h3 class="sub">${esc(e.pubTitle)}</h3>
    <ul class="pubs">${list(e.pubs, (p) => `<li><span class="date">${esc(p.year)}</span><span><cite>${esc(p.title)}</cite>, ${esc(p.venue)}</span></li>`)}</ul>
    <h3 class="sub">${esc(e.langTitle)}</h3>
    <p class="plain">${esc(c.languages)}</p>`;
  return section("education", e.title, body);
}

function contact(t) {
  const links = [
    { label: "Email", value: COMMON.email, href: "mailto:" + COMMON.email },
    { label: "LinkedIn", value: "linkedin.com/in/pierre-moreau-phd", href: "https://www.linkedin.com/in/pierre-moreau-phd/" },
    { label: "GitHub", value: "github.com/pierre-moreau-phd", href: "https://github.com/pierre-moreau-phd" },
  ];
  const body = `    <p class="contact-lead">${esc(t.contact.lead)}</p>
    <dl class="contact">
${list(links, (l) => `      <div><dt>${l.label}</dt><dd><a href="${esc(l.href)}">${esc(l.value)}</a></dd></div>\n`)}    </dl>`;
  return section("contact", t.contact.title, body);
}

function footer(t) {
  return `<footer class="foot wrap">
  <p>© 2026 Pierre Moreau. ${esc(t.footer)}</p>
  <a href="#top">${esc(t.ui.top)}</a>
</footer>`;
}

function page(lang) {
  const t = CONTENT[lang];
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
${head(lang)}
</head>
<body>
${header(lang, t)}
<main id="main">
<canvas class="fond-ia" aria-hidden="true"></canvas>
${[hero(lang, t), experience(lang, t), projects(t), games(lang, t), skills(lang, t), education(lang, t), about(lang), contact(t)].join("\n\n")}
</main>
${footer(t)}
</body>
</html>
`;
}

/* ---------- write ---------- */
const out = [
  { file: "index.html", lang: "en" },
  { file: "index-fr.html", lang: "fr" },
];
for (const { file, lang } of out) {
  fs.writeFileSync(path.join(__dirname, file), page(lang), "utf8");
  console.log("écrit", file, "(" + lang + ")");
}

/* ---------- CV PDF (source : cv.js) ---------- */
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
for (const [lang, court] of [["fr", false], ["en", false], ["fr", true], ["en", true]]) {
  const suffixe = court ? "-court" : "";
  const html = path.join(__dirname, "cv", `cv-${lang}${suffixe}.html`);
  fs.writeFileSync(html, cvHtml(lang, court), "utf8");
  console.log("écrit", path.relative(__dirname, html));
  if (!process.argv.includes("--pdf")) continue;
  const pdf = path.join(__dirname, `Pierre_Moreau_CV_${lang.toUpperCase()}${court ? "_1page" : ""}.pdf`);
  require("child_process").execFileSync(CHROME, [
    "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--export-tagged-pdf",
    "--virtual-time-budget=8000", `--print-to-pdf=${pdf}`, "file://" + html,
  ], { stdio: "ignore" });
  let pages = "?";
  try { pages = require("child_process").execFileSync("pdfinfo", [pdf]).toString().match(/Pages:\s+(\d+)/)[1]; } catch {}
  console.log("écrit", path.basename(pdf), `(${pages} p.)`);
  if (court && pages !== "?" && pages !== "1") console.warn("  ⚠ la version courte dépasse une page");
}
