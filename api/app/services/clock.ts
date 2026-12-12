/**
 * Horloge du serveur pour les XP et la série. Les tests la remplacent
 * (`clock.now = () => …`) pour se placer à minuit, la veille, etc.
 */
export const clock = {
  now(): Date {
    return new Date()
  },
}
