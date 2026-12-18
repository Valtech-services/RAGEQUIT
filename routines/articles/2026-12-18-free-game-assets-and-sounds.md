# Brouillon : Où trouver des graphismes et des sons gratuits pour créer son jeu

- Slug : `free-game-assets-and-sounds`
- Rubrique : `learn` (exception du premier article, vendredi 2026-12-18)
- Typologie : tutoriel avec tableau
- Jeux cités (`games`) : `['cash-dash', 'slalom-cup', 'croaknight']`
- Statut : à valider

## Titre, extrait, SEO

| Champ | Français | Anglais |
|---|---|---|
| title | Où trouver des graphismes et des sons gratuits pour créer son jeu | Where to Find Free Art and Sounds for Your Game |
| excerpt | Huit sources de graphismes, de modèles 3D et de sons gratuits, ce que leur licence autorise vraiment, et la méthode pour les utiliser sans mauvaise surprise. | Eight sources of free art, 3D models and sounds, what their licenses really allow, and a simple method to use them without nasty surprises. |
| seo.title | Graphismes et sons gratuits pour créer son jeu : 8 sources \| Ragequit Arcade | Free Game Assets and Sounds: 8 Safe Sources \| Ragequit Arcade |
| seo.metaDescription | Kenney, Quaternius, Poly Haven, Freesound... Où trouver des assets gratuits pour un jeu, même commercial, et comment vérifier leur licence en deux minutes. | Kenney, Quaternius, Poly Haven, Freesound and more: where to find free game assets, even for commercial games, and how to check a license in two minutes. |

## Texte français

### En bref

- Pour commencer sans souci, prenez des éléments en CC0 : usage commercial permis, modification permise, aucun crédit à afficher.
- Les premières adresses à ouvrir : Kenney pour presque tout, Quaternius et KayKit pour les personnages 3D, Poly Haven et ambientCG pour les textures, Freesound et Sonniss pour les sons.
- « Gratuit » ne veut pas dire « libre ». La licence se lit sur la page de chaque fichier, pas sur la page d'accueil du site.
- Notez la source, la licence et la date le jour du téléchargement. Retrouver cette information six mois plus tard est bien plus long.

### Les quatre réponses à chercher dans une licence

Avant de télécharger quoi que ce soit, cherchez la réponse à quatre questions : ai-je le droit de l'utiliser dans un projet qui rapporte de l'argent ? De le modifier ? Dois-je citer l'auteur ? Dois-je partager mon travail sous la même licence ?

| Licence | Projet commercial | Modification | Ce qu'elle demande |
|---|---|---|---|
| CC0 | Oui | Oui | Rien |
| CC BY | Oui | Oui | Citer l'auteur, mettre le lien vers la licence, signaler vos changements |
| CC BY-SA | Oui | Oui | Comme CC BY, et publier vos versions modifiées sous la même licence |
| CC BY-ND | Oui | Pas de version modifiée publiée | Comme CC BY |
| CC BY-NC | Non | Oui | Comme CC BY |

Deux pièges reviennent souvent. Le premier est NC, « pas d'utilisation commerciale ». Creative Commons vise les usages dont le but principal est un avantage commercial ou une rémunération. Un jeu avec de la publicité ou des achats a donc toutes les raisons de l'éviter, même s'il est gratuit pour le joueur. Le second est ND, « pas de modification » : recolorer un personnage avant de publier votre jeu peut suffire à en faire une version modifiée.

Ce tableau est un résumé. En cas de doute, c'est le texte complet de la licence qui compte.

### Huit sources, et ce qu'il faut savoir sur chacune

| Source | Ce qu'on y trouve | Licence | À savoir |
|---|---|---|---|
| Kenney | Sprites 2D, modèles 3D, interfaces, sons | CC0 | Crédit facultatif, mais le logo Kenney est réservé à ses projets officiels |
| Quaternius | Personnages, monstres et décors 3D | CC0 ou QAL selon le pack | Regardez la licence dans le panneau à droite de chaque pack |
| KayKit | Personnages 3D animés, donjons | CC0 pour le pack Adventurers | Version gratuite avec 5 personnages, suppléments payants |
| Poly Haven | Textures, éclairages HDRI, modèles | CC0 | Aucun compte à créer |
| ambientCG | Textures, HDRI, modèles | CC0 | Crédit apprécié, pas obligatoire |
| OpenGameArt | 2D, 3D, musiques, bruitages | Variable | Chaque fichier a sa licence, dont CC BY-SA |
| Freesound | Bruitages et ambiances | CC0, CC BY ou CC BY-NC | Compte obligatoire pour télécharger |
| Sonniss (bundle GDC) | Bruitages en WAV | Licence propre à Sonniss | Usage commercial sans crédit, mais interdit de redistribuer les sons seuls |

