/* =====================================================================
   stats.js — calculs du tableau de bord admin (A-040 à A-044).
   Tout part des lignes brutes de analytics_events, regroupées par visiteur
   (session_id, identifiant anonyme gardé dans le navigateur).
   - Visiteur humain : ni compte admin, ni robot déclaré, ni « rafale ».
   - Rafale probable de robots (données anciennes, avant le filtre A-040) :
     au moins BURST nouveaux visiteurs dans la même heure qui n'ont vu
     qu'une page, sans pays (cookies jamais acceptés) ni provenance.
   ===================================================================== */
import { ADMIN_ID } from '../../config/admin'
import { langFromPath, stripLang } from '../../i18n/locale'

export const BURST = 15
const VIEW_EVENTS = new Set(['page_view', 'game_view', 'category_view', 'leaderboard_view'])
const SITE_HOST = /(^|\.)ragequit-arcade\.com$/i

const pad = n => String(n).padStart(2, '0')
export const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const vid = e => e.session_id || e.user_id || null
const inner = e => (e.props && typeof e.props === 'object' && e.props.props && typeof e.props.props === 'object') ? e.props.props : {}

/* ---------- Périodes ---------- */
export const SITE_START = new Date(2026, 5, 1) // ouverture du site (juin 2026)
export const PERIODS = [
  { id: 'today', label: "Aujourd'hui", days: 1 },
  { id: '7', label: '7 jours', days: 7 },
  { id: '30', label: '30 jours', days: 30 },
  { id: '90', label: '3 mois', days: 90 },
  { id: '180', label: '6 mois', days: 180 },
  { id: '365', label: '1 an', days: 365 },
  { id: 'all', label: 'Tout', days: null },
  { id: 'custom', label: 'Dates…', days: null },
]

export function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }

/* Fenêtre [start, end) de la période, et la fenêtre précédente de même durée. */
export function periodRange(id, custom) {
  const end = startOfDay(new Date()); end.setDate(end.getDate() + 1)
  let start
  if (id === 'custom' && custom?.from && custom?.to) {
    start = startOfDay(new Date(custom.from + 'T00:00:00'))
    const e = startOfDay(new Date(custom.to + 'T00:00:00')); e.setDate(e.getDate() + 1)
    return withPrev(start, e)
  }
  if (id === 'all') start = new Date(SITE_START)
  else {
    const p = PERIODS.find(x => x.id === id) || PERIODS[0]
    start = new Date(end); start.setDate(start.getDate() - p.days)
  }
  return withPrev(start, end, id === 'all')
}
function withPrev(start, end, noPrev = false) {
  const len = end - start
  return { start, end, prevStart: noPrev ? null : new Date(start - len), prevEnd: noPrev ? null : start }
}

export function periodLabel(id, range) {
  if (id === 'today') return "aujourd'hui"
  const p = PERIODS.find(x => x.id === id)
  if (id === 'custom' || id === 'all') {
    const last = new Date(range.end - 1)
    return `du ${range.start.toLocaleDateString('fr-FR')} au ${last.toLocaleDateString('fr-FR')}`
  }
  return `${p.label.replace('jours', 'derniers jours')}`
}

