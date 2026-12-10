import { useId, useState, type InputHTMLAttributes } from 'react'
import { useI18n } from '../lib/i18n_context.tsx'
import { IconEye, IconEyeOff } from './icons.tsx'

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string
  value: string
  onChange: (value: string) => void
  /** Message d'erreur sous le champ (relié au champ pour les lecteurs d'écran). */
  error?: string
  /** Petite aide sous le champ. */
  hint?: string
}

const INPUT =
  'min-h-12 w-full rounded-xl border-2 bg-surface px-4 text-base text-text ' +
  'placeholder:text-muted focus:border-primary focus:outline-none'

function describedBy(ids: (string | null)[]): string | undefined {
  const list: string[] = []
  for (const id of ids) {
    if (id) {
      list.push(id)
    }
  }
  if (list.length === 0) {
    return undefined
  }
  return list.join(' ')
}

/** Libellé, champ, aide et message d'erreur. */
export function Field({
  label,
  value,
  onChange,
  error,
  hint,
  className = '',
  ...rest
}: FieldProps) {
  const id = useId()
  let hintNode = null
  let hintId: string | null = null
  if (hint) {
    hintId = `${id}-hint`
    hintNode = (
      <p id={hintId} className="text-sm text-muted">
        {hint}
      </p>
    )
  }
  let errorNode = null
  let errorId: string | null = null
  let border = 'border-border'
  if (error) {
    errorId = `${id}-error`
    border = 'border-error'
    errorNode = (
      <p id={errorId} className="text-sm font-semibold text-error">
        {error}
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        {...rest}
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy([errorId, hintId])}
        className={`${INPUT} ${border} ${className}`}
      />
      {errorNode}
      {hintNode}
    </div>
  )
}

/** Mot de passe, avec un bouton œil pour l'afficher (utile sur téléphone). */
export function PasswordField(props: Omit<FieldProps, 'type'>) {
  const { t } = useI18n()
  const [visible, setVisible] = useState(false)
  let type = 'password'
  let icon = <IconEye className="size-5" />
  let label = t('auth.show_password')
  if (visible) {
    type = 'text'
    icon = <IconEyeOff className="size-5" />
    label = t('auth.hide_password')
  }
  return (
    <div className="relative">
      <Field {...props} type={type} className="pr-14" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={label}
        aria-pressed={visible}
        className="absolute top-[30px] right-1 flex size-11 items-center justify-center rounded-lg text-muted"
      >
        {icon}
      </button>
    </div>
  )
}

interface CheckboxProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  hint?: string
}

export function Checkbox({ label, checked, onChange, hint }: CheckboxProps) {
  const id = useId()
  let hintNode = null
  if (hint) {
    hintNode = (
      <p id={`${id}-hint`} className="ml-9 text-sm text-muted">
        {hint}
      </p>
    )
  }
  let hintId: string | undefined = undefined
  if (hint) {
    hintId = `${id}-hint`
  }
  return (
    <div className="flex flex-col gap-1">
      <div className="flex min-h-11 items-center gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-describedby={hintId}
          className="size-6 accent-primary"
        />
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
      </div>
      {hintNode}
    </div>
  )
}
