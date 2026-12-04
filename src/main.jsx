import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
// A-034 : polices hébergées sur le site (OFL), sans Google Fonts.
import '@fontsource-variable/inter'
import '@fontsource-variable/unbounded'
import '@fontsource/bebas-neue'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/700.css'
import './styles/tokens.css'
import './styles/animations.css'
import './styles/global.css'
import './styles/season.css'
import i18n, { firstVisit } from './i18n/i18n'
import { CONTENT_LANGS, langFromPath, withLang } from './i18n/locale'
import { loadTranslations, loadGameContent } from './data/localized'
import { loadPostContent } from './data/postContentI18n'
import { AuthProvider } from './context/AuthContext'
import { initGA } from './lib/analytics-ga'
import { initVercelAnalytics } from './lib/vercelAnalytics'
import App from './App.jsx'
import { preloadPage } from './pages/lazyPages'
import { SEASON_THEME } from './config/season'

initGA()
// A-050 : compteur Vercel Web Analytics (production uniquement, sans cookie).
initVercelAnalytics()

/* Thème saisonnier (A-010) : aussi posé par le prérendu sur <html>. */
if (SEASON_THEME) document.documentElement.dataset.season = SEASON_THEME

/* Langue d'interface alignée sur l'URL avant le premier rendu (pas de flash). */
const urlLang = langFromPath(window.location.pathname)
if (urlLang !== 'en') i18n.changeLanguage(urlLang)
else if (firstVisit) {
  // Première visite d'un francophone, hispanophone ou lusophone sur une page
  // anglaise : on l'envoie vers la version dans sa langue (une seule fois).
  const nav = (navigator.language || '').slice(0, 2)
  if (CONTENT_LANGS.includes(nav)) {
    window.history.replaceState(null, '', withLang(window.location.pathname, nav) + window.location.search + window.location.hash)
    i18n.changeLanguage(nav)
  }
} else if (CONTENT_LANGS.includes((i18n.language || '').slice(0, 2))) {
  i18n.changeLanguage('en')
}

/*
  La page arrive déjà remplie par le prérendu (HTML lisible par Google).
  React prend ensuite le relais et redessine la page à l'identique.
*/
/* La traduction de la langue de la page est chargée avant le rendu (pas de flash en anglais). */
/* A-019 : on attend aussi les textes d'interface de la langue (fichier séparé)
   et la page d'arrivée si elle est chargée à la demande (légal, article). */
Promise.allSettled([
  loadTranslations(langFromPath(window.location.pathname)),
  // A-038 : texte de l'article traduit, seulement si on arrive sur un article.
  /\/blog\/[^/]+/.test(window.location.pathname) ? loadPostContent(langFromPath(window.location.pathname)) : null,
  // A-063 : texte complet des jeux, seulement si on arrive sur une fiche de jeu.
  /\/game\/[^/]+/.test(window.location.pathname) ? loadGameContent() : null,
  i18n.loadLanguages([langFromPath(window.location.pathname), (i18n.language || 'en').slice(0, 2)]),
  preloadPage(window.location.pathname),
]).finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </StrictMode>
  )
})
