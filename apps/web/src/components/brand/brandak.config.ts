/**
 * Assets du kit Brandak « Nuit de l'Info · Défi kit » (brandak.app),
 * optimisés en WebP dans public/brandak/ (≈ 60 Ko au total).
 */
export const BRANDAK = {
  logo: '/brandak/logo.webp',
  hero: '/brandak/hero.webp',
  accent: '#152552',
  slots: {
    'home-hero': {
      src: '/brandak/hero.webp',
      alt: 'Illustration : une fusée décolle vers une planète',
    },
    'room-banner': {
      src: '/brandak/banner.webp',
      alt: 'Illustration : une application mobile avec des badges « Nouveau » et « Terminé »',
    },
    'assistant': {
      src: '/brandak/assistant.webp',
      alt: 'Illustration : un assistant avec casque et une barre de recherche',
    },
    'onboarding': {
      src: '/brandak/chat.webp',
      alt: 'Illustration : des bulles de conversation',
    },
    'footer-badge': {
      src: '/brandak/n2i-2026.webp',
      alt: "La Nuit de l'Info 2026, 20e édition",
    },
  },
} as const;

export type BrandakSlotName = keyof typeof BRANDAK.slots;
