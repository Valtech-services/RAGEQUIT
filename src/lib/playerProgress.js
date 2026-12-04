/* =====================================================================
   playerProgress.js — A-067 : série de jours, défi du jour et badges
   La série de jours existait déjà (profiles.streak_days, AuthContext) ;
   ce fichier corrige son calcul (jours du calendrier) et ajoute :
   - le défi du jour : un jeu tiré chaque jour, le même pour tous ;
   - des badges calculés à partir des données déjà enregistrées
     (parties jouées, scores au classement, rang), sans nouvelle table.
   ===================================================================== */
import { supabase } from './supabase'

/* Jour local au format AAAA-MM-JJ */
export function dayKey(d = new Date()) {
  const x = new Date(d)
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0')
}
function daysBetween(a, b) {
  const da = new Date(dayKey(a) + 'T00:00:00'), db = new Date(dayKey(b) + 'T00:00:00')
  return Math.round((db - da) / 86400000)
}

/* Série affichée : remise à 0 si le joueur a manqué un jour. */
export function currentStreak(profile, now = new Date()) {
  if (!profile?.last_played_at) return 0
  const gap = daysBetween(profile.last_played_at, now)
  return gap <= 1 ? (profile.streak_days || 0) : 0
}

/* Nouvelle valeur de la série quand le joueur joue maintenant. */
export function nextStreak(profile, now = new Date()) {
  if (!profile?.last_played_at) return 1
  const gap = daysBetween(profile.last_played_at, now)
  if (gap <= 0) return Math.max(1, profile.streak_days || 0)
  if (gap === 1) return (profile.streak_days || 0) + 1
  return 1
}

/* A joué aujourd'hui ? (la série est alors acquise pour la journée) */
export function playedToday(profile, now = new Date()) {
  return !!profile?.last_played_at && daysBetween(profile.last_played_at, now) === 0
}

/* Défi du jour : même jeu pour tout le monde le même jour (date UTC),
   jamais deux jours de suite le même jeu. */
export function dailyChallenge(games, now = new Date()) {
  const list = (games || []).filter(g => g && g.id)
  if (!list.length) return null
  const day = Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86400000)
  const order = [...list].sort((a, b) => a.id.localeCompare(b.id))
  // Pas premier avec la taille de la liste : on parcourt tous les jeux avant de revenir.
  let step = 7
  const gcd = (a, b) => (b ? gcd(b, a % b) : a)
  while (gcd(step, order.length) !== 1) step++
  return order[(day * step) % order.length]
}

/* Scores du joueur connecté et rang dans chaque classement. */
export async function loadPlayerScores(userId) {
  const { data, error } = await supabase
    .from('scores')
    .select('game_id, mode, score, score_label, difficulty, arena')
    .eq('user_id', userId)
  if (error || !data) return []
  // Toutes les lignes sont renvoyées (badges Explorer et Collector : un jeu compte
  // dès qu'il a un score). Le rang, plus coûteux, n'est calculé que pour les
  // 60 premières lignes ; les suivantes ont rank null.
  const ranked = await Promise.all(data.map(async (row, i) => {
    if (i >= 60) return { ...row, rank: null }
    try {
      let q = supabase.from('scores').select('id', { count: 'exact', head: true })
        .eq('game_id', row.game_id).eq('mode', row.mode)
        .not('user_id', 'is', null).gt('score', row.score)
      q = row.difficulty == null ? q.is('difficulty', null) : q.eq('difficulty', row.difficulty)
      q = row.arena == null ? q.is('arena', null) : q.eq('arena', row.arena)
      const { count } = await q
      return { ...row, rank: count == null ? null : count + 1 }
    } catch { return { ...row, rank: null } }
  }))
  return ranked
}

/* Badges : { id, earned, progress, goal } — textes dans profile.badges.<id> */
export function computeBadges(profile, scores, totalGames) {
  const played = profile?.games_played || 0
  const distinct = new Set((scores || []).map(s => s.game_id)).size
  const bestRank = Math.min(...(scores || []).map(s => s.rank || Infinity))
  const streak = currentStreak(profile)
  const all = Math.max(1, totalGames || 1)
  const list = [
    { id: 'firstRun', goal: 1, value: played },
    { id: 'regular', goal: 25, value: played },
    { id: 'addict', goal: 100, value: played },
    { id: 'explorer', goal: 5, value: distinct },
    { id: 'collector', goal: all, value: distinct },
    { id: 'onFire', goal: 7, value: streak },
    { id: 'podium', goal: 1, value: bestRank <= 3 ? 1 : 0 },
    { id: 'champion', goal: 1, value: bestRank === 1 ? 1 : 0 },
  ]
  return list.map(b => ({ ...b, earned: b.value >= b.goal, progress: Math.min(b.value, b.goal) }))
}
