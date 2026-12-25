// The works whose painting can be watched in the section Art, by their id in public/art/art.json, from the oldest to the latest.
// The data load on demand.
export const ateliers={
  'leonardo-mona-lisa':()=>import('./leonardo.js').then(m=>m.leonardo),
  'raphael-sistine-madonna':()=>import('./raphael.js').then(m=>m.raphael),
  'titian-charles-v-at-muhlberg':()=>import('./titian.js').then(m=>m.titian),
  'anguissola-the-chess-game':()=>import('./anguissola.js').then(m=>m.anguissola),
  'leyster-self-portrait':()=>import('./leyster.js').then(m=>m.leyster),
  'zurbaran-agnus-dei':()=>import('./zurbaran.js').then(m=>m.zurbaran),
  'poussin-the-arcadian-shepherds':()=>import('./poussin.js').then(m=>m.poussin),
  'artemisia-self-portrait-as-the-allegory-of-painting':()=>import('./artemisia.js').then(m=>m.artemisia),
  'rembrandt-the-night-watch':()=>import('./rembrandt.js').then(m=>m.rembrandt),
  'velazquez-las-meninas':()=>import('./velazquez.js').then(m=>m.velazquez),
  'vermeer-girl-with-a-pearl-earring':()=>import('./vermeerGirl.js').then(m=>m.vermeerGirl),
  'hogarth-marriage-a-la-mode':()=>import('./hogarth.js').then(m=>m.hogarth),
  'carriera-self-portrait-as-an-old-woman':()=>import('./carriera.js').then(m=>m.carriera),
  'vigee-marie-antoinette-with-a-rose':()=>import('./vigee.js').then(m=>m.vigee),
  'ingres-napoleon-i-on-his-imperial-throne':()=>import('./ingres.js').then(m=>m.ingres),
  'goya-the-third-of-may-1808':()=>import('./goya.js').then(m=>m.goya),
  'friedrich-wanderer-above-the-sea-of-fog':()=>import('./friedrich.js').then(m=>m.friedrich),
  'courbet-a-burial-at-ornans':()=>import('./courbet.js').then(m=>m.courbet),
  'bonheur-the-horse-fair':()=>import('./bonheur.js').then(m=>m.bonheur),
  'ivanov-the-appearance-of-christ-before-the-people':()=>import('./ivanov.js').then(m=>m.ivanov)
}
