import { useState, type FormEvent, type ReactNode } from 'react'
import { api } from '../lib/api.ts'
import { useAuth } from '../lib/auth_context.tsx'
import { useI18n } from '../lib/i18n_context.tsx'
import { useSubmit } from '../lib/use_submit.ts'
import { RESEND_DELAY_SECONDS, useCooldown } from '../lib/use_cooldown.ts'
import type { Data, User } from '../lib/types.ts'
import { Field } from './field.tsx'
import { ConfirmIdentity, confirmation } from './settings/confirm_identity.tsx'
import { CodeInput } from './code_input.tsx'
import { Alert } from './alert.tsx'
import { Button } from './button.tsx'

/**
 * Changer l'email : nouvel email, puis le mot de passe actuel (ou, pour un
 * compte Google sans mot de passe, un code reçu à l'adresse actuelle).
 * Utilisé par « Mauvais email ? » et par les réglages.
 */
export function ChangeEmailForm({
  user,
  onDone,
  onCancel,
}: {
  user: User
  onDone: (user: User) => void
  onCancel: () => void
}) {
  const { t } = useI18n()
  const { submitting, fieldErrors, error, run } = useSubmit()
  const [email, setEmail] = useState('')
  const [secret, setSecret] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    let updated: User | null = null
    const ok = await run(async () => {
      const response = await api.put<Data<User>>('/account/email', {
        email,
        ...confirmation(user, secret),
      })
      updated = response.data
    })
    if (ok && updated) {
      onDone(updated)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Alert>{error}</Alert>
      <Field
        label={t('verify.new_email')}
        type="email"
        value={email}
        onChange={setEmail}
        error={fieldErrors.email}
        autoComplete="email"
        inputMode="email"
        required
      />
      <ConfirmIdentity
        user={user}
        action="change_email"
        value={secret}
        onChange={setSecret}
        error={fieldErrors.password ?? fieldErrors.code}
      />
      <Button type="submit" loading={submitting} disabled={secret === ''}>
        {t('verify.change_submit')}
      </Button>
      <Button variant="secondary" onClick={onCancel}>
        {t('common.cancel')}
      </Button>
    </form>
  )
}

/**
 * Vérification de l'email (code à 6 chiffres), avec « Renvoyer le code » et
 * « Mauvais email ? Le changer ». Utilisé par la page /verifier-email et par
 * l'exercice (email vérifié obligatoire). `frame` place le formulaire dans
 * sa mise en page, avec le titre et l'introduction du moment.
 */
export function VerifyEmailForm({
  user,
  onVerified,
  frame,
  footer,
}: {
  user: User & { email: string }
  onVerified?: (user: User) => void
  frame: (title: string, intro: string | undefined, body: ReactNode) => ReactNode
  footer?: ReactNode
}) {
  const { t } = useI18n()
  const { signIn } = useAuth()
  const { submitting, fieldErrors, error, run } = useSubmit()
  const resend = useSubmit()
  const cooldown = useCooldown()
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState('')
  const [changing, setChanging] = useState(false)
  const email = user.email

  async function verify(value: string) {
    await run(async () => {
      const response = await api.post<Data<User>>('/account/email/verify', { code: value })
      signIn(response.data)
      onVerified?.(response.data)
    })
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    await verify(code)
  }

  async function resendCode() {
    setNotice('')
    const ok = await resend.run(async () => {
      await api.post('/account/email/verification')
    })
    if (ok) {
      setNotice(t('code.resent'))
      cooldown.start(RESEND_DELAY_SECONDS)
    }
  }

  if (changing) {
    return frame(
      t('verify.wrong_email'),
      undefined,
      <ChangeEmailForm
        user={user}
        onCancel={() => setChanging(false)}
        onDone={(updated) => {
          signIn(updated)
          setChanging(false)
          setCode('')
          setNotice(t('verify.email_changed', { email: updated.email ?? '' }))
        }}
      />
    )
  }

  let resendLabel = t('code.resend')
  if (cooldown.remaining > 0) {
    resendLabel = t('code.resend_in', { seconds: cooldown.remaining })
  }
  // Les comptes sans mot de passe (Google) ont déjà un email vérifié par Google.
  let changeLink = null
  if (user.hasPassword) {
    changeLink = (
      <button
        type="button"
        onClick={() => setChanging(true)}
        className="font-semibold text-link underline"
      >
        {t('verify.wrong_email')}
      </button>
    )
  }

  return frame(
    t('verify.title'),
    t('verify.intro', { email }),
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Alert tone="success">{notice}</Alert>
      <Alert>{resend.error}</Alert>
      <CodeInput
        value={code}
        onChange={setCode}
        error={fieldErrors.code ?? error}
        onComplete={(value) => void verify(value)}
      />
      <Button type="submit" loading={submitting}>
        {t('verify.submit')}
      </Button>
      <Button
        variant="secondary"
        onClick={resendCode}
        loading={resend.submitting}
        disabled={cooldown.remaining > 0}
      >
        {resendLabel}
      </Button>
      {changeLink}
      {footer}
    </form>
  )
}
