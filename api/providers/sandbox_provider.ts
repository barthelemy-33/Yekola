/**
 * Ferme les workers du bac à sable JS à l'arrêt de l'application
 * (serveur ou commande ace), sinon le processus ne se termine pas.
 */
export default class SandboxProvider {
  async shutdown() {
    const { jsSandbox } = await import('#services/exercises/js_sandbox')
    await jsSandbox.close()
  }
}
