/* ============================================================
   cv.js — source du CV PDF (FR + EN), lu par build.js.
   Édite CV ci-dessous puis :
     node build.js        → cv/cv-fr.html et cv/cv-en.html
     node build.js --pdf  → + Pierre_Moreau_CV_FR.pdf et _EN.pdf (Chrome headless)
   Règles ATS (ne pas casser) : une colonne, vrai texte, pas de pointillés
   ni de flèches, pas de césure, ligatures coupées, polices TTF statiques
   (une police variable s'embarque en Type 3 et sort mal du PDF).
   ============================================================ */
"use strict";

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const LIENS = [
  { label: "linkedin.com/in/pierre-moreau-phd", href: "https://www.linkedin.com/in/pierre-moreau-phd" },
  { label: "github.com/pierre-moreau-phd", href: "https://github.com/pierre-moreau-phd" },
  { label: "pierre-moreau-phd.github.io/CV", href: "https://pierre-moreau-phd.github.io/CV/" },
];
const EMAIL = "pierre.moreau.phd@gmail.com";
const JEUX = ["Flappy-NEAT", "Penalty-AI", "Football-AI", "Pacman-AI", "SpaceInvaders-AI", "Snake", "Petri-AI"].map(
  (n) => ({ label: n, href: "https://github.com/pierre-moreau-phd/" + n })
);
const UPJV = "Université de Picardie Jules Verne";

