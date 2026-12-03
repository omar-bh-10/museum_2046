// Sans dépendance à zod : le front peut l'importer sans embarquer la lib de validation.
export const ROOM_IDS = ['energy', 'health', 'mobility', 'environment', 'ai', 'space'] as const;
export type RoomIdValue = (typeof ROOM_IDS)[number];

/** Les 6 salles du musée (source unique : seed, API, front). */
export const ROOMS: readonly { id: RoomIdValue; name: string; tagline: string; accent: string }[] = [
  { id: 'energy', name: 'Énergie', tagline: "L'énergie propre devient la norme", accent: '#EAC030' },
  { id: 'health', name: 'Santé', tagline: 'Soigner mieux, plus tôt, pour tous', accent: '#1E42A8' },
  { id: 'mobility', name: 'Mobilité', tagline: 'Se déplacer sans abîmer la planète', accent: '#152552' },
  { id: 'environment', name: 'Environnement', tagline: 'Réparer ce qui a été abîmé', accent: '#2E7D5B' },
  { id: 'ai', name: 'Intelligence artificielle', tagline: "Des outils au service de l'humain", accent: '#5B4BC4' },
  { id: 'space', name: 'Espace', tagline: 'Regarder plus loin, aller plus loin', accent: '#0F1A3D' },
];
