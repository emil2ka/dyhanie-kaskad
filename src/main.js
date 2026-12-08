// Список глав по порядку. Новую главу подключают здесь.
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/playfair-display/wght-italic.css'
import '@fontsource-variable/golos-text'
import './style.css'
import { createSite } from './engine.js'
import mountain from './chapters/mountain.js'
import atp from './chapters/atp.js'
import glyco from './chapters/glyco.js'
import mito from './chapters/mito.js'
import metab from './chapters/metab.js'
import quiz from './chapters/quiz.js'

// Порядок рассказа: гора целиком (§ 44) → монета (§ 40) → первая терраса (§ 41) → пещера (§ 45) → колесо и цепь (§ 42) → опыты (§ 46) → обмен веществ (§ 43) → тест
createSite((ctx) => {
  const m = mountain(ctx)
  return [m.cover, m.gora, atp(ctx), glyco(ctx), mito(ctx), m.oks, m.lab, metab(ctx), quiz(ctx)]
})
