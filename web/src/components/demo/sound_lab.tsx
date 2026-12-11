import { useEffect, useRef, useState } from 'react'
import { IconPlay } from '../icons.tsx'
import {
  playSound,
  setSoundVersion,
  SOUND_VERSIONS,
  soundVersion,
  type Sound,
  type SoundVersion,
} from '../../lib/sounds.ts'

/**
 * Section « Sons » de la page Démo (développement seulement) : écouter les
 * 3 versions de chaque son avant d'en garder une. À retirer après le choix.
 */

const VERSION_NAMES: Record<SoundVersion, string> = {
  a: 'A · marimba',
  b: 'B · cloche douce',
  c: 'C · fichiers CC0',
}

const ROWS: { sound: Sound; label: string }[] = [
  { sound: 'correct', label: 'Bonne réponse' },
  { sound: 'wrong', label: 'Mauvaise réponse' },
  { sound: 'done', label: 'Leçon terminée' },
]

const COMBO_STEPS = [1, 2, 3, 4, 5, 6]

/** « Enchaîner » : 3 justes (le ton monte), 1 faux, puis la victoire. */
export const SEQUENCE: { sound: Sound; step: number; at: number }[] = [
  { sound: 'correct', step: 0, at: 0 },
  { sound: 'correct', step: 1, at: 900 },
  { sound: 'correct', step: 2, at: 1800 },
  { sound: 'wrong', step: 0, at: 2700 },
  { sound: 'done', step: 0, at: 3800 },
]

const BUTTON =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-xl border-2 border-border px-2 font-semibold hover:border-primary'

export function SoundLab() {
  const [lessonVersion, setLessonVersion] = useState<SoundVersion>(soundVersion())
  const timers = useRef<number[]>([])

  useEffect(() => {
    const pending = timers.current
    return () => {
      for (const timer of pending) {
        window.clearTimeout(timer)
      }
    }
  }, [])

  function chain(version: SoundVersion) {
    for (const timer of timers.current) {
      window.clearTimeout(timer)
    }
    // Vidé sur place : le nettoyage de la page garde ce même tableau.
    timers.current.length = 0
    for (const item of SEQUENCE) {
      timers.current.push(
        window.setTimeout(() => void playSound(item.sound, item.step, version), item.at)
      )
    }
  }

  function chooseForLessons(version: SoundVersion) {
    setSoundVersion(version)
    setLessonVersion(version)
  }

  const headers = []
  for (const version of SOUND_VERSIONS) {
    headers.push(
      <th key={version} scope="col" className="p-1 text-center">
        {version.toUpperCase()}
      </th>
    )
  }

  const rows = []
  for (const row of ROWS) {
    const cells = []
    for (const version of SOUND_VERSIONS) {
      cells.push(
        <td key={version} className="p-1 text-center">
          <button
            type="button"
            className={BUTTON}
            aria-label={`Écouter : ${row.label}, version ${version.toUpperCase()}`}
            onClick={() => void playSound(row.sound, 0, version)}
          >
            <IconPlay className="size-5" />
          </button>
        </td>
      )
    }
    rows.push(
      <tr key={row.sound} className="border-t border-border">
        <th scope="row" className="p-1 text-left text-sm font-semibold">
          {row.label}
        </th>
        {cells}
      </tr>
    )
  }

  const chainCells = []
  for (const version of SOUND_VERSIONS) {
    chainCells.push(
      <td key={version} className="p-1 text-center">
        <button
          type="button"
          className={`${BUTTON} text-sm`}
          aria-label={`Enchaîner, version ${version.toUpperCase()}`}
          onClick={() => chain(version)}
        >
          Enchaîner
        </button>
      </td>
    )
  }

  const combos = []
  for (const version of SOUND_VERSIONS) {
    const buttons = []
    for (const step of COMBO_STEPS) {
      buttons.push(
        <button
          key={step}
          type="button"
          className={BUTTON}
          aria-label={`Combo ${step}, version ${version.toUpperCase()}`}
          onClick={() => void playSound('correct', step, version)}
        >
          {step}
        </button>
      )
    }
    combos.push(
      <li key={version} className="flex flex-wrap items-center gap-1">
        <span className="w-6 font-bold">{version.toUpperCase()}</span>
        {buttons}
      </li>
    )
  }

  const choices = []
  for (const version of SOUND_VERSIONS) {
    let style = 'border-border text-muted'
    if (version === lessonVersion) {
      style = 'border-primary text-text'
    }
    choices.push(
      <button
        key={version}
        type="button"
        aria-pressed={version === lessonVersion}
        onClick={() => chooseForLessons(version)}
        className={`min-h-11 rounded-xl border-2 px-3 text-sm font-semibold ${style}`}
      >
        {VERSION_NAMES[version]}
      </button>
    )
  }

  return (
    <section className="flex flex-col gap-3" aria-labelledby="demo-sons">
      <h2 id="demo-sons" className="text-lg font-bold">
        Sons
      </h2>
      <p className="text-sm text-muted">
        A : marimba, B : cloche douce (fabriqués dans le navigateur), C : fichiers libres de droits
        (CC0, Kenney). Le réglage « Sons » s’applique.
      </p>
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <td />
            {headers}
          </tr>
        </thead>
        <tbody>
          {rows}
          <tr className="border-t border-border">
            <th scope="row" className="p-1 text-left text-sm font-semibold">
              3 justes, 1 faux, victoire
            </th>
            {chainCells}
          </tr>
        </tbody>
      </table>
      <h3 className="font-bold">Montée de ton du combo (bonne réponse)</h3>
      <ul className="flex flex-col gap-2">{combos}</ul>
      <h3 className="font-bold">Version jouée dans les leçons</h3>
      <div className="flex flex-wrap gap-2">{choices}</div>
    </section>
  )
}
