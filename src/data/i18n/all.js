/* Toutes les traductions de contenu, chargées d'un coup.
   Utilisé uniquement par le prérendu (src/entry-server.jsx), jamais par le navigateur. */
import { registerTranslations } from '../localized'
import { registerPostContent } from '../postContentI18n'

const mods = import.meta.glob('./*/index.js', { eager: true })
for (const [file, mod] of Object.entries(mods)) {
  registerTranslations(file.split('/')[1], mod.default)
}

/* Texte complet des articles traduits (A-038), séparé du fichier de langue. */
const contents = import.meta.glob('./*/content.js', { eager: true })
for (const [file, mod] of Object.entries(contents)) {
  registerPostContent(file.split('/')[1], mod.default)
}
