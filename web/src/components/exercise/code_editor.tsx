import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import {
  Compartment,
  EditorState,
  Transaction,
  type ChangeSpec,
  type Extension,
} from '@codemirror/state'
import { EditorView, drawSelection, keymap, lineNumbers } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import {
  HighlightStyle,
  LanguageSupport,
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
} from '@codemirror/language'
import { tags } from '@lezer/highlight'
import { useI18n } from '../../lib/i18n_context.tsx'
import type { ExerciseLanguage } from '../../lib/exercises.ts'
import { useKeyboardInset } from '../../lib/use_keyboard_inset.ts'

/*
 * Éditeur de code de l'exercice (CodeMirror 6), chargé seulement sur la page
 * de l'exercice. Pensé pour le téléphone :
 * - pas d'autocorrection, de majuscule automatique ni de correcteur ;
 * - jamais de guillemets courbes (straightQuotes) ;
 * - barre de symboles < > / " = { } ; ( ), collée au-dessus du clavier du
 *   téléphone quand il est ouvert (useKeyboardInset).
 */

export const SYMBOLS = ['<', '>', '/', '"', '=', '{', '}', ';', '(', ')']

/** Attributs de la zone d'écriture : le clavier ne corrige rien. */
export const INPUT_ATTRIBUTES = {
  'autocorrect': 'off',
  'autocapitalize': 'off',
  'autocomplete': 'off',
  'spellcheck': 'false',
  'writingsuggestions': 'false',
  'translate': 'no',
  // Extensions de correction (Grammarly…)
  'data-gramm': 'false',
  'data-enable-grammarly': 'false',
}

/** Guillemets et apostrophes « intelligents » → guillemets droits du code. */
const STRAIGHT: Record<string, string> = {
  '“': '"', // “
  '”': '"', // ”
  '„': '"', // „
  '‟': '"', // ‟
  '″': '"', // ″
  '‘': "'", // ‘
  '’': "'", // ’
  '‚': "'", // ‚
  '‛': "'", // ‛
  '′': "'", // ′
}
const CURLY = /[“-‟″‘’‚‛′]/g
/** Clavier français : « " » tapé peut devenir « ou » (avec espace insécable). */
const TYPED_GUILLEMET = /^(«\u00A0?|\u00A0?»)$/

/** Texte saisi par l'élève, sans guillemets courbes. */
export function straighten(text: string, typed: boolean): string {
  if (typed && TYPED_GUILLEMET.test(text)) {
    return '"'
  }
  return text.replaceAll(CURLY, (quote) => STRAIGHT[quote] ?? quote)
}

/**
 * Filtre de toutes les saisies (frappe, collage, dépôt, saisie vocale) :
 * les guillemets courbes deviennent droits avant d'entrer dans le code.
 */
export const straightQuotes = EditorState.transactionFilter.of((tr) => {
  if (!tr.docChanged || !tr.isUserEvent('input')) {
    return tr
  }
  const typed = tr.isUserEvent('input.type')
  let changed = false
  const changes: ChangeSpec[] = []
  tr.changes.iterChanges((from, to, _fromB, _toB, inserted) => {
    const text = inserted.toString()
    const fixed = straighten(text, typed)
    if (fixed !== text) {
      changed = true
    }
    changes.push({ from, to, insert: fixed })
  })
  if (!changed) {
    return tr
  }
  // Curseur à la fin du texte inséré (la longueur peut changer : « + espace → ")
  const changeSet = tr.startState.changes(changes)
  return {
    changes: changeSet,
    selection: tr.startState.selection.map(changeSet, 1),
    scrollIntoView: tr.scrollIntoView,
    annotations: Transaction.userEvent.of(tr.annotation(Transaction.userEvent) ?? 'input'),
  }
})

/** Couleurs propres à Yekola, lisibles sur le fond sombre des blocs de code. */
const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword, tags.modifier], color: '#ffb86b' },
  { tag: [tags.string, tags.special(tags.string)], color: '#a6e3a1' },
  { tag: [tags.number, tags.bool, tags.null], color: '#ff9ecf' },
  {
    tag: [tags.comment, tags.lineComment, tags.blockComment],
    color: '#a3b8cc',
    fontStyle: 'italic',
  },
  { tag: [tags.tagName, tags.angleBracket], color: '#7cc4ff' },
  { tag: [tags.attributeName, tags.propertyName], color: '#f5d76e' },
  { tag: [tags.function(tags.variableName), tags.className], color: '#8fd3ff' },
])