const CV = {
  fr: {
    title: "Pierre Moreau - CV",
    headline: "ML Engineer · IA santé, LLM et speech-to-text · Docteur en informatique",
    place: "Amiens · télétravail ou hybride",
    phone: "06 11 80 58 32",
    labels: {
      profile: "Profil", skills: "Compétences", experience: "Expérience professionnelle",
      projects: "Projets", education: "Formation", publications: "Publications",
      languages: "Langues et certifications",
    },
    profile:
      "ML Engineer et docteur en informatique, 7 ans d'IA appliquée à la santé (depuis 2019), du modèle au produit déployé. LLM et speech-to-text (Whisper, RAG, fine-tuning), modèles prédictifs sur données hospitalières réelles, mise en production (API, Docker, CI, MLflow). Encadrement d'une équipe de 20 personnes chez Capgemini Engineering.",
    skills: [
      ["Langages", "Python, SQL, TypeScript, Dart, Bash"],
      ["Machine Learning", "PyTorch, scikit-learn, XGBoost, CatBoost, Optuna, TabPFN, Hugging Face Transformers, TensorFlow"],
      ["LLM et IA générative", "Fine-tuning (PEFT, LoRA), RAG (LangChain), agents (Claude, MCP), Whisper (speech-to-text), OCR, prompting"],
      ["MLOps et déploiement", "MLflow, Docker, CI (GitHub Actions, GitLab CI), API REST, AWS (bases), Linux, tests (pytest)"],
      ["Data et vision", "Pandas, NumPy, SciPy ; segmentation (UNetR, SwinUNet), OpenCV ; PCA, Dynamic Time Warping"],
      ["Full-stack et mobile", "Django, FastAPI, Next.js / React, Flutter, PostgreSQL"],
      ["IA responsable", "Explicabilité (SHAP, LIME), équité, calibration, RGPD et AI Act"],
    ],
    experience: [
      {
        role: "Post-doctorat, IA appliquée à la santé", org: UPJV, place: "Amiens", date: "sept. 2025 – présent",
        intro: "Projet RAUC (Réhabilitation Augmentée des Urgences Chirurgicales) avec le CHU Amiens-Picardie : responsable du volet IA « prévision et triage des patients ».",
        bullets: [
          "Développement de modèles de prédiction à la sortie des urgences, pour le passage au bloc en urgence et la réhospitalisation à 30 jours, sur plus de 200 000 passages (données de santé pseudonymisées : constantes, biologie, prescriptions, textes libres).",
          "Conception d'un pipeline Python complet sur serveur hospitalier isolé (air-gapped) : prétraitement de 13 tables, construction des labels, découpage temporel, contrôles anti-fuite, plus de 600 tests (pytest).",
          "Comparaison de modèles : XGBoost, CatBoost (Optuna), modèles de fondation tabulaires (TabPFN, TabICL), modèles de langue cliniques (Bio_ClinicalBERT, Clinical-Longformer) sur MIMIC-IV et MIMIC-IV-Note.",
          "Évaluation fiable : protocoles fixés avant les tests, intervalles de confiance par patient, rappel à budget d'alertes, calibration, équité par sous-groupe, garanties de rappel (conformal prediction).",
          "Protection des données : données synthétiques et k-anonymisation pour travailler hors de l'hôpital ; paquet Python avec API de prédiction ; présentation des résultats à la direction du projet.",
        ],
      },
      {
        role: "Responsable IA et Data Science, santé", org: "Capgemini Engineering", place: "Paris", date: "mars 2024 – mai 2025",
        bullets: [
          "Encadrement d'une équipe de 20 personnes (chercheurs IA, data scientists, cliniciens) ; gestion de projet.",
          "Pilotage d'un démonstrateur d'assistant médical multimodal : la dictée vocale est transcrite par Whisper, puis un LLM génère les documents cliniques structurés (comptes rendus, résumés).",
          "Fine-tuning de Whisper pour la transcription médicale, et de LLM (OpenAI, Mistral ; Hugging Face, PEFT) pour les résumés cliniques.",
          "Développement d'un pipeline RAG multimodal (LangChain) sur données médicales structurées et non structurées.",
          "Pipelines NLP : OCR d'analyses sanguines et extraction automatique de mots-clés pour enrichir les métadonnées.",
          "Recherche appliquée en segmentation du placenta (UNetR, SwinUNet) pour améliorer la précision en imagerie prénatale.",
        ],
      },
      {
        role: "Doctorat en IA (R&D), puis ATER", org: UPJV, place: "Amiens", date: "sept. 2019 – août 2023",
        bullets: [
          "Analyse du mouvement humain avec le CHU d'Amiens : création d'une base de données de mouvements, sélection de features (PCA, Dynamic Time Warping, algorithmes génétiques).",
          "Modélisation par deep learning (RNN, LSTM, CNN, réseaux résiduels) et SVM ; représentation biomécanique interprétable.",
        ],
      },
      {
        role: "Développeur (alternance puis CDI)", org: "LV Informatique", place: "Amiens", date: "sept. 2017 – sept. 2019",
        bullets: [
          "Développement d'ERP sur mesure (WinDev) : processus métier (compta, achats, ventes, stock, SAV), administration de bases SQL, support client.",
        ],
      },
    ],
    projects: [
      {
        name: "ReapIt, application de musculation", kind: "produit personnel", date: "2025 – présent",
        text: "Application Flutter publiée sur Google Play : 100 % locale (aucun serveur), achat Premium intégré (Google Play Billing), plus de 3 500 tests automatisés, intégration continue (GitHub Actions).",
      },
      {
        name: "Medic, ordonnances générées par un agent IA", kind: "preuve de concept", date: "2026",
        text: "Ordonnances structurées générées depuis une dictée vocale (whisper.cpp) par un agent Claude qui pilote un serveur d'outils MCP : formulaires réglementés, contrôle des droits (RBAC) et des interactions ; Next.js, TypeScript, Prisma ; données fictives.",
      },
      {
        name: "Solis, ERP avec assistant IA", kind: "produit indépendant", date: "2024 – 2026",
        text: "Conçu et développé seul : Django REST, Next.js, Docker ; assistant Claude API, transcription vocale (Whisper), OCR, facturation électronique (Factur-X), paiements Stripe.",
      },
      {
        name: "Jeux appris par l'IA", kind: "open source, Python", date: "2024 – 2025",
        text: "Neuro-évolution (NEAT) et apprentissage par renforcement (PPO, DQN, self-play) :", links: JEUX,
      },
    ],
    education: [
      { degree: "Doctorat en informatique, intelligence artificielle", org: UPJV, date: "2019 – 2023" },
      { degree: "Master et Licence MIAGE", note: "(informatique de gestion)", org: UPJV, date: "2014 – 2019" },
    ],
    publications: [
      { title: "Two-branch neural network using two data types for human activity recognition", venue: "IEEE Sensors Journal, 2023" },
      { title: "Deux articles de conférence sur la reconnaissance de mouvement", venue: "ICSC 2021, CoDIT 2020" },
    ],
    languages:
      "Français (langue maternelle) · Anglais (B2) · Generative AI with LLMs, DeepLearning.AI et AWS (2024) · Multimodal Search and RAG, DeepLearning.AI (2025)",
  },

  en: {
    title: "Pierre Moreau - Resume",
    headline: "ML Engineer · Healthcare AI, LLMs and speech-to-text · PhD in Computer Science",
    place: "Amiens, France · remote or hybrid",
    phone: "+33 6 11 80 58 32",
    labels: {
      profile: "Summary", skills: "Skills", experience: "Professional Experience",
      projects: "Projects", education: "Education", publications: "Publications",
      languages: "Languages and Certifications",
    },
    profile:
      "ML Engineer with a PhD in computer science and 7 years of AI applied to healthcare (since 2019), from model to deployed product. LLMs and speech-to-text (Whisper, RAG, fine-tuning), predictive models on real hospital data, production deployment (APIs, Docker, CI, MLflow). Managed a team of 20 people at Capgemini Engineering.",
    skills: [
      ["Languages", "Python, SQL, TypeScript, Dart, Bash"],
      ["Machine Learning", "PyTorch, scikit-learn, XGBoost, CatBoost, Optuna, TabPFN, Hugging Face Transformers, TensorFlow"],
      ["LLMs and generative AI", "Fine-tuning (PEFT, LoRA), RAG (LangChain), agents (Claude, MCP), Whisper (speech-to-text), OCR, prompting"],
      ["MLOps and deployment", "MLflow, Docker, CI (GitHub Actions, GitLab CI), REST APIs, AWS (basics), Linux, testing (pytest)"],
      ["Data and vision", "Pandas, NumPy, SciPy; segmentation (UNetR, SwinUNet), OpenCV; PCA, Dynamic Time Warping"],
      ["Full-stack and mobile", "Django, FastAPI, Next.js / React, Flutter, PostgreSQL"],
      ["Responsible AI", "Explainability (SHAP, LIME), fairness, calibration, GDPR and EU AI Act"],
    ],
    experience: [
      {
        role: "Postdoctoral Researcher, AI for Healthcare", org: "University of Picardie Jules Verne", place: "Amiens", date: "Sep 2025 – present",
        intro: "RAUC project (enhanced recovery for emergency surgery) with Amiens-Picardie University Hospital: in charge of the AI work package on patient forecasting and triage.",
        bullets: [
          "Built prediction models at emergency-department discharge for emergency surgery and 30-day readmission, on more than 200,000 visits (pseudonymised health data: vital signs, lab results, prescriptions, free-text notes).",
          "Designed a complete Python pipeline on an isolated (air-gapped) hospital server: preprocessing of 13 tables, label construction, temporal splits, leakage checks, more than 600 tests (pytest).",
          "Model comparison: XGBoost, CatBoost (Optuna), tabular foundation models (TabPFN, TabICL), clinical language models (Bio_ClinicalBERT, Clinical-Longformer) on MIMIC-IV and MIMIC-IV-Note.",
          "Reliable evaluation: protocols fixed before testing, patient-level confidence intervals, recall at a fixed alert budget, calibration, subgroup fairness, recall guarantees (conformal prediction).",
          "Data protection: synthetic data and k-anonymisation to work outside the hospital; Python package with a prediction API; results presented to project leadership.",
        ],
      },
      {
        role: "AI and Data Science Lead, Healthcare", org: "Capgemini Engineering", place: "Paris", date: "Mar 2024 – May 2025",
        bullets: [
          "Managed a team of 20 people (AI researchers, data scientists, clinicians); project management.",
          "Led a multimodal medical-assistant demonstrator: voice dictation is transcribed by Whisper, then an LLM generates structured clinical documents (reports, summaries).",
          "Fine-tuned Whisper for medical transcription, and LLMs (OpenAI, Mistral; Hugging Face, PEFT) for clinical summaries.",
          "Developed a multimodal RAG pipeline (LangChain) on structured and unstructured medical data.",
          "NLP pipelines: OCR of blood-test reports and automatic keyword extraction to enrich metadata.",
          "Applied research on placenta segmentation (UNetR, SwinUNet) to improve accuracy in prenatal imaging.",
        ],
      },
      {
        role: "PhD in AI (R&D), then Teaching Fellow", org: "University of Picardie Jules Verne", place: "Amiens", date: "Sep 2019 – Aug 2023",
        bullets: [
          "Human motion analysis with Amiens University Hospital: built a motion database, feature selection (PCA, Dynamic Time Warping, genetic algorithms).",
          "Deep learning modelling (RNN, LSTM, CNN, residual networks) and SVM; interpretable biomechanical representation.",
        ],
      },
      {
        role: "Software Developer (apprenticeship, then full-time)", org: "LV Informatique", place: "Amiens", date: "Sep 2017 – Sep 2019",
        bullets: [
          "Custom ERP development (WinDev): business processes (accounting, purchasing, sales, inventory, after-sales), SQL database administration, customer support.",
        ],
      },
    ],
    projects: [
      {
        name: "ReapIt, strength-training app", kind: "personal product", date: "2025 – present",
        text: "Flutter app published on Google Play: fully local (no server), in-app Premium purchase (Google Play Billing), more than 3,500 automated tests, continuous integration (GitHub Actions).",
      },
      {
        name: "Medic, prescriptions generated by an AI agent", kind: "proof of concept", date: "2026",
        text: "Structured prescriptions generated from voice dictation (whisper.cpp) by a Claude agent driving an MCP tool server: regulated forms, access control (RBAC) and interaction checks; Next.js, TypeScript, Prisma; mock data.",
      },
      {
        name: "Solis, ERP with an AI assistant", kind: "independent product", date: "2024 – 2026",
        text: "Designed and built alone: Django REST, Next.js, Docker; Claude API assistant, voice transcription (Whisper), OCR, e-invoicing (Factur-X), Stripe payments.",
      },
      {
        name: "Games learned by AI", kind: "open source, Python", date: "2024 – 2025",
        text: "Neuroevolution (NEAT) and reinforcement learning (PPO, DQN, self-play):", links: JEUX,
      },
    ],
    education: [
      { degree: "PhD in Computer Science, Artificial Intelligence", org: "University of Picardie Jules Verne", date: "2019 – 2023" },
      { degree: "Master's and Bachelor's degrees in MIAGE", note: "(business IT)", org: "University of Picardie Jules Verne", date: "2014 – 2019" },
    ],
    publications: [
      { title: "Two-branch neural network using two data types for human activity recognition", venue: "IEEE Sensors Journal, 2023" },
      { title: "Two conference papers on motion recognition", venue: "ICSC 2021, CoDIT 2020" },
    ],
    languages:
      "French (native) · English (B2) · Generative AI with LLMs, DeepLearning.AI and AWS (2024) · Multimodal Search and RAG, DeepLearning.AI (2025)",
  },
};

