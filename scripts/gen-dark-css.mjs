/* =====================================================================
   gen-dark-css.mjs — mode sombre automatique (point d'audit A-025)
   Lancé par `npm run build` avant Vite. Lit les CSS du site public
   (tous les .css de src, sauf l'admin) et écrit src/styles/dark.generated.css :
   pour chaque règle qui pose un fond clair, une bordure claire ou un texte
   sombre, une règle équivalente aux couleurs de nuit, appliquée seulement
   si l'appareil est réglé en mode sombre (prefers-color-scheme: dark).
   Rien à maintenir à la main : un nouveau composant est couvert au
   prochain build. Les jeux (iframes) ne sont pas concernés.
   ===================================================================== */
import fs from 'fs'
import path from 'path'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const OUT = path.join(ROOT, 'src/styles/dark.generated.css')
const SKIP = [/AdminPage/, /dark\.generated\.css$/, /tokens\.css$/, /season\.css$/, /index\.css$/]

/* Palette de nuit (reprend le bleu nuit du logo). */
const NIGHT = {
  surface: '#161a2f',   // ex-blanc : cartes, en-tête, pied de page
  raised: '#1f2440',    // ex-gris très clair : champs, onglets, FAQ
  border: '#2e3557',
  text: '#eef0f8',      // ex-texte foncé
  textSoft: '#c9cee0',
  textMuted: '#9aa2bb',
}

/* Fond de page de nuit : le dégradé de marque assombri. */
const NIGHT_PAGE = 'linear-gradient(rgba(7, 9, 22, 0.66), rgba(7, 9, 22, 0.66)), var(--bg-gradient) fixed'

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name)
    return e.isDirectory() ? files(p) : p.endsWith('.css') ? [p] : []
  })
}

function hexToRgb(h) {
  h = h.slice(1)
  if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split('').map(c => c + c).join('')
  if (h.length === 8) h = h.slice(0, 6)
  const n = parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
const sat = ([r, g, b]) => (Math.max(r, g, b) - Math.min(r, g, b)) / 255

function parseColor(v) {
  v = v.trim().toLowerCase()
  if (v === 'white') return { rgb: [255, 255, 255], a: 1 }
  if (v === 'black') return { rgb: [0, 0, 0], a: 1 }
  let m = v.match(/^#([0-9a-f]{3,8})$/)
  if (m) return { rgb: hexToRgb(v), a: 1 }
  m = v.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)$/)
  if (m) return { rgb: [+m[1], +m[2], +m[3]], a: m[4] === undefined ? 1 : +m[4] }
  return null
}

/* Couleur claire et peu saturée (fond blanc ou gris clair) -> fond de nuit. */
function nightBackground(c) {
  if (!c || c.a < 0.9 || sat(c.rgb) > 0.12) return null
  const l = lum(c.rgb)
  if (l >= 0.985) return NIGHT.surface
  if (l >= 0.88) return NIGHT.raised
  return null
}
function nightBorder(c) {
  if (!c || sat(c.rgb) > 0.15) return null
  return lum(c.rgb) >= 0.78 ? NIGHT.border : null
}
/* Texte foncé et peu saturé -> texte clair. */
function nightText(c) {
  if (!c || sat(c.rgb) > 0.3) return null
  const l = lum(c.rgb)
  if (l < 0.22) return NIGHT.text
  if (l < 0.42) return NIGHT.textSoft
  if (l < 0.62) return NIGHT.textMuted
  return null
}

/* Découpe un CSS en règles { sel, body, media } (un niveau de @media). */
function rules(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const out = []
  let i = 0
  const stack = []
  let start = 0
  while (i < css.length) {
    const ch = css[i]
    if (ch === '{') {
      const head = css.slice(start, i).trim()
      stack.push(head)
      start = i + 1
    } else if (ch === '}') {
      const head = stack.pop()
      const body = css.slice(start, i)
      if (head && !head.startsWith('@') && !stack.some(h => /^@(keyframes|-webkit-keyframes|font-face|supports)/.test(h))) {
        const media = stack.filter(h => h.startsWith('@media'))
        out.push({ sel: head, body, media })
      }
      start = i + 1
    } else if (ch === ';' && stack.length === 0) {
      start = i + 1
    }
    i++
  }
  return out
}