const theme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#0f2740',
      color: '#eaf2fb',
      fontSize: '0.9375rem',
      minHeight: '14rem',
    },
    '.cm-content': {
      fontFamily:
        "ui-monospace, 'SFMono-Regular', 'Cascadia Mono', 'Roboto Mono', Menlo, monospace",
      caretColor: '#ffffff',
      padding: '0.75rem 0',
    },
    '.cm-scroller': { lineHeight: '1.6', minHeight: '14rem' },
    '.cm-gutters': { backgroundColor: '#0f2740', color: '#7f97b0', border: 'none' },
    '&.cm-focused': { outline: '3px solid var(--color-accent)', outlineOffset: '2px' },
    '&.cm-focused .cm-cursor': { borderLeftColor: '#ffffff', borderLeftWidth: '2px' },
    '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
      backgroundColor: '#2f5a85 !important',
    },
    '.cm-matchingBracket': { backgroundColor: '#2f5a85', outline: '1px solid #7cc4ff' },
  },
  { dark: true }
)

/**
 * Coloration du langage, chargée à part (un exercice CSS ne télécharge pas
 * l'analyseur JavaScript). Seulement le langage : ni autocomplétion ni lint,
 * plus la fermeture automatique des balises en HTML.
 */
async function loadLanguage(language: ExerciseLanguage): Promise<Extension> {
  if (language === 'css') {
    const { cssLanguage } = await import('@codemirror/lang-css')
    return new LanguageSupport(cssLanguage)
  }
  if (language === 'js') {
    const { javascriptLanguage } = await import('@codemirror/lang-javascript')
    return new LanguageSupport(javascriptLanguage)
  }
  const { autoCloseTags, htmlLanguage } = await import('@codemirror/lang-html')
  return new LanguageSupport(htmlLanguage, autoCloseTags)
}

export interface EditorHandle {
  /** Remplace tout le code (« Recommencer »). */
  setCode: (code: string) => void
  focus: () => void
}

/** Hauteur réservée à la barre de symboles quand elle est collée au clavier. */
const BAR_HEIGHT = 56

export default function CodeEditor({
  initialCode,
  language,
  label,
  onChange,
  handle,
}: {
  initialCode: string
  language: ExerciseLanguage
  label: string
  onChange: (code: string) => void
  handle?: Ref<EditorHandle>
}) {
  const { t } = useI18n()
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const changed = useRef(onChange)
  const [focused, setFocused] = useState(false)
  const keyboard = useKeyboardInset()

  useEffect(() => {
    changed.current = onChange
  }, [onChange])

  // Le code de départ ne compte qu'à la création : ensuite, l'éditeur est la source.
  const initial = useRef(initialCode)
  useEffect(() => {
    if (!host.current) {
      return
    }
    const languageSlot = new Compartment()
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initial.current,
        extensions: [
          lineNumbers(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          syntaxHighlighting(highlight),
          languageSlot.of([]),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ ...INPUT_ATTRIBUTES, 'aria-label': label }),
          EditorView.scrollMargins.of(() => ({ bottom: BAR_HEIGHT })),
          straightQuotes,
          theme,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              changed.current(update.state.doc.toString())
            }
            if (update.focusChanged) {
              setFocused(update.view.hasFocus)
            }
          }),
        ],
      }),
    })
    view.current = editor
    let active = true
    loadLanguage(language).then(
      (support) => {
        if (active) {
          editor.dispatch({ effects: languageSlot.reconfigure(support) })
        }
      },
      () => {
        // Hors ligne : l'éditeur marche sans coloration
      }
    )
    return () => {
      active = false
      editor.destroy()
      view.current = null
    }
  }, [language, label])

  useImperativeHandle(
    handle,
    () => ({
      setCode(code: string) {
        const editor = view.current
        if (editor) {
          editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: code } })
        }
      },
      focus() {
        view.current?.focus()
      },
    }),
    []
  )

  function insert(symbol: string) {
    const editor = view.current
    if (!editor) {
      return
    }
    editor.dispatch(editor.state.replaceSelection(symbol), {
      userEvent: 'input.type',
      scrollIntoView: true,
    })
    editor.focus()
  }

  const buttons = []
  for (const symbol of SYMBOLS) {
    buttons.push(
      <button
        key={symbol}
        type="button"
        aria-label={t('exercise.insert', { symbol })}
        // Garder le focus dans l'éditeur : le clavier du téléphone reste ouvert
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => insert(symbol)}
        className="grid min-h-11 min-w-11 flex-1 place-items-center rounded-lg bg-surface-2 font-mono text-lg font-bold"
      >
        {symbol}
      </button>
    )
  }

  // Téléphone, éditeur actif : la barre se colle au-dessus du clavier.
  const docked = focused && keyboard.touch
  let barClass = 'flex gap-1 overflow-x-auto border-t-2 border-border bg-surface p-1'
  let barStyle = undefined
  if (docked) {
    barClass = `${barClass} fixed inset-x-0 z-50`
    barStyle = { bottom: `${keyboard.inset}px` }
  }

  return (
    <div className="overflow-hidden rounded-xl border-2 border-border">
      <div ref={host} data-testid="code-editor" />
      <div
        role="toolbar"
        aria-label={t('exercise.symbols')}
        className={barClass}
        style={barStyle}
        data-testid="symbol-bar"
        data-docked={String(docked)}
      >
        {buttons}
      </div>
    </div>
  )
}