/* Granularité des courbes selon la durée. */
export function granularity(range) {
  const days = Math.round((range.end - range.start) / 864e5)
  if (days <= 1) return 'hour'
  if (days <= 45) return 'day'
  if (days <= 200) return 'week'
  return 'month'
}
function bucketOf(date, g) {
  const d = new Date(date)
  if (g === 'hour') return pad(d.getHours()) + 'h'
  if (g === 'day') return dayKey(d)
  if (g === 'week') { const m = startOfDay(d); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return dayKey(m) }
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}
export function bucketList(range, g) {
  const out = []
  if (g === 'hour') { for (let h = 0; h < 24; h++) out.push({ key: pad(h) + 'h', label: pad(h) + 'h' }); return out }
  const d = new Date(range.start)
  if (g === 'week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  if (g === 'month') d.setDate(1)
  while (d < range.end) {
    const key = bucketOf(d, g)
    const label = g === 'month' ? d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
      : g === 'week' ? 'sem. ' + d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
      : d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
    out.push({ key, label })
    if (g === 'day') d.setDate(d.getDate() + 1)
    else if (g === 'week') d.setDate(d.getDate() + 7)
    else d.setMonth(d.getMonth() + 1)
  }
  return out
}

/* ---------- Classements lisibles ---------- */
export function landingOf(url = '/') {
  const p = stripLang(url || '/')
  const [, s, id] = p.split('/')
  if (p === '/') return 'Accueil'
  if (s === 'game' && id) return 'Fiche : ' + id
  if (s === 'blog') return id ? 'Article : ' + id : 'Blog'
  if (s === 'category' && id) return 'Catégorie : ' + id
  if (s === 'leaderboard') return 'Classement'
  if (s === 'legal') return 'Page légale : ' + (id || '')
  return 'Autre : ' + p
}
export function sourceOf(ref) {
  if (!ref) return 'Accès direct'
  let host
  try { host = new URL(ref).hostname.replace(/^www\./, '') } catch { return 'Autre' }
  if (SITE_HOST.test(host)) return 'Accès direct'
  if (/google\./.test(host)) return 'Google'
  if (/bing\.|duckduckgo|yahoo|ecosia|qwant|yandex|baidu|naver/.test(host)) return 'Autres moteurs'
  if (/instagram/.test(host)) return 'Instagram'
  if (/tiktok/.test(host)) return 'TikTok'
  if (/facebook|fb\.com|messenger/.test(host)) return 'Facebook'
  if (/youtube|youtu\.be/.test(host)) return 'YouTube'
  if (/t\.co$|twitter|x\.com/.test(host)) return 'X'
  if (/reddit/.test(host)) return 'Reddit'
  return host
}

/* ---------- Visiteurs ---------- */
function buildSessions(ev) {
  const S = new Map()
  for (const e of ev) {
    if (e.user_id === ADMIN_ID) continue
    const id = vid(e); if (!id) continue
    let s = S.get(id)
    if (!s) { s = { id, events: [], first: e, country: null, user: null, botFlag: false }; S.set(id, s) }
    s.events.push(e)
    if (new Date(e.created_at) < new Date(s.first.created_at)) s.first = e
    if (e.country && !s.country) s.country = e.country
    if (e.user_id && !s.user) s.user = e.user_id
    const ua = e.props && e.props.ua
    if (ua === 'robot' || (e.props && e.props.bot)) s.botFlag = true
  }
  return S
}

/* Marque chaque visiteur humain / robot (déclaré ou rafale). */
function classify(S) {
  const lone = new Map() // heure -> visiteurs d'une seule vue, sans pays ni provenance
  for (const s of S.values()) {
    const e = s.first
    if (s.events.length === 1 && !s.country && !e.referrer && VIEW_EVENTS.has(e.event)) {
      const d = new Date(e.created_at); const k = dayKey(d) + ' ' + d.getHours()
      if (!lone.has(k)) lone.set(k, []); lone.get(k).push(s)
    }
  }
  for (const list of lone.values()) if (list.length >= BURST) list.forEach(s => { s.burst = true })
  for (const s of S.values()) s.robot = s.botFlag || !!s.burst
}

const count = (arr, fn) => { const m = {}; for (const x of arr) { const k = fn(x); if (k == null) continue; m[k] = (m[k] || 0) + 1 } return m }
export const sortDesc = o => Object.entries(o).sort((a, b) => b[1] - a[1])

/* Calcul complet pour une fenêtre. users = profils (id, created_at). */
export function computeStats(ev, range, users = []) {
  const inRange = ev.filter(e => { const t = new Date(e.created_at); return t >= range.start && t < range.end })
  const S = buildSessions(inRange); classify(S)
  const all = [...S.values()]
  const humans = all.filter(s => !s.robot)
  const robots = all.filter(s => s.robot)
  const hev = humans.flatMap(s => s.events)
  const by = name => hev.filter(e => e.event === name)
  const starts = by('game_start'), ends = by('game_end'), views = by('game_view'), ads = by('ad_rewarded_complete')
  const sessWith = list => new Set(list.map(vid))
  const viewedGame = new Set(hev.filter(e => e.event === 'game_view' || e.event === 'game_start' || /\/game\//.test(e.url || '')).map(vid))
  const started = sessWith(starts), finished = sessWith(ends)

  /* Par jeu */
  const games = {}
  const G = id => (games[id] ||= { id, views: 0, viewers: new Set(), plays: 0, players: new Set(), ends: 0, dur: 0, durN: 0, ads: 0 })
  views.forEach(e => { if (!e.game_id) return; const g = G(e.game_id); g.views++; g.viewers.add(vid(e)) })
  starts.forEach(e => { if (!e.game_id) return; const g = G(e.game_id); g.plays++; g.players.add(vid(e)) })
  ends.forEach(e => { if (!e.game_id) return; const g = G(e.game_id); g.ends++; const d = Number(inner(e).duration_secs); if (d > 0 && d < 6 * 3600) { g.dur += d; g.durN++ } })
  ads.forEach(e => { if (e.game_id) G(e.game_id).ads++ })
  const gameRows = Object.values(games).map(g => ({
    id: g.id, views: g.views, viewers: g.viewers.size, plays: g.plays, players: g.players.size,
    playRate: g.viewers.size ? Math.round(Math.min(g.players.size, g.viewers.size) / g.viewers.size * 100) : null,
    ends: g.ends, avgDur: g.durN ? Math.round(g.dur / g.durN) : null, ads: g.ads,
  })).sort((a, b) => b.plays - a.plays || b.views - a.views)

  /* Arrivée, source, langue, appareil, pays : par visiteur humain */
  const per = fn => {
    const m = {}
    for (const s of humans) { const k = fn(s); const r = (m[k] ||= { key: k, visitors: 0, players: 0 }); r.visitors++; if (started.has(s.id)) r.players++ }
    return Object.values(m).sort((a, b) => b.visitors - a.visitors)
  }
  const landing = per(s => landingOf(s.first.url))
  const sources = per(s => sourceOf(s.first.referrer))
  const langs = per(s => (s.first.props && s.first.props.lang) || langFromPath(s.first.url || '/'))
  const devices = per(s => s.first.device || 'inconnu')
  const countries = per(s => s.country || 'Inconnu (cookies refusés)')
  const browsers = per(s => (s.first.props && s.first.props.ua) || 'non enregistré')
  const categories = count(starts.filter(e => e.category), e => e.category)

  /* Courbes */
  const g = granularity(range)
  const buckets = bucketList(range, g)
  const series = buckets.map(b => ({ date: b.label, key: b.key, humans: new Set(), robots: new Set(), plays: 0, ads: 0, home: 0, signups: 0 }))
  const idx = Object.fromEntries(series.map((s, i) => [s.key, i]))
  const put = (e, f) => { const i = idx[bucketOf(e.created_at, g)]; if (i != null) f(series[i]) }
  humans.forEach(s => s.events.forEach(e => put(e, b => b.humans.add(s.id))))
  robots.forEach(s => s.events.forEach(e => put(e, b => b.robots.add(s.id))))
  starts.forEach(e => put(e, b => b.plays++))
  ads.forEach(e => put(e, b => b.ads++))
  const homeViews = hev.filter(e => e.event === 'page_view' && stripLang(e.url || '') === '/')
  homeViews.forEach(e => put(e, b => b.home++))
  const signups = users.filter(u => u.created_at && new Date(u.created_at) >= range.start && new Date(u.created_at) < range.end && u.id !== ADMIN_ID)
  signups.forEach(u => put(u, b => b.signups++))
  const chart = series.map(b => ({ date: b.date, humains: b.humans.size, robots: b.robots.size, parties: b.plays, pubs: b.ads, accueil: b.home, inscrits: b.signups }))

  return {
    humans: humans.length, robots: robots.length, logged: humans.filter(s => s.user).length,
    plays: starts.length, players: started.size, ends: ends.length, ads: ads.length,
    homeViews: homeViews.length, signups: signups.length,
    funnel: [
      { step: 'Visiteurs humains', n: humans.length },
      { step: 'Ont vu une fiche de jeu', n: humans.filter(s => viewedGame.has(s.id)).length },
      { step: 'Ont lancé une partie', n: humans.filter(s => started.has(s.id)).length },
      { step: 'Ont fini une partie', n: humans.filter(s => finished.has(s.id)).length },
    ],
    gameRows, landing, sources, langs, devices, countries, browsers, categories, chart, granularity: g,
  }
}

/* Écart en % avec la période précédente (null si rien à comparer). */
export function delta(cur, prev) {
  if (prev == null) return null
  if (!prev) return cur ? null : 0
  return Math.round((cur - prev) / prev * 100)
}
export const fmtDur = s => s == null ? '—' : s >= 60 ? `${Math.floor(s / 60)} min ${pad(s % 60)}` : `${s} s`
export const rate = (a, b) => b ? Math.round(a / b * 100) + ' %' : '—'
