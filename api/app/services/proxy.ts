/**
 * Proxy de confiance (config/app.ts, `trustProxy`). En production, Caddy
 * tourne sur la même machine que l'api et lui passe la vraie adresse de
 * l'élève dans `X-Forwarded-For`. On ne croit cet en-tête que s'il vient de
 * la machine elle-même (127.0.0.1 ou ::1) : envoyé directement par
 * n'importe qui d'autre, il est ignoré. Sinon, un attaquant pourrait changer
 * d'adresse à chaque essai et contourner les limites anti-abus.
 */
const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

export function trustLoopback(address: string): boolean {
  return LOOPBACK.has(address)
}
