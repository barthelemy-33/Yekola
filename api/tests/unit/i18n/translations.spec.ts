import { test } from '@japa/runner'
import { readdirSync, readFileSync } from 'node:fs'
import app from '@adonisjs/core/services/app'

/**
 * Toutes les clés d'un fichier de traductions, à plat (« quiz.unknownOption »).
 */
function flatKeys(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') {
    return [prefix]
  }
  const keys: string[] = []
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    let path = key
    if (prefix !== '') {
      path = `${prefix}.${key}`
    }
    for (const flat of flatKeys(child, path)) {
      keys.push(flat)
    }
  }
  return keys
}

function readLocale(locale: string) {
  const dir = app.languageFilesPath(locale)
  const files = new Map<string, string[]>()
  for (const file of readdirSync(dir)) {
    const content = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8'))
    files.set(file, flatKeys(content).sort())
  }
  return files
}

test.group('Traductions | français et anglais', () => {
  test('chaque fichier et chaque clé existent dans les deux langues', ({ assert }) => {
    const fr = readLocale('fr')
    const en = readLocale('en')
    assert.deepEqual([...fr.keys()].sort(), [...en.keys()].sort())
    for (const [file, keys] of fr) {
      assert.deepEqual(en.get(file), keys, `clés différentes dans ${file}`)
    }
  })

  test('aucun message vide', ({ assert }) => {
    for (const locale of ['fr', 'en']) {
      const dir = app.languageFilesPath(locale)
      for (const file of readdirSync(dir)) {
        const text = readFileSync(`${dir}/${file}`, 'utf8')
        assert.notInclude(text, '""', `${locale}/${file} contient un message vide`)
      }
    }
  })
})
