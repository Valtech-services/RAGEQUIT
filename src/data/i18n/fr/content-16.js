/* Texte complet des articles (A-038) : chargé seulement sur une page d'article. */
export default {
  "syncrush-tips": [
    {
      "type": "p",
      "text": "SYNCRUSH ne vous demande qu'une chose : amener chaque cœur de la grille à la valeur TARGET. Chaque cœur dans lequel l'impulsion entre gagne un point, donc chaque coup joué est définitif. Les joueurs les plus rapides ne sont pas ceux qui balaient le plus, ce sont ceux qui voient le trajet avant de bouger. Voici comment synchroniser plus de grilles avant la fin du chrono."
    },
    {
      "type": "h2",
      "text": "Lisez la grille avant le premier coup"
    },
    {
      "type": "p",
      "text": "Prenez une seconde quand une nouvelle grille arrive. Les cœurs ambre ont encore besoin de passages, et les points sous leur chiffre vous disent exactement combien. Les cœurs violets sont déjà allés trop loin : sur une grille neuve, vous en verrez rarement, sauf si la grille contient des inverseurs pour les faire redescendre. Repérez les cœurs qui demandent le plus de passages : votre trajet devra les traverser plusieurs fois, donc il fera sans doute des allers-retours autour d'eux."
    },
    {
      "type": "ul",
      "items": [
        "Comptez les points : ce sont les passages qu'il manque à chaque cœur.",
        "Les cœurs qui demandent deux passages ou plus sont le cœur du trajet.",
        "Un cœur qui ne demande plus aucun passage doit être évité, ou ramené par un inverseur.",
        "L'impulsion part de sa case actuelle, et cette case ne gagne pas de point au départ."
      ]
    },
    {
      "type": "h2",
      "text": "Préparez le trajet en partant de la fin"
    },
    {
      "type": "p",
      "text": "Chaque grille est générée en reculant depuis un plateau résolu : réfléchir à l'envers fonctionne donc aussi. Demandez-vous sur quel cœur l'impulsion doit finir : en général celui qui demande le plus de passages, puisque vous pouvez y revenir tout à la fin. Construisez ensuite le trajet qui y mène sans traverser un cœur déjà plein. Sur les grilles 3 x 3, on voit souvent tout le trajet d'un coup d'œil."
    },
    {
      "type": "h2",
      "text": "Tenez le PAR pour enchaîner les combos PERFECT"
    },
    {
      "type": "p",
      "text": "Le petit nombre à côté de votre compteur de coups est le PAR, la longueur de la solution la plus courte. Résolvez la grille dans ce nombre de coups et vous décrochez un PERFECT : du temps en plus, un UNDO de plus et un multiplicateur de combo qui monte jusqu'à x8. Une seule grille au-dessus du PAR renvoie le combo à x1 : sur une longue partie, le combo vaut plus que la vitesse. Si vous voyez que votre trajet est faux, annulez les mauvais coups avec UNDO au lieu de continuer."
    },
    {
      "type": "ul",
      "items": [
        "Annuler un coup ne compte pas contre le PAR, RESET si.",
        "Chaque PERFECT rend un UNDO, jusqu'à cinq.",
        "En fin de partie, un PERFECT à x8 rapporte bien plus qu'une grille rapide à x1."
      ]
    },
    {
      "type": "h2",
      "text": "Maîtrisez les cœurs spéciaux"
    },
    {
      "type": "p",
      "text": "Les cœurs inverseurs rayés perdent un point à chaque passage : servez-vous-en comme d'un pont pour traverser la grille sans remplir d'autres cœurs, ou pour faire redescendre un cœur violet. Les cœurs doubles gagnent deux points par passage : il leur faut deux fois moins de visites. Les cœurs verrouillés demandent un premier passage pour briser le verrou avant de compter. Les murs coupent la grille en deux, et une paire de portails fait sauter l'impulsion d'un côté à l'autre : entrer dans un portail n'ajoute aucun point, c'est un raccourci gratuit."
    },
    {
      "type": "h2",
      "text": "Survivez aux grilles OVERLOAD"
    },
    {
      "type": "p",
      "text": "Toutes les cinq grilles arrive une grille OVERLOAD. Le chrono file une fois et demie plus vite et la grille est plus grande, mais chaque point compte double et la terminer vous donne un FREEZE et un HINT de plus. C'est le moment d'utiliser un FREEZE : il arrête le chrono pendant six secondes, ce qui suffit souvent à préparer tout le trajet au calme. Gardez toujours au moins un FREEZE en réserve pour l'OVERLOAD suivant."
    },
    {
      "type": "h2",
      "text": "Utilisez HINT et la relance avec discernement"
    },
    {
      "type": "p",
      "text": "HINT montre le prochain coup d'un bon trajet, et si vous vous étiez écarté du chemin, il vous ramène d'abord à votre dernier bon coup. Vous commencez avec deux indices, et quand ils sont épuisés vous pouvez regarder une pub facultative pour en obtenir un autre, trois fois par partie. Quand le chrono atteint zéro, vous pouvez aussi regarder une pub par partie pour récupérer 20 secondes en gardant votre grille, votre score et votre combo. Partagez ensuite votre lien de défi et laissez un ami tenter les mêmes grilles."
    }
  ]
}
