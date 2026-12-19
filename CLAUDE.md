# RageQuit Arcade — règles pour Claude

Ce fichier est lu automatiquement par Claude à chaque session sur ce repo, y compris la tâche planifiée quotidienne. Il fait foi.

## Contexte

- Site : https://ragequit-arcade.com — plateforme de jeux HTML5 gratuits (Vite + React + Supabase), déployée par Vercel à chaque push sur `main`.
- Propriétaire : Laurent (Valtech Services). Communication en français, aucun emoji, réponses concises.
- Laurent ne travaille pas en terminal et ne clique pas sur « Merge » : Claude fusionne lui-même ses Pull Requests (voir « Fusion automatique »).
- Contenu du site (descriptions, FAQ, blog) : en anglais.

## Bon sens avant les règles

Les règles de ce fichier sont des repères, pas des carcans. Pour chaque jeu, choisir distinctement la meilleure solution pour ce jeu-là, avec bon sens : nombre de boutons à l'écran, placements de pub, modes, progression, contrôles. Un jeu à progression peut avoir plusieurs pouvoirs visibles, des pubs qui accélèrent des recherches, une sauvegarde en ligne ; un jeu d'arcade pur garde une seule touche et une pub revive. Ce qui reste non négociable : licences et absence de crédits, protocole de score et d'analytics, aucun appel réseau ni tracker tiers dans les jeux (la régie pub est chargée par le site, jamais par le jeu), affichage mobile propre, performance.

## Règle de travail Git

- Ne jamais pousser directement sur `main`.
- Une branche par jeu : `claude/jeu-<id>`, puis une Pull Request vers `main`.
- Chaque jeu passe par deux Pull Requests :
  1. **PR de test** : le jeu va uniquement dans `src/data/testGames.js` (page admin, onglet « Jeux à tester », ex-« Test des jeux »). Invisible sur le site public. Claude fusionne ; Laurent teste dans l'admin et donne ses retours.
  2. **PR de publication** : seulement quand Laurent écrit que le jeu est validé. Le jeu passe de `testGames.js` à `games.js`, avec son article de blog (le sitemap est généré par le build).
- Les retours de Laurent sur un jeu en test se corrigent par de nouvelles PR de test, jusqu'à validation.

### Fusion automatique
- Toujours passer par une Pull Request (historique et retour arrière possibles), mais c'est Claude qui la fusionne via l'API GitHub (`gh api -X PUT repos/Valtech-services/ragequit/pulls/<n>/merge -f merge_method=merge`), une fois les tests Playwright et `npm run build` réussis.
- PR de test (admin uniquement) : fusion immédiate.
- PR de publication (mise en ligne publique) : fusion immédiate dès que Laurent a écrit que le jeu est validé ; ce message est son feu vert.
- Toute autre modification du site demandée par Laurent : fusion immédiate après tests et build.
- Après la fusion, vérifier que le déploiement Vercel du projet `ragequit` est en état `READY` et le signaler à Laurent ; en cas d'échec, lire les logs de build et corriger dans une nouvelle PR.

## Prérendu SEO (ne pas casser)

- `npm run build` enchaîne `vite build`, le build serveur de `src/entry-server.jsx` puis `scripts/prerender.mjs`, qui écrit une page HTML complète par URL publique (Google et AdSense lisent le texte sans JavaScript). Les URL viennent de `games.js`, `blog.js` et `legalContent.js` : rien à déclarer à la main.
- Un composant ne doit rien rendre qui exige le navigateur au premier rendu : pas de `createPortal` sans garde `mounted`, pas d'accès à `window` hors `useEffect` sans valeur par défaut.
- Titre, description, versions linguistiques et données structurées JSON-LD (VideoGame, FAQPage, BreadcrumbList, BlogPosting...) de chaque URL viennent de `src/seo/pageHead.js`, utilisé à la fois par le prérendu et par le navigateur (`usePageTitle`) : ne pas fixer de titre ailleurs. Une seule balise H1 par page.
- Toute URL inconnue affiche `NotFoundPage` ; le build écrit `dist/404.html`, que Vercel sert avec le statut 404 (seul `/admin` est réécrit vers `200.html` dans `vercel.json`). Une nouvelle route publique doit donc être prérendue (ajoutée à `routes()` de `src/entry-server.jsx`).
- Pas de mode sombre : le site garde ses couleurs en toutes circonstances (A-025 refusé par Laurent le 2026-11-30, le site perdait son identité).
- Le build écrit aussi `dist/sitemap.xml` (A-064 : une URL par page indexable, `lastmod` = date du dernier changement de son contenu, mémorisée dans `scripts/sitemap-dates.json`, à committer après chaque build) et `dist/llms.txt` (A-069). Ne pas recréer `public/sitemap.xml`.
- `games.js` reste la source unique des jeux ; au build navigateur, le plugin `scripts/vite-games-light.mjs` en retire le texte long (description complète, `controls`, FAQ), chargé seulement sur les fiches de jeu (A-063). Rien ne change pour écrire une entrée.
- Polices hébergées sur le site (paquets `@fontsource`, importés dans `src/main.jsx`) : aucun appel à Google Fonts. Titres H1 en Unbounded 800 (`--font-h1`, A-034).
- Après chaque build, vérifier la ligne `[prerender] N/N pages prérendues` (une page par URL et par langue). Le build échoue si plus de 20 % des pages ratent.
- Les liens internes passent par `Link`, `NavLink` et `useNavigate` de `src/i18n/locale.jsx` (pas ceux de `react-router-dom`) pour garder le préfixe de langue ; les données de contenu passent par les hooks de `src/data/localized.js` (`useGames`, `useCategories`, `usePosts`, `useSiteSeo`).

## Site multilingue

