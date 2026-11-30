/* =====================================================================
   gameLists.js — listes de jeux partagées par les pages
   - inCategory (A-028) : un jeu appartient à sa catégorie principale
     (`category`) et aux catégories secondaires de `alsoIn` (games.js).
   - relatedGames (A-027) : « autres jeux » propres à chaque fiche (même
     catégorie d'abord, puis tags communs, puis les plus récents), au lieu
     des premiers jeux du tableau partout. Ordre stable (aucun hasard) :
     le prérendu et le navigateur affichent la même liste.
   ===================================================================== */

export function inCategory(game, categoryId) {
  return game.category === categoryId || (game.alsoIn || []).includes(categoryId)
}

export function gamesInCategory(games, categoryId) {
  return games.filter(g => inCategory(g, categoryId))
}

/* Petit hachage déterministe pour départager les égalités différemment
   sur chaque fiche. */
function hash(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

export function relatedGames(games, game, count) {
  const cats = [game.category, ...(game.alsoIn || [])]
  const tags = new Set((game.tags || []).map(t => t.toLowerCase()))
  const dates = games.map(g => g.addedAt || '').filter(Boolean).sort()
  const newest = dates.slice(-6)
  return games
    .filter(g => g.id !== game.id)
    .map(g => {
      let score = 0
      if (g.category === game.category) score += 8
      else if (cats.some(c => inCategory(g, c))) score += 5
      score += Math.min(4, (g.tags || []).filter(t => tags.has(t.toLowerCase())).length)
      if (g.addedAt && newest.includes(g.addedAt)) score += 2
      return { g, score, tie: hash(game.id + '|' + g.id) }
    })
    .sort((a, b) => b.score - a.score || a.tie - b.tie)
    .slice(0, count)
    .map(x => x.g)
}
