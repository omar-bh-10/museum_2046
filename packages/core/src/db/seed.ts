import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOMS, type ExhibitInput } from '@museum/shared';
import { DB_PATH, openDb, type Db } from './connection';
import { normalize } from '../lib/similarity';

type SeedExhibit = ExhibitInput & { id: string; createdBy?: 'seed' | 'user' };

const img = (room: string) => `/rooms/${room}.svg`;

/* 18 innovations « officielles » + 2 doublons volontaires pour la démo BGH. */
export const SEED_EXHIBITS: SeedExhibit[] = [
  // ⚡ Énergie
  { id: 'perovskite-tandem-2024', roomId: 'energy', year: 2024, impact: 4, category: 'solaire', imageUrl: img('energy'),
    title: 'Cellules solaires tandem pérovskite',
    description: 'Les cellules tandem silicium-pérovskite franchissent la barre des 33 % de rendement en laboratoire et ouvrent la voie à des panneaux bien plus efficaces.' },
  { id: 'sodium-ion-2029', roomId: 'energy', year: 2029, impact: 4, category: 'stockage', imageUrl: img('energy'),
    title: 'Batteries sodium-ion pour tous',
    description: 'Le sel remplace le lithium dans les batteries domestiques : moins chères, recyclables et sans métaux critiques, elles stockent le solaire de chaque foyer.' },
  { id: 'fusion-grid-2038', roomId: 'energy', year: 2038, impact: 5, category: 'fusion', imageUrl: img('energy'),
    title: 'Premier réseau électrique alimenté par la fusion',
    description: "Un réacteur à fusion injecte pour la première fois de l'électricité en continu sur un réseau national, sans déchets à vie longue." },

  // ♥ Santé
  { id: 'mrna-vaccines-2020', roomId: 'health', year: 2020, impact: 5, category: 'vaccin', imageUrl: img('health'),
    title: 'Vaccins à ARN messager',
    description: "Développés en moins d'un an face à la Covid-19, les vaccins ARNm prouvent qu'on peut concevoir un vaccin à la vitesse du logiciel." },
  { id: 'crispr-therapy-2023', roomId: 'health', year: 2023, impact: 5, category: 'génétique', imageUrl: img('health'),
    title: 'Première thérapie CRISPR autorisée',
    description: 'Une thérapie par édition du génome est autorisée contre la drépanocytose : une maladie génétique devient guérissable.' },
  { id: 'universal-flu-vaccine-2033', roomId: 'health', year: 2033, impact: 5, category: 'vaccin', imageUrl: img('health'),
    title: 'Vaccin ARNm universel contre la grippe',
    description: 'Une seule injection protège contre toutes les souches de grippe connues. Les épidémies saisonnières deviennent un souvenir.' },

  // ↗ Mobilité
  { id: 'hydrogen-train-2018', roomId: 'mobility', year: 2018, impact: 3, category: 'rail', imageUrl: img('mobility'),
    title: 'Trains régionaux à hydrogène',
    description: "Les premiers trains de voyageurs à pile à combustible circulent en service commercial : seule de la vapeur d'eau sort de leur cheminée." },
  { id: 'electric-regional-flight-2035', roomId: 'mobility', year: 2035, impact: 4, category: 'aviation', imageUrl: img('mobility'),
    title: 'Vols régionaux 100 % électriques',
    description: 'Des avions électriques de 30 places relient les villes à moins de 500 km, silencieux et sans émissions en vol.' },
  { id: 'car-free-centers-2041', roomId: 'mobility', year: 2041, impact: 3, category: 'urbanisme', imageUrl: img('mobility'),
    title: 'Centres-villes sans voiture individuelle',
    description: 'Transports publics autonomes, vélos et marche : la majorité des grandes villes européennes libèrent leurs centres de la voiture.' },

  // ◉ Environnement
  { id: 'great-green-wall-2030', roomId: 'environment', year: 2030, impact: 4, category: 'reforestation', imageUrl: img('environment'),
    title: 'Grande Muraille Verte du Sahel',
    description: "Des millions d'hectares restaurés du Sénégal à Djibouti : la désertification recule et des emplois locaux sont créés." },
  { id: 'ocean-plastic-2042', roomId: 'environment', year: 2042, impact: 4, category: 'océans', imageUrl: img('environment'),
    title: 'Fin du plastique à usage unique',
    description: 'Un traité mondial et des matériaux biosourcés font disparaître le plastique jetable ; les apports dans les océans chutent de 90 %.' },
  { id: 'ozone-recovery-2045', roomId: 'environment', year: 2045, impact: 5, category: 'atmosphère', imageUrl: img('environment'),
    title: "Couche d'ozone reconstituée",
    description: "Grâce au protocole de Montréal, la couche d'ozone retrouve presque partout son niveau de 1980 : la preuve qu'une coopération mondiale fonctionne." },

  // AI Intelligence artificielle
  { id: 'alphafold-2021', roomId: 'ai', year: 2021, impact: 5, category: 'biologie', imageUrl: img('ai'),
    title: 'Prédiction de la structure des protéines',
    description: "Une IA prédit la forme 3D de presque toutes les protéines connues, accélérant la recherche de médicaments dans le monde entier." },
  { id: 'early-diagnosis-ai-2029', roomId: 'ai', year: 2029, impact: 4, category: 'santé', imageUrl: img('ai'),
    title: 'Diagnostic précoce assisté par IA',
    description: 'Des modèles validés cliniquement aident les médecins à détecter cancers et maladies rares des années plus tôt, y compris dans les déserts médicaux.' },
  { id: 'universal-translation-2031', roomId: 'ai', year: 2031, impact: 4, category: 'langues', imageUrl: img('ai'),
    title: 'Traduction universelle en temps réel',
    description: "Des écouteurs traduisent n'importe quelle conversation dans plus de 200 langues, y compris des langues rares jusqu'ici oubliées du numérique." },

  // ✦ Espace
  { id: 'jwst-2021', roomId: 'space', year: 2021, impact: 4, category: 'astronomie', imageUrl: img('space'),
    title: 'Télescope James Webb',
    description: "Lancé en 2021, il observe les toutes premières galaxies et analyse l'atmosphère d'exoplanètes." },
  { id: 'artemis-moon-2028', roomId: 'space', year: 2028, impact: 4, category: 'exploration', imageUrl: img('space'),
    title: "Retour de l'humanité sur la Lune",
    description: "Pour la première fois depuis 1972, des astronautes marchent sur la Lune, dont la première femme, près du pôle Sud lunaire." },
  { id: 'lunar-base-2039', roomId: 'space', year: 2039, impact: 4, category: 'exploration', imageUrl: img('space'),
    title: 'Base lunaire internationale permanente',
    description: "Une base habitée en permanence exploite la glace du pôle Sud lunaire pour produire de l'eau, de l'oxygène et du carburant." },

  // Doublons volontaires (ajoutés « par des utilisateurs ») → détectés par l'analyse BGH
  { id: 'universal-flu-vaccine-dup-2033', roomId: 'health', year: 2033, impact: 5, category: 'vaccin', imageUrl: img('health'), createdBy: 'user',
    title: 'Vaccin ARNm universel contre grippe',
    description: 'Vaccin unique efficace contre toutes les grippes, ajouté par un visiteur sans voir la fiche existante.' },
  { id: 'jwst-dup-2021', roomId: 'space', year: 2021, impact: 4, category: 'astronomie', imageUrl: img('space'), createdBy: 'user',
    title: 'Télescope spatial James Webb',
    description: "Le successeur de Hubble, ajouté une deuxième fois par un visiteur enthousiaste." },
];

