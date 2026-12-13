import type { ExerciseLanguage } from './exercises.ts'

/*
 * Aperçu du code de l'élève, dans une iframe isolée
 * (`sandbox="allow-scripts"`, sans allow-same-origin : origine opaque, ni
 * cookies, ni accès à la page Yekola). L'aperçu ne compte jamais pour la
 * note : seul le serveur corrige.
 *
 * - HTML : la page de l'élève, scripts interdits (CSP) ;
 * - CSS : le HTML d'aperçu de l'exercice avec le CSS de l'élève ;
 * - JS : le code tourne dans un Worker créé par l'iframe. Le fil de l'iframe
 *   reste libre, et la page Yekola retire l'iframe (donc le Worker) après
 *   PREVIEW_TIME_LIMIT_MS ou sur « Arrêter » : une boucle infinie ne bloque
 *   jamais l'onglet. Les console.log remontent par postMessage, limités en
 *   nombre et en longueur.
 */

/** Durée maximale d'un aperçu JavaScript (code synchrone). */
export const PREVIEW_TIME_LIMIT_MS = 3000
/** Lignes de console au plus, puis « … ». */
export const CONSOLE_MAX_LINES = 200
/** Caractères au plus par ligne de console. */
export const CONSOLE_MAX_LENGTH = 2000

/** Rien ne sort de l'iframe : ni réseau, ni formulaire, ni script (HTML et CSS). */
const CSP_MARKUP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:"
/** JS : script de lancement en ligne, et le Worker (blob:) qui exécute le code. */
const CSP_SCRIPT =
  "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:; style-src 'unsafe-inline'"

function cspMeta(policy: string) {
  return `<meta http-equiv="Content-Security-Policy" content="${policy}">`
}

/** Texte de l'élève placé dans une balise <style> : il ne peut pas la refermer. */
function escapeStyle(css: string) {
  return css.replaceAll(/<\/style/gi, '<\\/style')
}

/** Chaîne JS sûre dans un <script> (aucun « </script> » possible). */
function scriptString(value: string) {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll(' ', '\\u2028')
    .replaceAll(' ', '\\u2029')
}

/**
 * Code du Worker. Écrit sans opérateur ternaire, comme le reste du projet.
 * `self.onerror` attrape aussi les erreurs des setTimeout de l'élève.
 */
const WORKER_SOURCE = `
var MAX_LINES = ${CONSOLE_MAX_LINES};
var MAX_LENGTH = ${CONSOLE_MAX_LENGTH};
var lines = 0;
function show(value) {
  if (typeof value === 'string') { return value; }
  if (value === undefined) { return 'undefined'; }
  if (typeof value === 'function' || typeof value === 'symbol' || typeof value === 'bigint') { return String(value); }
  try {
    var json = JSON.stringify(value);
    if (json === undefined) { return String(value); }
    return json;
  } catch (error) {
    return String(value);
  }
}
function out(kind, args) {
  if (lines >= MAX_LINES) {
    if (lines === MAX_LINES) { lines++; postMessage({ type: 'truncated' }); }
    return;
  }
  lines++;
  var parts = [];
  for (var i = 0; i < args.length; i++) { parts.push(show(args[i])); }
  var text = parts.join(' ');
  if (text.length > MAX_LENGTH) { text = text.slice(0, MAX_LENGTH) + '…'; }
  postMessage({ type: kind, text: text });
}
function describe(error) {
  if (error && error.name) { return error.name + ': ' + error.message; }
  return String(error);
}
console.log = function () { out('log', arguments); };
console.info = function () { out('log', arguments); };
console.warn = function () { out('warn', arguments); };
console.error = function () { out('error', arguments); };
self.onerror = function (message, source, line, column, error) {
  if (error) { out('error', [describe(error)]); } else { out('error', [String(message)]); }
  return true;
};
self.onmessage = function (event) {
  try {
    new Function(event.data)();
  } catch (error) {
    out('error', [describe(error)]);
  }
  postMessage({ type: 'done' });
};
`

/**
 * Page de l'aperçu JS. `run` : numéro du lancement, renvoyé dans chaque
 * message (la page ignore ceux d'un ancien lancement).
 */
function scriptDocument(code: string, run: number) {
  return `<!DOCTYPE html><html><head>${cspMeta(CSP_SCRIPT)}</head><body><script>
(function () {
  var run = ${run};
  function send(message) { message.run = run; parent.postMessage(message, '*'); }
  try {
    var url = URL.createObjectURL(new Blob([${scriptString(WORKER_SOURCE)}], { type: 'text/javascript' }));
    var worker = new Worker(url);
    worker.onmessage = function (event) { send(event.data); };
    worker.onerror = function (event) {
      event.preventDefault();
      send({ type: 'error', text: event.message });
      send({ type: 'done' });
    };
    worker.postMessage(${scriptString(code)});
  } catch (error) {
    send({ type: 'unsupported' });
  }
})();
</script></body></html>`
}

/** Document de l'iframe (attribut srcdoc). */
export function previewDocument(
  language: ExerciseLanguage,
  code: string,
  previewHtml: string | null,
  run = 0
): string {
  if (language === 'js') {
    return scriptDocument(code, run)
  }
  // Notre DOCTYPE et la CSP d'abord : une CSP ajoutée par l'élève ne peut que restreindre.
  const head = `<!DOCTYPE html>${cspMeta(CSP_MARKUP)}<meta charset="utf-8">`
  if (language === 'css') {
    return `${head}<style>${escapeStyle(code)}</style>${previewHtml ?? ''}`
  }
  return `${head}${code}`
}

/* ---------- Messages de la console (iframe → page) ---------- */

export type ConsoleKind = 'log' | 'warn' | 'error'

export interface ConsoleLine {
  kind: ConsoleKind
  text: string
}

export type PreviewMessage =
  | { type: ConsoleKind; text: string }
  | { type: 'done' }
  | { type: 'truncated' }
  | { type: 'unsupported' }

const LINE_TYPES = new Set(['log', 'warn', 'error'])
const STATE_TYPES = new Set(['done', 'truncated', 'unsupported'])

/**
 * Message venu de l'iframe de ce lancement, ou null. Tout le reste est
 * ignoré (autre fenêtre, ancien lancement, forme inattendue).
 */
export function readPreviewMessage(data: unknown, run: number): PreviewMessage | null {
  if (typeof data !== 'object' || data === null) {
    return null
  }
  const message = data as { type?: unknown; text?: unknown; run?: unknown }
  if (message.run !== run || typeof message.type !== 'string') {
    return null
  }
  if (LINE_TYPES.has(message.type) && typeof message.text === 'string') {
    return {
      type: message.type as ConsoleKind,
      text: message.text.slice(0, CONSOLE_MAX_LENGTH + 1),
    }
  }
  if (STATE_TYPES.has(message.type)) {
    return { type: message.type } as PreviewMessage
  }
  return null
}
