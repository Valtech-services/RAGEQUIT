/* Texte complet des articles (A-038) : chargé seulement sur une page d'article. */
export default {
  "syncrush-tips": [
    {
      "type": "p",
      "text": "SYNCRUSH verlangt nur eins: Bring jeden Kern des Rasters auf den TARGET-Wert. Jeder Kern, den der Impuls betritt, bekommt einen Punkt, also ist jeder Zug endgültig. Die schnellsten Spieler sind nicht die, die am meisten wischen, sondern die, die den Weg sehen, bevor sie sich bewegen. So synchronisierst du mehr Raster, bevor die Zeit abläuft."
    },
    {
      "type": "h2",
      "text": "Lies das Raster vor dem ersten Zug"
    },
    {
      "type": "p",
      "text": "Nimm dir eine Sekunde, wenn ein neues Raster hereingleitet. Bernsteinfarbene Kerne brauchen noch Durchgänge, und die Punkte unter ihrer Zahl sagen dir genau, wie viele. Violette Kerne sind schon zu weit, deshalb siehst du sie auf einem frischen Raster selten, außer es gibt Inverter, die sie wieder senken. Finde die Kerne, die die meisten Durchgänge brauchen: Dein Weg muss sie mehrmals kreuzen, also pendelt er wahrscheinlich um sie herum."
    },
    {
      "type": "ul",
      "items": [
        "Zähle die Punkte: Sie sind die Durchgänge, die jedem Kern noch fehlen.",
        "Kerne, die zwei oder mehr Durchgänge brauchen, sind das Herz des Wegs.",
        "Einen Kern, der keinen Durchgang mehr braucht, meidest du oder senkst ihn mit einem Inverter.",
        "Der Impuls startet auf seinem aktuellen Feld, und dieses Feld bekommt am Anfang keinen Punkt."
      ]
    },
    {
      "type": "h2",
      "text": "Plane den Weg vom Ende her"
    },
    {
      "type": "p",
      "text": "Jedes Raster entsteht, indem rückwärts von einem gelösten Spielfeld gegangen wird, also funktioniert rückwärts Denken auch für dich. Frag dich, auf welchem Kern der Impuls enden soll: meist auf dem, der die meisten Durchgänge braucht, weil du ihn ganz am Schluss erreichen kannst. Baue dann den Weg dorthin, ohne einen schon vollen Kern zu kreuzen. Auf 3-x-3-Rastern siehst du oft den ganzen Weg auf einen Blick."
    },
    {
      "type": "h2",
      "text": "Triff das PAR für PERFECT-Combos"
    },
    {
      "type": "p",
      "text": "Die kleine Zahl neben deinem Zugzähler ist das PAR, die Länge der kürzesten Lösung. Löse das Raster in so vielen Zügen und du bekommst ein PERFECT: mehr Zeit, ein UNDO mehr und einen Combo-Multiplikator, der bis x8 steigt. Ein einziges Raster über dem PAR setzt die Combo auf x1 zurück, also ist die Combo in einem langen Lauf mehr wert als Tempo. Merkst du, dass dein Weg falsch ist, nimm die schlechten Züge mit UNDO zurück, statt weiterzuspielen."
    },
    {
      "type": "ul",
      "items": [
        "Einen Zug zurückzunehmen zählt nicht gegen das PAR, RESET schon.",
        "Jedes PERFECT füllt ein UNDO auf, bis zu fünf.",
        "Spät im Lauf ist ein PERFECT bei x8 viel mehr wert als ein schnelles Raster bei x1."
      ]
    },
    {
      "type": "h2",
      "text": "Nutze die Spezialkerne"
    },
    {
      "type": "p",
      "text": "Gestreifte Inverter-Kerne verlieren pro Durchgang einen Punkt: Nutze sie als Brücke, um das Raster zu durchqueren, ohne andere Kerne zu füllen, oder um einen violetten Kern wieder zu senken. Doppelkerne bekommen zwei Punkte pro Durchgang und brauchen deshalb nur halb so viele Besuche. Gesperrte Kerne brauchen einen ersten Durchgang, der das Schloss knackt, bevor sie zählen. Mauern teilen das Raster, und ein Portalpaar lässt den Impuls von einer Seite zur anderen springen: Ein Portal zu betreten bringt keinen Punkt, es ist also eine kostenlose Abkürzung."
    },
    {
      "type": "h2",
      "text": "Überstehe OVERLOAD-Raster"
    },
    {
      "type": "p",
      "text": "Jedes fünfte Raster ist ein OVERLOAD. Die Uhr läuft anderthalbmal so schnell und das Raster ist größer, aber jeder Punkt zählt doppelt, und wer es schafft, bekommt ein FREEZE und ein HINT mehr. Jetzt ist der Moment für ein FREEZE: Es hält die Uhr sechs Sekunden an, was oft reicht, um den ganzen Weg in Ruhe zu planen. Behalte immer mindestens ein FREEZE für das nächste OVERLOAD."
    },
    {
      "type": "h2",
      "text": "Setze HINT und die zweite Chance klug ein"
    },
    {
      "type": "p",
      "text": "HINT zeigt den nächsten Schritt eines richtigen Wegs, und wenn du abgekommen warst, bringt es dich zuerst zu deinem letzten guten Zug zurück. Du startest mit zwei Hinweisen, und wenn sie aufgebraucht sind, kannst du freiwillig eine Werbung ansehen und bekommst einen weiteren, dreimal pro Lauf. Wenn die Uhr auf null steht, kannst du außerdem einmal pro Lauf eine Werbung ansehen und bekommst 20 Sekunden zurück, mit Raster, Punktestand und Combo. Teile danach deinen Herausforderungslink und lass einen Freund dieselben Raster versuchen."
    }
  ]
}
