import { useEffect } from 'react'
import { usePosts, useGames } from '../../data/localized'
import { getPostContent } from '../../data/postContent'
import { usePostContentLang } from '../../data/postContentI18n'
import { useParams } from 'react-router-dom'
import { Link } from '../../i18n/locale'
import Navbar from '../../components/Navbar/Navbar'
import Footer from '../../components/Footer/Footer'
import { useTranslation } from 'react-i18next'
import { useLang, LOCALES } from '../../i18n/locale'
import usePageTitle from '../../hooks/usePageTitle'
import NotFoundPage from '../NotFoundPage/NotFoundPage'
import { trackPageView } from '../../lib/analytics'
import './BlogPage.css'
import { blogImg, thumbImg } from '../../lib/thumb'
import { track } from '../../lib/analytics'

/* A-015 : carte « Jouer » vers le jeu dont parle le guide (haut et bas d'article). */
function PlayCard({ game, where, t }) {
  return (
    <Link to={`/game/${game.id}`} className={`blog__play blog__play--${where}`}
      onClick={() => track('blog_play_click', { game_id: game.id, props: { where } })}>
      <span className="blog__play-thumb"><img {...thumbImg(game.thumbnail, '96px')} alt="" loading="lazy" width="96" height="96" /></span>
      <span className="blog__play-body">
        <span className="blog__play-title">{t('ui.blog.playTitle', { game: game.title })}</span>
        <span className="blog__play-text">{t('ui.blog.playText')}</span>
      </span>
      <span className="blog__play-btn">{t('ui.blog.playNow')}</span>
    </Link>
  )
}

/* Liens dans le texte d'un article : [texte](/page-du-site) ou [texte](https://...). */
function rich(text) {
  return String(text).split(/(\[[^\]]+\]\((?:https:\/\/|\/)[^\s)]+\))/g).map((part, i) => {
    const m = /^\[([^\]]+)\]\(([^\s)]+)\)$/.exec(part)
    if (!m) return part
    return m[2][0] === '/'
      ? <Link key={i} to={m[2]} className="blog__link">{m[1]}</Link>
      : <a key={i} href={m[2]} className="blog__link" target="_blank" rel="noopener">{m[1]}</a>
  })
}

/* Un bloc d'article. Types : voir l'en-tête de blogContent.js. */
function Block({ block, t }) {
  switch (block.type) {
    case 'h2': return <h2 className="blog__h2">{block.text}</h2>
    case 'ul': return <ul className="blog__ul">{block.items.map((it, j) => <li key={j}>{rich(it)}</li>)}</ul>
    case 'ol': return <ol className="blog__ol">{block.items.map((it, j) => <li key={j}>{rich(it)}</li>)}</ol>
    case 'short': return (
      <aside className="blog__short">
        <p className="blog__short-title">{t('ui.blog.inShort')}</p>
        <ul className="blog__ul">{block.items.map((it, j) => <li key={j}>{rich(it)}</li>)}</ul>
      </aside>
    )
    case 'table': return (
      <div className="blog__table-wrap" tabIndex={0}>
        <table className="blog__table">
          <thead><tr>{block.head.map((c, j) => <th key={j} scope="col">{c}</th>)}</tr></thead>
          <tbody>{block.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{rich(c)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    )
    case 'sources': return (
      <div className="blog__sources">
        <h2 className="blog__h2">{t('ui.blog.sources')}</h2>
        <ul className="blog__ul">{block.items.map((s, j) => (
          <li key={j}><a href={s.url} className="blog__link" target="_blank" rel="noopener">{s.label}</a></li>
        ))}</ul>
      </div>
    )
    default: return <p className="blog__p">{rich(block.text)}</p>
  }
}

export default function ArticlePage() {
  const posts = usePosts()
  const games = useGames()
  const { t } = useTranslation()
  const lang = useLang()
  usePostContentLang(lang)
  const dateLocale = LOCALES[lang] || 'en-US'
  const { slug } = useParams()
  const post = posts.find(p => p.slug === slug) || null

  usePageTitle(
    post ? (post.seo?.title || post.title) : undefined,
    post?.seo?.metaDescription
  )
  useEffect(() => { trackPageView() }, [slug])

  if (!post) return <NotFoundPage />

  const game = post.game ? games.find(g => g.id === post.game) : null

  // Autres articles (pour la section "à lire aussi").
  const others = posts.filter(p => p.slug !== post.slug).slice(0, 3)

  return (
    <div className="blog">
      <div className="blog__header">
        <div className="blog__header-nav"><Navbar inGrid={true} /></div>
        <div className="blog__header-title"><p className="blog__header-h1">Blog</p></div>
      </div>

      <article className="blog__article">
        <Link to="/blog" className="blog__back">{t('ui.blog.back')}</Link>

        {/* A-062 : sur ordinateur, titre à gauche et image à droite pour que le texte
            commence dans le premier écran ; colonne de lecture de 760 px. */}
        <header className={`blog__article-head${post.image ? '' : ' blog__article-head--noimg'}`}>
          <div className="blog__article-headtext">
            <h1 className="blog__article-title">{post.title}</h1>
            <div className="blog__article-meta">
              <span>{post.author || 'Ragequit Arcade'}</span>
              {post.date && <span> · {new Date(post.date).toLocaleDateString(dateLocale, { year: 'numeric', month: 'long', day: 'numeric' })}</span>}
            </div>
          </div>
          {post.image && (
            <div className="blog__article-hero">
              <img {...blogImg(post.image, '(max-width: 899px) 92vw, 400px')} alt={post.title} />
            </div>
          )}
        </header>

        {game && <PlayCard game={game} where="top" t={t} />}

        <div className="blog__article-body">
          {post.excerpt && <p className="blog__lede">{post.excerpt}</p>}
          {getPostContent(post.slug, lang).map((block, i) => <Block key={i} block={block} t={t} />)}
        </div>

        {game && <PlayCard game={game} where="bottom" t={t} />}

        {/* A-023 : articles éditoriaux, liens vers les jeux cités (champ games). */}
        {!game && post.games?.length > 0 && (
          <div className="blog__games">
            <h2 className="blog__games-title">{t('ui.blog.gamesInArticle')}</h2>
            <div className="blog__games-grid">
              {post.games.map(id => games.find(g => g.id === id)).filter(Boolean).map(g => (
                <Link key={g.id} to={`/game/${g.id}`} className="blog__games-item"
                  onClick={() => track('blog_play_click', { game_id: g.id, props: { where: 'list' } })}>
                  <img {...thumbImg(g.thumbnail, '120px')} alt="" loading="lazy" width="120" height="120" />
                  <span>{g.title}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {others.length > 0 && (
          <div className="blog__related">
            <h3 className="blog__related-title">{t('ui.blog.readNext')}</h3>
            <div className="blog__related-list">
              {others.map(o => (
                <Link key={o.slug} to={`/blog/${o.slug}`} className="blog__related-item">
                  {o.title}
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      <Footer />
    </div>
  )
}