- L'anglais est à la racine (`/game/<id>`). Les langues de contenu ont leur préfixe d'URL : `/fr/...`, `/de/...`, etc. Liste dans `CONTENT_LANGS` (`src/i18n/locale.jsx`). `/admin` et `/games/*.html` ne sont jamais préfixés.
- Les textes d'interface (boutons, menus) sont dans `src/i18n/locales/<lang>.json` (14 langues, dont coréen `ko` et indonésien `id` depuis le 2026-11-30). Les textes de contenu (descriptions de jeux, contrôles, SEO, FAQ, catégories, articles de blog, textes de l'accueil) sont en anglais dans `games.js`, `blog.js`, `categories`, `siteSeo`, et traduits dans `src/data/i18n/<lang>/` (`games*.js`, `posts*.js`, `categories.js`, `site.js`). `src/data/localized.js` fusionne la traduction sur l'anglais ; un champ manquant retombe sur l'anglais.
- Format d'un jeu traduit : `{ description, controls, seo: { title, metaDescription, faq: [{ q, a }] } }`, avec **exactement le même nombre de questions FAQ** que l'anglais. Format d'un article : `{ title, excerpt, seo: { title, metaDescription } }` dans `posts-N.js` et ses blocs dans `content-N.js` (types de blocs : en-tête de `src/data/blogContent.js`), avec **les mêmes blocs dans le même ordre** (même `type`, même nombre d'`items` pour les listes), sinon le contenu anglais est conservé.
- Les noms de jeux, de modes, de skins et les libellés affichés dans le jeu (JUMP, Challenge a friend...) restent en anglais. Traduction naturelle, pas mot à mot, en `tu`/`vous` cohérent avec l'existant (français : vouvoiement).
- Le build prérend chaque page dans chaque langue (balises `hreflang` + `x-default`) et affiche `[prerender] traductions <lang> : complètes` ou la liste des manques. **Une PR de publication n'est valide que si toutes ces lignes indiquent « complètes ».**
- Chaque langue est un fichier JS séparé chargé à la demande par le navigateur (`loadTranslations`), détecté automatiquement par `import.meta.glob` : aucun import à ajouter. Le prérendu charge toutes les langues via `src/data/i18n/all.js`.
- Ajouter une langue de contenu : créer `src/data/i18n/<lang>/` (copier la structure de `fr`) avec tout le contenu traduit, ajouter ses textes `ui` dans `src/i18n/locales/<lang>.json` et ses titres dans la table `UI` de `src/entry-server.jsx`, puis l'ajouter à `CONTENT_LANGS` (c'est ce qui crée les URL). L'arabe s'affiche de droite à gauche (`RTL_LANGS`).

## Pipeline « un jeu par jour »

1. Ouvrir `backlog.md` et reporter d'abord les « Idée de jeu » de Laurent trouvées dans sa mémoire et pas encore dans la réserve (voir « Idées de jeux de Laurent »), puis prendre le premier jeu au statut `à faire`.
2. Cloner la source dans un dossier temporaire hors du repo. Ne jamais exécuter son code (pas de `npm install` ni de script) : on la lit uniquement.
3. Audit sécurité de la source : appels réseau, scripts externes, code obfusqué, `eval`, trackers, iframes. Le noter dans la PR.
4. Concevoir la transformation (voir « Transformation obligatoire ») et l'écrire dans la PR avant le code.
5. Réécrire le jeu en un seul fichier `public/games/<id>.html` en appliquant les règles du prompt ci-dessous et toute la section « Finition visuelle ».
6. Tester avec Playwright : desktop 1280x800, iPhone portrait 390x844 (et paysage si le jeu l'exige). Vérifier : démarrage, contrôles tactiles et clavier, game over, pub revive, envoi `_SCORE` et `RH_TRACK` (écouter `message` sur la page parente), aucune erreur console, aucun bouton coupé.
7. Miniature `public/thumbnails/<id>.jpg` (carré, 1:1) : capture Playwright d'un moment de jeu spectaculaire. Ajouter dans la PR un prompt d'image pour que Laurent puisse générer une version plus belle s'il le souhaite. Puis lancer `python3 scripts/optimize-images.py` (Pillow) : il limite les images à 1024 px et crée les variantes WebP légères des cartes (`public/thumbnails/w320/`, `w640/`, `public/blog/w640/`) à committer avec la miniature. Le build signale `[prerender] miniatures WebP manquantes` si on l'oublie (les cartes retombent alors sur l'image d'origine).
8. PR de test : ajouter l'entrée dans `src/data/testGames.js` (format existant : `id`, `addedAt` (date du jour, AAAA-MM-JJ : l'admin affiche « en test depuis N jours »), `title`, `description` courte en français (une phrase, l'admin n'en montre que 2 lignes ; le détail technique va dans `notes`), `thumbnail`, `category`, `orientation`, `file`, `notes` avec le type du message score et le mode, plus `pr` (numéro de la PR de test) et `extras`, voir « Onglet Prompts et PR »). Mettre à jour `backlog.md` (statut `en test (PR #n)`), ouvrir la PR et la fusionner. S'arrêter là : la publication attend la validation de Laurent.
9. PR de publication (après validation), intégration site :
   - `src/data/games.js` : nouvelle entrée à la fin du tableau `games`, même format que `city-runner` (description de 400 mots minimum, `tags`, `controls`, `author: 'Ragequit Arcade'`, `isNew: true` avec `addedAt: 'AAAA-MM-JJ'` (date de mise en ligne : le badge NEW disparaît seul après 7 jours), `modes`, `defaultMode`, `seo` avec `title`, `metaDescription` et 8 questions de FAQ minimum).
   - `src/data/blog.js` : article guide `<id>-tips` (même format que `city-runner-tips` : titre, extrait, image, date, seo), et son texte (blocs `p`, `h2`, `ul`) dans `src/data/blogContent.js` sous la clé du slug (séparé pour alléger le script principal, A-019), avec le champ `game: '<id>'` : il crée les liens entre la fiche du jeu et son guide (carte « Strategy guide » sur la fiche, cartes « Play » en haut et en bas de l'article). Un article éditorial (`category: 'about'`, sans `game`) liste les jeux qu'il cite dans `games: ['id', ...]` : ils s'affichent en bas de l'article.
   - Sitemap : rien à écrire. Le build génère `dist/sitemap.xml` (toutes les pages et langues) et met à jour `scripts/sitemap-dates.json` (date de dernière modification de chaque URL) : committer ce fichier avec la PR.
   - Mettre à jour le texte de la catégorie concernée dans `categories` si le jeu y devient marquant.
   - Image de blog `public/blog/<id>-tips.jpg` (16:9), capture Playwright.
   - **Traductions obligatoires** (voir « Site multilingue ») : pour chaque langue de `CONTENT_LANGS` (`src/i18n/locale.jsx`), ajouter la traduction complète du jeu dans `src/data/i18n/<lang>/games-*.js` (dernier fichier, ou nouveau fichier `games-N.js` importé dans `games.js`) et de l'article dans `src/data/i18n/<lang>/posts-*.js` (idem avec `posts.js`). Mettre à jour aussi `siteSeo.gameSelection` dans `src/data/i18n/<lang>/site.js` et la catégorie dans `categories.js` si on les modifie en anglais.
   - Retirer l'entrée du jeu de `src/data/testGames.js` (ses `extras` disparaissent avec elle de l'onglet « Prompts et PR »).
