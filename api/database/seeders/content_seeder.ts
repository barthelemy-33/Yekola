import { BaseSeeder } from '@adonisjs/lucid/seeders'
import ContentSync from '#services/content/content_sync'
import { sampleContentFr } from '#database/data/sample_content_fr'

/**
 * Contenu d'exemple (français uniquement) pour le développement.
 * Passe par la même synchronisation que `node ace content:sync` :
 * validation comprise, et sans doublon si on le relance.
 */
export default class ContentSeeder extends BaseSeeder {
  static environment = ['development', 'testing']

  async run() {
    const report = await ContentSync.run('fr', sampleContentFr)
    console.log(
      `Contenu d'exemple : ${report.created} créé(s), ${report.updated} modifié(s), ` +
        `${report.unpublished} dépublié(s), ${report.deleted} supprimé(s)`
    )
  }
}
