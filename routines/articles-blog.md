# Routine « Articles de blog » (lundi et vendredi, vers 13h20, heure de Paris)

Décisions de Laurent du 2026-12-17. Ce fichier fait foi pour la routine et pour la publication des articles. Les règles générales de `CLAUDE.md` s'appliquent.

## But

Un blog qui **apprend quelque chose**, même à un lecteur qui ne jouera jamais sur le site. 29 articles sur 35 étaient des guides de nos propres jeux, et AdSense a refusé le site pour « contenu à faible valeur informative ». Nos jeux servent d'exemple, jamais de sujet. La question à se poser avant d'écrire : « un inconnu qui tape cette question dans Google repart-il avec une réponse complète ? »

## Rubriques

| Jour | `category` | Contenu | Exemples |
|---|---|---|---|
| Lundi | `learn` (Apprendre et créer) | créer, choisir, régler, comprendre un outil | trouver des graphismes et des sons gratuits, comprendre les licences, rendre un jeu jouable au pouce, régler la difficulté |
| Vendredi | `culture` (Culture jeu vidéo) | comprendre, mieux jouer, histoire, sélections, actualité | pourquoi les jeux idle accrochent, améliorer ses réflexes, histoire du casse-briques, jeux de poursuite après GTA 6 |

- Varier la **typologie** d'un article à l'autre : tutoriel pas à pas, comparatif avec tableau, explication scientifique, histoire, sélection argumentée, analyse de design, coulisses, réponse à une question. Jamais deux fois la même typologie de suite.
- Un sujet d'actualité (GTA 6, sorties, The Game Awards...) au plus une fois par mois, avec un angle durable : les gros sites tiennent déjà l'actualité brute.
- Premier article (exception au tableau, vendredi 2026-12-18) : « Où trouver des graphismes et des sons gratuits pour créer son jeu » (`learn`).
- Trafic au 2026-12-17 (7 jours, 84 visiteurs, petit échantillon) : la catégorie Idle est la 2e porte d'entrée. Le sujet idle passe donc tôt dans la liste.

## Déroulé d'une exécution

1. Mettre à jour le dépôt, lire `CLAUDE.md`, ce fichier, `routines/articles-blog-suivi.md`, `src/data/blog.js` (sujets déjà traités) et la mémoire de Laurent (`/areas/ragequit-arcade.md`). Une consigne « pas d'article » qui couvre aujourd'hui (mémoire ou registre) : ne rien écrire, notifier en une phrase.
2. **Validations en attente** : si la mémoire contient un « Article OK » pas encore traité et que l'image est disponible, faire la publication (voir plus bas) avant tout nouvel article.
3. **Limite** : si 3 brouillons attendent une réponse, ne pas en écrire un autre ; rappeler la liste à Laurent.
4. Choisir le sujet (liste du registre, ou meilleur sujet trouvé par la recherche) et vérifier sur le web ce que les gens demandent et ce que les articles existants ne disent pas.
5. Faire les recherches. Chaque fait, date ou chiffre est vérifié dans une source ouverte pendant l'exécution ; un fait non vérifié est retiré. Pour une licence, lire la page ou le fichier de licence officiel.
6. Écrire l'article en **français et en anglais** (voir « Écriture »), puis le relire avec les yeux d'un lecteur pressé : couper ce qui n'apprend rien.
7. Enregistrer le brouillon dans `routines/articles/AAAA-MM-JJ-<slug>.md` : slug, rubrique, typologie, jeux cités, titre, extrait, seo, texte français, blocs anglais prêts pour `blogContent.js`, sources, prompt d'image. Ajouter la ligne au registre (statut `à valider`) et 2 ou 3 nouveaux sujets. PR `claude/article-<slug>-brouillon` qui ne touche qu'à `routines/`, fusionnée. **Rien n'apparaît sur le site.**
8. Réponse finale de la session : le texte français complet, puis le prompt d'image dans un bloc de code, puis : « Réponds "article OK" avec l'image 16:9, ou dis-moi ce que tu veux changer. »
9. Notification `PushNotification` obligatoire (balises `routine_summary`), même en cas d'échec : titre, ce que le lecteur apprend en une phrase, rappel que le texte et le prompt sont dans la session et qu'il doit répondre « article OK » avec l'image.

## Écriture

