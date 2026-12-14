/* =====================================================================
   prerender.mjs — génère une page HTML complète par URL après le build.
   Lancé automatiquement par "npm run build" (donc par Vercel à chaque
   déploiement). Résultat : dist/game/<id>/index.html, dist/blog/<slug>/
   index.html, etc., avec tout le texte visible sans JavaScript.
   dist/200.html garde la coquille vide pour les URL non prérendues.
   ===================================================================== */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { JSDOM } from 'jsdom'
import crypto from 'node:crypto'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js')

/* Environnement navigateur simulé : certains composants lisent window,
   localStorage ou navigator pendant le rendu. */
const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
  url: 'https://ragequit-arcade.com/',
  pretendToBeVisual: true,
})
const w = dom.window
const expose = ['window', 'document', 'localStorage', 'sessionStorage', 'navigator', 'location', 'HTMLElement', 'Element', 'Node', 'getComputedStyle', 'matchMedia', 'requestAnimationFrame', 'cancelAnimationFrame']
if (!w.matchMedia) w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} })
for (const k of expose) {
  try { Object.defineProperty(globalThis, k, { value: k === 'window' ? w : w[k], configurable: true, writable: true }) } catch (e) { /* ignore */ }
}
Object.defineProperty(globalThis, 'navigator', { value: { ...w.navigator, language: 'en-US', languages: ['en-US', 'en'], userAgent: 'Mozilla/5.0 (prerender)' }, configurable: true, writable: true })

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function buildHead(template, url, h, siteUrl, season) {
  const abs = u => (u && u.startsWith('http') ? u : siteUrl + (u || ''))
  const canonical = siteUrl + (url === '/' ? '/' : url)
  let html = template
    .replace(/<html lang="[^"]*">/, `<html lang="${h.lang || 'en'}"${h.dir === 'rtl' ? ' dir="rtl"' : ''}${season ? ` data-season="${season}"` : ''}>`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(h.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(h.description)}" />`)
  const tags = [
    `<link rel="canonical" href="${esc(canonical)}" />`,
    ...(h.alternates || []).map(a => `<link rel="alternate" hreflang="${a.lang}" href="${esc(a.href)}" />`),
    ...(h.xDefault ? [`<link rel="alternate" hreflang="x-default" href="${esc(h.xDefault)}" />`] : []),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${h.locale || 'en_US'}" />`,
    `<meta property="og:site_name" content="Ragequit Arcade" />`,
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:image" content="${esc(abs(h.image))}" />`,
    // Dimensions connues de l'image de partage par défaut (A-008).
    ...(h.image === '/og-image.jpg' ? [`<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`] : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(h.robots ? [`<meta name="robots" content="${h.robots}" />`] : []),
    // Données structurées schema.org (A-003). L'id permet au navigateur de
    // les remplacer lors d'une navigation interne.
    ...(h.jsonLd ? [`<script type="application/ld+json" id="rq-jsonld">${h.jsonLd}</script>`] : []),
  ].join('\n    ')
  return html.replace('</head>', `    ${tags}\n  </head>`)
}

/* A-064 : empreinte insensible à l'ordre (l'accueil mélange ses vignettes à
   chaque rendu) : mots du texte et liens/images triés. */
function contentHash(h, appHtml) {
  const words = appHtml.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).sort()
  const refs = (appHtml.match(/(?:href|src)="[^"]*"/g) || []).sort()
  return crypto.createHash('sha1').update([h.title, h.description, words.join(' '), refs.join(' ')].join('\n')).digest('hex').slice(0, 16)
}

