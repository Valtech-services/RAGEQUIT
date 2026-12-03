/* =====================================================================
   vercelAnalytics.js — A-050 : deuxième compteur de visites, indépendant
   des statistiques maison de l'admin (Vercel Web Analytics).

   - Sans cookie ni identifiant stocké : Vercel ne garde pas l'adresse IP,
     d'où un chargement sans attendre le consentement (mention dans la
     politique de confidentialité, 14 langues).
   - Seulement sur le domaine de production : ni les tests locaux, ni les
     déploiements de prévisualisation, ni l'admin, ni les robots connus.
   - Le script est servi par Vercel (/_vercel/insights/script.js) une fois
     Web Analytics activé dans le projet (Vercel > ragequit > Analytics).
     Tant qu'il ne l'est pas, ce fichier ne charge rien d'utile : aucun
     autre effet sur le site.
   - Les changements de page de l'application (history.pushState) sont
     suivis par le script lui-même.
   ===================================================================== */
import { isLikelyBot } from './botCheck'

const PROD_HOSTS = ['ragequit-arcade.com', 'www.ragequit-arcade.com']

export function initVercelAnalytics() {
  if (typeof window === 'undefined') return
  try {
    if (!PROD_HOSTS.includes(window.location.hostname)) return
    if (isLikelyBot(navigator.userAgent, navigator.webdriver)) return
    if (window.location.pathname.startsWith('/admin')) return

    // File d'attente officielle du script Vercel (window.va / window.vaq).
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments) }
    // L'admin n'est jamais comptée, même après une navigation interne.
    window.va('beforeSend', event => {
      try {
        const path = new URL(event.url).pathname
        return path.startsWith('/admin') ? null : event
      } catch { return event }
    })

    const s = document.createElement('script')
    s.defer = true
    s.src = '/_vercel/insights/script.js'
    s.dataset.sdkn = 'ragequit'
    document.head.appendChild(s)
  } catch { /* le site fonctionne sans ce compteur */ }
}