- 900 à 1 600 mots, selon le besoin réel. La réponse principale arrive dès les premières lignes, pas après une introduction générale.
- Structure : extrait, bloc `short` (« En bref », 3 à 5 points concrets), sections `h2` avec des titres précis, étapes `ol` ou tableau `table` quand ça aide, erreurs à éviter, bloc `sources`. Types de blocs et liens `[texte](/game/<id>)` : en-tête de `src/data/blogContent.js`.
- Un exemple réel tiré des jeux du site, et 1 à 3 liens vers un jeu quand ils servent le propos (champ `games` de `blog.js`). Pas d'appel à jouer à chaque paragraphe.
- Laurent est **seul** et parle à la première personne (« je »). Phrases simples et naturelles. Bannir les formules creuses (« à l'ère du numérique », « plongeons dans », « que vous soyez débutant ou expert »), les conclusions qui répètent l'article et les questions rhétoriques en série.
- **Aucune anecdote, émotion, chiffre ou souvenir inventé.** Les faits personnels viennent uniquement de l'historique git, des fichiers du dépôt ou de ce que Laurent a dit sur le site. Ne pas écrire que tout est codé à la main ou sans IA : c'est invérifiable pour le lecteur et trompeur.
- Ne jamais publier : son emploi, sa famille, ses finances, ses autres projets, ses échanges avec les régies, les noms de ses proches ou collègues, les statistiques de trafic du site.
- Une information utile dont il manque la source personnelle (« qu'est-ce qui a été le plus dur ? ») devient une question à Laurent dans la réponse finale, et le texte doit tenir sans la réponse.
- Droit : citer une marque ou un jeu pour en parler est permis, sans logo, capture, illustration officielle ni impression de partenariat. Pas de lien vers des portages, mods ou copies non officiels, ni vers des fuites. Citer ses sources, ne jamais recopier leurs phrases. Pas de conseil juridique affirmé : renvoyer au texte de la licence.

## Image 16:9 et prompt

Un prompt par article, en anglais pour Gemini, dans un bloc de code : « Wide 16:9 illustration, 1376x768 », une scène concrète liée au sujet, cadrage, lumière, palette nommée (différente des deux derniers articles), style, puis « No text, no logos, no recognizable characters, no real people. » Pas de néon par défaut.

## Publication (après « article OK »)

Faite par le Claude qui reçoit le message, dans la session de la routine ou ailleurs.

1. Retrouver le brouillon (registre ; si plusieurs attendent et que Laurent ne précise pas, prendre celui de la session, sinon demander lequel). Appliquer ses changements au français **et** à l'anglais.
2. Image : celle jointe par Laurent, recadrée en 16:9 si besoin, dans `public/blog/<slug>.jpg`, puis `python3 scripts/optimize-images.py`. « Article OK » sans image : la demander, sauf s'il dit de publier sans ; l'article part alors avec une image 16:9 dessinée en code, remplaçable ensuite.
3. Ajouter l'entrée dans `src/data/blog.js` (`slug`, `category`, `games`, `title`, `date` du jour de publication, `author`, `excerpt`, `image`, `seo`) et les blocs dans `src/data/blogContent.js`.
4. Traduire dans **toutes** les langues de `CONTENT_LANGS` (le français validé par Laurent est repris tel quel), dans de nouveaux fichiers `posts-N.js` et `content-N.js` importés dans `posts.js` et `content.js` de chaque langue.
5. **Relecture poussée des traductions** (section suivante).
6. `npm run build` : « [prerender] N/N pages prérendues » et toutes les langues « complètes ». Vérifier la page avec Playwright en 1280x800 et 390x844, en français, en arabe et en japonais. Committer `scripts/sitemap-dates.json`, jamais `package-lock.json`.
7. PR `claude/article-<slug>`, fusion immédiate, déploiement Vercel vérifié, registre en `publié (PR #n)`, brouillon supprimé. Dire à Laurent en quelques lignes ce que la relecture a corrigé.

## Relecture poussée des traductions (obligatoire, demande de Laurent du 2026-12-17)

Personne ne pourra contrôler le coréen, l'arabe ou le polonais après la mise en ligne : la relecture est le seul filet. Celui qui a traduit ne relit jamais son propre texte.

1. **Contrôle mécanique** : `node scripts/check-article-i18n.mjs <slug>`. Zéro `ERREUR` exigé ; chaque `À VOIR` est tranché (un nombre écrit en lettres est normal, un nombre faux ne l'est pas).
2. **Relecture par un agent séparé pour chaque langue**, qui n'a pas vu la traduction se faire. Il travaille dans cet ordre :
   - *Lecture sans l'anglais*, comme un natif : relever chaque phrase qui sonne traduite, maladroite, ambiguë ou dans un registre incohérent.
   - *Comparaison phrase par phrase avec l'anglais* : contresens, oublis, ajouts, négations, conditions, unités, noms de licences et leurs conséquences (une erreur sur « usage commercial autorisé » est grave).
   - *Langue* : grammaire, accords, genres, cas, orthographe, ponctuation et typographie locales, faux amis, expressions calquées.
   - *Titres, extrait et SEO* : naturels et réellement recherchés dans la langue, pas mot à mot ; `metaDescription` de 160 caractères environ.
   Il rend une liste : emplacement, texte actuel, correction, raison, gravité (grave / gênant / finition).
3. **Correction** : appliquer les corrections justifiées. Une correction qui change le sens par rapport à l'anglais est refusée.
4. **Second passage** : relancer le contrôle mécanique, puis faire relire en entier chaque langue qui a eu au moins une correction « grave » ou plus de cinq « gênantes ». Recommencer jusqu'à ne plus avoir de « grave » (3 tours au plus).
5. Une langue encore douteuse après 3 tours : ne pas publier l'article, dire à Laurent laquelle et pourquoi.

Registre de langue à tenir (suivre les textes déjà en ligne en cas de doute) : français `vous` ; espagnol `tú`, neutre ; portugais **du Brésil** ; allemand `du` ; italien `tu` ; néerlandais `je` ; polonais et russe tutoiement ; turc `sen` ; japonais です・ます ; coréen 해요체 ; indonésien `kamu` ; arabe standard moderne, de droite à gauche, chiffres comme dans les articles existants. Restent en anglais : noms de jeux, de modes et de boutons, noms d'outils, sigles de licences (CC0, CC BY, MIT).
