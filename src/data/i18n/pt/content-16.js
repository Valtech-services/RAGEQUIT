/* Texte complet des articles (A-038) : chargé seulement sur une page d'article. */
export default {
  "syncrush-tips": [
    {
      "type": "p",
      "text": "SYNCRUSH pede uma coisa só: levar cada núcleo da grade ao valor TARGET. Cada núcleo em que o pulso entra ganha um ponto, então cada movimento é definitivo. Os jogadores mais rápidos não são os que mais deslizam, e sim os que enxergam o caminho antes de se mexer. Veja como sincronizar mais grades antes que o tempo acabe."
    },
    {
      "type": "h2",
      "text": "Leia a grade antes do primeiro movimento"
    },
    {
      "type": "p",
      "text": "Tire um segundo quando uma grade nova entrar. Os núcleos âmbar ainda precisam de passagens, e os pontinhos sob o número dizem exatamente quantas. Os núcleos violeta já passaram do ponto, então numa grade nova você raramente os verá, a não ser que haja inversores para baixá-los. Encontre os núcleos que precisam de mais passagens: seu caminho terá de cruzá-los várias vezes, então provavelmente vai e volta ao redor deles."
    },
    {
      "type": "ul",
      "items": [
        "Conte os pontinhos: são as passagens que faltam a cada núcleo.",
        "Núcleos que precisam de duas passagens ou mais são o centro do caminho.",
        "Um núcleo que não precisa de mais passagens deve ser evitado, ou baixado por um inversor.",
        "O pulso parte da casa atual, e essa casa não ganha ponto no início."
      ]
    },
    {
      "type": "h2",
      "text": "Planeje o caminho a partir do fim"
    },
    {
      "type": "p",
      "text": "Cada grade é gerada andando para trás a partir de um tabuleiro resolvido, então pensar de trás para frente também funciona. Pergunte-se em que núcleo o pulso deve terminar: em geral o que precisa de mais passagens, já que você pode chegar a ele bem no final. Depois monte o caminho até lá sem cruzar um núcleo que já esteja cheio. Nas grades 3 x 3 dá para ver o caminho inteiro de uma vez."
    },
    {
      "type": "h2",
      "text": "Cumpra o PAR para encadear combos PERFECT"
    },
    {
      "type": "p",
      "text": "O numerinho ao lado do contador de movimentos é o PAR, o tamanho da solução mais curta. Resolva a grade nesse número de movimentos e você faz um PERFECT: mais tempo, mais um UNDO e um multiplicador de combo que sobe até x8. Uma única grade acima do PAR devolve o combo a x1, então numa partida longa o combo vale mais que a velocidade. Se perceber que o caminho está errado, desfaça os movimentos ruins com UNDO em vez de continuar."
    },
    {
      "type": "ul",
      "items": [
        "Desfazer um movimento não conta contra o PAR; RESET conta.",
        "Cada PERFECT recarrega um UNDO, até cinco.",
        "No fim da partida, um PERFECT a x8 vale muito mais que uma grade rápida a x1."
      ]
    },
    {
      "type": "h2",
      "text": "Domine os núcleos especiais"
    },
    {
      "type": "p",
      "text": "Os núcleos inversores listrados perdem um ponto por passagem: use-os como ponte para atravessar a grade sem encher outros núcleos, ou para baixar um núcleo violeta. Os núcleos duplos ganham dois pontos por passagem, então precisam da metade das visitas. Os núcleos trancados precisam de uma primeira passagem para quebrar a tranca antes de contar. As paredes dividem a grade em duas, e um par de portais faz o pulso saltar de um lado para o outro: entrar em um portal não soma nenhum ponto, então é um atalho grátis."
    },
    {
      "type": "h2",
      "text": "Sobreviva aos OVERLOAD"
    },
    {
      "type": "p",
      "text": "A cada cinco grades vem um OVERLOAD. O relógio corre uma vez e meia mais rápido e a grade é maior, mas cada ponto vale o dobro e vencê-lo dá mais um FREEZE e mais um HINT. É a hora de usar um FREEZE: ele para o relógio por seis segundos, o que muitas vezes basta para planejar o caminho inteiro com calma. Guarde sempre pelo menos um FREEZE para o próximo OVERLOAD."
    },
    {
      "type": "h2",
      "text": "Use HINT e a segunda chance com sabedoria"
    },
    {
      "type": "p",
      "text": "HINT mostra o próximo passo de um caminho correto e, se você tinha saído do rumo, primeiro te leva de volta ao último bom movimento. Você começa com duas dicas e, quando acabam, pode assistir a um anúncio opcional para ganhar outra, três vezes por partida. Quando o relógio chega a zero, você também pode assistir a um anúncio por partida para recuperar 20 segundos mantendo sua grade, sua pontuação e seu combo. Depois compartilhe seu link de desafio e deixe um amigo tentar as mesmas grades."
    }
  ]
}
