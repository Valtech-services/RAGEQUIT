/* =====================================================================
   localized.js — contenu (jeux, catégories, blog) dans la langue de l'URL
   Les textes anglais de référence restent dans games.js et blog.js.
   Les traductions sont dans src/data/i18n/<langue>/ ; tout texte absent
   d'une traduction retombe sur l'anglais.
   Côté navigateur, chaque langue est un fichier séparé chargé à la demande
   (loadTranslations) : un visiteur ne télécharge que sa langue.
   Le prérendu enregistre toutes les langues d'un coup (src/data/i18n/all.js).
   ===================================================================== */
import { games as baseGames, categories as baseCategories, siteSeo as baseSiteSeo } from './games'
import { posts as basePosts } from './blog'
import { useSyncExternalStore } from 'react'
import { useLang } from '../i18n/locale'

export const TRANSLATIONS = {}
const loaders = import.meta.glob('./i18n/*/index.js')
const listeners = new Set()
const pending = {}
let version = 0

export function registerTranslations(lang, data) {
  TRANSLATIONS[lang] = data
  for (const k of Object.keys(cache)) if (k.slice(1) === lang) delete cache[k]
  version++
  listeners.forEach(fn => fn())
}

/* Charge la traduction d'une langue (une seule fois). Résolue même en cas d'échec. */
export function loadTranslations(lang) {
  if (!lang || lang === 'en' || TRANSLATIONS[lang]) return Promise.resolve()
  const loader = loaders['./i18n/' + lang + '/index.js']
  if (!loader) return Promise.resolve()
  return pending[lang] || (pending[lang] = loader()
    .then(m => registerTranslations(lang, m.default))
    .catch(() => { delete pending[lang] }))
}

/* A-063 : au build navigateur, games.js est allégé (description courte, sans
   controls ni FAQ, champ _light). Le texte complet des jeux est un fichier à
   part, chargé sur les fiches de jeu (avant le premier rendu si on arrive sur
   une fiche, sinon à la navigation). Au prérendu, games.js est déjà complet. */
let fullGames = baseGames.some(g => g._light) ? null : baseGames
let fullPending = null
export function loadGameContent() {
  if (fullGames) return Promise.resolve()
  return fullPending || (fullPending = import('./games.js?full')
    .then(m => {
      fullGames = m.games
      for (const k of Object.keys(cache)) if (k[0] === 'g') delete cache[k]
      version++
      listeners.forEach(fn => fn())
    })
    .catch(() => { fullPending = null }))
}
/* Numéro de version du contenu (traductions, texte complet des jeux). */
export const useContentVersion = () => useSyncExternalStore(subscribe, getVersion, getVersion)

/* À appeler par les pages de jeu : déclenche le chargement du texte complet. */
export function useGameContent() {
  useSyncExternalStore(subscribe, getVersion, getVersion)
  if (!fullGames) loadGameContent()
  return !!fullGames
}

function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) }
const getVersion = () => version

/* Langue de la page + rendu à nouveau quand sa traduction arrive. */
function useContentLang() {
  const lang = useLang()
  useSyncExternalStore(subscribe, getVersion, getVersion)
  if (lang !== 'en' && !TRANSLATIONS[lang]) loadTranslations(lang)
  return lang
}

function mergeSeo(base = {}, tr = {}) {
  return { ...base, ...tr, faq: tr.faq && tr.faq.length ? tr.faq : base.faq }
}

function localizeGame(g, lang) {
  const t = TRANSLATIONS[lang]?.games?.[g.id]
  if (!t) return g
  return { ...g, description: t.description || g.description, controls: t.controls || g.controls, seo: mergeSeo(g.seo, t.seo) }
}

function localizeCategory(c, lang) {
  const t = TRANSLATIONS[lang]?.categories?.[c.id]
  if (!t) return c
  return { ...c, label: t.label || c.label, description: t.description || c.description, seo: mergeSeo(c.seo, t.seo) }
}

function localizePost(p, lang) {
  const t = TRANSLATIONS[lang]?.posts?.[p.slug]
  if (!t) return p
  return {
    ...p,
    title: t.title || p.title,
    excerpt: t.excerpt || p.excerpt,
    seo: { ...p.seo, ...(t.seo || {}) },
    // Le texte complet des articles est dans blogContent.js, lu par ArticlePage
    // via postContent.js (A-019).
  }
}

const cache = {}
function cached(key, fn) { return cache[key] || (cache[key] = fn()) }

export const getGames = (lang = 'en') => cached('g' + lang, () => (fullGames || baseGames).map(g => localizeGame(g, lang)))
export const getCategories = (lang = 'en') => cached('c' + lang, () => baseCategories.map(c => localizeCategory(c, lang)))
export const getPosts = (lang = 'en') => cached('p' + lang, () => basePosts.map(p => localizePost(p, lang)))
export const getPost = (slug, lang = 'en') => getPosts(lang).find(p => p.slug === slug) || null
export const getSiteSeo = (lang = 'en') => cached('s' + lang, () => ({ ...baseSiteSeo, ...(TRANSLATIONS[lang]?.siteSeo || {}) }))

export const useGames = () => getGames(useContentLang())
export const useCategories = () => getCategories(useContentLang())
export const usePosts = () => getPosts(useContentLang())
export const useSiteSeo = () => getSiteSeo(useContentLang())

/* Contrôle : jeux et catégories sans traduction (articles : postContent.js). */
export function missingTranslations(lang) {
  const t = TRANSLATIONS[lang] || {}
  return [
    ...baseGames.filter(g => !t.games?.[g.id]).map(g => 'game:' + g.id),
    ...baseCategories.filter(c => c.id !== 'all' && !t.categories?.[c.id]).map(c => 'category:' + c.id),
    // Les articles sont contrôlés dans postContent.js (texte complet séparé).
  ]
}