/* ---------- version courte (une page) ----------
   Ne fait que resserrer CV : rien ici qui ne soit déjà dit plus haut.
   experience[i] remplace intro et bullets de CV[lang].experience[i]. */
const COURT = {
  fr: {
    profile:
      "ML Engineer et docteur en informatique, 7 ans d'IA appliquée à la santé, du modèle au produit déployé : LLM et speech-to-text (Whisper, RAG, fine-tuning), modèles prédictifs sur données hospitalières réelles, mise en production. Encadrement d'une équipe de 20 personnes chez Capgemini Engineering.",
    skills: [
      ["Machine Learning", "Python, SQL, PyTorch, scikit-learn, XGBoost, CatBoost, TabPFN, Hugging Face Transformers"],
      ["LLM et IA générative", "Fine-tuning (PEFT, LoRA), RAG (LangChain), agents (Claude, MCP), Whisper, OCR"],
      ["MLOps et déploiement", "MLflow, Docker, CI (GitHub Actions, GitLab CI), API REST, AWS (bases), Linux, pytest"],
      ["Full-stack et mobile", "TypeScript, Django, FastAPI, Next.js / React, Flutter, PostgreSQL"],
      ["IA responsable", "Explicabilité (SHAP, LIME), équité, calibration, RGPD et AI Act"],
    ],
    experience: [
      {
        intro: "Projet RAUC avec le CHU Amiens-Picardie : responsable du volet IA « prévision et triage des patients ».",
        bullets: [
          "Modèles de prédiction à la sortie des urgences (bloc en urgence, réhospitalisation à 30 jours) sur plus de 200 000 passages : constantes, biologie, prescriptions, textes libres.",
          "Pipeline Python complet sur serveur hospitalier isolé (air-gapped) : 13 tables, contrôles anti-fuite, plus de 600 tests.",
          "XGBoost, CatBoost, TabPFN, modèles de langue cliniques ; protocoles fixés avant les tests, intervalles de confiance, calibration, équité, conformal prediction.",
        ],
      },
      {
        bullets: [
          "Encadrement d'une équipe de 20 personnes (chercheurs IA, data scientists, cliniciens).",
          "Assistant médical : dictée transcrite par Whisper (fine-tuné), puis documents cliniques générés par un LLM (PEFT).",
          "Pipeline RAG multimodal (LangChain), OCR d'analyses sanguines, segmentation du placenta (UNetR, SwinUNet).",
        ],
      },
      {
        bullets: [
          "Analyse du mouvement humain avec le CHU d'Amiens : base de mouvements, deep learning (LSTM, CNN), sélection de features.",
        ],
      },
      { bullets: ["ERP sur mesure (WinDev), bases SQL, support client."] },
    ],
    projects: [
      {
        name: "ReapIt, application de musculation", kind: "produit personnel", date: "2025 – présent",
        text: "Application Flutter publiée sur Google Play : 100 % locale, achat Premium intégré, plus de 3 500 tests automatisés.",
      },
      {
        name: "Medic, ordonnances générées par un agent IA", kind: "preuve de concept", date: "2026",
        text: "Agent Claude qui pilote un serveur d'outils MCP pour rédiger des ordonnances depuis une dictée vocale ; Next.js, TypeScript.",
      },
      {
        name: "Jeux appris par l'IA", kind: "open source, Python", date: "2024 – 2025",
        text: "Neuro-évolution (NEAT) et apprentissage par renforcement (PPO, DQN, self-play), code sur GitHub.",
      },
    ],
    publications: [
      { title: "Two-branch neural network using two data types for human activity recognition", venue: "IEEE Sensors Journal, 2023, et deux articles de conférence (ICSC 2021, CoDIT 2020)" },
    ],
    languages: "Français (langue maternelle) · Anglais (B2) · DeepLearning.AI : Generative AI with LLMs (2024), Multimodal Search and RAG (2025)",
  },
  en: {
    profile:
      "ML Engineer with a PhD in computer science and 7 years of AI applied to healthcare, from model to deployed product: LLMs and speech-to-text (Whisper, RAG, fine-tuning), predictive models on real hospital data, production deployment. Managed a team of 20 people at Capgemini Engineering.",
    skills: [
      ["Machine Learning", "Python, SQL, PyTorch, scikit-learn, XGBoost, CatBoost, TabPFN, Hugging Face Transformers"],
      ["LLMs and generative AI", "Fine-tuning (PEFT, LoRA), RAG (LangChain), agents (Claude, MCP), Whisper, OCR"],
      ["MLOps and deployment", "MLflow, Docker, CI (GitHub Actions, GitLab CI), REST APIs, AWS (basics), Linux, pytest"],
      ["Full-stack and mobile", "TypeScript, Django, FastAPI, Next.js / React, Flutter, PostgreSQL"],
      ["Responsible AI", "Explainability (SHAP, LIME), fairness, calibration, GDPR and EU AI Act"],
    ],
    experience: [
      {
        intro: "RAUC project with Amiens-Picardie University Hospital: in charge of the AI work package on patient forecasting and triage.",
        bullets: [
          "Prediction models at emergency-department discharge (emergency surgery, 30-day readmission) on more than 200,000 visits: vital signs, lab results, prescriptions, free-text notes.",
          "Complete Python pipeline on an isolated (air-gapped) hospital server: 13 tables, leakage checks, more than 600 tests.",
          "XGBoost, CatBoost, TabPFN, clinical language models; protocols fixed before testing, confidence intervals, calibration, fairness, conformal prediction.",
        ],
      },
      {
        bullets: [
          "Managed a team of 20 people (AI researchers, data scientists, clinicians).",
          "Medical assistant: dictation transcribed by Whisper (fine-tuned), then clinical documents generated by an LLM (PEFT).",
          "Multimodal RAG pipeline (LangChain), OCR of blood-test reports, placenta segmentation (UNetR, SwinUNet).",
        ],
      },
      {
        bullets: [
          "Human motion analysis with Amiens University Hospital: motion database, deep learning (LSTM, CNN), feature selection.",
        ],
      },
      { bullets: ["Custom ERP development (WinDev), SQL databases, customer support."] },
    ],
    projects: [
      {
        name: "ReapIt, strength-training app", kind: "personal product", date: "2025 – present",
        text: "Flutter app published on Google Play: fully local, in-app Premium purchase, more than 3,500 automated tests.",
      },
      {
        name: "Medic, prescriptions generated by an AI agent", kind: "proof of concept", date: "2026",
        text: "Claude agent driving an MCP tool server to draft prescriptions from voice dictation; Next.js, TypeScript.",
      },
      {
        name: "Games learned by AI", kind: "open source, Python", date: "2024 – 2025",
        text: "Neuroevolution (NEAT) and reinforcement learning (PPO, DQN, self-play), code on GitHub.",
      },
    ],
    publications: [
      { title: "Two-branch neural network using two data types for human activity recognition", venue: "IEEE Sensors Journal, 2023, plus two conference papers (ICSC 2021, CoDIT 2020)" },
    ],
    languages: "French (native) · English (B2) · DeepLearning.AI: Generative AI with LLMs (2024), Multimodal Search and RAG (2025)",
  },
};

