import vine from '@vinejs/vine'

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
})

/**
 * Connexion
 */
export const loginValidator = vine.create({
  email: vine.string().trim().toLowerCase().email(),
  password: vine.string(),
  rememberMe: vine.boolean().optional(),
})
