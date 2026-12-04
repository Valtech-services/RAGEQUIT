/* Texte complet des articles (A-038) : chargé seulement sur une page d'article. */
export default {
  "syncrush-tips": [
    {
      "type": "p",
      "text": "SYNCRUSH te pide una sola cosa: llevar cada núcleo de la cuadrícula al valor TARGET. Cada núcleo en el que entra el pulso gana un punto, así que cada movimiento es definitivo. Los jugadores más rápidos no son los que más deslizan, sino los que ven el recorrido antes de moverse. Así se sincronizan más cuadrículas antes de que se acabe el tiempo."
    },
    {
      "type": "h2",
      "text": "Lee la cuadrícula antes del primer movimiento"
    },
    {
      "type": "p",
      "text": "Tómate un segundo cuando llega una cuadrícula nueva. Los núcleos ámbar aún necesitan pasadas, y los puntitos bajo su número te dicen exactamente cuántas. Los núcleos violeta ya se han pasado, así que en una cuadrícula nueva rara vez los verás, salvo que haya inversores para bajarlos. Localiza los núcleos que necesitan más pasadas: tu recorrido tendrá que cruzarlos varias veces, así que probablemente irá y volverá alrededor de ellos."
    },
    {
      "type": "ul",
      "items": [
        "Cuenta los puntitos: son las pasadas que le faltan a cada núcleo.",
        "Los núcleos que necesitan dos pasadas o más son el centro del recorrido.",
        "Un núcleo que ya no necesita pasadas hay que evitarlo, o bajarlo con un inversor.",
        "El pulso sale de su casilla actual, y esa casilla no gana punto al empezar."
      ]
    },
    {
      "type": "h2",
      "text": "Planea el recorrido desde el final"
    },
    {
      "type": "p",
      "text": "Cada cuadrícula se genera caminando hacia atrás desde un tablero resuelto, así que pensar al revés también funciona. Pregúntate en qué núcleo debe terminar el pulso: normalmente en el que necesita más pasadas, porque puedes llegar a él justo al final. Luego construye el recorrido que lleva hasta allí sin cruzar un núcleo que ya esté lleno. En las cuadrículas de 3 x 3 a menudo se ve todo el recorrido de un vistazo."
    },
    {
      "type": "h2",
      "text": "Cumple el PAR para encadenar combos PERFECT"
    },
    {
      "type": "p",
      "text": "El numerito junto a tu contador de movimientos es el PAR, la longitud de la solución más corta. Resuelve la cuadrícula en ese número de movimientos y consigues un PERFECT: más tiempo, un UNDO más y un multiplicador de combo que sube hasta x8. Una sola cuadrícula por encima del PAR devuelve el combo a x1, así que en una partida larga el combo vale más que la velocidad. Si ves que tu recorrido es incorrecto, deshaz los malos movimientos con UNDO en lugar de seguir."
    },
    {
      "type": "ul",
      "items": [
        "Deshacer un movimiento no cuenta contra el PAR; RESET sí.",
        "Cada PERFECT recarga un UNDO, hasta cinco.",
        "Al final de una partida, un PERFECT a x8 vale mucho más que una cuadrícula rápida a x1."
      ]
    },
    {
      "type": "h2",
      "text": "Domina los núcleos especiales"
    },
    {
      "type": "p",
      "text": "Los núcleos inversores rayados pierden un punto por pasada: úsalos como puente para cruzar la cuadrícula sin llenar otros núcleos, o para bajar un núcleo violeta. Los núcleos dobles ganan dos puntos por pasada, así que necesitan la mitad de visitas. Los núcleos bloqueados necesitan una primera pasada para romper el cierre antes de contar. Los muros dividen la cuadrícula en dos, y una pareja de portales hace saltar el pulso de un lado a otro: entrar en un portal no suma ningún punto, así que es un atajo gratis."
    },
    {
      "type": "h2",
      "text": "Sobrevive a los OVERLOAD"
    },
    {
      "type": "p",
      "text": "Cada cinco cuadrículas llega un OVERLOAD. El reloj corre una vez y media más rápido y la cuadrícula es más grande, pero cada punto vale el doble y superarlo te da un FREEZE y un HINT más. Es el momento de usar un FREEZE: detiene el reloj seis segundos, que a menudo bastan para planear todo el recorrido con calma. Guarda siempre al menos un FREEZE para el siguiente OVERLOAD."
    },
    {
      "type": "h2",
      "text": "Usa HINT y la segunda oportunidad con cabeza"
    },
    {
      "type": "p",
      "text": "HINT muestra el siguiente paso de un recorrido correcto y, si te habías desviado, primero te devuelve a tu último buen movimiento. Empiezas con dos pistas y, cuando se acaban, puedes ver un anuncio opcional para conseguir otra, tres veces por partida. Cuando el reloj llega a cero, también puedes ver un anuncio por partida para recuperar 20 segundos conservando tu cuadrícula, tu puntuación y tu combo. Después comparte tu enlace de desafío y deja que un amigo pruebe las mismas cuadrículas."
    }
  ]
}
