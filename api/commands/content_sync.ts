import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import ContentSync from '#services/content/content_sync'
import { loadContent } from '#services/content/load_content'
import { ContentValidationError } from '#services/content/validate_content'
import { LANGUAGES, type Language } from '#types/content'

/**
 * node ace content:sync [--language=fr] [--dir=content]
 *
 * Met la base à jour avec les fichiers de content/<langue>/.
 * Relancer la commande ne crée aucun doublon et ne change aucun identifiant.
 */
export default class ContentSyncCommand extends BaseCommand {
  static commandName = 'content:sync'
  static description = 'Synchronise la base avec les fichiers de contenu (content/<langue>/…)'
  static options: CommandOptions = { startApp: true }

  @flags.string({ description: 'Langue à synchroniser (fr ou en). Par défaut : toutes' })
  declare language?: string

  @flags.string({ description: 'Dossier du contenu', default: 'content' })
  declare dir: string

  async run() {
    let languages: Language[] = [...LANGUAGES]
    if (this.language !== undefined) {
      if (!(LANGUAGES as readonly string[]).includes(this.language)) {
        this.logger.error(
          `Langue « ${this.language} » inconnue (attendu : ${LANGUAGES.join(', ')})`
        )
        this.exitCode = 1
        return
      }
      languages = [this.language as Language]
    }

    for (const language of languages) {
      const courses = await loadContent(this.app.makePath(this.dir), language)

      // Sécurité : une langue sans contenu est ignorée, jamais vidée
      if (courses === null) {
        this.logger.info(`${language} : aucun fichier courses.ts, langue ignorée`)
        continue
      }
      if (courses.length === 0) {
        this.logger.warning(
          `${language} : courses.ts est vide, langue ignorée (rien n'est dépublié)`
        )
        continue
      }

      try {
        const report = await ContentSync.run(language, courses)
        this.logger.success(
          `${language} : ${report.created} créé(s), ${report.updated} modifié(s), ` +
            `${report.unpublished} dépublié(s), ${report.deleted} supprimé(s)`
        )
      } catch (error) {
        if (error instanceof ContentValidationError) {
          this.logger.error(`${language} : contenu invalide, rien n'a été modifié`)
          for (const message of error.errors) {
            this.logger.error(`  ${message}`)
          }
          this.exitCode = 1
          return
        }
        throw error
      }
    }
  }
}
