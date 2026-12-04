/**
 * Valeurs acceptées pour les 4 questions d'onboarding (toutes facultatives).
 * L'API stocke des codes ; le front affiche les libellés dans la langue de
 * l'utilisateur. Les mêmes listes servent au validateur, aux contraintes
 * CHECK de la base, à GET /api/onboarding et aux stats admin.
 *
 * ⚠️ Ajouter ou retirer une valeur demande aussi une migration qui met à
 * jour la contrainte CHECK correspondante.
 */
export const ONBOARDING_GOALS = [
  'trouver_emploi',
  'changer_de_metier',
  'freelance',
  'creer_projet',
  'etudes',
  'curiosite',
] as const
export type OnboardingGoal = (typeof ONBOARDING_GOALS)[number]

export const ONBOARDING_EXPERIENCES = ['jamais', 'un_peu', 'bases', 'regulier'] as const
export type OnboardingExperience = (typeof ONBOARDING_EXPERIENCES)[number]

export const ONBOARDING_DAILY_MINUTES = [5, 10, 15, 30] as const
export type OnboardingDailyMinutes = (typeof ONBOARDING_DAILY_MINUTES)[number]

export const ONBOARDING_SOURCES = [
  'bouche_a_oreille',
  'whatsapp',
  'facebook',
  'tiktok',
  'youtube',
  'instagram',
  'telegram',
  'ecole',
  'recherche',
  'autre',
] as const
export type OnboardingSource = (typeof ONBOARDING_SOURCES)[number]