function cvDe(lang, court) {
  const c = CV[lang];
  if (!court) return c;
  const k = COURT[lang];
  return {
    ...c, ...k,
    experience: c.experience.map((e, i) => ({ ...e, intro: k.experience[i].intro, bullets: k.experience[i].bullets })),
  };
}

/* ---------- gabarit ---------- */
const POLICES = [
  ["IBM Plex Sans", 400, "normal", "IBMPlexSans-Regular"],
  ["IBM Plex Sans", 400, "italic", "IBMPlexSans-Italic"],
  ["IBM Plex Sans", 500, "normal", "IBMPlexSans-Medium"],
  ["IBM Plex Sans", 600, "normal", "IBMPlexSans-SemiBold"],
  ["IBM Plex Mono", 400, "normal", "IBMPlexMono-Regular"],
  ["Space Grotesk", 600, "normal", "SpaceGrotesk-SemiBold"],
]
  .map(([f, w, s, file]) => `  @font-face { font-family: '${f}'; font-weight: ${w}; font-style: ${s}; src: url(fonts/${file}.ttf) format('truetype'); }`)
  .join("\n");

const CSS = `${POLICES}
  @page { size: A4; margin: 13mm 15mm 12mm; }
  :root {
    --ink: #161a22; --dim: #4b5563; --mute: #6b7280;
    --accent: #3451d1; --rule: #d3d8e2;
    --sans: 'IBM Plex Sans', sans-serif;
    --disp: 'Space Grotesk', 'IBM Plex Sans', sans-serif;
    --mono: 'IBM Plex Mono', monospace;
  }
  * { box-sizing: border-box; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; color: var(--ink); font-family: var(--sans); font-size: 10pt; line-height: 1.42;
    font-variant-ligatures: none; hyphens: manual; }
  @media screen { body { max-width: 180mm; margin: 12mm auto; padding: 0 6mm; } }
  a { color: inherit; text-decoration: none; }
  a.lien { color: var(--accent); white-space: nowrap; }
  p, ul { margin: 0; }
  header { padding-bottom: 9pt; border-bottom: 2pt solid var(--accent); margin-bottom: 2pt; }
  h1 { font-family: var(--disp); font-weight: 600; font-size: 23pt; line-height: 1; letter-spacing: -0.01em; margin: 0 0 4pt; }
  .titre { font-weight: 500; font-size: 10.6pt; color: var(--accent); margin-bottom: 5pt; }
  .contact { font-size: 8.8pt; color: var(--dim); line-height: 1.5; }
  .contact span { white-space: nowrap; }
  .contact span + span::before { content: "·"; margin: 0 5pt; color: var(--mute); }
  section { margin-top: 11pt; }
  h2 { display: flex; align-items: center; gap: 7pt; margin: 0 0 5pt; font-family: var(--disp); font-weight: 600;
    font-size: 9.4pt; letter-spacing: 0.09em; text-transform: uppercase; color: var(--accent); break-after: avoid; }
  h2::after { content: ""; flex: 1; border-top: 1px solid var(--rule); }
  dl.comp { display: grid; grid-template-columns: 112pt 1fr; column-gap: 10pt; row-gap: 2pt; margin: 0; }
  dl.comp dt { font-weight: 600; }
  dl.comp dd { margin: 0; }
  .entree + .entree { margin-top: 6.5pt; }
  .tete { display: grid; grid-template-columns: 1fr auto; column-gap: 12pt; align-items: baseline; break-after: avoid; }
  .tete b { font-weight: 600; }
  .org { font-weight: 500; }
  .lieu { color: var(--dim); }
  .date { font-family: var(--mono); font-size: 8.4pt; color: var(--dim); white-space: nowrap; }
  .entree p { margin-top: 1.5pt; }
  ul { padding-left: 11pt; margin-top: 2pt; }
  li { padding-left: 1pt; break-inside: avoid; }
  li + li { margin-top: 1.2pt; }
  li::marker { color: var(--accent); font-size: 0.85em; }
  .revue { color: var(--dim); font-style: italic; }
  .court section { margin-top: 8pt; }
  .court .entree + .entree { margin-top: 4.5pt; }
  body.court { font-size: 9.3pt; line-height: 1.36; }
  .court header { padding-bottom: 7pt; }
  .court h1 { font-size: 21pt; }
  .court h2 { margin-bottom: 3.5pt; }
  .court li + li { margin-top: 0.6pt; }`;

