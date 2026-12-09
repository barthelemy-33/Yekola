import type { fr } from './fr.ts'

export type MessageKey = keyof typeof fr
export type Messages = Record<MessageKey, string>
export type Locale = 'fr' | 'en'
export const LOCALES: Locale[] = ['fr', 'en']
