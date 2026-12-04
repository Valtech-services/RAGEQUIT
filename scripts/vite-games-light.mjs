/* =====================================================================
   A-063 : version légère de src/data/games.js pour le script principal.
   games.js reste la seule source (rien ne change pour l'écrire) ; au build
   navigateur, ce plugin remplace dans le tableau `games` :
   - description : par son début (2 phrases, environ 420 caractères), assez
     pour les accroches des listes et du premier écran de la fiche ;
   - controls et seo.faq : retirés.
   Le texte complet est chargé à la demande sur les fiches de jeu
   (import de `./games.js?full`, voir loadGameContent dans localized.js).
   Le prérendu (build SSR) et le serveur de développement lisent games.js
   tel quel.
   ===================================================================== */
const TARGET = /[\\/]src[\\/]data[\\/]games\.js$/
const TEASER_MAX = 420

function shortText(text) {
  const sentences = String(text).replace(/\n\s*\n/g, ' ').match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [String(text)]
  let out = ''
  for (const s of sentences) {
    if (out && out.length + s.length > TEASER_MAX) break
    out += s
  }
  return out.trim()
}

function stringValue(node) {
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) return node.quasis.map(q => q.value.cooked).join('')
  return null
}

const keyName = p => p.type === 'Property' && !p.computed && (p.key.name || p.key.value)

/* Supprime une propriété et la virgule qui la suit. */
function removalRange(code, prop) {
  let end = prop.end
  const rest = code.slice(end)
  const m = /^\s*,/.exec(rest)
  if (m) end += m[0].length
  return [prop.start, end, '']
}

export default function gamesLight() {
  let isServe = false
  return {
    name: 'ragequit-games-light',
    enforce: 'pre',
    configResolved(cfg) { isServe = cfg.command === 'serve' },
    transform(code, id, options) {
      if (isServe || options?.ssr || !TARGET.test(id)) return null
      const ast = this.parse(code)
      const decl = ast.body
        .filter(n => n.type === 'ExportNamedDeclaration' && n.declaration?.type === 'VariableDeclaration')
        .flatMap(n => n.declaration.declarations)
        .find(d => d.id.name === 'games')
      if (!decl || decl.init?.type !== 'ArrayExpression') {
        this.warn('games-light : tableau `games` introuvable, games.js laissé complet')
        return null
      }
      const edits = []
      for (const obj of decl.init.elements) {
        if (obj?.type !== 'ObjectExpression') continue
        for (const prop of obj.properties) {
          const k = keyName(prop)
          if (k === 'description') {
            const v = stringValue(prop.value)
            if (v != null) edits.push([prop.value.start, prop.value.end, JSON.stringify(shortText(v))])
          } else if (k === 'controls') {
            edits.push(removalRange(code, prop))
          } else if (k === 'seo' && prop.value.type === 'ObjectExpression') {
            for (const sp of prop.value.properties) if (keyName(sp) === 'faq') edits.push(removalRange(code, sp))
          }
        }
        // Marque l'entrée comme allégée (insérée juste après l'accolade ouvrante).
        edits.push([obj.start + 1, obj.start + 1, ' _light: true,'])
      }
      edits.sort((a, b) => b[0] - a[0])
      let out = code
      for (const [s, e, txt] of edits) out = out.slice(0, s) + txt + out.slice(e)
      return { code: out, map: null }
    },
  }
}