const lien = (l) => `<a class="lien" href="${esc(l.href)}">${esc(l.label)}</a>`;
const section = (titre, corps) => `<section>\n  <h2>${esc(titre)}</h2>\n${corps}\n</section>`;
const tete = (gauche, date) =>
  `    <div class="tete"><div>${gauche}</div><div class="date">${esc(date)}</div></div>`;

function cvHtml(lang, court = false) {
  const c = cvDe(lang, court);
  const L = c.labels;
  // Espaces entre les <span> : sans point de coupure, Chrome rétrécit toute la page.
  const contact1 = [esc(c.place), `<a href="mailto:${EMAIL}">${EMAIL}</a>`, esc(c.phone)];
  const contact2 = LIENS.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`);
  const ligne = (items) => `  <div class="contact">\n    ${items.map((i) => `<span>${i}</span>`).join(" ")}\n  </div>`;

  const exp = c.experience
    .map((e) => {
      const g = `<b>${esc(e.role)}</b> · <span class="org">${esc(e.org)}</span> <span class="lieu">· ${esc(e.place)}</span>`;
      return [
        `  <div class="entree">`,
        tete(g, e.date),
        e.intro ? `    <p>${esc(e.intro)}</p>` : "",
        `    <ul>\n${e.bullets.map((b) => `      <li>${esc(b)}</li>`).join("\n")}\n    </ul>`,
        `  </div>`,
      ].filter(Boolean).join("\n");
    })
    .join("\n");

  const proj = c.projects
    .map((p) => {
      const g = `<b>${esc(p.name)}</b> · <span class="org">${esc(p.kind)}</span>`;
      const texte = esc(p.text) + (p.links ? " " + p.links.map(lien).join(" · ") : "");
      return `  <div class="entree">\n${tete(g, p.date)}\n    <p>${texte}</p>\n  </div>`;
    })
    .join("\n");

  const form = c.education
    .map((f) => {
      const g = `<b>${esc(f.degree)}</b>${f.note ? " " + esc(f.note) : ""} · <span class="org">${esc(f.org)}</span>`;
      return `  <div class="entree">\n${tete(g, f.date)}\n  </div>`;
    })
    .join("\n");

  const body = [
    `<header>\n  <h1>Pierre Moreau</h1>\n  <div class="titre">${esc(c.headline)}</div>\n${ligne(contact1)}\n${ligne(contact2)}\n</header>`,
    section(L.profile, `  <p>${esc(c.profile)}</p>`),
    section(L.skills, `  <dl class="comp">\n${c.skills.map(([k, v]) => `    <dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("\n")}\n  </dl>`),
    section(L.experience, exp),
    section(L.projects, proj),
    section(L.education, form),
    section(L.publications, c.publications.map((p) => `  <p>${esc(p.title)} · <span class="revue">${esc(p.venue)}</span></p>`).join("\n")),
    section(L.languages, `  <p>${esc(c.languages)}</p>`),
  ].join("\n\n");

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)}</title>
<meta name="author" content="Pierre Moreau">
<meta name="robots" content="noindex">
<style>
${CSS}${court ? "\n  @page { margin: 10mm 13mm 9mm; }" : ""}
</style>
</head>
<body${court ? ' class="court"' : ""}>

${body}

</body>
</html>
`;
}

module.exports = { CV, cvHtml };
