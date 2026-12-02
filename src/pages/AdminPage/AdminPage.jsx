import { useState, useEffect, useCallback, useMemo, useId, useRef } from 'react'
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Cell, Legend,
} from 'recharts'
import * as XLSX from 'xlsx'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import usePageTitle from '../../hooks/usePageTitle'
import { useGameBridge } from '../../lib/gameBridge'
import { testGames } from '../../data/testGames'
import backlogMd from '../../../backlog.md?raw'
import feuVertMd from '../../../routines/feu-vert.md?raw'
import consignesMd from '../../../routines/consignes-routines.md?raw'
import auditSuiviMd from '../../../routines/audit-site-suivi.md?raw'
import propositionsSuiviMd from '../../../routines/propositions-ameliorations-suivi.md?raw'
import './AdminPage.css'
import { watchVisibleViewport } from '../../lib/visibleViewport'
import { ADMIN_ID } from '../../config/admin'
import { PERIODS, periodRange, periodLabel, computeStats, delta, fmtDur, rate, sortDesc } from './stats'
import { monthOptions, buildMonthlyWorkbook } from './monthlyReport'

/* A-046 : couleurs Vice City du site (src/styles/season.css). */
const C = { turquoise: '#12D6D0', violet: '#7A5BE0', pink: '#FF3FA4', sunset: '#FF8A3D',
            yellow: '#FFD23F', night: '#2B1A4F', green: '#13B07A', red: '#E5384F', grey: '#B9B3CC' }

// ── Helpers ────────────────────────────────────────────────────────────
const fmt = n => typeof n === 'number' ? n.toLocaleString('fr-FR') : (n ?? '0')
// Convertit un code pays (FR, US...) en nom lisible + drapeau emoji.
const _countryNames = (() => {
  try { return new Intl.DisplayNames(['fr'], { type: 'region' }) } catch(e) { return null }
})()
function countryFlag(code){
  if(!code || code.length !== 2) return ''
  return code.toUpperCase().replace(/./g, c => String.fromCodePoint(c.charCodeAt(0) + 127397))
}
function countryName(code){
  if(!code) return '—'
  if(code.length !== 2) return code
  const name = _countryNames ? _countryNames.of(code.toUpperCase()) : null
  return name || code
}
const LANG_NAMES = { en: 'Anglais', fr: 'Français', es: 'Espagnol', pt: 'Portugais', de: 'Allemand', it: 'Italien', nl: 'Néerlandais',
  pl: 'Polonais', tr: 'Turc', ru: 'Russe', ja: 'Japonais', ko: 'Coréen', id: 'Indonésien', ar: 'Arabe' }

function exportXlsx(filename, cols, rows){
  const ws = XLSX.utils.aoa_to_sheet([cols, ...rows])
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Data')
  XLSX.writeFile(wb, `${filename}.xlsx`)
}

/* Lit toutes les lignes d'une requête : on compte d'abord, puis on lit par
   paquets de 1000 (plafond Supabase), 6 paquets à la fois. */
async function fetchAll(build, countBuild){
  const PAGE = 1000
  const { count } = await countBuild()
  const total = count || 0
  const pages = Math.ceil(total / PAGE)
  const out = []
  for(let i = 0; i < pages; i += 6){
    const batch = await Promise.all(Array.from({ length: Math.min(6, pages - i) }, (_, k) =>
      build().range((i + k) * PAGE, (i + k + 1) * PAGE - 1)))
    batch.forEach(r => { if(r.data) out.push(...r.data) })
  }
  return out
}
const EV_COLS = 'event, game_id, category, user_id, session_id, device, country, referrer, url, props, created_at'
function fetchEvents(from, to){
  const q = () => supabase.from('analytics_events').select(EV_COLS).gte('created_at', from.toISOString()).lt('created_at', to.toISOString()).order('created_at', { ascending: true })
  const c = () => supabase.from('analytics_events').select('id', { count: 'exact', head: true }).gte('created_at', from.toISOString()).lt('created_at', to.toISOString())
  return fetchAll(q, c)
}
function fetchScores(from, to){
  const q = () => supabase.from('scores').select('id, game_id, mode, score, score_label, user_id, created_at').gte('created_at', from.toISOString()).lt('created_at', to.toISOString()).order('created_at', { ascending: false })
  const c = () => supabase.from('scores').select('id', { count: 'exact', head: true }).gte('created_at', from.toISOString()).lt('created_at', to.toISOString())
  return fetchAll(q, c)
}

// ── UI ───────────────────────────────────────────────────────────────────
function Delta({ value }){
  if(value == null) return null
  const cls = value > 0 ? 'is-up' : value < 0 ? 'is-down' : ''
  return <span className={`adm-delta ${cls}`}>{value > 0 ? '+' : ''}{value} %</span>
}
function Kpi({ label, value, color, sub, d }){
  return (
    <div className="adm-kpi">
      <span className="adm-kpi__val" style={{ color }}>{fmt(value)}</span>
      <span className="adm-kpi__label">{label}</span>
      {(sub || d != null) && <span className="adm-kpi__sub">{sub}{d != null && <Delta value={d} />}</span>}
    </div>
  )
}

function Panel({ title, subtitle, children, onExport, wide }){
  return (
    <div className={`adm-panel ${wide ? 'adm-panel--wide' : ''}`}>
      <div className="adm-panel__head">
        <div>
          <h3 className="adm-panel__title">{title}</h3>
          {subtitle && <p className="adm-panel__sub">{subtitle}</p>}
        </div>
        {onExport && (
          <button className="adm-xls" onClick={onExport} title="Exporter en Excel">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
            Excel
          </button>
        )}
      </div>
      {children}
    </div>
  )
}