/*
 * Votes de démo : sans correction, « Traduction universelle » gagne (6 votes bruts, dont 3 d'un même votant).
 * Après déduplication + validation de la fusion des fiches « vaccin », c'est le vaccin qui passe en tête.
 */
export const SEED_VOTES: [exhibitId: string, voterId: string][] = [
  ['universal-translation-2031', 'seed-voter-01'],
  ['universal-translation-2031', 'seed-voter-02'],
  ['universal-translation-2031', 'seed-voter-03'],
  ['universal-translation-2031', 'seed-bot-0001'],
  ['universal-translation-2031', 'seed-bot-0001'],
  ['universal-translation-2031', 'seed-bot-0001'],
  ['universal-flu-vaccine-2033', 'seed-voter-04'],
  ['universal-flu-vaccine-2033', 'seed-voter-05'],
  ['universal-flu-vaccine-2033', 'seed-voter-06'],
  ['universal-flu-vaccine-dup-2033', 'seed-voter-07'],
  ['universal-flu-vaccine-dup-2033', 'seed-voter-08'],
  ['jwst-2021', 'seed-voter-09'],
  ['jwst-2021', 'seed-voter-10'],
  ['jwst-dup-2021', 'seed-voter-09'], // même personne sur le doublon → retiré après fusion
  ['fusion-grid-2038', 'seed-voter-11'],
  ['fusion-grid-2038', 'seed-voter-12'],
  ['great-green-wall-2030', 'seed-voter-13'],
  ['alphafold-2021', 'seed-voter-14'],
];

/** Réinitialise complètement la base avec les données de démo. */
export function seed(db: Db): void {
  const insertRoom = db.prepare('INSERT INTO rooms (id, name, tagline, accent) VALUES (?, ?, ?, ?)');
  const insertExhibit = db.prepare(
    `INSERT INTO exhibits (id, room_id, title, title_norm, year, description, image_url, impact, category, created_by)
     VALUES (@id, @roomId, @title, @titleNorm, @year, @description, @imageUrl, @impact, @category, @createdBy)`,
  );
  const insertVote = db.prepare('INSERT INTO votes (exhibit_id, voter_id) VALUES (?, ?)');

  db.transaction(() => {
    db.exec('DELETE FROM decisions; DELETE FROM corrections; DELETE FROM votes; DELETE FROM exhibits; DELETE FROM rooms;');
    for (const r of ROOMS) insertRoom.run(r.id, r.name, r.tagline, r.accent);
    for (const e of SEED_EXHIBITS) {
      insertExhibit.run({ ...e, titleNorm: normalize(e.title), createdBy: e.createdBy ?? 'seed' });
    }
    for (const [exhibitId, voterId] of SEED_VOTES) insertVote.run(exhibitId, voterId);
  })();
}

/** Remplit la base uniquement si elle est vide (premier démarrage). */
export function seedIfEmpty(db: Db): void {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM exhibits').get() as { n: number };
  if (n === 0) seed(db);
}

// Exécution directe : `npm run seed`
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const db = openDb();
  seed(db);
  console.log(`✔ Base initialisée : ${SEED_EXHIBITS.length} innovations, ${SEED_VOTES.length} votes → ${DB_PATH}`);
  db.close();
}