Le cas de Quaternius mérite une pause. On associe souvent son nom à la CC0, mais sa page d'aide indique aujourd'hui deux licences : CC0 et QAL. Les deux permettent un usage commercial sans crédit, mais la QAL interdit la revente directe des fichiers. Pour un jeu, la différence est mince. Pour un pack de ressources que vous voudriez vendre, elle change tout.

Même prudence avec Sonniss. Son bundle 2026 pèse environ 7,5 Go, et sa licence interdit aussi d'entraîner une IA avec les sons. La version actuelle concerne les fichiers téléchargés depuis le 27 août 2026 : un bundle récupéré avant reste soumis au texte de l'époque.

### GitHub, la neuvième adresse

On pense à GitHub pour le code, mais on y trouve aussi des packs complets. Les dix voitures à conduire dans [CASH DASH](/game/cash-dash) viennent d'un dépôt de voitures de rallye publié en CC0.

La recherche accepte un filtre par licence : ajoutez license:cc0-1.0 à vos mots-clés. Ouvrez ensuite le fichier LICENSE du dépôt. S'il n'y en a pas, passez votre chemin : un dépôt public sans licence reste soumis au droit d'auteur habituel, et vous n'avez pas la permission de réutiliser son contenu. Lisez aussi le README, car le code et les images d'un même dépôt ont parfois des licences différentes.

### La méthode, du téléchargement au jeu

1. Choisissez d'abord un style, puis une source. Trois packs du même auteur vont mieux ensemble que dix beaux fichiers venus de partout.
2. Ouvrez la page du fichier et lisez sa licence. Gardez une copie du fichier de licence fourni avec le pack.
3. Notez tout de suite le nom du fichier, l'auteur, l'adresse, la licence et la date. Un simple tableau suffit.
4. Allégez le fichier. Pour un jeu mobile ou dans le navigateur, une texture en 1K suffit souvent, et un modèle 3D supporte bien moins de triangles qu'on ne le croit.
5. Modifiez les couleurs et la lumière pour que tout semble appartenir au même monde.
6. Ajoutez les crédits demandés dans un écran facile à trouver, depuis le menu ou la pause.

L'étape 4 change beaucoup de choses. Le modèle de départ du skieur de [SLALOM CUP](/game/slalom-cup) comptait 97 371 triangles. Celui du jeu en a 12 658 et pèse 368 Ko. Chaque voiture de CASH DASH pèse moins de 100 Ko après compression. Pour des modèles au format glTF ou GLB, l'outil gratuit glTF Transform fait ce travail.

L'étape 5 évite l'effet « déjà vu ». Les monstres de [CROAKNIGHT](/game/croaknight) viennent de Quaternius, avec des teintes et un éclairage refaits pour coller à l'ambiance de cimetière.

### Écrire un crédit correct

Creative Commons recommande quatre informations : le titre, l'auteur, la source et la licence. Si vous avez modifié le fichier, dites-le. Voici un modèle à recopier :

« Titre du fichier » par Nom de l'auteur, adresse de la page d'origine, CC BY 4.0, recoloré et raccourci.

Pensez aussi aux polices. Celles sous licence SIL Open Font License peuvent être intégrées à un jeu vendu, mais pas vendues seules. Quand vous les livrez avec un logiciel, il faut joindre leur mention de copyright et le texte de la licence. C'est l'oubli le plus facile à faire, parce qu'on ne pense pas à une police comme à un asset.

### Cinq erreurs à éviter

- Croire la miniature ou un article, celui-ci compris, plutôt que la page officielle du fichier. Les licences changent.
- Utiliser un personnage, un logo ou une marque connus parce que le fichier est marqué CC0. Cette licence ne touche pas aux droits des marques, ni au droit à l'image des personnes.
- Prendre un fichier republié par quelqu'un d'autre sans remonter jusqu'à l'auteur.
- Laisser croire que l'auteur soutient votre jeu.
- Remettre les sons ou les modèles bruts en téléchargement quand la licence l'interdit.

### Par quoi commencer ce soir

Téléchargez un seul pack Kenney dans le style de votre idée, et une poignée de sons du même auteur. Placez-les dans un prototype avec des formes simples pour tout le reste. Vous saurez vite si le jeu est amusant, sans avoir dépensé un euro ni accumulé des fichiers dont vous ne connaissez plus l'origine.

## Blocs anglais (pour `src/data/blogContent.js`)

