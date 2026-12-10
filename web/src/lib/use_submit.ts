import { useState } from 'react'
import { ApiError } from './api.ts'
import { useI18n } from './i18n_context.tsx'

/**
 * Envoi d'un formulaire : état « en cours », erreurs par champ (422) et
 * message général. Les messages de l'API arrivent déjà traduits.
 */
export function useSubmit() {
  const { t } = useI18n()
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')

  function messageFor(caught: unknown): string {
    if (!(caught instanceof ApiError)) {
      return t('error.text')
    }
    if (caught.isNetwork) {
      return t('offline.text')
    }
    if (caught.status >= 500 || caught.code === 'E_UNKNOWN') {
      return t('error.text')
    }
    return caught.message
  }

  /** Lance l'envoi ; renvoie true si tout s'est bien passé. */
  async function run(action: () => Promise<void>): Promise<boolean> {
    setSubmitting(true)
    setFieldErrors({})
    setError('')
    try {
      await action()
      return true
    } catch (caught) {
      let fields: Record<string, string> = {}
      if (caught instanceof ApiError) {
        fields = caught.fieldErrors()
      }
      if (Object.keys(fields).length > 0) {
        setFieldErrors(fields)
      } else {
        setError(messageFor(caught))
      }
      return false
    } finally {
      setSubmitting(false)
    }
  }

  return { submitting, fieldErrors, error, run, setError }
}
