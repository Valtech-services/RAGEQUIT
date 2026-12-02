/* =====================================================================
   postContentI18n.js — texte complet des articles traduits (A-038)
   Le fichier de langue (src/data/i18n/<lang>/index.js) ne contient plus que
   titres, extraits et SEO des articles. Leur texte complet est dans
   src/data/i18n/<lang>/content.js, chargé seulement sur une page d'article :
   les autres pages traduites sont plus légères.
   Module volontairement minuscule : main.jsx l'importe pour précharger le
   texte quand on arrive directement sur un article.
   ===================================================================== */
import { useSyncExternalStore } from 'react'

export const POST_CONTENT = {}
const loaders = import.meta.glob('./i18n/*/content.js')
const listeners = new Set()
const pending = {}
let version = 0

export function registerPostContent(lang, data) {
  POST_CONTENT[lang] = data
  version++
  listeners.forEach(fn => fn())
}

/* Charge le texte des articles d'une langue (une seule fois). Résolue même en cas d'échec. */
export function loadPostContent(lang) {
  if (!lang || lang === 'en' || POST_CONTENT[lang]) return Promise.resolve()
  const loader = loaders['./i18n/' + lang + '/content.js']
  if (!loader) return Promise.resolve()
  return pending[lang] || (pending[lang] = loader()
    .then(m => registerPostContent(lang, m.default))
    .catch(() => { delete pending[lang] }))
}

function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) }
const getVersion = () => version

/* Rendu à nouveau quand le texte de la langue arrive (navigation côté client). */
export function usePostContentLang(lang) {
  useSyncExternalStore(subscribe, getVersion, getVersion)
  if (lang !== 'en' && !POST_CONTENT[lang]) loadPostContent(lang)
  return lang
}
