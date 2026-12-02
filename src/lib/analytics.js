/* =====================================================================
   analytics.js — Ragequit Arcade
   Fire & forget : ne bloque jamais le rendu, pas d'erreur visible.

   Usage :
     import { track, trackPageView } from '../../lib/analytics'
     track('game_click', { game_id: 'rage-hockey', source: 'bento' })
     trackPageView()  // à appeler à chaque changement de page

   Vie privée : on génère un identifiant de SESSION anonyme (UUID aléatoire
   stocké en localStorage). Il ne contient AUCUNE donnée personnelle, pas
   d'IP, et sert uniquement à compter les visiteurs uniques. Conforme RGPD.
   ===================================================================== */
import { supabase } from './supabase'
import { hasConsent } from './consent'
import { isLikelyBot, uaFamily } from './botCheck'
import { ADMIN_ID } from '../config/admin'
import { langFromPath } from '../i18n/locale'

/* A-040 : robots, navigateurs automatisés (Googlebot, tests Playwright...)
   et compte admin ne sont jamais comptés. Calculé une fois au chargement. */
const UA = typeof navigator !== 'undefined' ? (navigator.userAgent || '') : ''
const IS_BOT = typeof navigator !== 'undefined' && isLikelyBot(UA, !!navigator.webdriver)
const UA_FAMILY = uaFamily(UA)

function getDevice(){
  const w = window.innerWidth
  if(w < 768)  return 'mobile'
  if(w < 1200) return 'tablet'
  return 'desktop'
}

// ── Identifiant de visiteur anonyme (pas d'IP, pas de donnée perso) ──────
const VISITOR_KEY = 'rq_visitor_id'
function getVisitorId(){
  try {
    let id = localStorage.getItem(VISITOR_KEY)
    if(!id){
      id = (crypto?.randomUUID?.() ||
            'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36))
      localStorage.setItem(VISITOR_KEY, id)
    }
    return id
  } catch(e) {
    return 'v_anon'
  }
}

// Pays via ipwho.is (appel unique, mis en cache). Ce service reçoit l'adresse IP
// du visiteur : on ne l'appelle QU'APRÈS acceptation des cookies (RGPD).
let _country = null
async function getCountry(){
  if(_country) return _country
  if(!hasConsent()) return null
  try {
    // ipwho.is : HTTPS, gratuit, sans clé, fonctionne depuis le navigateur.
    const r = await fetch('https://ipwho.is/?fields=country_code', { cache: 'force-cache' })
    const d = await r.json()
    _country = d.country_code || null
  } catch(e) { _country = null }
  return _country
}

export async function track(event, props = {}){
  try {
    if (IS_BOT) return
    if (window.location.pathname.startsWith('/admin')) return
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user || null
    if (user?.id === ADMIN_ID) return
    const country = await getCountry()
    await supabase.from('analytics_events').insert({
      event,
      game_id:    props.game_id   || null,
      category:   props.category  || null,
      user_id:    user?.id        || null,
      session_id: getVisitorId(),
      device:     getDevice(),
      country:    country,
      referrer:   document.referrer || null,
      url:        window.location.pathname,
      // ua : famille de navigateur (A-040) ; lang : langue de la page (A-041)
      props:      { ...props, ua: UA_FAMILY, lang: langFromPath(window.location.pathname) },
      created_at: new Date().toISOString(),
    })
  } catch(e) { /* fire & forget — jamais visible */ }
}

// Vue de page — à appeler à chaque navigation
export function trackPageView(extra = {}){
  return track('page_view', { ...extra })
}
