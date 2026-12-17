/* Contrôle mécanique des traductions d'un article (routine « articles de blog »).
   Usage : node scripts/check-article-i18n.mjs <slug> [<slug> ...]
   Compare chaque langue à l'anglais : champs, blocs, listes, tableaux, liens,
   nombres, noms de jeux, texte resté en anglais, mauvais alphabet, longueur.
   ERREUR = à corriger (code de sortie 1). À VOIR = à juger à la relecture. */
import { readdirSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const load = f => import(pathToFileURL(path.join(ROOT, f)).href)
const slugs = process.argv.slice(2)
if (!slugs.length) { console.error('Indiquer au moins un slug.'); process.exit(2) }

const { posts } = await load('src/data/blog.js')
const { postContent } = await load('src/data/blogContent.js')
const { games } = await load('src/data/games.js')
const langs = readdirSync(path.join(ROOT, 'src/data/i18n'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)

const SCRIPT = { ru: /\p{Script=Cyrillic}/gu, ar: /\p{Script=Arabic}/gu, ko: /\p{Script=Hangul}/gu, ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/gu }
const FOREIGN = { ru: /[\p{Script=Arabic}\p{Script=Hangul}\p{Script=Han}]/u, ar: /[\p{Script=Cyrillic}\p{Script=Hangul}\p{Script=Han}]/u, ko: /[\p{Script=Cyrillic}\p{Script=Arabic}\p{Script=Hiragana}\p{Script=Katakana}]/u, ja: /[\p{Script=Cyrillic}\p{Script=Arabic}\p{Script=Hangul}]/u }
const LATIN_FOREIGN = /[\p{Script=Cyrillic}\p{Script=Arabic}\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u

const blockTexts = b => b.type === 'table' ? [...b.head, ...b.rows.flat()]
  : b.type === 'sources' ? b.items.map(s => s.label) : b.items || [b.text]
const shape = b => b.type === 'table' ? `table ${b.head.length}x${b.rows.map(r => r.length).join(',')}`
  : b.items ? `${b.type} ${b.items.length}` : b.type
const links = b => [...JSON.stringify(b).matchAll(/\]\(([^\s)]+)\)|"url":"([^"]+)"/g)].map(m => m[1] || m[2]).sort().join(' ')
const noLinks = s => String(s).replace(/\]\([^)]+\)/g, ']')
// Chiffres indiens orientaux ramenés en 0-9, séparateurs de milliers retirés.
const numbers = s => (noLinks(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(\d)[.,\s\u00a0\u202f٬](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) || []).sort().join(' ')

let errors = 0, warnings = 0
for (const slug of slugs) {
  const post = posts.find(p => p.slug === slug)
  const base = post?.content || postContent[slug]
  if (!post || !base) { console.log(`ERREUR ${slug} : absent de blog.js ou de blogContent.js`); errors++; continue }
  const baseText = JSON.stringify([post.title, post.excerpt, base])
  const names = games.map(g => g.title).filter(n => new RegExp(`(^|[^\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`, 'u').test(baseText))
  for (const lang of langs) {
    const out = []
    const err = m => { out.push('  ERREUR ' + m); errors++ }
    const warn = m => { out.push('  À VOIR ' + m); warnings++ }
    const dir = `src/data/i18n/${lang}/`
    const tr = existsSync(path.join(ROOT, dir + 'posts.js')) ? (await load(dir + 'posts.js')).default[slug] : null
    const body = existsSync(path.join(ROOT, dir + 'content.js')) ? (await load(dir + 'content.js')).default[slug] : null
    if (!tr || !body) { console.log(`${lang} ${slug}\n  ERREUR traduction absente`); errors++; continue }
    const pairs = [['titre', post.title, tr.title], ['extrait', post.excerpt, tr.excerpt], ['seo.title', post.seo?.title, tr.seo?.title], ['seo.metaDescription', post.seo?.metaDescription, tr.seo?.metaDescription]]
    if (body.length !== base.length) err(`${body.length} blocs au lieu de ${base.length}`)
    else base.forEach((b, i) => {
      const x = body[i]
      if (shape(b) !== shape(x)) return err(`bloc ${i + 1} : ${shape(x)} au lieu de ${shape(b)}`)
      if (links(b) !== links(x)) err(`bloc ${i + 1} : liens différents`)
      const bt = blockTexts(b), xt = blockTexts(x)
      bt.forEach((s, j) => pairs.push([`bloc ${i + 1}${bt.length > 1 ? '.' + (j + 1) : ''}`, s, xt[j], b.type === 'sources']))
    })
    for (const [where, a, z, source] of pairs) {
      if (!z || !String(z).trim()) { err(`${where} : vide`); continue }
      if (source) continue
      const words = noLinks(a).split(/\s+/).length
      if (a === z && words > 4) err(`${where} : resté en anglais`)
      if (numbers(a) !== numbers(z)) warn(`${where} : nombres « ${numbers(a)} » / « ${numbers(z)} »`)
      if ((FOREIGN[lang] || LATIN_FOREIGN).test(z)) err(`${where} : caractères d'un autre alphabet`)
      if (SCRIPT[lang] && words > 6 && (z.match(SCRIPT[lang]) || []).length < 8) err(`${where} : pas écrit dans l'alphabet attendu`)
      const [lo, hi] = lang === 'ja' || lang === 'ko' ? [0.25, 1.1] : [0.6, 1.7]
      const r = noLinks(z).length / noLinks(a).length
      if (words > 10 && (r < lo || r > hi)) warn(`${where} : longueur x${r.toFixed(2)} (oubli ou ajout ?)`)
      if (/\s{2,}|\(\s|\s\)|undefined|\uFFFD/.test(z)) warn(`${where} : espaces ou caractères suspects`)
    }
    const all = JSON.stringify([tr, body])
    for (const n of names) if (!all.includes(n)) err(`nom de jeu « ${n} » absent ou traduit`)
    if ((tr.seo?.metaDescription || '').length > 170) warn(`metaDescription : ${tr.seo.metaDescription.length} caractères`)
    console.log(`${lang} ${slug} : ${out.length ? '' : 'OK'}`)
    out.forEach(l => console.log(l))
  }
}
console.log(`\n${errors} erreur(s), ${warnings} point(s) à voir`)
process.exit(errors ? 1 : 0)
