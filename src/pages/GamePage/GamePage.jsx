import { useState, useEffect, useRef } from 'react'
import { useGames, useGameContent } from '../../data/localized'
import { useParams } from 'react-router-dom'
import { Link } from '../../i18n/locale'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import Navbar from '../../components/Navbar/Navbar'
import GameCard from '../../components/GameCard/GameCard'
import SeoBlock from '../../components/SeoBlock/SeoBlock'
import Footer from '../../components/Footer/Footer'
import MobileGamePage from './MobileGamePage'
import { submitScore } from '../../data/leaderboardStore'
import { submitVote, submitReport } from '../../data/feedbackStore'
import usePageTitle from '../../hooks/usePageTitle'
import NotFoundPage from '../NotFoundPage/NotFoundPage'
import { useTranslation } from 'react-i18next'
import { track } from '../../lib/analytics'
import { useGameBridge } from '../../lib/gameBridge'
import AdSlot from '../../components/AdSlot'
import './GamePage.css'
import { thumbImg } from '../../lib/thumb'
import { relatedGames } from '../../data/gameLists'
import { teaser } from '../../lib/paragraphs'

export default function GamePage() {
  const [isMobile] = useState(() => window.innerWidth < 768)
  if(isMobile) return <MobileGamePage />
  return <GamePageDesktop />
}