10. Lancer `npm install && npm run build` pour vérifier que le site compile, puis `node scripts/check-mobile-safari.cjs <id>` (règle « Barre du bas de Safari ») (avant chaque PR, test ou publication). Ne jamais committer `package-lock.json` (annuler avec `git checkout package-lock.json`).
11. Mettre à jour `backlog.md` : passer le jeu en `publié (PR #n)`, puis ajouter 2 ou 3 nouveaux candidats vérifiés (licence + intérêt) en fin de liste, avec la description du jeu d'origine, en gardant l'alternance 2D / 3D.
12. Description de chaque PR en français : nom du jeu, ce qui a été transformé, résultats des tests, identifiant choisi, prompts d'image (Gemini, sans texte dans l'image : miniature 1:1 1024x1024 et image de blog 16:9 1376x768) et prompt de logo du jeu (voir ci-dessous).

**Onglet « Prompts et PR » (admin, ex-« À côté »)** : il affiche, pour les seuls jeux en test, le lien de la PR et les à-côtés du jeu, avec un bouton « Copier ». Ils sont stockés dans l'entrée du jeu dans `src/data/testGames.js` : `pr: <n>` et `extras: [{ label, text }]`, dans cet ordre : prompt miniature 1:1, prompt image de blog 16:9, prompt logo du jeu. Tout nouvel à-côté demandé par Laurent s'ajoute au même tableau. À la publication, l'entrée est retirée de `testGames.js` : rien d'autre à nettoyer.

**Prompt de logo** : un logo-titre (wordmark) par jeu, en anglais pour Gemini, carré 1:1 1024x1024, fond noir uni, nom du jeu écrit exactement (seul texte autorisé), lettrage lié à la mécanique du jeu. **Palette propre au jeu**, différente des logos des autres jeux en test et des derniers jeux publiés (pas systématiquement cyan et magenta) : la nommer explicitement dans le prompt (ex. « acid lime green and hot orange »).

La tâche quotidienne ne produit que des PR de test.

**Notification obligatoire** : chaque exécution de la tâche quotidienne se termine par une notification à Laurent (outil `PushNotification`, qui part sur son téléphone et par e-mail), qu'elle ait réussi, qu'elle soit bloquée par la limite d'attente ou qu'elle ait échoué : nom du jeu, ce qu'il fait, lien de la PR et état du déploiement, ou bien la raison de l'arrêt. Laurent ne doit jamais se demander si la tâche a tourné.