```js
  'free-game-assets-and-sounds': [
    { type: 'short', items: [
      "To start without worries, pick CC0 assets: commercial use allowed, changes allowed, no credit to display.",
      "First places to open: Kenney for almost everything, Quaternius and KayKit for 3D characters, Poly Haven and ambientCG for textures, Freesound and Sonniss for sounds.",
      "\"Free\" does not mean \"free to use however you like\". Read the license on the page of each file, not on the home page of the site.",
      "Write down the source, the license and the date on the day you download. Finding that information six months later takes far longer.",
    ] },
    { type: 'h2', text: "The four answers to look for in a license" },
    { type: 'p', text: "Before you download anything, look for the answer to four questions. Can I use it in a project that makes money? Can I change it? Do I have to credit the author? Do I have to share my work under the same license?" },
    { type: 'table', head: ["License", "Commercial project", "Changes", "What it asks for"], rows: [
      ["CC0", "Yes", "Yes", "Nothing"],
      ["CC BY", "Yes", "Yes", "Credit the author, link to the license, say what you changed"],
      ["CC BY-SA", "Yes", "Yes", "Same as CC BY, and release your modified versions under the same license"],
      ["CC BY-ND", "Yes", "No modified version may be published", "Same as CC BY"],
      ["CC BY-NC", "No", "Yes", "Same as CC BY"],
    ] },
    { type: 'p', text: "Two traps come up often. The first is NC, \"NonCommercial\". Creative Commons means uses primarily aimed at commercial advantage or payment. A game with ads or purchases has every reason to avoid it, even if it is free for the player. The second is ND, \"NoDerivatives\": recoloring a character before you publish your game can be enough to make it a modified version." },
    { type: 'p', text: "This table is a summary. When in doubt, the full text of the license is what counts." },
    { type: 'h2', text: "Eight sources, and what to know about each one" },
    { type: 'table', head: ["Source", "What you will find", "License", "Good to know"], rows: [
      ["[Kenney](https://kenney.nl/support)", "2D sprites, 3D models, interfaces, sounds", "CC0", "Credit is optional, but the Kenney logo is reserved for official Kenney projects"],
      ["[Quaternius](https://quaternius.com/faq.html)", "3D characters, monsters and scenery", "CC0 or QAL depending on the pack", "Check the license in the panel on the right of each pack"],
      ["[KayKit](https://kaylousberg.itch.io/kaykit-adventurers)", "Animated 3D characters, dungeons", "CC0 for the Adventurers pack", "Free version with 5 characters, paid extras"],
      ["[Poly Haven](https://polyhaven.com/license)", "Textures, HDRI lighting, models", "CC0", "No account needed"],
      ["[ambientCG](https://docs.ambientcg.com/license/)", "Textures, HDRIs, models", "CC0", "Credit appreciated, not required"],
      ["[OpenGameArt](https://opengameart.org/content/faq)", "2D, 3D, music, sound effects", "Varies", "Every file has its own license, CC BY-SA included"],
      ["[Freesound](https://freesound.org/help/faq)", "Sound effects and ambiences", "CC0, CC BY or CC BY-NC", "Account required to download"],
      ["[Sonniss (GDC bundle)](https://gdc.sonniss.com/)", "Sound effects in WAV", "Sonniss's own license", "Commercial use without credit, but you may not redistribute the sounds on their own"],
    ] },
    { type: 'p', text: "Quaternius deserves a closer look. The name is often associated with CC0, but its help page now lists two licenses: CC0 and QAL. Both allow commercial use without credit, but QAL forbids direct reselling of the files. For a game, the difference is small. For an asset pack you would like to sell, it changes everything." },
    { type: 'p', text: "The same care applies to Sonniss. Its 2026 bundle weighs about 7.5 GB, and its license also forbids training an AI with the sounds. The current version covers files downloaded since August 27, 2026: a bundle you downloaded earlier stays under the text of that time." },
    { type: 'h2', text: "GitHub, the ninth address" },
    { type: 'p', text: "People think of GitHub for code, but it also hosts complete asset packs. The ten cars you can drive in [CASH DASH](/game/cash-dash) come from a repository of rally cars released under CC0." },
    { type: 'p', text: "The search accepts a license filter: add license:cc0-1.0 to your keywords. Then open the LICENSE file of the repository. If there is none, move on: a public repository without a license is still covered by ordinary copyright, and you have no permission to reuse what is in it. Read the README too, because the code and the images in one repository sometimes have different licenses." },
    { type: 'h2', text: "The method, from download to game" },
    { type: 'ol', items: [
      "Choose a style first, then a source. Three packs by the same author fit together better than ten beautiful files from everywhere.",
      "Open the page of the file and read its license. Keep a copy of the license file that comes with the pack.",
      "Write down the file name, the author, the address, the license and the date right away. A simple table is enough.",
      "Make the file lighter. For a mobile or browser game, a 1K texture is often enough, and a 3D model survives with far fewer triangles than you would think.",
      "Change the colors and the lighting so that everything seems to belong to the same world.",
      "Add the required credits on a screen that is easy to find, from the menu or the pause.",
    ] },
    { type: 'p', text: "Step 4 makes a big difference. The skier in [SLALOM CUP](/game/slalom-cup) started as a model with 97,371 triangles. The one in the game has 12,658 and weighs 368 KB. Each car in CASH DASH weighs less than 100 KB after compression. For models in glTF or GLB format, the free tool glTF Transform does this job." },
    { type: 'p', text: "Step 5 avoids the \"seen it before\" effect. The monsters in [CROAKNIGHT](/game/croaknight) come from Quaternius, with new tints and lighting to match the graveyard mood." },
    { type: 'h2', text: "How to write a proper credit" },
    { type: 'p', text: "Creative Commons recommends four pieces of information: the title, the author, the source and the license. If you changed the file, say so. Here is a template to copy:" },
    { type: 'p', text: "\"Title of the file\" by Name of the author, address of the original page, CC BY 4.0, recolored and shortened." },
    { type: 'p', text: "Think about fonts too. Those under the SIL Open Font License can be bundled with a game you sell, but not sold on their own. When you ship them with software, you must include their copyright notice and the text of the license. It is the easiest thing to forget, because nobody thinks of a font as an asset." },
    { type: 'h2', text: "Five mistakes to avoid" },
    { type: 'ul', items: [
      "Trusting a thumbnail or an article, this one included, instead of the official page of the file. Licenses change.",
      "Using a famous character, logo or brand because the file is marked CC0. That license does not affect trademark rights, or people's rights over their own image.",
      "Taking a file reposted by someone else without tracing it back to its author.",
      "Suggesting that the author endorses your game.",
      "Offering the raw sounds or models for download when the license forbids it.",
    ] },
    { type: 'h2', text: "Where to start tonight" },
    { type: 'p', text: "Download a single Kenney pack in the style of your idea, and a handful of sounds by the same author. Drop them into a prototype with simple shapes for everything else. You will soon know whether the game is fun, without spending a cent or piling up files whose origin you no longer remember." },
    { type: 'sources', items: [
      { label: "Kenney: support and license", url: "https://kenney.nl/support" },
      { label: "Quaternius: FAQ", url: "https://quaternius.com/faq.html" },
      { label: "KayKit Adventurers: pack page", url: "https://kaylousberg.itch.io/kaykit-adventurers" },
      { label: "Poly Haven: license", url: "https://polyhaven.com/license" },
      { label: "ambientCG: license", url: "https://docs.ambientcg.com/license/" },
      { label: "OpenGameArt: FAQ", url: "https://opengameart.org/content/faq" },
      { label: "Freesound: FAQ", url: "https://freesound.org/help/faq" },
      { label: "Sonniss: GDC bundle license", url: "https://sonniss.com/gdc-bundle-license/" },
      { label: "Creative Commons: CC0 1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/deed.en" },
      { label: "Creative Commons: CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/deed.en" },
      { label: "Creative Commons: CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/deed.en" },
      { label: "Creative Commons: CC BY-NC 4.0", url: "https://creativecommons.org/licenses/by-nc/4.0/deed.en" },
      { label: "Creative Commons: CC BY-ND 4.0", url: "https://creativecommons.org/licenses/by-nd/4.0/" },
      { label: "Creative Commons: how to write an attribution", url: "https://wiki.creativecommons.org/Recommended_practices_for_attribution" },
      { label: "GitHub Docs: licensing a repository", url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository" },
      { label: "SIL Open Font License: FAQ", url: "https://openfontlicense.org/ofl-faq/" },
    ] },
  ],
```

