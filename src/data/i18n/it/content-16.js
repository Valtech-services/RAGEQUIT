/* Texte complet des articles (A-038) : chargé seulement sur une page d'article. */
export default {
  "syncrush-tips": [
    {
      "type": "p",
      "text": "SYNCRUSH chiede una cosa sola: portare ogni nucleo della griglia al valore TARGET. Ogni nucleo in cui entra l'impulso guadagna un punto, quindi ogni mossa è definitiva. I giocatori più veloci non sono quelli che scorrono di più, ma quelli che vedono il percorso prima di muoversi. Ecco come sincronizzare più griglie prima che scada il tempo."
    },
    {
      "type": "h2",
      "text": "Leggi la griglia prima della prima mossa"
    },
    {
      "type": "p",
      "text": "Prenditi un secondo quando arriva una griglia nuova. I nuclei ambra hanno ancora bisogno di passaggi, e i puntini sotto il numero ti dicono esattamente quanti. I nuclei viola sono già andati oltre, quindi su una griglia nuova li vedrai di rado, a meno che non ci siano invertitori per abbassarli. Individua i nuclei che chiedono più passaggi: il tuo percorso dovrà attraversarli più volte, quindi probabilmente andrà avanti e indietro intorno a loro."
    },
    {
      "type": "ul",
      "items": [
        "Conta i puntini: sono i passaggi che mancano a ogni nucleo.",
        "I nuclei che chiedono due passaggi o più sono il cuore del percorso.",
        "Un nucleo che non chiede più passaggi va evitato, o abbassato con un invertitore.",
        "L'impulso parte dalla sua casella attuale, che all'inizio non guadagna punti."
      ]
    },
    {
      "type": "h2",
      "text": "Pianifica il percorso partendo dalla fine"
    },
    {
      "type": "p",
      "text": "Ogni griglia è generata camminando all'indietro da un tabellone risolto, quindi anche ragionare al contrario funziona. Chiediti su quale nucleo deve finire l'impulso: di solito quello che chiede più passaggi, perché puoi raggiungerlo proprio alla fine. Poi costruisci il percorso che porta lì senza attraversare un nucleo già pieno. Sulle griglie 3 x 3 spesso vedi tutto il percorso in un colpo d'occhio."
    },
    {
      "type": "h2",
      "text": "Rispetta il PAR per le combo PERFECT"
    },
    {
      "type": "p",
      "text": "Il numerino accanto al contatore delle mosse è il PAR, la lunghezza della soluzione più breve. Risolvi la griglia in quel numero di mosse e ottieni un PERFECT: più tempo, un UNDO in più e un moltiplicatore di combo che sale fino a x8. Una sola griglia oltre il PAR riporta la combo a x1, quindi in una partita lunga la combo vale più della velocità. Se capisci che il percorso è sbagliato, annulla le mosse sbagliate con UNDO invece di continuare."
    },
    {
      "type": "ul",
      "items": [
        "Annullare una mossa non conta contro il PAR, RESET sì.",
        "Ogni PERFECT ricarica un UNDO, fino a cinque.",
        "A fine partita, un PERFECT a x8 vale molto più di una griglia veloce a x1."
      ]
    },
    {
      "type": "h2",
      "text": "Sfrutta i nuclei speciali"
    },
    {
      "type": "p",
      "text": "I nuclei invertitori a strisce perdono un punto per passaggio: usali come ponte per attraversare la griglia senza riempire altri nuclei, o per abbassare un nucleo viola. I nuclei doppi guadagnano due punti per passaggio, quindi servono la metà delle visite. I nuclei bloccati richiedono un primo passaggio per rompere il lucchetto prima di contare. I muri dividono la griglia in due, e una coppia di portali fa saltare l'impulso da un lato all'altro: entrare in un portale non aggiunge punti, quindi è una scorciatoia gratuita."
    },
    {
      "type": "h2",
      "text": "Sopravvivi agli OVERLOAD"
    },
    {
      "type": "p",
      "text": "Ogni cinque griglie arriva un OVERLOAD. Il cronometro scorre una volta e mezza più veloce e la griglia è più grande, ma ogni punto vale doppio e superarlo ti dà un FREEZE e un HINT in più. È il momento di usare un FREEZE: ferma il cronometro per sei secondi, spesso abbastanza per pianificare tutto il percorso con calma. Tieni sempre almeno un FREEZE di riserva per il prossimo OVERLOAD."
    },
    {
      "type": "h2",
      "text": "Usa HINT e la seconda possibilità con giudizio"
    },
    {
      "type": "p",
      "text": "HINT mostra il passo successivo di un percorso corretto e, se eri uscito di strada, prima ti riporta alla tua ultima mossa giusta. Parti con due suggerimenti e, quando finiscono, puoi guardare una pubblicità facoltativa per averne un altro, tre volte per partita. Quando il cronometro arriva a zero, puoi anche guardare una pubblicità per partita per recuperare 20 secondi mantenendo griglia, punteggio e combo. Poi condividi il tuo link di sfida e lascia che un amico provi le stesse griglie."
    }
  ]
}