function decls(body) {
  return body.split(';').map(d => d.trim()).filter(Boolean).map(d => {
    const k = d.indexOf(':')
    return k < 0 ? null : [d.slice(0, k).trim().toLowerCase(), d.slice(k + 1).trim()]
  }).filter(Boolean)
}

/* Sélecteur plus spécifique que l'original (gagne quel que soit l'ordre). */
function boost(sel) {
  return sel.split(',').map(s => {
    s = s.trim()
    if (/^(html|:root)\b/.test(s)) return null
    if (/^body\b/.test(s)) return s.replace(/^body/, 'html body')
    return ':root ' + s
  }).filter(Boolean).join(',\n')
}

const blocks = []
for (const file of files(path.join(ROOT, 'src')).sort()) {
  if (SKIP.some(r => r.test(file))) continue
  for (const r of rules(fs.readFileSync(file, 'utf8'))) {
    const ds = decls(r.body)
    const bgDecl = ds.find(([k]) => k === 'background' || k === 'background-color')
    const bgColor = bgDecl ? parseColor(bgDecl[1].replace(/\s*!important$/, '')) : null
    const lightBg = bgColor && nightBackground(bgColor)
    const coloredBg = bgDecl && !lightBg && !/^(none|transparent|inherit|initial|unset)$/.test(bgDecl[1])
    const outDecls = []
    for (const [k, v] of ds) {
      const val = v.replace(/\s*!important$/, '')
      const imp = /!important$/.test(v) ? ' !important' : ''
      if ((k === 'background' || k === 'background-color') && lightBg) outDecls.push(`${k}: ${lightBg}${imp}`)
      else if (k === 'background' && /^var\(--color-bg\)$/.test(val)) outDecls.push(`background: ${NIGHT_PAGE}${imp}`)
      else if (k.startsWith('--')) {
        const c = parseColor(val)
        const n = /ink|text|muted|fg/.test(k) ? nightText(c) : /line|border/.test(k) ? nightBorder(c) : /bg|surface|card/.test(k) ? nightBackground(c) : null
        if (n) outDecls.push(`${k}: ${n}${imp}`)
      }
      else if (k === 'color' && !coloredBg) {
        const t = nightText(parseColor(val))
        if (t) outDecls.push(`color: ${t}${imp}`)
      } else if (/^border(-(top|right|bottom|left))?(-color)?$/.test(k)) {
        const m = val.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\bwhite\b/i)
        const nb = m && nightBorder(parseColor(m[0]))
        if (nb) outDecls.push(`${k}: ${val.replace(m[0], nb)}${imp}`)
      }
    }
    if (!outDecls.length) continue
    const sel = boost(r.sel)
    if (!sel) continue
    blocks.push({ media: r.media, css: `${sel} {\n  ${outDecls.join(';\n  ')};\n}` })
  }
}

const head = `/* FICHIER GÉNÉRÉ par scripts/gen-dark-css.mjs (npm run build) : ne pas modifier.
   Mode sombre automatique (A-025) : suit le réglage de l'appareil. */
@media (prefers-color-scheme: dark) {
:root {
  color-scheme: dark;
  --color-surface: ${NIGHT.surface};
  --color-card: ${NIGHT.surface};
  --color-card-hover: ${NIGHT.raised};
  --color-border: ${NIGHT.border};
  --color-border-strong: #3b4470;
  --color-text: ${NIGHT.text};
  --color-text-soft: ${NIGHT.textSoft};
  --color-text-muted: ${NIGHT.textMuted};
  --color-muted: ${NIGHT.textMuted};
}
/* Dégradé de marque gardé, assombri pour la nuit. */
html body {
  background: ${NIGHT_PAGE};
}
`
let body = ''
for (const b of blocks) {
  body += b.media.length ? `${b.media.join(' { ')} {\n${b.css}\n${'}'.repeat(b.media.length)}\n` : b.css + '\n'
}
fs.writeFileSync(OUT, head + body + '}\n')
console.log(`[dark] ${blocks.length} règles de mode sombre écrites dans src/styles/dark.generated.css`)
