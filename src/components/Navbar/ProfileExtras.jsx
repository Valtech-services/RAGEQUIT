/* =====================================================================
   ProfileExtras — A-067 : défi du jour et badges dans le tiroir profil.
   La série de jours (stat « Day streak ») reste dans le tiroir : ici on
   ajoute seulement la phrase d'aide de la série, le défi du jour et les
   badges, calculés à partir des données déjà enregistrées.
   ===================================================================== */
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from '../../i18n/locale'
import { thumbImg } from '../../lib/thumb'
import { track } from '../../lib/analytics'
import { currentStreak, playedToday, dailyChallenge, loadPlayerScores, computeBadges } from '../../lib/playerProgress'

/* Icônes des badges, dessinées en SVG (24 x 24) */
const ICONS = {
  firstRun: <path d="M8 5v14l11-7z" />,
  regular: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />,
  addict: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  explorer: <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm3.5 6.5l-2 5-5 2 2-5z" />,
  collector: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  onFire: <path d="M12 2c1 3 4 5 5 8.5 1 3.6-.6 7.5-5 9.5-4.4-2-6-5.6-5-9 .5-1.6 1.6-2.8 2.2-4.2.5 1.3.4 2.5 1.2 3.4C10.6 7.6 11.2 4.6 12 2z" />,
  podium: <path d="M9 9h6v12H9zM2 13h6v8H2zM16 15h6v6h-6zM12 2l1.2 2.5 2.8.4-2 1.9.5 2.7L12 8.2 9.5 9.5l.5-2.7-2-1.9 2.8-.4z" />,
  champion: <path d="M7 3h10v3h3v2a5 5 0 01-4.6 5A5 5 0 0113 15.9V18h3v3H8v-3h3v-2.1A5 5 0 018.6 13 5 5 0 014 8V6h3zm-1 5c0 1.2.8 2.3 1.9 2.8L7.6 8zm12 0h-1.6l-.3 2.8A3 3 0 0018 8z" />,
}

/* Badges qui dépendent des scores (chargés à l'ouverture du tiroir) */
const SCORE_BADGES = new Set(['explorer', 'collector', 'podium', 'champion'])

export function DailyChallengeCard({ games, scores, onNavigate }) {
  const { t } = useTranslation()
  const game = useMemo(() => dailyChallenge(games), [games])
  if (!game) return null
  const mine = (scores || []).filter(s => s.game_id === game.id).sort((a, b) => (a.rank || 1e9) - (b.rank || 1e9))[0]
  return (
    <Link to={`/game/${game.id}`} className="nb-challenge"
      onClick={() => { track('daily_challenge_click', { game_id: game.id }); onNavigate && onNavigate() }}>
      <img {...thumbImg(game.thumbnail, '64px')} alt="" className="nb-challenge__thumb" width="64" height="64" />
      <span className="nb-challenge__body">
        <span className="nb-challenge__label">{t('profile.dailyChallenge')}</span>
        <span className="nb-challenge__title">{game.title}</span>
        <span className="nb-challenge__text">
          {mine
            ? t('profile.dailyChallengeBest', { score: mine.score_label || mine.score, rank: mine.rank || '-' })
            : t('profile.dailyChallengeText')}
        </span>
      </span>
      <span className="nb-challenge__btn">{t('profile.dailyChallengePlay')}</span>
    </Link>
  )
}

export function StreakHint({ profile }) {
  const { t } = useTranslation()
  const streak = currentStreak(profile)
  const key = playedToday(profile) ? 'streakSafe' : streak > 0 ? 'streakKeep' : 'streakStart'
  return <p className="nb-streak-hint">{t('profile.' + key, { count: streak })}</p>
}

export default function ProfileExtras({ user, profile, games, onNavigate }) {
  const { t } = useTranslation()
  const [scores, setScores] = useState(null)

  useEffect(() => {
    if (!user) return
    let alive = true
    loadPlayerScores(user.id).then(s => { if (alive) setScores(s) }).catch(() => { if (alive) setScores([]) })
    return () => { alive = false }
  }, [user, profile?.games_played])

  const badges = computeBadges(profile, scores || [], games.length)
  const earned = badges.filter(b => b.earned).length
  const [showMissing, setShowMissing] = useState(false)
  // Collector : jeux où le joueur n'a pas encore de score au classement
  const scored = new Set((scores || []).map(s => s.game_id))
  const missing = scores === null ? [] : games.filter(g => g && g.id && !scored.has(g.id))

  return (
    <>
      <DailyChallengeCard games={games} scores={scores} onNavigate={onNavigate} />
      <section className="nb-badges" aria-label={t('profile.badgesTitle')}>
        <div className="nb-badges__head">
          <h3 className="nb-badges__title">{t('profile.badgesTitle')}</h3>
          <span className="nb-badges__count">{earned}/{badges.length}</span>
        </div>
        <ul className="nb-badges__grid">
          {badges.map(b => (
            <li key={b.id} className={`nb-badge${b.earned ? ' nb-badge--on' : ''}${b.id === 'collector' && missing.length ? ' nb-badge--click' : ''}`}
              title={t(`profile.badges.${b.id}.text`, { goal: b.goal })}
              {...(b.id === 'collector' && missing.length ? {
                role: 'button', tabIndex: 0, 'aria-expanded': showMissing,
                onClick: () => setShowMissing(v => !v),
                onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setShowMissing(v => !v) } },
              } : {})}>
              <span className="nb-badge__medal" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">{ICONS[b.id]}</svg>
              </span>
              <span className="nb-badge__name">{t(`profile.badges.${b.id}.name`)}</span>
              <span className="nb-badge__text">{t(`profile.badges.${b.id}.text`, { goal: b.goal })}</span>
              {!b.earned && (
                <span className="nb-badge__progress">
                  <span className="nb-badge__bar" aria-hidden="true">
                    <span style={{ width: `${scores === null && SCORE_BADGES.has(b.id) ? 0 : Math.round((b.progress / b.goal) * 100)}%` }} />
                  </span>
                  {b.goal > 1 && (
                    <span className="nb-badge__ratio">
                      {scores === null && SCORE_BADGES.has(b.id) ? '-' : b.progress}/{b.goal}
                    </span>
                  )}
                </span>
              )}
            </li>
          ))}
        </ul>
        {showMissing && missing.length > 0 && (
          <div className="nb-missing">
            <p className="nb-missing__title">{t('profile.collectorMissing', { count: missing.length })}</p>
            <ul className="nb-missing__grid">
              {missing.map(g => (
                <li key={g.id}>
                  <Link to={`/game/${g.id}`} className="nb-missing__game" title={g.title}
                    onClick={() => { track('collector_missing_click', { game_id: g.id }); onNavigate && onNavigate() }}>
                    <img {...thumbImg(g.thumbnail, '56px')} alt={g.title} width="56" height="56" loading="lazy" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  )
}
