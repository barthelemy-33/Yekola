/**
 * Icônes de l'app installée (PWA), produites à partir de public/icone-y.svg
 * avec le Chrome de Playwright (pas d'outil d'image à installer).
 * À relancer seulement si le logo change : node scripts/make_icons.mjs
 *
 * - icon-192.png, icon-512.png : le Y sur le fond clair de l'app ;
 * - icon-maskable-512.png : le Y plus petit, dans la zone sûre (80 %) que
 *   Android garde quand il découpe l'icône en rond ou en goutte ;
 * - apple-touch-icon.png (180) : iPhone, sans transparence.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const publicDir = fileURLToPath(new URL('../public/', import.meta.url))
const svg = readFileSync(`${publicDir}icone-y.svg`, 'utf8')
const BACKGROUND = '#F4F8FC'

const icons = [
  { file: 'icon-192.png', size: 192, logo: 0.78 },
  { file: 'icon-512.png', size: 512, logo: 0.78 },
  { file: 'icon-maskable-512.png', size: 512, logo: 0.56 },
  { file: 'apple-touch-icon.png', size: 180, logo: 0.72 },
]

// Le Chrome installé sur la machine, comme les tests e2e
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
for (const icon of icons) {
  await page.setViewportSize({ width: icon.size, height: icon.size })
  const logo = Math.round(icon.size * icon.logo)
  await page.setContent(`<!doctype html>
    <style>
      html, body { margin: 0; width: 100%; height: 100%; background: ${BACKGROUND}; }
      body { display: flex; align-items: center; justify-content: center; }
      svg { width: ${logo}px; height: ${logo}px; }
    </style>
    ${svg}`)
  await page.screenshot({ path: `${publicDir}${icon.file}` })
  console.log(`${icon.file} (${icon.size} px)`)
}
await browser.close()
