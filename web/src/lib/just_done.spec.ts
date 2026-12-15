import { describe, expect, test } from 'vitest'
import { clearLessonDone, markLessonDone, readLessonDone, readLessonUnlocked } from './just_done.ts'

describe('leçon tout juste réussie', () => {
  test('gardée pour l’onglet, puis oubliée', () => {
    expect(readLessonDone()).toBeNull()
    markLessonDone(12)
    expect(readLessonDone()).toBe(12)
    clearLessonDone()
    expect(readLessonDone()).toBeNull()
  })

  test('valeur abîmée dans le stockage : ignorée', () => {
    for (const bad of ['abc', '0', '-3', '2.5', '']) {
      sessionStorage.setItem('yekola-lecon-reussie', bad)
      expect(readLessonDone()).toBeNull()
    }
  })

  test('leçon débloquée par le serveur : gardée avec la réussite, oubliée ensuite', () => {
    markLessonDone(12, 13)
    expect(readLessonUnlocked()).toBe(13)
    // Réussite suivante sans déblocage (leçon refaite) : plus de cadenas
    markLessonDone(12, null)
    expect(readLessonDone()).toBe(12)
    expect(readLessonUnlocked()).toBeNull()
    markLessonDone(12, 13)
    clearLessonDone()
    expect(readLessonUnlocked()).toBeNull()
  })
})
