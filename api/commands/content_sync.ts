import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import ContentSync, { type SyncReport } from '#services/content/content_sync'
import { loadContent } from '#services/content/load_content'
import { ContentValidationError } from '#services/content/validate_content'
import { LANGUAGES, type CourseContent, type Language } from '#types/content'

/**
 * node ace content:sync [--language=fr] [--dir=content] [--dry-run] [--force]
 *
 * Met la base à jour avec les fichiers de content/<langue>/.
 * Relancer la commande ne crée aucun doublon et ne change aucun identifiant.
 *
 * - `--dry-run` : simulation. Affiche ce qui serait créé, modifié et dépublié,
 *   sans rien écrire en base.
 * - Avant de dépublier un cours, un niveau ou une leçon, la commande liste
 *   ces éléments (avec le nombre d'élèves qui ont déjà de la progression
 *   dessus) et demande une confirmation.
 * - `--force` : accepte la dépublication d'avance, pour les scripts. Sans
 *   terminal interactif et sans `--force`, une dépublication est refusée.
 */
export default class ContentSyncCommand extends BaseCommand {
  static commandName = 'content:sync'
  static description = 'Synchronise la base avec les fichiers de contenu (content/<langue>/…)'
  static options: CommandOptions = { startApp: true }

  @flags.string({ description: 'Langue à synchroniser (fr ou en). Par défaut : toutes' })
  declare language?: string

  @flags.string({ description: 'Dossier du contenu', default: 'content' })
  declare dir: string

  @flags.boolean({ description: 'Simulation : affiche les changements sans rien écrire' })
  declare dryRun?: boolean

  @flags.boolean({ description: 'Accepte d’avance les dépublications (pour les scripts)' })
  declare force?: boolean

  /**
   * Vrai si quelqu'un peut répondre à la question de confirmation.
   * Les tests le fixent eux-mêmes.
   */
  interactive = Boolean(process.stdin.isTTY)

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

    if (this.dryRun) {
      this.logger.info('Simulation : rien ne sera écrit en base')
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
        const done = await this.#syncLanguage(language, courses)
        if (!done) {
          this.exitCode = 1
          return
        }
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

  /**
   * Synchronise une langue. Renvoie false si l'utilisateur refuse la
   * dépublication (ou ne peut pas la confirmer) : rien n'est alors écrit.
   */
  async #syncLanguage(language: Language, courses: CourseContent[]) {
    // Toujours une simulation d'abord : elle dit ce qui serait dépublié
    const preview = await ContentSync.run(language, courses, { dryRun: true })

    if (this.dryRun) {
      this.#printReport(language, preview, 'serait')
      this.#printUnpublished(preview)
      return true
    }

    if (preview.unpublishedItems.length > 0 && !this.force) {
      this.#printUnpublished(preview)
      if (!this.interactive) {
        this.logger.error(
          `${language} : dépublication non confirmée, rien n'a été modifié. ` +
            'Relance dans un terminal, ou avec --force pour un script.'
        )
        return false
      }
      const confirmed = await this.prompt.confirm(
        `${language} : dépublier ces ${preview.unpublishedItems.length} élément(s) ?`,
        { default: false }
      )
      if (!confirmed) {
        this.logger.warning(`${language} : dépublication refusée, rien n'a été modifié`)
        return false
      }
    }

    const report = await ContentSync.run(language, courses)
    this.#printReport(language, report, 'a été')
    return true
  }

  #printReport(language: Language, report: SyncReport, verb: 'serait' | 'a été') {
    let prefix = ''
    if (verb === 'serait') {
      prefix = 'simulation, '
    }
    this.logger.success(
      `${language} : ${prefix}${report.created} créé(s), ${report.updated} modifié(s), ` +
        `${report.unpublished} dépublié(s), ${report.deleted} supprimé(s)`
    )
  }

  #printUnpublished(report: SyncReport) {
    for (const item of report.unpublishedItems) {
      this.logger.info(`  À dépublier : ${item.kind} « ${item.title} » (${item.path})`)
      if (item.learners > 0) {
        this.logger.warning(
          `  ⚠ ${item.learners} élève(s) ont déjà de la progression sur ce ${item.kind} : ` +
            'il disparaîtra de leur parcours (leur progression est conservée en base)'
        )
      }
    }
  }
}