**Réserve visible dans l'admin** : l'onglet « Prochains jeux » (ex-« Réserve ») de la page admin lit directement `backlog.md`. Chaque ligne du tableau principal doit donc garder ses 7 colonnes (`#`, source, licence, catégorie, le jeu d'origine en bref, piste de transformation, statut), avec une description courte en français du jeu d'origine.

**Jeux 3D** : la réserve intercale des jeux 3D avec personnage (Three.js, comme `city-runner`) entre les jeux 2D, environ un sur deux. Personnages, ennemis et décors viennent en priorité des bibliothèques libres (voir « Assets libres »), sinon sont modélisés dans le code (formes Three.js, matériaux, animations procédurales) ; jamais de modèle, texture ou son du jeu source. Pour ces jeux, tester aussi la fluidité sur iPhone (pas de chute sous 30 images par seconde) et garder les contrôles tactiles lisibles et confortables pour le pouce (stick virtuel et autant de boutons que le jeu le justifie, disposés en arc autour du bouton principal, avec recharge visible). Si un jeu est encore en test sans validation, elle prépare quand même le suivant, dans la limite de 5 jeux en attente.

**Limite d'attente :** compter les jeux au statut `en test` dans `backlog.md`. S'il y en a 5 ou plus, la tâche ne crée aucun jeu : elle termine par un message court à Laurent listant les jeux qui attendent son test dans l'admin. La production reprend automatiquement dès qu'un jeu est validé (ou abandonné) et que le compteur repasse sous 5. Rien n'est jamais perdu : le backlog garde l'ordre et l'état de chaque jeu.

**Feu vert de Laurent (prioritaire sur la limite d'attente)** : avant chaque exécution de la tâche « RageQuit : un jeu par jour » (8h50, heure de Paris), Laurent peut donner sa consigne pour cette exécution, la veille au soir ou le matin même.
- Exemples de phrases : « OK pour ajouter un jeu dans la prochaine routine un jeu par jour », « vas-y, code demain », « ne code pas demain », « pas de jeu demain ».
- **Enregistrement** : le Claude qui reçoit ce message (dans n'importe quelle conversation) l'inscrit dans `routines/feu-vert.md` par une petite PR qui ne touche qu'à ce fichier, fusionnée aussitôt. La ligne indique la date d'exécution concernée (le jour même si le message arrive avant 8h50, sinon le lendemain), la décision (`code` ou `pas de jeu`) et la phrase de Laurent. Une nouvelle consigne pour la même date remplace la précédente. Claude confirme à Laurent la date retenue. **Si cette conversation n'a pas accès au dépôt GitHub**, Claude inscrit la consigne dans la mémoire Claude de Laurent, fichier `/areas/ragequit-arcade.md`, sur une ligne qui commence par « Feu vert » ou « Pas de jeu », avec la date d'exécution au format AAAA-MM-JJ et la phrase de Laurent (ex. « Feu vert donné le 2026-11-23 : « Tu peux coder le jeu aujourd'hui » »), et dit à Laurent que la tâche la lira là.
- **Lecture par la tâche** (au début de chaque exécution), dans **deux sources** : `routines/feu-vert.md` **et** la mémoire Claude de Laurent (`mcp__memory__memory_read` sur `/areas/ragequit-arcade.md`, lignes « Feu vert » / « Pas de jeu » / « ne code pas » datées du jour, heure de Paris). Une consigne trouvée dans l'une ou l'autre compte ; si les deux se contredisent pour la même date, la plus récente l'emporte. Si la mémoire est inaccessible, s'en tenir au fichier et le signaler dans la notification. La décision et sa source sont toujours écrites dans la notification :
  - consigne `code` pour la date du jour : produire un jeu **même si 5 jeux ou plus sont déjà en test** (un 6e, 7e... jeu est accepté) ;
  - consigne `pas de jeu` pour la date du jour : ne créer aucun jeu, même sous la limite, et le dire dans la notification ;
  - aucune consigne pour la date du jour (oubli, vacances, déplacement) : la limite d'attente de 5 jeux s'applique normalement.
- Une consigne ne vaut que pour une exécution : après usage, la tâche passe la ligne en `utilisée` (dans sa PR de test, ou dans une petite PR dédiée si elle ne crée pas de jeu) ; une consigne lue dans la mémoire est recopiée dans `routines/feu-vert.md` avec l'état `utilisée` (source : mémoire). Les consignes dont la date est passée sont ignorées.

## Transformation obligatoire

On ne republie jamais un jeu tel quel. La source sert de référence de gameplay ; le code est entièrement réécrit. Pour chaque jeu, être force de proposition et appliquer au minimum :
- un nouveau nom et une identité visuelle propre à RageQuit (néon, agressif, lisible sur mobile) ;
- au moins deux mécaniques nouvelles (modes de jeu, power-ups, difficulté progressive, objectifs, défi entre amis par lien, mode Hard avec son leaderboard, run quotidien...) ;
- des contrôles pensés mobile d'abord (plus de 85 % du trafic) ;
- le leaderboard et la pub revive selon le protocole ci-dessous.

Réécrire le code (plutôt que retoucher celui de l'auteur) garantit que le fichier final ne contient aucune portion du code d'origine. C'est ce qui permet d'appliquer la règle 2 (aucun crédit) sans enfreindre la licence de la source, et de rester cohérent avec le blog du site qui affirme que les jeux sont créés par RageQuit. Les images, sons et polices du jeu d'origine ne sont jamais réutilisés. À la place : assets libres (voir « Assets libres ») et éléments générés en code (canvas, formes, Web Audio).

## Assets libres (bibliothèques gratuites)

Laurent veut des jeux beaux, et l'automatisation avant tout. Utiliser des assets gratuits est encouragé, à chaque jeu, dès qu'ils rendent le jeu plus beau qu'un rendu en code : en général un personnage principal animé, 4 à 5 ennemis, un boss, quelques objets (projectiles, power-ups, pièces) et les sons.

**Licence : toute licence qui autorise l'usage commercial et la modification** (décision de Laurent du 2026-11-22).
- Acceptées : CC0 / domaine public (à préférer : aucun crédit à afficher), CC-BY 3.0 / 4.0, MIT, Apache-2.0, BSD, Zlib, OFL (polices), et les sorties de modèles d'IA dont la fiche autorise l'usage commercial (FLUX.1-schnell Apache-2.0, TRELLIS MIT...).
- Refusées : toute licence « non commercial » (NC), « pas de modification » (ND, incompatible avec les recolorations), « partage à l'identique » (SA), les assets sans licence claire, les conditions de stores ou de services qui interdisent la redistribution web ou l'usage commercial (vérifier en particulier les offres gratuites des générateurs 3D type Tripo), et les modèles d'exemple de Three.js dont la licence n'est pas explicite dans le dépôt.
- Vérifier la licence dans le fichier `LICENSE`/`README` du pack ou sur la fiche du modèle elle-même, pas seulement sur une page tierce.
- **Panneau « Credits »** : dès qu'un jeu contient au moins un élément dont la licence exige une attribution (CC-BY, MIT, OFL...), il affiche un bouton « Credits » dans son menu titre ou sa pause (jamais pendant l'action), qui ouvre une liste : élément, auteur, licence, lien vers la licence. C'est la seule mention d'auteur autorisée dans un jeu (exception à la règle 2 « Suppression des crédits »). Un jeu 100 % CC0 n'a pas ce bouton.

**Sources joignables par la tâche automatique** (dépôts GitHub, clonés hors du repo) :
- Kenney : dépôts `KenneyNL/*` (starter kits avec modèles `.glb`, sprites et sons, assets déclarés CC0 dans le README).
- Quaternius : ports sous licence CC0-1.0 (ex. `Malcolmnixon/Quaternius-*`), personnages et monstres animés.
- Tout autre dépôt GitHub dont le pack est explicitement CC0 / domaine public (chercher avec `gh api search/repositories`).
Les sites kenney.nl, quaternius.com, poly.pizza, opengameart.org et itch.io ne sont pas joignables depuis le bac à sable : ne pas insister, passer par GitHub.

**Intégration**
- Fichiers dans `public/games/<id>/` (sous-dossiers `models/`, `sprites/`, `audio/`), chargés en relatif depuis `public/games/<id>.html`.
- Optimisation obligatoire avant commit : modèles avec `npx @gltf-transform/cli` (textures WebP 512 px max, `simplify` vers 3 000 à 10 000 triangles par personnage, `prune`, `dedup`), sprites en WebP ou PNG compressé, sons en `.ogg` ou `.mp3` courts. **Budget : 5 Mo maximum par jeu**, 8 Mo pour un jeu 3D riche.
- Recolorer, re-teinter ou retexturer pour l'identité néon du jeu (matériaux émissifs, palette du jeu) : les assets ne doivent pas avoir l'air d'un pack générique.
- Écran de chargement soigné avec barre de progression ; le jeu reste jouable si un asset ne charge pas (repli sur une forme générée en code).
- Aucun nom d'auteur ni de pack dans le jeu ni sur le site, sauf dans le panneau « Credits » quand la licence l'exige (voir ci-dessus).

**Traçabilité (preuve de licence)** : chaque asset utilisé est noté dans `ASSETS-LICENCES.md` à la racine du dépôt (jamais dans `public/`) : jeu, fichier, pack d'origine, URL du dépôt, licence, date. La PR liste aussi ces assets.

## Ressources gratuites pour les graphismes (rotation)

Laurent veut un meilleur rendu 3D et 2D **sans rien payer**. La tâche quotidienne et les retouches de jeux **utilisent ces sources seulement si elles rendent le jeu plus beau** (sinon rendu en code ou assets déjà présents) ; Laurent vérifie ensuite dans l'admin. Essayer dans cet ordre, et passer à la suivante dès qu'une source est injoignable, non connectée ou que son quota gratuit est épuisé, sans jamais bloquer la tâche :
1. **Bibliothèques CC0 sur GitHub** (Kenney, Quaternius..., voir « Assets libres ») : personnages animés, ennemis, objets, sons.
2. **Poly Haven** (CC0, accès vérifié le 2026-11-14) : textures PBR (couleur, normale, rugosité), HDRI d'éclairage et modèles. Liste : `https://api.polyhaven.com/assets?t=textures` (ou `hdris`, `models`), fichiers : `https://api.polyhaven.com/files/<id>` puis téléchargement sur `dl.polyhaven.org`. Toujours prendre la résolution `1k` (jamais plus), convertir en WebP ou JPG (qualité 80), recolorer/teinter pour l'identité néon du jeu. HDRI : version `1k`, convertie en image équirectangulaire légère (ou `PMREMGenerator`) pour l'éclairage et les reflets, jamais affichée telle quelle en fond si elle casse l'ambiance.
3. **ambientCG** (CC0) : matériaux PBR. L'API (`ambientcg.com/api/v2/full_json`) répond, mais les fichiers sont servis par `acg-download.struffelproductions.com` : utilisable seulement si ce domaine est aussi autorisé, sinon passer à la source suivante. Version `1K-JPG` uniquement.
4. **Connecteur Hugging Face** (compte gratuit, quota GPU quotidien gratuit), s'il est connecté : images avec FLUX.1-schnell (Apache-2.0 : textures, fonds, sprites, miniatures, images de blog), modèles 3D depuis une image avec TRELLIS (MIT). N'utiliser que des modèles dont la fiche indique une licence qui permet l'usage commercial (Apache-2.0, MIT, CC0, CC-BY avec panneau « Credits ») ; écarter les licences « non commercial », CC-BY-NC, OpenRAIL restrictives et les modèles sans licence claire.
5. **Rendu en code** (shaders, canvas, géométrie Three.js), toujours disponible.

Bon usage : les textures servent surtout aux sols, murs, tours, rochers et décors proches (jeux 3D) et aux fonds ou matières des briques et plateaux (jeux 2D) ; garder le néon pour les bords, les dangers et le héros. Budget de poids et fluidité inchangés (5 Mo par jeu, 8 Mo pour un jeu 3D riche, jamais sous 30 images par seconde) : préférer une texture répétée à une grande image. Avant/après en captures Playwright dans la PR.

Interdits : payer, saisir un moyen de paiement, démarrer un essai qui se convertit en abonnement, créer plusieurs comptes pour cumuler des crédits gratuits. Chaque fichier obtenu ou généré est noté dans `ASSETS-LICENCES.md` (jeu, fichier, source ou modèle, licence, prompt s'il y en a un, date) et listé dans la PR, qui indique aussi quelles sources étaient indisponibles ou épuisées. Les règles « Assets libres » (optimisation, recoloration, crédits uniquement dans le panneau « Credits » quand la licence l'exige) s'appliquent aussi à ces fichiers.

## Finition visuelle (obligatoire)

Priorité de Laurent : des jeux beaux, au niveau de ce qui tourne sur les réseaux. Un jeu qui marche mais qui a l'air d'un prototype n'est pas terminé. Chaque nouveau jeu applique **toute** cette liste, et la PR coche chaque point.

**1. Effets visuels**
- Jeux Three.js : post-traitement via les addons de la même version figée que `three` (`EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass`), bloom réglé pour que seuls les néons brillent (seuil élevé), tone mapping ACES, `outputColorSpace` sRGB, brouillard coloré, lumière principale + lumière d'ambiance teintée + au moins une lumière d'accent colorée, ombres douces sur les éléments proches.
- Jeux 2D (canvas) : halo néon (`shadowBlur` ou rendu sur un canvas hors écran puis composition `lighter`), fond animé jamais uni (dégradé qui respire, grille ou parallaxe sur 2 à 3 plans, étoiles ou poussières), vignettage léger, scanlines ou grain très discrets si cela sert l'identité.
- Shaders bienvenus pour les fonds (WebGL ou Three.js) tant que la fluidité tient.

**2. Sensations de jeu (game feel)**
- Particules sur chaque événement important : impact, destruction, ramassage, combo, mort (pool d'objets réutilisés, pas de création à chaque image).
- Tremblement d'écran court et proportionné, ralenti (hit-stop de 40 à 120 ms) sur les gros impacts, flash bref à l'écran.
- Retour visuel sur chaque action du joueur : écrasement/étirement (squash and stretch), rebond des boutons, traînées derrière les objets rapides, chiffres de score flottants.
- Animation d'entrée et de sortie des éléments (easing, jamais d'apparition sèche), compteur de score qui défile au lieu de sauter.

**3. Finitions**
- Palette propre au jeu (3 à 5 couleurs nommées en variables CSS/JS), dégradés et éclairage soignés, contraste lisible au soleil sur mobile.
- Transitions entre écrans (titre, jeu, game over, pub) : fondu, glissement ou balayage de 200 à 400 ms.
- HUD : typographie système soignée (pile `system-ui`, graisses 800/900, chiffres `font-variant-numeric: tabular-nums`, léger halo), hiérarchie claire, icônes dessinées en SVG ou canvas.
- Écran titre qui donne envie : logo-titre animé, fond vivant, bouton jouer qui pulse.
- Écran titre épuré : aucun texte de description du mode au-dessus du bouton jouer (au plus une phrase d'accroche courte). Le menu (choix du mode, bouton jouer, texte d'aide) est calé tout en bas du jeu : c'est la page du site qui place l'iframe au-dessus de la barre du navigateur, donc aucune marge pour la barre Safari n'est nécessaire dans le jeu, à condition que le contrôle « Barre du bas de Safari » ci-dessous passe. Marge basse d'environ 1,5 % de la hauteur en plus du padding de l'overlay (`padding-bottom: calc(2px + 1.5dvh)`, avec `1.5vh` avant en repli), en portrait comme en paysage (décision de Laurent du 2026-11-22, capture iPhone à l'appui). Le décor animé du titre (personnage, plateau, scène) est agrandi pour remplir tout l'espace libre entre le logo et le menu.
- Écran de game over avec résumé animé (score, record, meilleur combo) et rejouer en un tap.

**4. Performance (non négociable)**
- 60 images par seconde visées, jamais sous 30 sur iPhone (mesurer avec Playwright en profil mobile).
- `devicePixelRatio` plafonné à 2, qualité réduite automatiquement (bloom en demi-résolution, moins de particules) si la fréquence chute.
- Respecter `prefers-reduced-motion` : tremblements et flashs atténués.

**5. Contrôle qualité**
- Captures Playwright iPhone 390x844 de 3 moments (titre, action intense, game over) jointes à la PR.
- Vérifier sur les captures : rien de terne ou d'uni, rien de coupé, le coin haut-gauche libre.

## Prompt de retravail d'un jeu (référence)

1. FORMAT DE SORTIE
- Un seul fichier .html autonome : tout le CSS dans une balise `<style>`, tout le JavaScript dans une balise `<script>`. Aucune dépendance externe, aucun build. Seul import de fichiers locaux autorisé : les assets libres du jeu dans `public/games/<id>/` (chemins relatifs `./<id>/...`).
- Exception autorisée : les jeux 3D peuvent charger Three.js (et ses addons) via une importmap depuis unpkg ou jsDelivr, version figée (ex. `three@0.160.0`), comme `city-runner`. Aucune autre bibliothèque externe.

2. SUPPRESSION DES CRÉDITS
- Aucune référence à un auteur, un pseudo, un créateur, une entreprise, un studio ou une source (CodePen, GitHub, etc.) : ni commentaire de crédit, ni `<meta author>`, ni texte visible, ni lien, ni watermark. Le fichier ne contient aucune attribution, à une seule exception : le panneau « Credits » des assets dont la licence exige une attribution (voir « Assets libres »). Le code du jeu source, lui, n'est jamais crédité puisqu'il est entièrement réécrit.

3. AFFICHAGE MOBILE
- Viewport : `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />`
- Dans `:root` : `--safe-top: env(safe-area-inset-top, 0px); --safe-bottom: env(safe-area-inset-bottom, 0px); --safe-left: env(safe-area-inset-left, 0px); --safe-right: env(safe-area-inset-right, 0px);`
- Hauteur plein écran : `100vh` puis `100dvh` juste après. Jamais `100vh` seul.
- Aucun décalage en pixels codé en dur pour la barre d'URL ou la barre home : `bottom: calc(VALEUR + var(--safe-bottom))`, idem pour les autres bords.
- **Coin haut-gauche réservé** : sur mobile, le site superpose au jeu un bouton retour (carré de 32 px, flèche discrète) en haut à gauche, à 10 px des bords + safe area. Ne jamais y placer de score, de bouton ou d'info utile. Dans toute la bande haute (environ 56 px), le HUD commence au minimum à `left: calc(56px + var(--safe-left))`. Placer le score de préférence **au centre en haut**, les infos secondaires et boutons (son, pause) à droite. Vérifier sur la capture iPhone que rien d'important n'est dans le carré haut-gauche de 56 x 56 px.
- Overlays et modales : padding incluant `var(--safe-top)` et `var(--safe-bottom)`, panneau interne `max-height: 100%` (jamais `90vh` ni `100vh`) et `overflow-y: auto`. Boutons de fermeture toujours visibles sur iPhone 15/16/17 Pro, Safari et Chrome.
- `html, body { overflow: hidden; overscroll-behavior: none; }` et, pour les jeux canvas, `touch-action: none` sur le canvas et le body.
- Aucun appui long du navigateur pendant le jeu (bulle « Copier / Partager… », loupe, menu) : `html, body { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }` et `contextmenu` annulé. Le site fait de même autour de l'iframe (classe `rq-playing` posée par `MobileGamePage`) : ne pas retirer.
- HUD mobile : une seule bande haute compacte (score au centre, nuit / chrono dessous, cœurs et boutons à droite sur leur propre ligne, jamais par-dessus un autre texte) ; au-delà de 3 cœurs, un cœur et un compteur (« x5 »). Pas de décor HTML (lune, étoiles) qui fasse doublon avec la scène pendant la partie. Les ressources utiles au joueur (jauge de super-attaque, pouvoirs actifs avec leur durée) sont visibles dans le HUD, pas seulement sur un bouton.

- **Barre du bas de Safari (contrôle obligatoire, décision de Laurent du 2026-12-19)** : sur iPhone, la barre d'adresse et de boutons cache environ 85 px en bas de page. Rien ne doit passer dessous : menu, boutons, pouvoirs, bouton BACK, textes.
  - Avant **chaque PR qui ajoute, publie ou retouche un jeu**, et avant toute modification de la page de jeu mobile : `npm run build && node scripts/check-mobile-safari.cjs <id>` (ajouter `--test` pour un jeu encore en test). Le script ouvre la vraie page du site sur iPhone 11, 15 Pro et SE avec la barre affichée. **Un `ECHEC` interdit la fusion.** Le résultat est recopié dans la PR.
  - Le script contrôle l'écran titre. Regarder aussi, à 414x714 (iPhone 11 barre affichée) et 375x548 (iPhone SE), des captures de la partie, de **chaque menu** (boutique, hangar, recherches) et du game over : tout visible, ou défilement net dans le panneau.
  - Tester le jeu seul ou dans l'onglet admin ne suffit pas : le défaut venait de la page du site (`min-height: 100vh` hérité par `.mgp--playing`). Ne jamais remettre de `min-height` en `vh` sur ce conteneur : sa hauteur vient de `src/lib/visibleViewport.js`.

4. NETTOYAGE
- Aucune règle CSS en double ou contradictoire, accolades équilibrées, HTML valide.

5. LOGIQUE / QUALITÉ
- Code propre et structuré. Le gameplay est transformé selon la section « Transformation obligatoire ».

6. RÉSULTAT ATTENDU
- Affichage parfait sur desktop et mobile : aucune zone basse masquée, aucun bouton coupé, dans l'orientation prévue par le jeu.

7. SCORE, PUB ET ANALYTICS (protocole obligatoire)
Le jeu tourne dans une iframe et ne parle au site que par `postMessage`. Le site écoute : tout type finissant par `_SCORE` alimente le leaderboard, `RH_TRACK` alimente l'analytics.
- Identifiant : constante en minuscules-avec-tirets dérivée du nom (ex. `voidfall`), identique à l'`id` dans `games.js`.
- Score, au game over définitif (après l'éventuel continue par pub), à chaque endroit où le run se termine réellement :
```js
try { window.parent && window.parent.postMessage({
  type: 'NOMDUJEU_SCORE',      // majuscules, finit par _SCORE
  game: 'nom-du-jeu',          // champ game (pas game_id)
  mode: 'classic',             // ou le mode réel
  score: score,                // entier
  scoreLabel: score.toLocaleString('en-US') + ' unité'
}, '*'); } catch (e) {}
```
  Classement où le plus petit gagne (speedrun) : `score = -tempsEnSecondes`, vrai temps dans `scoreLabel`.
- Pubs récompensées : toujours au choix du joueur, jamais imposées. Placements à adapter à chaque jeu (voir « Bon sens avant les règles ») :
  - **revive** (standard de tous les jeux) : au game over, une fois par partie, bouton « regarder une pub pour continuer » ; la récompense est adaptée au jeu (reprendre sur place, recommencer la vague en cours, temps en plus...) ;
  - **accélération** (jeux à progression) : réduire ou terminer un minuteur de recherche ou d'amélioration, avec un plafond quotidien raisonnable ; `context: 'research'` ;
  - tout autre placement logique pour le jeu (doubler un gain de fin de partie, coffre...) avec son propre `context` explicite.
  La vraie pub est affichée par le site (régie AdinPlay, `src/lib/ads.js`), pas par le jeu. Le jeu la demande puis attend la réponse :
  - jeu → site : `RH_AD_REQUEST { game, context, id }` (`id` unique par demande) ;
  - site → jeu : `RH_AD_STATUS { game, id, status: 'received' }` tout de suite, puis `RH_AD_RESULT { game, id, context, status }` ;
  - `status` : `completed` (récompense), `skipped` (pas de récompense, retour au choix), `unavailable` (aucune pub disponible : récompense quand même), `simulate` (régie pas encore active : le jeu joue son overlay simulé de 5 s, label « Advertisement » + compte à rebours, puis récompense) ;
  - sans aucune réponse du site sous 1,5 s (jeu ouvert seul, hors iframe), le jeu joue lui-même l'overlay simulé. Après `received`, garde-fou de 120 s puis `unavailable`.
  Le jeu n'accepte ces réponses que si `event.source === window.parent` et si `id` correspond. Implémentation de référence : fonctions `requestAd` / `simulateAd` de `public/games/brickfury.html`.
  Au moment exact où la récompense est accordée (quel que soit le statut qui la donne) :
```js
try { window.parent && window.parent.postMessage({
  type: 'RH_TRACK',
  event: 'ad_rewarded_complete',
  game_id: 'nom-du-jeu',       // ici game_id (pas game)
  props: { context: 'revive' }  // ou 'research', etc.
}, '*'); } catch (e) {}
```
- Aucun SDK publicitaire dans le jeu : seul le site charge la régie, après le consentement cookies.

8. CONNEXION ET SAUVEGARDE EN LIGNE (jeux à progression)
Le site fournit un pont générique (`src/lib/gameBridge.js`, branché sur la page de jeu desktop et mobile et sur l'onglet admin « Jeux à tester »). Un jeu à progression l'utilise au lieu de messages spécifiques :
- `RH_AUTH_REQUEST { game }` → le site répond `RH_AUTH { signedIn, username }` (et le renvoie à chaque connexion ou déconnexion).
- `RH_LOGIN_REQUEST { game }` → le site ouvre la connexion Google et revient sur la page du jeu.
- `RH_SAVE_LOAD { game }` → `RH_SAVE_STATE { game, state, progress, updatedAt }` (`state: null` si rien en ligne ou joueur non connecté).
- `RH_SAVE { game, state, progress }` → `RH_SAVE_ACK { game, ok, reason }`. `progress` est un entier qui ne fait que croître (XP totale par exemple) : le site n'écrase jamais une sauvegarde en ligne plus avancée et renvoie alors `RH_SAVE_STATE`.
- `RH_RANK_REQUEST { game, modes: [mode, ...] }` (20 modes max) → `RH_RANK { game, ranks: { mode: rang | null } }` : rang du joueur connecté au classement public de chaque mode (même calcul que le leaderboard du site), `null` s'il n'est pas classé ou pas connecté. Sert par exemple à n'afficher une médaille que si le joueur est vraiment 1er, 2e ou 3e (décision de Laurent du 2026-12-01). Le jeu redemande après l'envoi d'un score (2 à 3 s plus tard, le temps que le site l'enregistre) et au retour au menu.
- Stockage : table `game_saves` (une ligne par joueur et par jeu, `total_ore` = progress). Le jeu garde toujours une copie locale (`localStorage`) et adopte la plus avancée des deux.
- Le jeu n'accepte ces réponses que si `event.source === window.parent`. Un joueur non connecté peut jouer, mais le jeu lui dit clairement qu'il doit se connecter pour retrouver sa progression sur tous ses appareils (bandeau + bouton qui envoie `RH_LOGIN_REQUEST`).

9. NE RIEN INVENTER D'AUTRE
- Aucun autre type de message que ceux décrits ici, aucun autre appel réseau depuis le jeu, aucun tracker tiers dans le jeu.

## Routines quotidiennes

En plus de la tâche « un jeu par jour », deux routines tournent chaque jour (heure de Paris). Chacune lit ce fichier puis son propre fichier d'instructions, qui fait foi pour elle :
- **Vers 10h, propositions d'amélioration de jeux** : `routines/propositions-ameliorations.md` (registre dans `routines/propositions-ameliorations-suivi.md`, historique dans `routines/historique-ameliorations.md`). Décision de Laurent du 2026-11-26 : la routine ne modifie plus un jeu d'elle-même. Chaque jour, elle applique d'abord les propositions que Laurent a validées (un jeu par exécution), puis étudie 2 jeux (un en test, un en ligne, de préférence ancien) et envoie à Laurent une série de propositions numérotées (design d'abord : rendu en code à la place des images, assets CC0, Poly Haven, Hugging Face, Three.js ; puis gameplay). Laurent répond « Améliorations OK : DZ-1, QS-2 », « Améliorations non : DZ-2 » ou « Ne touche pas à <jeu> », dans n'importe quelle conversation.
- **Vers midi, audit du site** : `routines/audit-site.md` (mémoire dans `routines/audit-site-suivi.md`). Balayage du site en ligne, captures sur plusieurs appareils et rapport des 10 points à améliorer. Cette routine ne modifie jamais le site : Laurent choisit ensuite les points à lancer.

- **Lundi et vendredi vers 13h20, articles de blog de fond** (décision de Laurent du 2026-12-17) : `routines/articles-blog.md` (registre dans `routines/articles-blog-suivi.md`, brouillons dans `routines/articles/`). La routine écrit un article utile à n'importe quel lecteur et envoie à Laurent le texte français et un prompt d'image 16:9. Rien n'est publié sans son message **« article OK »**. Le Claude qui reçoit ce message, dans n'importe quelle conversation, suit la partie « Publication » de ce fichier (14 langues, relecture poussée de chaque traduction, fusion immédiate).
- La routine « contrôle Vercel et Supabase du soir » est en pause depuis le 2026-12-17, à la demande de Laurent.

Le site est l'œuvre d'un développeur indépendant seul, Laurent : ne jamais écrire « équipe », « team » ou « studio » pour le décrire dans un texte du site.

### Consignes pour les routines d'amélioration et d'audit (décision de Laurent du 2026-11-25)

- **Par défaut, les deux routines tournent chaque jour.** Si Laurent ne dit rien, rien ne change.
- Laurent peut dire, dans n'importe quelle conversation, de ne pas faire l'une ou l'autre (« ne fais pas l'amélioration demain », « pas d'audit aujourd'hui »...). Cette consigne vaut pour la **prochaine exécution** de la routine nommée : le jour même si le message arrive avant l'heure de la routine (amélioration 9h48, audit 11h35, heure de Paris), sinon le lendemain. Chaque nouvelle consigne fonctionne de la même façon. Pour plusieurs jours, Laurent le précise : une ligne par date.
- **Enregistrement** : le Claude qui reçoit la consigne l'inscrit dans `routines/consignes-routines.md` (routine, date d'exécution, décision `pas aujourd'hui` ou `à faire`, phrase de Laurent) par une petite PR qui ne touche qu'à ce fichier, fusionnée aussitôt, et confirme à Laurent la date retenue. Sans accès au dépôt : ligne dans la mémoire Claude de Laurent (`/areas/ragequit-arcade.md`) commençant par « Pas d'amélioration » ou « Pas d'audit » (ou « Amélioration OK » / « Audit OK »), avec la date d'exécution AAAA-MM-JJ et la phrase de Laurent.
- **Lecture par la routine** (tout au début, avant tout travail) : `routines/consignes-routines.md` **et** la mémoire Claude (`mcp__memory__memory_read` sur `/areas/ragequit-arcade.md`), lignes datées du jour (heure de Paris) pour cette routine. Si les deux se contredisent, la plus récente l'emporte ; si la mémoire est inaccessible, s'en tenir au fichier et le signaler.
  - `pas aujourd'hui` : ne rien faire d'autre (aucun jeu modifié, aucun rapport), passer la ligne en `utilisée` (consigne lue dans la mémoire : recopiée avec la source « mémoire ») dans une petite PR qui ne touche qu'à `routines/consignes-routines.md`, fusionnée, puis notification courte à Laurent : routine sautée, sa phrase, et la reprise normale à la prochaine exécution.
  - `à faire` ou aucune consigne : exécution normale ; une ligne `à faire` est passée en `utilisée` dans la PR de la routine (pour l'audit, la PR de `routines/audit-site-suivi.md` peut aussi toucher ce fichier).
  - La notification dit toujours la consigne retenue et sa source (fichier, mémoire ou aucune).

## Idées de jeux de Laurent (décision du 2026-11-26)

À tout moment (journée, nuit, entre deux routines), Laurent peut proposer un jeu que lui ou ses amis aiment, avec la phrase **« Idée de jeu : <nom du jeu> »** (une précision facultative après : plateforme, ce qui lui plaît, un lien).
- Le Claude qui reçoit la phrase cherche le jeu (GitHub et Gitee avec `gh api search/repositories`, web français, américain ou autre) : ce qu'est le jeu, ses mécaniques, et une base de code dont la licence est acceptée (voir « Choix des sources » ci-dessous).
  - Base de code trouvée : ligne normale dans la réserve (source, licence vérifiée, catégorie, jeu d'origine en bref, piste de transformation).
  - Aucun code libre (jeu commercial, mobile, sans licence) : on ne reprend que l'idée de gameplay, jamais le nom, les images, les sons, les personnages ni le code ; ligne « Idée de Laurent (inspiré de <jeu>), aucune source », licence « Création RageQuit », comme RAGE TAP. Écarter un jeu dont la mécanique même est protégée ou une marque défendue (cas Tetris), et le dire à Laurent.
- La ligne va **à la fin de la réserve**, à la suite des jeux `à faire` (statut `à faire`), avec la mention « idée de Laurent » dans la piste de transformation. Petite PR qui ne touche qu'à `backlog.md`, fusionnée aussitôt. Claude répond à Laurent en 3 lignes : ce qu'il a trouvé (source, licence), la piste RageQuit proposée, la position dans la file (« n-ième jeu à faire »).
- Sans accès au dépôt : ligne dans la mémoire Claude de Laurent (`/areas/ragequit-arcade.md`) commençant par « Idée de jeu », datée, avec ce qui a été trouvé ; la tâche « un jeu par jour » la reporte dans la réserve à sa prochaine exécution (étape 1 du pipeline).
- La tâche « un jeu par jour » ne change pas : elle prend toujours le premier jeu `à faire`, et les idées de Laurent arrivent dans l'ordre de la file.

## Choix des sources (backlog)

- Licences acceptées pour les jeux de référence : MIT, BSD, ISC, Apache-2.0, Unlicense, CC0, GPL (le code étant réécrit, seule la mécanique est reprise).
- Écarter : dépôts sans licence, licences « non commercial » (CC BY-NC...), jeux trop proches d'un jeu déjà en ligne sur RageQuit, jeux impossibles à rendre jouables sur mobile.
- Sources : GitHub (liste leereilly/games, topics html5-game, js13kgames), Gitee (recherche `html5小游戏`).