function MiniChart({ data, dataKey, color, type = 'area' }){
  const gid = 'grad' + useId().replace(/[:]/g, '')
  if(!data || data.every(d => !d[dataKey]))
    return <div className="adm-chart adm-chart--empty">Aucune donnée sur la période</div>
  return (
    <div className="adm-chart">
      <ResponsiveContainer width="100%" height={90}>
        {type === 'bar' ? (
          <BarChart data={data} margin={{ top: 6, right: 4, left: -22, bottom: 0 }}>
            <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#8a83a3' }} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} tick={{ fontSize: 9, fill: '#8a83a3' }} width={28} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #eee' }} />
            <Bar dataKey={dataKey} radius={[3,3,0,0]}>{data.map((_, i) => <Cell key={i} fill={color} />)}</Bar>
          </BarChart>
        ) : (
          <AreaChart data={data} margin={{ top: 6, right: 4, left: -22, bottom: 0 }}>
            <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.4}/>
              <stop offset="100%" stopColor={color} stopOpacity={0}/>
            </linearGradient></defs>
            <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#8a83a3' }} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} tick={{ fontSize: 9, fill: '#8a83a3' }} width={28} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #eee' }} />
            <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} fill={`url(#${gid})`} />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}

function Table({ cols, rows, empty = 'Aucune donnée', num = [] }){
  if(rows.length === 0) return <p className="adm-empty">{empty}</p>
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead><tr>{cols.map((c, j) => <th key={c} className={num.includes(j) ? 'is-num' : ''}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={num.includes(j) ? 'is-num' : ''}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

/* Parcours visiteur -> fiche -> partie -> partie terminée (A-041). */
function Funnel({ steps }){
  const top = steps[0]?.n || 0
  return (
    <div className="adm-funnel">
      {steps.map((s, i) => {
        const p = top ? s.n / top * 100 : 0
        const prev = i ? steps[i - 1].n : null
        return (
          <div key={s.step} className="adm-funnel__row">
            <div className="adm-funnel__label"><span>{s.step}</span><b>{fmt(s.n)}</b></div>
            <div className="adm-funnel__bar"><i style={{ width: Math.max(p, s.n ? 2 : 0) + '%' }} /></div>
            <div className="adm-funnel__pct">{top ? Math.round(p) + ' %' : '—'}{prev != null && prev > 0 && <small> ({Math.round(s.n / prev * 100)} % de l'étape d'avant)</small>}</div>
          </div>
        )
      })}
    </div>
  )
}

// ── LOGIN / PIN ────────────────────────────────────────────────────────────
function AdminLogin(){
  const { signInGoogle } = useAuth()
  const [busy, setBusy] = useState(false)
  const [err, setErr]   = useState('')
  async function go(){ setBusy(true); setErr(''); const { error } = await signInGoogle(); if(error){ setErr(error.message); setBusy(false) } }
  return (
    <div className="adm-login"><div className="adm-login__card">
      <img src="/ragequit-logo-white.png" alt="Ragequit" className="adm-login__logo" />
      <h1 className="adm-login__title">Admin RageQuit</h1>
      <p className="adm-login__sub">Connecte-toi avec ton compte Google admin</p>
      <button className="adm-login__btn" onClick={go} disabled={busy}>
        <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        {busy ? 'Connexion…' : 'Continuer avec Google'}
      </button>
      {err && <p className="adm-login__err">{err}</p>}
    </div></div>
  )
}

// A-024 : le PIN n'est plus dans le JavaScript public. Il est vérifié par la
// fonction serveur /api/admin-pin (variable ADMIN_PIN dans Vercel), avec le
// jeton du compte Google connecté. La vraie protection des données reste
// côté base (règles RLS, voir supabase/migrations/*_admin_only_reads.sql).
function AdminPinGate({ onUnlock }){
  const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  async function submit(){
    if(busy || !pin) return
    setBusy(true); setErr('')
    try {
      const { data } = await supabase.auth.getSession()
      const r = await fetch('/api/admin-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (data?.session?.access_token || '') },
        body: JSON.stringify({ pin }),
      })
      const j = await r.json().catch(() => ({}))
      if(r.ok && j.ok){ sessionStorage.setItem('rq_admin_pin_ok','1'); onUnlock() }
      else { setErr(r.status === 403 ? 'Compte non autorisé' : 'PIN incorrect'); setPin('') }
    } catch(e) { setErr('Vérification impossible, réessaie') }
    setBusy(false)
  }
  return (
    <div className="adm-login"><div className="adm-login__card">
      <img src="/ragequit-logo-white.png" alt="Ragequit" className="adm-login__logo" />
      <h1 className="adm-login__title">Code PIN</h1>
      <input className="adm-pin" type="password" inputMode="numeric" maxLength={12} value={pin} autoFocus
        onChange={e => { setPin(e.target.value.replace(/\D/g,'')); setErr('') }}
        onKeyDown={e => e.key === 'Enter' && submit()} placeholder="••••••" />
      <button className="adm-login__btn adm-login__btn--pin" onClick={submit} disabled={busy}>{busy ? 'Vérification…' : 'Déverrouiller'}</button>
      {err && <p className="adm-login__err">{err}</p>}
    </div></div>
  )
}

/* PIN demandé seulement s'il est configuré côté serveur (ADMIN_PIN). Si la
   fonction ne répond pas (aperçu local sans fonctions), le PIN est demandé
   par prudence. */
function usePinRequired(){
  const [state, setState] = useState('loading') // 'loading' | 'on' | 'off'
  useEffect(() => {
    let alive = true
    fetch('/api/admin-pin', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(j => { if(alive) setState(j.enabled ? 'on' : 'off') })
      .catch(() => { if(alive) setState('on') })
    return () => { alive = false }
  }, [])
  return state
}

// ── TEST DES JEUX (staging, admin only) ────────────────────────────────────
function GameTester(){
  const [active, setActive] = useState(null)
  const testFrame = useRef(null)
  const { user, profile, signInGoogle } = useAuth()
  // même pont connexion / sauvegarde que sur le site, pour tester la progression en ligne
  useGameBridge(testFrame, { user, profile, signInGoogle }, !!active)
  useEffect(() => {
    document.body.style.overflow = active ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [active])
  // hauteur réellement visible (barres Safari / Chrome mobile), comme sur la page de jeu publique
  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    const stop = watchVisibleViewport(({ height, top }) => {
      root.style.setProperty('--gt-h', `${height}px`)
      root.style.setProperty('--gt-top', `${top}px`)
    })
    return () => {
      stop()
      root.style.removeProperty('--gt-h')
      root.style.removeProperty('--gt-top')
    }
  }, [active])
  if(active){
    return (
      <div className="gt-player">
        <div className="gt-player__bar">
          <button className="gt-player__back" onClick={() => setActive(null)}>‹ Retour aux jeux</button>
          <span className="gt-player__name">{active.title}</span>
          <span className="gt-player__badge">Conditions réelles</span>
        </div>
        <div className="gt-player__stage gt-player__stage--real">
          <iframe
            ref={testFrame}
            title={active.title}
            src={active.file}
            className="gt-iframe gt-iframe--real"
            allow="autoplay; fullscreen; gamepad"
          />
        </div>
      </div>
    )
  }
  const list = [...testGames].sort((a, b) => (a.addedAt || '9999').localeCompare(b.addedAt || '9999'))
  return (
    <div className="gt">
      <p className="gt-intro">
        Jeux invisibles sur le site public, du plus ancien au plus récent. « Lancer le test » ouvre le jeu
        dans les conditions réelles de ton écran (mobile sur téléphone, desktop sur ordinateur).
      </p>
      {list.length === 0 ? (
        <p className="adm-empty">Aucun jeu en test pour le moment.</p>
      ) : (
        <div className="gt-grid">
          {list.map(g => {
            const days = daysSince(g.addedAt)
            return (
              <article key={g.id} className="gt-card">
                <div className="gt-card__thumb">
                  <Thumb game={g} />
                  <span className="gt-card__cat">{g.category}</span>
                </div>
                <div className="gt-card__body">
                  <div className="gt-card__top">
                    <h4 className="gt-card__title">{g.title}</h4>
                    {days != null && <span className={`gt-card__age ${days >= 7 ? 'is-old' : ''}`}>{days === 0 ? "en test depuis aujourd'hui" : `en test depuis ${days} j`}</span>}
                  </div>
                  <p className="gt-card__desc">{g.description}</p>
                  <div className="gt-card__actions">
                    <button className="gt-card__play" onClick={() => setActive(g)}>▶ Lancer le test</button>
                    {g.pr && <a className="gt-card__pr" href={`https://github.com/Valtech-services/ragequit/pull/${g.pr}`} target="_blank" rel="noreferrer">PR #{g.pr}</a>}
                  </div>
                  {g.notes && (
                    <details className="gt-card__more">
                      <summary>Détails techniques</summary>
                      <p className="gt-card__notes">{g.notes}</p>
                    </details>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* Jours écoulés depuis une date AAAA-MM-JJ (heure locale). */
function daysSince(iso){
  if(!iso) return null
  const d = new Date(iso + 'T00:00:00'); if(isNaN(d)) return null
  const t = new Date(); t.setHours(0, 0, 0, 0)
  return Math.max(0, Math.round((t - d) / 864e5))
}

/* A-047 : vignette du jeu, ou vignette dessinée avec son nom si l'image manque. */
function Thumb({ game }){
  const [broken, setBroken] = useState(!game.thumbnail)
  if(broken) return (
    <span className="gt-card__ph" aria-hidden="true">
      <b>{game.title}</b>
      <small>miniature manquante</small>
    </span>
  )
  return <img src={game.thumbnail} alt={game.title} loading="lazy" onError={() => setBroken(true)} />
}

// ── STATISTIQUES ─────────────────────────────────────────────────────────
/* A-044 : rapport Excel complet d'un mois. Le mois précédent est proposé
   automatiquement (mis en avant les 7 premiers jours du mois). */
function MonthlyReport({ users, reports, messages }){
  const options = useMemo(() => monthOptions(), [])
  const [i, setI] = useState(0)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  if(!options.length) return null
  const fresh = new Date().getDate() <= 7
  async function go(){
    setBusy(true); setErr('')
    try {
      const month = options[i], prevMonth = options[i + 1] || null
      const from = prevMonth ? prevMonth.start : month.start
      const [ev, scores] = await Promise.all([fetchEvents(from, month.end), fetchScores(month.start, month.end)])
      const inMonth = x => { const t = new Date(x.created_at); return t >= month.start && t < month.end }
      buildMonthlyWorkbook({ month, prevMonth, ev, users, scores, reports: reports.filter(inMonth), messages: messages.filter(inMonth) })
    } catch(e) { setErr('Rapport impossible : ' + (e?.message || 'erreur')) }
    setBusy(false)
  }
  return (
    <div className={`adm-report ${fresh && i === 0 ? 'is-fresh' : ''}`}>
      <div className="adm-report__txt">
        <b>Rapport mensuel Excel</b>
        <span>{fresh && i === 0 ? 'Nouveau : le mois dernier est complet.' : 'Synthèse, jours, jeux, arrivées, sources, pays, scores...'}</span>
      </div>
      <select className="adm-report__sel" value={i} onChange={e => setI(Number(e.target.value))} aria-label="Mois du rapport">
        {options.map((o, k) => <option key={o.label} value={k}>{o.label}</option>)}
      </select>
      <button className="adm-report__btn" onClick={go} disabled={busy}>{busy ? 'Préparation…' : `Télécharger ${options[i].label}`}</button>
      {err && <span className="adm-report__err">{err}</span>}
    </div>
  )
}

function Dashboard(){
  const [period, setPeriod] = useState('today')
  const [custom, setCustom] = useState(() => { const t = new Date(); const f = new Date(); f.setDate(f.getDate() - 13); const k = d => d.toISOString().slice(0, 10); return { from: k(f), to: k(t) } })
  const [hideBursts, setHideBursts] = useState(true)
  const [d, setD] = useState(null)
  const [loading, setLoading] = useState(true)
  const range = useMemo(() => periodRange(period, custom), [period, custom])

  const load = useCallback(async () => {
    setLoading(true)
    const from = range.prevStart || range.start
    const [ev, sc, us, ms, vt, rp] = await Promise.all([
      fetchEvents(from, range.end),
      fetchScores(range.start, range.end),
      supabase.from('profiles').select('id, username, country, created_at'),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      supabase.from('game_votes').select('game_id, vote').range(0, 9999),
      supabase.from('game_reports').select('*').order('created_at', { ascending: false }),
    ])
    setD({ ev: ev || [], scores: sc || [], users: us.data || [], messages: ms.data || [], votes: vt.data || [], reports: rp.data || [] })
    setLoading(false)
  }, [range])

  useEffect(() => { load() }, [load])

  async function markRead(id){ await supabase.from('contact_messages').update({ read: true }).eq('id', id); load() }
  async function markReportRead(id){ await supabase.from('game_reports').update({ read: true }).eq('id', id); load() }
  const [confirmDel, setConfirmDel] = useState(null)
  async function deleteScore(id){ await supabase.from('scores').delete().eq('id', id); setConfirmDel(null); load() }

  const m = useMemo(() => {
    if(!d) return null
    const cur = computeStats(d.ev, range, d.users)
    const prev = range.prevStart ? computeStats(d.ev, { start: range.prevStart, end: range.prevEnd }, d.users) : null
    return { cur, prev }
  }, [d, range])

  const periodBar = (
    <div className="adm-period">
      {PERIODS.map(p => (
        <button key={p.id} className={`adm-period__btn ${period === p.id ? 'is-active' : ''}`} onClick={() => setPeriod(p.id)}>{p.label}</button>
      ))}
      {period === 'custom' && (
        <span className="adm-period__dates">
          <input id="adm-from" type="date" value={custom.from} max={custom.to} onChange={e => setCustom(c => ({ ...c, from: e.target.value }))} aria-label="Du" />
          <span>au</span>
          <input id="adm-to" type="date" value={custom.to} min={custom.from} onChange={e => setCustom(c => ({ ...c, to: e.target.value }))} aria-label="Au" />
        </span>
      )}
      <button className="adm-refresh" onClick={load} title="Rafraîchir" aria-label="Rafraîchir">↺</button>
    </div>
  )

  if(loading) return <div className="adm-body">{periodBar}<div className="adm-loading adm-loading--inline">Chargement…</div></div>
  if(!d || !m) return <div className="adm-body">{periodBar}<p className="adm-empty">Aucune donnée.</p></div>
  const { cur, prev } = m
  const { scores, users, messages, reports } = d
  const pd = k => prev ? delta(cur[k], prev[k]) : null
  const label = periodLabel(period, range)
  const unread = messages.filter(x => !x.read).length
  const unreadReports = reports.filter(r => !r.read).length
  const robotsShown = hideBursts ? cur.robots : 0
  const convRate = cur.humans ? Math.round(cur.players / cur.humans * 100) : 0
  const convPrev = prev && prev.humans ? Math.round(prev.players / prev.humans * 100) : null

  const perRows = (list, nameFn = x => x) => list.map(r => [nameFn(r.key), fmt(r.visitors), fmt(r.players), rate(r.players, r.visitors)])
  const perExport = (file, title, list, nameFn = x => x) => () => exportXlsx(file, [title, 'Visiteurs', 'Ont joué', 'Taux'], list.map(r => [nameFn(r.key), r.visitors, r.players, r.visitors ? Math.round(r.players / r.visitors * 100) : 0]))
  const countryLabel = k => k.length === 2 ? `${countryFlag(k)} ${countryName(k)}` : k
  const langLabel = k => LANG_NAMES[k] || k
  const gameRows = cur.gameRows.map(g => [g.id, fmt(g.viewers), fmt(g.plays), g.playRate == null ? '—' : g.playRate + ' %', fmt(g.ends), fmtDur(g.avgDur), fmt(g.ads)])
  const voteMap = {}
  d.votes.forEach(v => { const x = (voteMap[v.game_id] ||= { up: 0, down: 0 }); if(v.vote === 'up') x.up++; else if(v.vote === 'down') x.down++ })
  const voteRows = Object.entries(voteMap).sort((a, b) => (b[1].up + b[1].down) - (a[1].up + a[1].down)).map(([g, v]) => [g, fmt(v.up), fmt(v.down)])
  const chartKey = cur.granularity === 'hour' ? 'Visiteurs par heure (aujourd\'hui)' : cur.granularity === 'day' ? 'Visiteurs par jour' : cur.granularity === 'week' ? 'Visiteurs par semaine' : 'Visiteurs par mois'

  return (
    <div className="adm-body">
      {periodBar}
      <MonthlyReport users={users} reports={reports} messages={messages} />
      <section className="adm-kpis">
        <Kpi label="Visiteurs humains" value={cur.humans} color={C.turquoise} sub={label} d={pd('humans')} />
        <Kpi label="Robots filtrés" value={robotsShown} color={C.grey} sub="robots et tests automatiques" />
        <Kpi label="Parties lancées" value={cur.plays} color={C.green} d={pd('plays')} />
        <Kpi label="Visiteurs qui jouent" value={convRate + ' %'} color={C.violet} sub={`${fmt(cur.players)} joueurs`} d={convPrev != null ? convRate - convPrev : null} />
        <Kpi label="Connectés" value={cur.logged} color={C.violet} sub={`${rate(cur.logged, cur.humans)} des visiteurs`} />
        <Kpi label="Pubs récompensées" value={cur.ads} color={C.sunset} sub={cur.plays ? (cur.ads / cur.plays).toFixed(2) + ' / partie' : ''} d={pd('ads')} />
        <Kpi label="Nouveaux inscrits" value={cur.signups} color={C.pink} sub={`${fmt(users.length)} au total`} d={pd('signups')} />
        <Kpi label="Messages non lus" value={unread + unreadReports} color={C.red} sub={`${unread} contact · ${unreadReports} signalements`} />
      </section>
      <p className="adm-note">
        Votre compte admin n'est jamais compté. Depuis le 2 décembre 2026, les robots (Google, Bing, aperçus de liens) et nos tests automatiques ne sont plus enregistrés.
        Pour les données plus anciennes, les rafales de robots (au moins 15 nouveaux visiteurs dans la même heure qui n'ont vu qu'une page, sans pays ni provenance) sont mises à part.
        <label className="adm-note__toggle"><input id="adm-bursts" type="checkbox" checked={hideBursts} onChange={e => setHideBursts(e.target.checked)} /> Mettre à part les rafales</label>
        {prev && <> Les écarts comparent avec la période précédente de même durée.</>}
      </p>
      <section className="adm-hero-chart">
        <div className="adm-panel__head">
          <div>
            <h3 className="adm-panel__title">{chartKey}</h3>
            <p className="adm-panel__sub">Visiteurs humains uniques et robots mis à part, sans adresse IP (RGPD).</p>
          </div>
          <button className="adm-xls" onClick={() => exportXlsx('visiteurs', ['Période', 'Visiteurs humains', 'Robots', 'Parties'], cur.chart.map(c => [c.date, c.humains, c.robots, c.parties]))}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg> Excel
          </button>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={cur.chart.map(c => ({ ...c, robots: hideBursts ? c.robots : 0 }))} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="heroFill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={C.turquoise} stopOpacity={0.55}/>
                <stop offset="55%" stopColor={C.pink} stopOpacity={0.3}/>
                <stop offset="100%" stopColor={C.sunset} stopOpacity={0.08}/>
              </linearGradient>
              <linearGradient id="heroLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={C.turquoise}/><stop offset="55%" stopColor={C.pink}/><stop offset="100%" stopColor={C.sunset}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#efeaf7" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8a83a3' }} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#8a83a3' }} />
            <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #eee' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area type="monotone" name="Visiteurs humains" dataKey="humains" stroke="url(#heroLine)" strokeWidth={3} fill="url(#heroFill)" />
            {hideBursts && <Area type="monotone" name="Robots mis à part" dataKey="robots" stroke={C.grey} strokeDasharray="4 3" strokeWidth={1.5} fill="transparent" />}
            <Area type="monotone" name="Parties" dataKey="parties" stroke={C.green} strokeWidth={2} fill="transparent" />
          </AreaChart>
        </ResponsiveContainer>
      </section>

      <section className="adm-grid">
        <Panel title="Parcours des visiteurs" subtitle="Combien passent de la visite à la fiche, puis à la partie" wide
          onExport={() => exportXlsx('parcours', ['Étape', 'Visiteurs', '% des visiteurs'], cur.funnel.map(f => [f.step, f.n, cur.humans ? Math.round(f.n / cur.humans * 100) : 0]))}>
          <Funnel steps={cur.funnel} />
        </Panel>
        <Panel title="Jeux" subtitle="Visiteurs de la fiche, parties, taux PLAY, durée moyenne d'une partie terminée" wide
          onExport={() => exportXlsx('jeux', ['Jeu', 'Visiteurs de la fiche', 'Parties', 'Taux PLAY %', 'Parties terminées', 'Durée moyenne', 'Pubs'], cur.gameRows.map(g => [g.id, g.viewers, g.plays, g.playRate ?? '', g.ends, fmtDur(g.avgDur), g.ads]))}>
          <MiniChart data={cur.chart} dataKey="parties" color={C.green} type="bar" />
          <Table cols={['Jeu', 'Visiteurs fiche', 'Parties', 'Taux PLAY', 'Terminées', 'Durée moy.', 'Pubs']} rows={gameRows} num={[1,2,3,4,5,6]} empty="Aucune partie sur la période" />
        </Panel>
        <Panel title="Pages d'arrivée" subtitle="Première page vue par chaque visiteur, et combien ont joué ensuite"
          onExport={perExport('pages_arrivee', "Page d'arrivée", cur.landing)}>
          <Table cols={['Page', 'Visiteurs', 'Ont joué', 'Taux']} rows={perRows(cur.landing.slice(0, 12))} num={[1,2,3]} />
        </Panel>
        <Panel title="Sources" subtitle="D'où arrivent les visiteurs (site précédent)"
          onExport={perExport('sources', 'Source', cur.sources)}>
          <Table cols={['Source', 'Visiteurs', 'Ont joué', 'Taux']} rows={perRows(cur.sources.slice(0, 12))} num={[1,2,3]} />
        </Panel>
        <Panel title="Langues" subtitle="Langue de la première page vue"
          onExport={perExport('langues', 'Langue', cur.langs, langLabel)}>
          <Table cols={['Langue', 'Visiteurs', 'Ont joué', 'Taux']} rows={perRows(cur.langs, langLabel)} num={[1,2,3]} />
        </Panel>
        <Panel title="Pays" subtitle="Connu seulement si le visiteur a accepté les cookies"
          onExport={perExport('pays', 'Pays', cur.countries, countryLabel)}>
          <Table cols={['Pays', 'Visiteurs', 'Ont joué', 'Taux']} rows={perRows(cur.countries.slice(0, 10), countryLabel)} num={[1,2,3]} />
        </Panel>
        <Panel title="Appareils" subtitle="Visiteurs par type d'écran"
          onExport={perExport('appareils', 'Appareil', cur.devices)}>
          <Table cols={['Appareil', 'Visiteurs', 'Ont joué', 'Taux']} rows={perRows(cur.devices)} num={[1,2,3]} />
        </Panel>
        <Panel title="Navigateurs" subtitle="Système et navigateur (enregistré depuis le 2 décembre)"
          onExport={perExport('navigateurs', 'Navigateur', cur.browsers)}>
          <Table cols={['Navigateur', 'Visiteurs', 'Ont joué', 'Taux']} rows={perRows(cur.browsers.slice(0, 10))} num={[1,2,3]} />
        </Panel>
        <Panel title="Nouveaux inscrits" subtitle="Comptes créés sur la période"
          onExport={() => exportXlsx('nouveaux_inscrits', ['Période', 'Inscrits'], cur.chart.map(x => [x.date, x.inscrits]))}>
          <MiniChart data={cur.chart} dataKey="inscrits" color={C.pink} type="bar" />
          <Table cols={['Indicateur', 'Valeur']} rows={[['Nouveaux sur la période', fmt(cur.signups)], ['Total inscrits', fmt(users.length)]]} num={[1]} />
        </Panel>
        <Panel title="Pubs récompensées" subtitle="Vidéos vues en entier (revive, accélération...)"
          onExport={() => exportXlsx('pubs', ['Période', 'Pubs'], cur.chart.map(x => [x.date, x.pubs]))}>
          <MiniChart data={cur.chart} dataKey="pubs" color={C.sunset} />
          <Table cols={['Indicateur', 'Valeur']} rows={[['Total pubs vues', fmt(cur.ads)], ['Pubs par partie', cur.plays ? (cur.ads / cur.plays).toFixed(2) : '0']]} num={[1]} />
        </Panel>
        <Panel title="Accueil" subtitle="Vues de l'accueil, toutes langues"
          onExport={() => exportXlsx('accueil', ['Période', 'Vues'], cur.chart.map(x => [x.date, x.accueil]))}>
          <MiniChart data={cur.chart} dataKey="accueil" color={C.violet} />
          <Table cols={['Indicateur', 'Valeur']} rows={[['Vues de l\'accueil', fmt(cur.homeViews)]]} num={[1]} />
        </Panel>
        <Panel title="Catégories jouées" subtitle="Parties lancées par catégorie"
          onExport={() => exportXlsx('categories', ['Catégorie', 'Parties'], sortDesc(cur.categories))}>
          <Table cols={['Catégorie', 'Parties']} rows={sortDesc(cur.categories).map(([c, n]) => [c, fmt(n)])} num={[1]} />
        </Panel>
        <Panel title="Votes par jeu" subtitle="Pouces haut / bas (cumul, 1 par visiteur)"
          onExport={() => exportXlsx('votes', ['Jeu', 'Pouces haut', 'Pouces bas'], voteRows)}>
          <Table cols={['Jeu', 'Haut', 'Bas']} rows={voteRows} num={[1,2]} empty="Aucun vote pour l'instant" />
        </Panel>
      </section>
      <section className="adm-wide">
        <div className="adm-panel__head">
          <div><h3 className="adm-panel__title">Scores récents, modération</h3>
            <p className="adm-panel__sub">Supprime un score suspect ou triché</p></div>
          {scores.length > 0 && (
            <button className="adm-xls" onClick={() => exportXlsx('scores',
              ['Date','Jeu','Mode','Score','Joueur'],
              scores.map(s => {
                const u = users.find(u => u.id === s.user_id)
                return [new Date(s.created_at).toLocaleDateString('fr-FR'), s.game_id, s.mode, s.score_label || s.score, u?.username || (s.user_id?'Joueur':'Anon')]
              }))}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg> Excel
            </button>
          )}
        </div>
        {scores.length === 0 ? <p className="adm-empty">Aucun score sur la période</p> : (
          <div className="adm-table-wrap"><table className="adm-table">
            <thead><tr><th>Date</th><th>Jeu</th><th>Mode</th><th>Score</th><th>Joueur</th><th></th></tr></thead>
            <tbody>
              {scores.slice(0,30).map(s => {
                const u = users.find(u => u.id === s.user_id)
                return (
                  <tr key={s.id}>
                    <td>{new Date(s.created_at).toLocaleDateString('fr-FR')}</td>
                    <td>{s.game_id}</td><td>{s.mode}</td><td>{s.score_label || s.score}</td>
                    <td>{u?.username || (s.user_id ? 'Joueur' : 'Anon')}</td>
                    <td>{confirmDel === s.id ? (
                      <span className="adm-confirm">
                        <button className="adm-confirm__yes" onClick={() => deleteScore(s.id)}>Supprimer</button>
                        <button className="adm-confirm__no" onClick={() => setConfirmDel(null)}>Annuler</button>
                      </span>
                    ) : (
                      <button className="adm-del" onClick={() => setConfirmDel(s.id)} title="Supprimer" aria-label="Supprimer ce score">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                      </button>
                    )}</td>
                  </tr>
                )
              })}
            </tbody>
          </table></div>
        )}
      </section>
      <section className="adm-wide">
        <div className="adm-panel__head">
          <div><h3 className="adm-panel__title">Signalements de jeux {unreadReports > 0 && <span style={{color:C.red}}>({unreadReports} non lus)</span>}</h3>
            <p className="adm-panel__sub">Bugs et remarques remontés par les joueurs connectés</p></div>
        </div>
        {reports.length === 0 ? <p className="adm-empty">Aucun signalement</p> : (
          <div className="adm-msgs">
            {reports.map(r => {
              const u = users.find(u => u.id === r.user_id)
              return (
                <div key={r.id} className={`adm-msg ${r.read ? '' : 'adm-msg--unread'}`}>
                  <div className="adm-msg__top">
                    <span className="adm-msg__subj">[{r.game_id}] {r.subject}</span>
                    <span className="adm-msg__date">{new Date(r.created_at).toLocaleString('fr-FR')}</span>
                  </div>
                  {r.comment && <p className="adm-msg__body">{r.comment}</p>}
                  <div className="adm-msg__foot">
                    <span className="adm-msg__mail">{u?.username || 'Joueur'}{r.email ? ` · ${r.email}` : ''}</span>
                    <div className="adm-msg__act">
                      {r.email && <a className="adm-msg__reply" href={`mailto:${r.email}?subject=${encodeURIComponent('Re: [' + r.game_id + '] ' + r.subject)}`}>Répondre</a>}
                      {!r.read && <button className="adm-msg__mark" onClick={() => markReportRead(r.id)}>Marquer lu</button>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
      <section className="adm-wide">
        <div className="adm-panel__head"><div><h3 className="adm-panel__title">Messages de contact</h3></div></div>
        {messages.length === 0 ? <p className="adm-empty">Aucun message</p> : (
          <div className="adm-msgs">
            {messages.map(msg => (
              <div key={msg.id} className={`adm-msg ${msg.read ? '' : 'adm-msg--unread'}`}>
                <div className="adm-msg__top">
                  <span className="adm-msg__subj">{msg.subject}</span>
                  <span className="adm-msg__date">{new Date(msg.created_at).toLocaleString('fr-FR')}</span>
                </div>
                <p className="adm-msg__body">{msg.message}</p>
                <div className="adm-msg__foot">
                  <span className="adm-msg__mail">{msg.email || 'sans email'}</span>
                  <div className="adm-msg__act">
                    {msg.email && <a className="adm-msg__reply" href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}>Répondre</a>}
                    {!msg.read && <button className="adm-msg__mark" onClick={() => markRead(msg.id)}>Marquer lu</button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

// ── RÉSERVE (lit backlog.md, rien à maintenir à la main) ───────────────────
function parseBacklog(md){
  const rows = []
  for (const line of md.split('\n')) {
    if (!/^\|\s*\d+\s*\|/.test(line)) continue
    const c = line.split('|').slice(1, -1).map(x => x.trim())
    if (c.length < 7) continue
    const [num, source, licence, category, about, plan, status] = c
    const is3d = /3D Three\.js/i.test(about)
    rows.push({ num, source, licence, category, about: about.replace(/\*\*3D Three\.js\*\*\s*:\s*/i, ''), plan: plan.replace(/`/g, ''), status, is3d })
  }
  return rows
}
const STATUS_ORDER = [['à faire', 'En réserve'], ['en test', 'En test'], ['publié', 'Publiés']]
/* Lien vers le dépôt seulement si la source ressemble à « propriétaire/dépôt ». */
const repoUrl = src => {
  const first = (src || '').split(' ')[0]
  return /^[\w.-]+\/[\w.-]+$/.test(first) ? `https://github.com/${first}` : null
}
const WAIT_LIMIT = 5
function Reserve(){
  const rows = useMemo(() => parseBacklog(backlogMd), [])
  const [filter, setFilter] = useState('all')
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const cats = useMemo(() => [...new Set(rows.map(r => r.category).filter(Boolean))].sort(), [rows])
  const inTest = rows.filter(r => r.status.toLowerCase().startsWith('en test')).length
  const needle = q.trim().toLowerCase()
  const keep = r => (filter === 'all' || (filter === '3d' ? r.is3d : !r.is3d))
    && (cat === 'all' || r.category === cat)
    && (!needle || [r.source, r.about, r.plan, r.category].join(' ').toLowerCase().includes(needle))
  return (
    <div className="gt">
      <p className={`rs-limit ${inTest >= WAIT_LIMIT ? 'is-full' : ''}`}>
        <b>{inTest} jeu{inTest > 1 ? 'x' : ''} en test sur {WAIT_LIMIT} autorisés.</b>{' '}
        {inTest >= WAIT_LIMIT
          ? 'La tâche de 8h50 attend ton feu vert ou une validation pour créer un nouveau jeu.'
          : 'La tâche de 8h50 crée le prochain jeu « à faire » de la liste.'}
      </p>
      <div className="rs-filters">
        <div className="rs-seg" role="group" aria-label="2D ou 3D">
          {[['all','Tous'],['3d','3D'],['2d','2D']].map(([k,l]) => (
            <button key={k} className={`rs-seg__btn ${filter===k?'is-active':''}`} onClick={() => setFilter(k)} aria-pressed={filter===k}>{l}</button>
          ))}
        </div>
        <select id="rs-cat" className="rs-select" value={cat} onChange={e => setCat(e.target.value)} aria-label="Catégorie">
          <option value="all">Toutes les catégories</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input id="rs-search" className="rs-search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher un jeu, une idée..." aria-label="Rechercher" />
      </div>
      {STATUS_ORDER.map(([key, label]) => {
        const all = rows.filter(r => r.status.toLowerCase().startsWith(key))
        const list = all.filter(keep)
        if (!list.length) return null
        return (
          <section key={key} className="rs-section">
            <h3 className="rs-title">{label} <span>{list.length}</span></h3>
            <div className="rs-list">
              {list.map(r => {
                const url = repoUrl(r.source)
                return (
                  <article key={r.num} className="rs-card">
                    <div className="rs-card__head">
                      {key === 'à faire' && <span className="rs-rank" title="Rang dans la file">{all.indexOf(r) + 1}</span>}
                      <span className={`rs-badge ${r.is3d ? 'is-3d' : ''}`}>{r.is3d ? '3D' : '2D'}</span>
                      <span className="rs-cat">{r.category}</span>
                      {url
                        ? <a className="rs-src" href={url} target="_blank" rel="noreferrer">{r.source}</a>
                        : <span className="rs-src rs-src--idea">{r.source}</span>}
                      <span className="rs-lic">{r.licence}</span>
                    </div>
                    <p className="rs-about"><strong>Le jeu d'origine :</strong> {r.about}</p>
                    <p className="rs-plan"><strong>Version RageQuit :</strong> {r.plan}</p>
                    {key !== 'à faire' && <p className="rs-status">{r.status}</p>}
                  </article>
                )
              })}
            </div>
          </section>
        )
      })}
      {STATUS_ORDER.every(([key]) => !rows.filter(r => r.status.toLowerCase().startsWith(key)).some(keep)) && <p className="adm-empty">Aucun jeu ne correspond à ces filtres.</p>}
    </div>
  )
}

// ── À CÔTÉ (prompts, liens… des jeux en test uniquement) ─────────────────
// Lit le champ `extras` de chaque entrée de testGames.js : quand un jeu est
// publié, son entrée est retirée de testGames.js, donc tout disparaît d'ici.
function CopyButton({ text }){
  const [done, setDone] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text) } catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select()
      try { document.execCommand('copy') } catch { /* ignoré */ }
      ta.remove()
    }
    setDone(true); setTimeout(() => setDone(false), 1500)
  }
  return <button className={`ac-copy ${done ? 'is-done' : ''}`} onClick={copy}>{done ? 'Copié' : 'Copier'}</button>
}
function Extras(){
  const list = testGames.filter(g => g.pr || (g.extras && g.extras.length))
  return (
    <div className="gt">
      <p className="gt-intro">
        Tout ce qui accompagne les jeux <strong>en test</strong> : lien de la PR, prompts d'images (miniature, blog, logo)…
        Ces éléments sont rangés dans <code>src/data/testGames.js</code> (champ <code>extras</code>) et disparaissent
        automatiquement quand le jeu est publié.
      </p>
      {list.length === 0 ? (
        <p className="adm-empty">Rien pour le moment.</p>
      ) : (
        <div className="ac-list">
          {list.map(g => (
            <section key={g.id} className="ac-game">
              <div className="ac-game__head">
                {g.thumbnail && <img className="ac-game__thumb" src={g.thumbnail} alt="" onError={e => { e.currentTarget.style.display='none' }} />}
                <h3 className="ac-game__title">{g.title}</h3>
                {g.pr && <a className="ac-game__pr" href={`https://github.com/Valtech-services/ragequit/pull/${g.pr}`} target="_blank" rel="noreferrer">PR #{g.pr}</a>}
              </div>
              {(g.extras || []).map((x, i) => (
                <div key={i} className="ac-item">
                  <div className="ac-item__head">
                    <span className="ac-item__label">{x.label}</span>
                    <CopyButton text={x.text} />
                  </div>
                  <p className="ac-item__text">{x.text}</p>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

// ── À FAIRE AUJOURD'HUI (A-051) ─────────────────────────────────────────────
/* Lit les fichiers du dépôt (à jour à chaque déploiement) et deux compteurs
   de la base : ce qui attend une action de Laurent, en un coup d'œil. */
const tableRows = md => md.split('\n').filter(l => /^\|\s*[^-|\s]/.test(l) && !/^\|\s*(Date|Routine|N°)\b/.test(l))
  .map(l => l.split('|').slice(1, -1).map(c => c.trim()))
const firstArtifact = md => (md.match(/https:\/\/claude\.ai\/artifact\/[\w-]+/) || [null])[0]
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/* Prochaine exécution d'une routine à hh:mm (aujourd'hui si l'heure n'est pas passée). */
function nextRun(h, m){
  const d = new Date(); const t = new Date(d); t.setHours(h, m, 0, 0)
  if(d > t) t.setDate(t.getDate() + 1)
  return t
}
const dayLabel = d => isoDay(d) === isoDay(new Date()) ? "aujourd'hui" : 'demain'

function TodayBar({ onGo }){
  const [unread, setUnread] = useState(null)
  useEffect(() => {
    let alive = true
    Promise.all([
      supabase.from('game_reports').select('id', { count: 'exact', head: true }).eq('read', false),
      supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('read', false),
    ]).then(([r, m]) => { if(alive) setUnread({ reports: r.count || 0, messages: m.count || 0 }) }).catch(() => {})
    return () => { alive = false }
  }, [])
  const info = useMemo(() => {
    const oldest = testGames.map(g => daysSince(g.addedAt)).filter(x => x != null).sort((a, b) => b - a)[0]
    const inTest = parseBacklog(backlogMd).filter(r => r.status.toLowerCase().startsWith('en test')).length
    const game = nextRun(8, 50), impro = nextRun(9, 48), audit = nextRun(11, 35)
    const fv = tableRows(feuVertMd).filter(c => c[0] === isoDay(game) && !/utilisée/i.test(c[4] || '')).pop()
    const cons = tableRows(consignesMd)
    const consFor = (name, d) => cons.filter(c => c[0] === name && c[1] === isoDay(d)).pop()
    return { oldest, inTest, game, impro, audit, fv, ci: consFor('amélioration', impro), ca: consFor('audit', audit),
      auditUrl: firstArtifact(auditSuiviMd), propUrl: firstArtifact(propositionsSuiviMd) }
  }, [])
  const gameText = info.fv
    ? (/pas de jeu/i.test(info.fv[1]) ? 'pas de jeu (consigne donnée)' : 'feu vert : un jeu sera créé')
    : info.inTest >= WAIT_LIMIT ? `aucun feu vert : ${info.inTest} jeux en test, pas de nouveau jeu` : 'un jeu sera créé (sous la limite de 5)'
  const routineText = (c) => !c ? 'normale' : /pas aujourd/i.test(c[2]) ? 'sautée (consigne)' : 'normale, consigne : ' + (c[3] || '').replace(/[«»"]/g, '').slice(0, 60) + ((c[3] || '').length > 60 ? '…' : '')
  return (
    <section className="adm-today" aria-label="À faire aujourd'hui">
      <h2 className="adm-today__title">À faire aujourd'hui</h2>
      <ul className="adm-today__list">
        <li><button className="adm-today__item is-link" onClick={() => onGo('games')}>
          <b>{testGames.length} jeux à tester</b>{info.oldest != null && <span>le plus ancien depuis {info.oldest} j</span>}
        </button></li>
        <li><button className="adm-today__item is-link" onClick={() => onGo('stats')}>
          <b>{unread ? `${unread.reports + unread.messages} non lu${unread.reports + unread.messages > 1 ? 's' : ''}` : '… non lus'}</b>
          <span>{unread ? `${unread.reports} signalement${unread.reports > 1 ? 's' : ''}, ${unread.messages} message${unread.messages > 1 ? 's' : ''}` : 'chargement'}</span>
        </button></li>
        <li className="adm-today__item">
          <b>Prochain jeu, 8h50 {dayLabel(info.game)}</b><span>{gameText}</span>
        </li>
        <li className="adm-today__item">
          <b>Routines</b>
          <span>amélioration 9h48 {dayLabel(info.impro)} : {routineText(info.ci)} · audit 11h35 {dayLabel(info.audit)} : {routineText(info.ca)}</span>
        </li>
        {(info.propUrl || info.auditUrl) && (
          <li className="adm-today__item adm-today__links">
            <b>Rapports</b>
            <span>
              {info.propUrl && <a href={info.propUrl} target="_blank" rel="noreferrer">Propositions d'amélioration</a>}
              {info.propUrl && info.auditUrl && ' · '}
              {info.auditUrl && <a href={info.auditUrl} target="_blank" rel="noreferrer">Audit du site</a>}
            </span>
          </li>
        )}
      </ul>
    </section>
  )
}

// ── PAGE (onglets) ─────────────────────────────────────────────────────────
/* A-045 : noms d'onglets explicites (anciens noms : Dashboard, Test des jeux,
   À côté, Réserve). */
const TESTING_COUNT = testGames.length
const TABS = [
  { id: 'stats',   label: 'Statistiques', short: 'Stats' },
  { id: 'games',   label: 'Jeux à tester', short: 'À tester', count: TESTING_COUNT },
  { id: 'extras',  label: 'Prompts et PR', short: 'Prompts' },
  { id: 'reserve', label: 'Prochains jeux', short: 'À venir' },
]
function AdminShell(){
  const [tab, setTab] = useState('stats')
  const current = TABS.find(t => t.id === tab)
  const go = id => { setTab(id); try { window.scrollTo({ top: 0 }) } catch { /* ignoré */ } }
  return (
    <div className="adm">
      <header className="adm-header">
        <img src="/ragequit-logo-white.png" alt="Ragequit" className="adm-header__logo" />
        <h1 className="adm-header__title">{current.label}</h1>
        {/* A-049 : sur téléphone, ces onglets passent en barre fixe en bas de l'écran */}
        <nav className="adm-tabs" aria-label="Sections de l'admin">
          {TABS.map(t => (
            <button key={t.id} className={`adm-tab ${tab === t.id ? 'is-active' : ''}`} onClick={() => go(t.id)} aria-current={tab === t.id ? 'page' : undefined}>
              <TabIcon id={t.id} />
              <span className="adm-tab__label">{t.short ? <><span className="adm-tab__long">{t.label}</span><span className="adm-tab__short">{t.short}</span></> : t.label}</span>
              {t.count != null && <span className="adm-tab__count">{t.count}</span>}
            </button>
          ))}
        </nav>
      </header>
      {tab === 'stats' && <div className="adm-body adm-body--today"><TodayBar onGo={go} /></div>}
      {tab === 'stats' ? <Dashboard /> : <div className="adm-body">{tab === 'games' ? <GameTester /> : tab === 'extras' ? <Extras /> : <Reserve />}</div>}
    </div>
  )
}

function TabIcon({ id }){
  const p = {
    stats: 'M4 20V10h3v10H4zm6.5 0V4h3v16h-3zM17 20v-7h3v7h-3z',
    games: 'M8 5v14l11-7z',
    extras: 'M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z',
    reserve: 'M3 5h18v2H3zm0 6h18v2H3zm0 6h12v2H3z',
  }[id]
  return <svg className="adm-tab__icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={p} /></svg>
}

export default function AdminPage(){
  const { user, loading } = useAuth()
  const [pinOk, setPinOk] = useState(() => sessionStorage.getItem('rq_admin_pin_ok') === '1')
  const pinState = usePinRequired()
  usePageTitle('Admin')
  if(loading) return <div className="adm-loading">Chargement…</div>
  if(!user) return <AdminLogin />
  if(user.id !== ADMIN_ID) return (
    <div className="adm-login"><div className="adm-login__card">
      <h1 className="adm-login__title" style={{ color: '#FF4466' }}>Accès refusé</h1>
      <p className="adm-login__sub">Ce compte n'a pas les droits admin.</p>
    </div></div>
  )
  if(!pinOk && pinState === 'loading') return <div className="adm-loading">Chargement…</div>
  if(!pinOk && pinState === 'on') return <AdminPinGate onUnlock={() => setPinOk(true)} />
  return <AdminShell />
}
