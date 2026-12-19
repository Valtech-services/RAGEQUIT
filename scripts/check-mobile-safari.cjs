#!/usr/bin/env node
/* Contrôle « barre du bas de Safari » d'un jeu, dans la VRAIE page du site.
   Usage : npm run build && node scripts/check-mobile-safari.cjs <id> [dossier-captures]
           (jeu encore en test, absent du site public : ajouter --test)
   Simule Safari iOS : 100vh = grande hauteur (barre repliée), visualViewport = hauteur réellement
   visible (barre affichée). Échoue si le jeu dépasse la zone visible ou si un bouton de l'écran
   titre est coupé. Les captures sont recadrées sur ce que le joueur voit vraiment. */
const { chromium } = require('playwright')
const http = require('http'), fs = require('fs'), path = require('path')
const args = process.argv.slice(2), inTest = args.includes('--test')
const [id, out = '/tmp/safari-check'] = args.filter(a => !a.startsWith('--'))
if (!id) { console.error('Usage : node scripts/check-mobile-safari.cjs <id> [dossier] [--test]'); process.exit(2) }
const DIST = path.join(__dirname, '..', 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary' }
// [nom, largeur, 100vh (barre repliée), hauteur visible (barre affichée)]
const DEVICES = [['iphone-11', 414, 800, 714], ['iphone-15-pro', 393, 743, 659], ['iphone-se', 375, 628, 548]]

const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0])
  let f = path.join(DIST, u)
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html')
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { r.statusCode = 404; return r.end() }
  r.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream')
  fs.createReadStream(f).pipe(r)
})

async function main() {
  await new Promise(ok => server.listen(0, ok))
  const base = 'http://localhost:' + server.address().port
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch()
  let bad = 0
  for (const [name, w, large, visible] of DEVICES) {
    // Jeu en test : pas de page publique, on passe par celle d'un autre jeu dont on remplace le fichier.
    const pageId = inTest ? 'hivebreak' : id
    const ctx = await browser.newContext({ viewport: { width: w, height: large }, isMobile: true, hasTouch: true })
    await ctx.addInitScript(h => {
      if (window.top === window) Object.defineProperty(window.visualViewport, 'height', { get: () => h })
    }, visible)
    const page = await ctx.newPage()
    if (inTest) await page.route(`**/games/${pageId}.html`, r => r.fulfill({ path: path.join(DIST, 'games', id + '.html'), contentType: 'text/html' }))
    await page.goto(`${base}/game/${pageId}/`)
    await page.waitForTimeout(1200)
    await page.evaluate(() => document.querySelector('.mgp__hero').click())
    await page.waitForTimeout(4000)
    const box = await page.evaluate(() => { const r = document.querySelector('.mgp__iframe').getBoundingClientRect(); return { top: r.top, bottom: r.bottom } })
    const frame = page.frames().find(f => f.url().includes('/games/'))
    const cut = await frame.evaluate(h => [...document.querySelectorAll('button, [role=button], a')].filter(b => {
      const r = b.getBoundingClientRect()
      if (!r.width || !r.height || r.bottom <= h + 1 && r.top >= -1) return false
      if (b.checkVisibility && !b.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
      for (let p = b.parentElement; p; p = p.parentElement) { // un menu qui défile n'est pas un bouton coupé
        const s = getComputedStyle(p); if (s.opacity === '0') return false
        if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight) return false
      }
      return true
    }).map(b => (b.id || b.textContent.trim()).slice(0, 30)), visible)
    const ok = box.top >= 0 && box.bottom <= visible + 1 && !cut.length
    if (!ok) bad++
    console.log(`${ok ? 'OK    ' : 'ECHEC '} ${name} : jeu jusqu'à ${Math.round(box.bottom)} px, visible ${visible} px${cut.length ? ', boutons coupés : ' + cut.join(' / ') : ''}`)
    await page.screenshot({ path: path.join(out, `${id}-${name}.png`), clip: { x: 0, y: 0, width: w, height: visible } })
    await ctx.close()
  }
  await browser.close(); server.close()
  process.exit(bad ? 1 : 0)
}
main().catch(e => { console.error(e); process.exit(1) })
