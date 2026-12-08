import vine from '@vinejs/vine'
import { LANGUAGES } from '#types/content'

const email = () => vine.string().trim().toLowerCase().email().maxLength(254)
const password = () => vine.string().minLength(8).maxLength(64)
const code = () =>
  vine
    .string()
    .trim()
    .regex(/^\d{6}$/)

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

/**
 * Mot de passe oublié : demande d'un code
 */
export const forgotPasswordValidator = vine.create({
  email: email(),
})

/**
 * Mot de passe oublié : code reçu par email + nouveau mot de passe
 */
export const resetPasswordValidator = vine.create({
  email: email(),
  code: vine
    .string()
    .trim()
    .regex(/^\d{6}$/),
  password: password(),
  passwordConfirmation: password().sameAs('password'),
})

/**
 * Vérification de l'email : code reçu par email
 */
export const verifyEmailValidator = vine.create({
  code: code(),
})

/**
 * Départ vers Google : « se souvenir de moi » et langue choisie par le
 * visiteur (pour un nouveau compte). Lus dans l'adresse (?remember=1&lang=en).
 */
export const googleRedirectValidator = vine.create({
  remember: vine.boolean().optional(),
  lang: vine.enum(LANGUAGES).optional(),
})
