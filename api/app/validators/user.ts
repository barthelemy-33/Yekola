import vine from '@vinejs/vine'
import { LANGUAGES } from '#types/content'

const email = () => vine.string().trim().toLowerCase().email().maxLength(254)
const password = () => vine.string().minLength(8).maxLength(64)

/**
 * Inscription
 */
export const signupValidator = vine.create({
  fullName: vine.string().trim().minLength(2).maxLength(100),
  email: email().unique({ table: 'users', column: 'email' }),
  password: password(),
  passwordConfirmation: password().sameAs('password'),
  rememberMe: vine.boolean().optional(),
  // Langue de l'interface ET du catalogue : 'fr' par défaut
  locale: vine.enum(LANGUAGES).optional(),
})

/**
 * Changement de langue (interface et catalogue)
 */
export const localeValidator = vine.create({
  locale: vine.enum(LANGUAGES),
})

/**
 * Connexion
 */
export const loginValidator = vine.create({
  email: vine.string().trim().toLowerCase().email(),
  password: vine.string(),
  rememberMe: vine.boolean().optional(),
})
