/**
 * Fuseau horaire de l'appareil (« Africa/Kinshasa »), envoyé à la création
 * de l'invité, à l'inscription et à la connexion : le serveur s'en sert pour
 * savoir quel jour il est chez l'élève (série de jours). Undefined si le
 * navigateur ne le donne pas : le serveur garde alors le sien.
 */
export function deviceTimezone(): string | undefined {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (typeof zone === 'string' && zone.length > 0) {
      return zone
    }
  } catch {
    // Très vieux navigateur : pas de fuseau
  }
  return undefined
}