function GamePageDesktop() {
  useGameContent() // A-063 : description complète, commandes et FAQ
  const games = useGames()
  const { t } = useTranslation()
  const { id } = useParams()
  const game = games.find(g => g.id === id)
  const { recordPlay, user, profile, signInGoogle } = useAuth()
  const iframeRef = useRef(null)
  const [playing, setPlaying]       = useState(false)
  const [vote, setVote]             = useState(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportSubject, setReportSubject] = useState('')
  const [reportComment, setReportComment] = useState('')
  const [reportSent, setReportSent] = useState(false)
  const [reportBusy, setReportBusy] = useState(false)
  const [sessionStart]              = useState(Date.now())
  // Connexion et sauvegarde en ligne pour les jeux qui utilisent le pont générique
  useGameBridge(iframeRef, { user, profile, signInGoogle }, playing)
  usePageTitle(game?.seo?.title || game?.title, game?.seo?.metaDescription)

  // Track page vue jeu
  useEffect(() => {
    if(game) track('game_view', { game_id: game.id, category: game.category })
  }, [id])

  function handlePlay(){
    setPlaying(true)
    track('game_start', { game_id: game.id, category: game.category })
  }

  function handleFullscreen(){
    const stage = document.querySelector('.gamepage__stage')
    if(!stage) return
    if(document.fullscreenElement) document.exitFullscreen()
    else if(stage.requestFullscreen) stage.requestFullscreen()
    else if(stage.webkitRequestFullscreen) stage.webkitRequestFullscreen()
    track('game_fullscreen', { game_id: game.id })
  }

  // Écrit l'état complet de Stellar Forge dans Supabase (joueurs connectés).
  async function saveStellarForgeCloud(){
    if(!user || !iframeRef.current) return
    try {
      const snap = iframeRef.current.contentWindow.stellarForgeGetState?.()
      if(snap && snap.state){
        await supabase.from('game_saves').upsert({
          user_id: user.id,
          game_id: 'stellar-forge',
          state: snap.state,
          total_ore: snap.total_ore || 0,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id,game_id' })
      }
    } catch(err) { /* silencieux */ }
  }
  // Écrit la progression complète de Virus Lab dans Supabase (joueurs connectés).
async function saveVirusLabCloud(){
    if(!user || !iframeRef.current) return
    try {
      const snap = iframeRef.current.contentWindow.virusLabGetState?.()
      if(!snap || !snap.state) return
      // Garde 1 : ne jamais sauvegarder un état vierge (aucun virus, campagne au début).
      // Empêche un démarrage à vide d'écraser une vraie sauvegarde cloud.
      if(!snap.hasContent) return
      // Garde 2 : lire l'avancement déjà stocké dans le cloud, et ne remplacer
      // que si l'état local est au moins aussi avancé. On compare progress puis dna.
      const localAdv = (snap.progress || 0) * 1000000 + (snap.dna || 0)
      const { data: existing } = await supabase
        .from('game_saves')
        .select('state, total_ore')
        .eq('user_id', user.id)
        .eq('game_id', 'virus-lab')
        .maybeSingle()
      if(existing && existing.state){
        const cs = existing.state
        const cloudAdv = ((cs.progress|0)) * 1000000 + ((cs.dna|0))
        // Si le cloud est STRICTEMENT plus avancé, on ne l'écrase pas.
        if(cloudAdv > localAdv) return
      }
      await supabase.from('game_saves').upsert({
        user_id: user.id,
        game_id: 'virus-lab',
        state: snap.state,
        total_ore: snap.progress || 0,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,game_id' })
    } catch(err) { /* silencieux */ }
  }

  // Publie le virus actif du joueur dans l'arène (table virus_lab_arena).
  async function publishVirusLab(payload){
    if(!user || !iframeRef.current) return
    let ok = false
    try {
      const { error } = await supabase.from('virus_lab_arena').upsert({
        user_id: user.id,
        username: profile?.username || null,
        virus_name: payload.virus_name,
        genome: payload.genome,
        look: payload.look,
        arena_score: payload.arena_score || 1000,
        wins: payload.wins || 0,
        losses: payload.losses || 0,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' })
      ok = !error
    } catch(err) { ok = false }
    iframeRef.current?.contentWindow?.postMessage({ type: 'VIRUS_LAB_PUBLISHED', ok }, '*')
  }

  useEffect(() => {
    async function handleMessage(e) {
      const d = e.data
      if(!d || typeof d.type !== 'string') return
      // --- Virus Lab : le jeu demande l'état de connexion ---
      if(d.type === 'VIRUS_LAB_READY'){
        iframeRef.current?.contentWindow?.postMessage({
          type: 'VIRUS_LAB_AUTH',
          signedIn: !!user,
          userId: user?.id || null,
          username: profile?.username || null,
        }, '*')
        return
      }
      // --- Virus Lab : le jeu demande d'ouvrir la connexion Google ---
      if(d.type === 'VIRUS_LAB_REQUEST_LOGIN'){
        signInGoogle()
        return
      }
      // --- Virus Lab : le jeu demande une sauvegarde cloud ---
      if(d.type === 'VIRUS_LAB_SAVE_CLOUD'){
        await saveVirusLabCloud()
        return
      }
      // --- Virus Lab : le jeu demande la liste des virus publiés (arène) ---
      if(d.type === 'VIRUS_LAB_ARENA_REQUEST'){
        const { data } = await supabase
          .from('virus_lab_arena')
          .select('user_id, username, virus_name, genome, look, arena_score, wins, losses')
          .order('arena_score', { ascending: false })
          .limit(50)
        iframeRef.current?.contentWindow?.postMessage({
          type: 'VIRUS_LAB_ARENA_LIST',
          viruses: data || [],
        }, '*')
        return
      }
      // --- Virus Lab : le jeu est prêt pour sa sauvegarde cloud ---
      if(d.type === 'VIRUS_LAB_CLOUD_READY' && user){
        const { data } = await supabase
          .from('game_saves')
          .select('state')
          .eq('user_id', user.id)
          .eq('game_id', 'virus-lab')
          .maybeSingle()
        if(data && data.state && iframeRef.current){
          iframeRef.current.contentWindow.postMessage(
            { type: 'VIRUS_LAB_CLOUD_STATE', state: data.state }, '*'
          )
        }
        return
      }

      // --- Stellar Forge : le jeu est prêt → on lui renvoie sa sauvegarde cloud ---
      if(d.type === 'STELLAR_FORGE_READY' && user){
        const { data } = await supabase
          .from('game_saves')
          .select('state')
          .eq('user_id', user.id)
          .eq('game_id', 'stellar-forge')
          .maybeSingle()
        if(data && data.state && iframeRef.current){
          iframeRef.current.contentWindow.postMessage(
            { type: 'STELLAR_FORGE_LOAD', state: data.state }, '*'
          )
        }
        return
      }

      // --- Stellar Forge : envoi périodique (toutes les 60s) ---
      // 1) sauvegarde cloud de l'état complet, 2) score Kardashev au leaderboard.
      if(d.type === 'STELLAR_FORGE_SCORE'){
        // 1) sauvegarde cloud
        await saveStellarForgeCloud()
        // 2) leaderboard : score = niveau de Kardashev décimal → entier ×1000,
        //    label affiché "Type II · 37%".
        const kValue = typeof d.kardashev === 'number' ? d.kardashev : 0
        const tier = d.kardashev_tier || '0'
        const pct = Math.round(d.kardashev_pct || 0)
        await submitScore({
          game: 'stellar-forge',
          mode: 'classic',
          score: Math.round(kValue * 1000),
          scoreLabel: `Type ${tier} · ${pct}%`,
        })
        if(recordPlay) recordPlay('stellar-forge')
        window.dispatchEvent(new Event('rh-score-saved'))
        return
      }

// --- Autres jeux (STAQ, Rage Hockey, Neon Rush, Virus Lab…) : score classique ---
      if(d.type.endsWith('_SCORE')) {
        await submitScore({ game: d.game, mode: d.mode, score: d.score, scoreLabel: d.scoreLabel, difficulty: d.diff, arena: d.arena })
        if(d.game) recordPlay(d.game)
        window.dispatchEvent(new Event('rh-score-saved'))
        // Virus Lab : après un combat d'arène, on sauvegarde aussi la progression cloud.
        if(d.game === 'virus-lab') await saveVirusLabCloud()
        const duration = Math.round((Date.now() - sessionStart) / 1000)
        track('game_end', {
          game_id: d.game,
          props: { mode: d.mode, score: d.score, diff: d.diff, duration_secs: duration }
        })
      }

      // Analytics postMessage depuis le jeu HTML (boost, pub)
      if(d.type === 'RH_TRACK') {
        track(d.event, { game_id: d.game_id, props: d.props })
      }
    }

    window.addEventListener('message', handleMessage)
    // Sauvegarde cloud de sécurité quand le joueur quitte la page.
    const saveOnLeave = () => { saveStellarForgeCloud(); saveVirusLabCloud() }
    window.addEventListener('pagehide', saveOnLeave)
    return () => {
      window.removeEventListener('message', handleMessage)
      window.removeEventListener('pagehide', saveOnLeave)
    }
  }, [recordPlay, user])
  // Informe Virus Lab (iframe) de tout changement d'état de connexion.
  useEffect(() => {
    if(game?.id !== 'virus-lab') return
    iframeRef.current?.contentWindow?.postMessage({
      type: 'VIRUS_LAB_AUTH',
      signedIn: !!user,
      userId: user?.id || null,
      username: profile?.username || null,
    }, '*')
  }, [user, profile, playing])

  if(!game) return <NotFoundPage />

  // A-027 : suggestions propres à ce jeu (même catégorie, tags communs, récents).
  const related = relatedGames(games, game, 12)

  return (
    <div className="gamepage">
      <div className="gamepage__layout">
        <div className="gamepage__col-nav">
          <div className="gamepage__nav"><Navbar inGrid={true} /></div>
        </div>
        <div className="gamepage__col-main">
          <div className="gamepage__block">
            <div className="gamepage__stage">
              {playing ? (
                <iframe ref={iframeRef} src={`/games/${game.id}.html`} title={game.title}
                  className="gamepage__iframe" allowFullScreen frameBorder="0" />
              ) : (
                <div className="gamepage__cover" style={{ backgroundImage: `url(${game.thumbnail})` }}>
                  <div className="gamepage__cover-overlay" />
                  <button className="gamepage__play-btn" onClick={handlePlay} aria-label="Play">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M8.33 5v14l11-7z"/></svg>
                  </button>
                  <span className="gamepage__play-label">{t('game.play')}</span>
                </div>
              )}
            </div>
            <div className="gamepage__bar">
              <div className="gamepage__bar-game">
                <div className="gamepage__bar-thumb">
                  <img {...thumbImg(game.thumbnail, '48px')} alt={game.title} />
                </div>
                <div className="gamepage__bar-info">
                  <h1 className="gamepage__bar-title">{game.title}</h1>
                  <span className="gamepage__bar-author">by {game.author}</span>
                </div>
              </div>
              <div className="gamepage__bar-actions">
                <button className={`gamepage__action ${vote==='up'?'is-up':''}`} title={t('ui.game.like')}
                  onClick={() => { const v = vote==='up'?null:'up'; setVote(v); if(v){ submitVote(game.id,'up'); track('game_vote', {game_id: game.id, props:{vote:'up'}}) } }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>
                </button>
                <button className={`gamepage__action ${vote==='down'?'is-down':''}`} title={t('ui.game.dislike')}
                  onClick={() => { const v = vote==='down'?null:'down'; setVote(v); if(v){ submitVote(game.id,'down'); track('game_vote', {game_id: game.id, props:{vote:'down'}}) } }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L10.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/></svg>
                </button>
                <Link to={`/leaderboard?game=${game.id}`} className="gamepage__action" title={t('ui.game.leaderboard')}
                  aria-label={t('ui.game.leaderboard')} onClick={() => track('game_leaderboard_click', { game_id: game.id })}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>
                </Link>
                <button className="gamepage__action" title={t('ui.game.report')} onClick={() => setReportOpen(true)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z"/></svg>
                </button>
                <button className="gamepage__action gamepage__action--full" title={t('ui.game.fullscreen')} onClick={handleFullscreen}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>
                </button>
              </div>
            </div>
          </div>
          {/* A-029 : accroche du jeu dans le premier écran desktop, lien vers le texte complet. */}
          <div className="gamepage__intro">
            <p className="gamepage__intro-text">{teaser(game.description, 300)}</p>
            <a href="#about" className="gamepage__intro-more"
              onClick={e => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); track('game_read_more', { game_id: game.id }) }}>
              {t('seo.readMore')} ↓
            </a>
          </div>
          <AdSlot slot="below" className="gamepage__ad gamepage__ad--below" />
          {related.length > 0 && (
            <div className="gamepage__related">
              <div className="gamepage__related-grid">
                {related.map(g => (
                  <div key={g.id} className="gamepage__related-cell">
                    <GameCard game={g} size="small" source="related" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <aside className="gamepage__col-side">
          <AdSlot slot="side" className="gamepage__ad gamepage__ad--right" />
          <div className="gamepage__side-games">
            {related.slice(0, 8).map(g => (
              <Link key={g.id} to={`/game/${g.id}`} className="gamepage__side-thumb"
                onClick={() => track('game_click', { game_id: g.id, source: 'sidebar' })}>
                <img {...thumbImg(g.thumbnail, '140px')} alt={g.title} loading="lazy" />
              </Link>
            ))}
          </div>
        </aside>
      </div>
      <SeoBlock type="game" id="about" data={game.seo ? { ...game.seo, id: game.id, description: game.description, controls: game.controls, author: game.author, title: game.title } : null} />
      {reportOpen && (
        <div className="gamepage__report-overlay" onClick={() => { setReportOpen(false); setReportSent(false) }}>
          <div className="gamepage__report" onClick={e => e.stopPropagation()}>
            <h3 className="gamepage__report-title">{t('ui.game.reportTitle')}</h3>
            {!user ? (
              <>
                <p className="gamepage__report-text">{t('ui.game.reportSignin')}</p>
                <button className="gamepage__report-opt" onClick={() => { setReportOpen(false); signInGoogle() }}>{t('ui.game.signIn')}</button>
                <button className="gamepage__report-cancel" onClick={() => setReportOpen(false)}>{t('ui.game.cancel')}</button>
              </>
            ) : reportSent ? (
              <>
                <p className="gamepage__report-text">{t('ui.game.thanks')}</p>
                <button className="gamepage__report-cancel" onClick={() => { setReportOpen(false); setReportSent(false) }}>{t('ui.game.close')}</button>
              </>
            ) : (
              <>
                <p className="gamepage__report-text">What's wrong with {game.title}?</p>
                <input className="gamepage__report-input" type="text" placeholder={t('ui.game.subject')}
                  value={reportSubject} maxLength={120}
                  onChange={e => setReportSubject(e.target.value)} />
                <textarea className="gamepage__report-textarea" rows={4} placeholder={t('ui.game.describe')}
                  value={reportComment} maxLength={1000}
                  onChange={e => setReportComment(e.target.value)} />
                <button className="gamepage__report-opt" disabled={reportBusy || !reportSubject.trim()}
                  onClick={async () => {
                    setReportBusy(true)
                    const ok = await submitReport(game.id, reportSubject, reportComment, user.id, user.email)
                    setReportBusy(false)
                    if(ok){ setReportSent(true); setReportSubject(''); setReportComment('') }
                  }}>
                  {reportBusy ? 'Sending…' : 'Send report'}
                </button>
                <button className="gamepage__report-cancel" onClick={() => setReportOpen(false)}>{t('ui.game.cancel')}</button>
              </>
            )}
          </div>
        </div>
      )}
      <Footer />
    </div>
  )
}
