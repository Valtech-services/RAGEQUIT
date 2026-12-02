/* =====================================================================
   monthlyReport.js — A-044 : rapport Excel complet d'un mois.
   Le bouton « Rapport de <mois précédent> » apparaît seul chaque 1er du
   mois en haut des statistiques ; les mois plus anciens restent au choix.
   ===================================================================== */
import * as XLSX from 'xlsx'
import { computeStats, delta, fmtDur, SITE_START } from './stats'

export function monthOptions(now = new Date()) {
  const out = []
  const d = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  while (d >= new Date(SITE_START.getFullYear(), SITE_START.getMonth(), 1)) {
    out.push({ start: new Date(d), end: new Date(d.getFullYear(), d.getMonth() + 1, 1), label: d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) })
    d.setMonth(d.getMonth() - 1)
  }
  return out
}

const sheet = (wb, name, cols, rows) => {
  const ws = XLSX.utils.aoa_to_sheet([cols, ...rows])
  ws['!cols'] = cols.map((c, i) => ({ wch: Math.max(String(c).length, ...rows.map(r => String(r[i] ?? '').length)) + 2 }))
  XLSX.utils.book_append_sheet(wb, ws, name)
}

/* ev : événements du mois ET du mois d'avant (pour les écarts). */
export function buildMonthlyWorkbook({ month, prevMonth, ev, users, scores, reports, messages }) {
  const cur = computeStats(ev, { start: month.start, end: month.end }, users)
  const prev = prevMonth ? computeStats(ev, { start: prevMonth.start, end: prevMonth.end }, users) : null
  const wb = XLSX.utils.book_new()
  const pv = k => prev ? prev[k] : ''
  const dv = k => prev ? (delta(cur[k], prev[k]) ?? '') : ''
  sheet(wb, 'Synthèse', ['Indicateur', month.label, prevMonth ? prevMonth.label : '', 'Écart %'], [
    ['Visiteurs humains', cur.humans, pv('humans'), dv('humans')],
    ['Robots filtrés', cur.robots, pv('robots'), dv('robots')],
    ['Visiteurs connectés', cur.logged, pv('logged'), dv('logged')],
    ['Parties lancées', cur.plays, pv('plays'), dv('plays')],
    ['Visiteurs qui ont joué', cur.players, pv('players'), dv('players')],
    ['Taux visiteur -> partie (%)', cur.humans ? Math.round(cur.players / cur.humans * 100) : 0, prev && prev.humans ? Math.round(prev.players / prev.humans * 100) : '', ''],
    ['Parties terminées', cur.ends, pv('ends'), dv('ends')],
    ['Pubs récompensées', cur.ads, pv('ads'), dv('ads')],
    ['Nouveaux inscrits', cur.signups, pv('signups'), dv('signups')],
    ['Vues de l\'accueil (toutes langues)', cur.homeViews, pv('homeViews'), dv('homeViews')],
  ])
  sheet(wb, 'Parcours', ['Étape', 'Visiteurs', '% des visiteurs'], cur.funnel.map(f => [f.step, f.n, cur.humans ? Math.round(f.n / cur.humans * 100) : 0]))
  sheet(wb, 'Jours', ['Jour', 'Visiteurs humains', 'Robots', 'Parties', 'Pubs', 'Vues accueil', 'Inscrits'],
    cur.chart.map(c => [c.date, c.humains, c.robots, c.parties, c.pubs, c.accueil, c.inscrits]))
  sheet(wb, 'Jeux', ['Jeu', 'Vues de fiche', 'Visiteurs de la fiche', 'Parties', 'Joueurs', 'Taux PLAY %', 'Parties terminées', 'Durée moyenne', 'Pubs'],
    cur.gameRows.map(g => [g.id, g.views, g.viewers, g.plays, g.players, g.playRate ?? '', g.ends, fmtDur(g.avgDur), g.ads]))
  const per = (name, title, list) => sheet(wb, name, [title, 'Visiteurs', 'Ont joué', 'Taux %'], list.map(r => [r.key, r.visitors, r.players, r.visitors ? Math.round(r.players / r.visitors * 100) : 0]))
  per("Pages d'arrivée", "Page d'arrivée", cur.landing)
  per('Sources', 'Source', cur.sources)
  per('Pays', 'Pays', cur.countries)
  per('Appareils', 'Appareil', cur.devices)
  per('Langues', 'Langue', cur.langs)
  per('Navigateurs', 'Navigateur', cur.browsers)
  const uname = id => (users.find(u => u.id === id) || {}).username || (id ? 'Joueur' : 'Anon')
  sheet(wb, 'Scores', ['Date', 'Jeu', 'Mode', 'Score', 'Joueur'],
    scores.map(s => [new Date(s.created_at).toLocaleString('fr-FR'), s.game_id, s.mode, s.score_label || s.score, uname(s.user_id)]))
  sheet(wb, 'Signalements', ['Date', 'Jeu', 'Sujet', 'Commentaire', 'Lu'],
    reports.map(r => [new Date(r.created_at).toLocaleString('fr-FR'), r.game_id, r.subject, r.comment || '', r.read ? 'oui' : 'non']))
  sheet(wb, 'Messages', ['Date', 'Sujet', 'Message', 'Lu'],
    messages.map(m => [new Date(m.created_at).toLocaleString('fr-FR'), m.subject, m.message, m.read ? 'oui' : 'non']))
  const y = month.start.getFullYear(), mm = String(month.start.getMonth() + 1).padStart(2, '0')
  XLSX.writeFile(wb, `ragequit-rapport-${y}-${mm}.xlsx`)
}