## Vérifications

- Pages de licence lues le 2026-12-18 via l'outil de lecture web (copies parfois enregistrées quelques jours plus tôt). Taille du bundle Sonniss 2026 (7,47 Go, WAV) : https://bedroomproducersblog.com/2026/03/16/sonniss-gdc-2026-bundle/
- Exemples des jeux (dix voitures, triangles et poids du skieur, monstres Quaternius) : `ASSETS-LICENCES.md` et taille des fichiers dans `public/games/`.
- À relire avant publication si plus d'un mois a passé : licences Quaternius et Sonniss, qui ont bougé récemment.

## Prompt d'image 16:9

```
Wide 16:9 illustration, 1376x768. A cozy wooden workbench seen from a slightly high three-quarter angle, where a tiny video game world is being assembled by hand: small painted clay trees, a little castle tower, a toy car, a round friendly monster without any resemblance to an existing character, fabric and stone texture swatches pinned in a row, and a small reel-to-reel tape recorder with colorful sound waves made of paper strips rising from it. Open drawers full of sorted miniature props in the background. The half-built world sits in the center, the sides stay calmer. Soft morning window light from the left, long gentle shadows, shallow depth of field. Palette: warm terracotta, cream, sage green and mustard yellow, with a touch of deep teal. Style: handcrafted stop-motion miniature, rich tactile materials, clean composition. No text, no logos, no recognizable characters, no real people.
```