async function main() {
  const templatePath = path.join(dist, 'index.html')
  const template = fs.readFileSync(templatePath, 'utf8')
  // Coquille vide conservée pour les URL non prérendues (admin, 404...).
  fs.writeFileSync(path.join(dist, '200.html'), template)

  const { render, routes, head, SITE_URL, missingTranslations, CONTENT_LANGS, SEASON_THEME } = await import(pathToFileURL(ssrEntry).href)
  for (const l of CONTENT_LANGS) {
    const miss = missingTranslations(l)
    if (miss.length) console.warn(`[prerender] traductions manquantes (${l}) : ${miss.length} -> ${miss.slice(0, 8).join(', ')}${miss.length > 8 ? '…' : ''}`)
    else console.log(`[prerender] traductions ${l} : complètes`)
  }
  const urls = routes()
  let ok = 0
  const failed = []
  const sitemapEntries = []
  for (const url of urls) {
    try {
      const appHtml = render(url)
      if (!appHtml || appHtml.length < 200) throw new Error('rendu vide')
      const h = head(url)
      // A-064 : empreinte du contenu de la page (titre, description, texte rendu)
      // pour dater chaque URL du sitemap à sa dernière vraie modification.
      if (!(h.robots || '').includes('noindex')) {
        sitemapEntries.push({ url, hash: contentHash(h, appHtml) })
      }
      const page = buildHead(template, url, h, SITE_URL, SEASON_THEME)
        .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
      const out = url === '/' ? templatePath : path.join(dist, url.slice(1), 'index.html')
      fs.mkdirSync(path.dirname(out), { recursive: true })
      fs.writeFileSync(out, page)
      ok++
    } catch (e) {
      failed.push(url + ' : ' + (e && e.message))
    }
  }
  console.log(`[prerender] ${ok}/${urls.length} pages prérendues`)

  // Page 404 (A-002) : servie par Vercel avec le statut HTTP 404 pour toute
  // URL inconnue. Contenu complet (menu, jeux, liens) et noindex.
  try {
    const nfUrl = '/page-not-found-404'
    const nfHtml = render(nfUrl)
    const nfHead = { ...head(nfUrl), title: 'Page not found | Ragequit Arcade', robots: 'noindex, follow', alternates: [], xDefault: null, jsonLd: '' }
    const nfPage = buildHead(template, nfUrl, nfHead, SITE_URL, SEASON_THEME)
      .replace(/\n\s*<link rel="canonical"[^>]*>/, '')
      .replace(/\n\s*<meta property="og:url"[^>]*>/, '')
      .replace('<div id="root"></div>', `<div id="root">${nfHtml}</div>`)
    // A-055 : Vercel sert ce même fichier pour toutes les langues. Un petit
    // script en tête pose tout de suite la langue, le sens d'écriture et le
    // titre traduit d'après le préfixe de l'URL (/fr/..., /ar/...), avant
    // même le chargement de React qui traduit ensuite le reste de la page.
    const nfTitles = {}
    for (const l of ['en', ...CONTENT_LANGS]) {
      try {
        const ui = JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/locales', l + '.json'), 'utf8'))
        const tt = ui.common && ui.common.pageNotFoundTitle
        if (tt) nfTitles[l] = tt + ' | Ragequit Arcade'
      } catch (e) { /* langue sans fichier d'interface : titre anglais */ }
    }
    const nfScript = `<script>(function(){try{var T=${JSON.stringify(nfTitles).replace(/</g, '\\u003c')};var l=(location.pathname.split('/')[1]||'').toLowerCase();if(!T[l]||l==='en')return;var h=document.documentElement;h.lang=l;if(l==='ar')h.dir='rtl';document.title=T[l]}catch(e){}})()</script>`
    const nfFinal = nfPage.replace('</title>', '</title>\n    ' + nfScript)
    if (nfFinal === nfPage) throw new Error('balise </title> introuvable dans la page 404')
    fs.writeFileSync(path.join(dist, '404.html'), nfFinal)
    console.log('[prerender] page 404 écrite')
  } catch (e) {
    failed.push('404 : ' + (e && e.message))
  }

  // Miniatures légères (A-001) : chaque jeu doit avoir ses variantes WebP.
  const thumbs = new Set()
  for (const u of urls) { const m = u.match(/^\/game\/([\w-]+)$/); if (m) thumbs.add(m[1]) }
  // Nom de fichier de la miniature lu dans la page prérendue (og:image) : il peut différer de l'id du jeu.
  const thumbName = (id) => {
    try {
      const html = fs.readFileSync(path.join(dist, 'game', id, 'index.html'), 'utf8')
      const m = html.match(/\/thumbnails\/([\w-]+)\.(?:jpe?g|png|webp)(?:\?v=[\w.-]+)?"/)
      return m ? m[1] : id
    } catch (e) { return id }
  }
  const noVariant = [...thumbs].filter(id => !fs.existsSync(path.join(dist, 'thumbnails', 'w640', thumbName(id) + '.webp')))
  if (noVariant.length) console.warn('[prerender] miniatures WebP manquantes (lancer python3 scripts/optimize-images.py) : ' + noVariant.join(', '))
  else console.log('[prerender] miniatures WebP : complètes')

  // A-064 : sitemap généré entièrement ici, une entrée par page prérendue
  // indexable (toutes langues). lastmod = date à laquelle le contenu de la page
  // a changé pour la dernière fois : scripts/sitemap-dates.json garde
  // l'empreinte et la date de chaque URL (fichier mis à jour par chaque build
  // et commité avec la PR ; sur Vercel il sert de référence).
  try {
    const datesPath = path.join(root, 'scripts', 'sitemap-dates.json')
    let known = {}
    try { known = JSON.parse(fs.readFileSync(datesPath, 'utf8')) } catch (e) { /* premier build */ }
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date())
    const next = {}
    let changed = 0
    for (const { url, hash } of sitemapEntries) {
      const prev = known[url]
      if (prev && prev[0] === hash) next[url] = prev
      else { next[url] = [hash, today]; changed++ }
    }
    const sorted = Object.fromEntries(Object.keys(next).sort().map(k => [k, next[k]]))
    try { fs.writeFileSync(datesPath, JSON.stringify(sorted, null, 0).replace(/\],"/g, '],\n"') + '\n') } catch (e) { /* dépôt en lecture seule */ }
    const body = Object.keys(sorted).map(u => `  <url>\n    <loc>${SITE_URL}${u}</loc>\n    <lastmod>${sorted[u][1]}</lastmod>\n  </url>`).join('\n')
    fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`)
    console.log(`[prerender] sitemap : ${sitemapEntries.length} URL (${changed} datées du ${today})`)
  } catch (e) {
    failed.push('sitemap : ' + (e && e.message))
  }

  // A-069 : /llms.txt, résumé du site pour les moteurs de réponse IA
  // (format llmstxt.org) : jeux, guides et pages utiles en anglais, avec liens.
  try {
    const en = sitemapEntries.map(e => e.url).filter(u => !CONTENT_LANGS.some(l => u === '/' + l || u.startsWith('/' + l + '/')))
    const line = u => { const h = head(u); const t = h.title.replace(/\s*[|\u2014-]\s*Ragequit Arcade\s*$/i, ''); return `- [${t}](${SITE_URL}${u}): ${h.description}` }
    const pick = re => en.filter(u => re.test(u)).map(line).join('\n')
    const home = head('/')
    const txt = [
      '# Ragequit Arcade',
      '',
      `> ${home.description}`,
      '',
      'Free HTML5 games made in-house by Ragequit Arcade, playable in the browser on phones, tablets and computers, with no download. Every game has a detailed page (rules, controls, FAQ) and most have a strategy guide on the blog. The site is available in ' + (CONTENT_LANGS.length + 1) + ' languages (English at the root, other languages under /fr/, /de/, /ja/...).',
      '',
      '## Games', '', pick(/^\/game\//), '',
      '## Strategy guides and articles', '', pick(/^\/blog\/./), '',
      '## Categories', '', pick(/^\/category\//), '',
      '## About', '', pick(/^\/(leaderboard|legal\/(about|contact))$/), '',
    ].join('\n')
    fs.writeFileSync(path.join(dist, 'llms.txt'), txt)
    console.log('[prerender] llms.txt écrit')
  } catch (e) {
    failed.push('llms.txt : ' + (e && e.message))
  }

  failed.forEach(f => console.warn('[prerender] échec ' + f))
  // Échec du build si trop de pages ratent : Vercel garde alors la
  // version précédente en ligne au lieu de publier un site sans contenu.
  if (ok === 0 || failed.length > urls.length * 0.2) process.exit(1)
}

main().then(() => process.exit(0), e => { console.error('[prerender] erreur fatale', e); process.exit(1) })
