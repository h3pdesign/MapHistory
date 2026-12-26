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
// The same works with painter and title, in English and German where they differ, for the start page.
export const easels=[
  ['leonardo-mona-lisa',['Leonardo da Vinci'],['Mona Lisa']],
  ['raphael-sistine-madonna',['Raphael','Raffael'],['Sistine Madonna','Sixtinische Madonna']],
  ['titian-charles-v-at-muhlberg',['Titian','Tizian'],['Charles V at Mühlberg','Karl V. bei Mühlberg']],
  ['anguissola-the-chess-game',['Sofonisba Anguissola'],['The Chess Game','Das Schachspiel']],
  ['leyster-self-portrait',['Judith Leyster'],['Self-Portrait','Selbstbildnis']],
  ['zurbaran-agnus-dei',['Francisco de Zurbarán'],['Agnus Dei']],
  ['poussin-the-arcadian-shepherds',['Nicolas Poussin'],['The Arcadian Shepherds','Die Hirten von Arkadien']],
  ['artemisia-self-portrait-as-the-allegory-of-painting',['Artemisia Gentileschi'],['Self-Portrait as the Allegory of Painting','Selbstbildnis als Allegorie der Malerei']],
  ['rembrandt-the-night-watch',['Rembrandt van Rijn'],['The Night Watch','Die Nachtwache']],
  ['velazquez-las-meninas',['Diego Velázquez'],['Las Meninas']],
  ['vermeer-girl-with-a-pearl-earring',['Johannes Vermeer'],['Girl with a Pearl Earring','Das Mädchen mit dem Perlenohrring']],
  ['hogarth-marriage-a-la-mode',['William Hogarth'],['Marriage A-la-Mode','Marriage à-la-mode']],
  ['carriera-self-portrait-as-an-old-woman',['Rosalba Carriera'],['Self-Portrait as an Old Woman','Selbstbildnis im Alter']],
  ['vigee-marie-antoinette-with-a-rose',['Élisabeth Vigée Le Brun'],['Marie Antoinette with a Rose','Marie Antoinette mit der Rose']],
  ['ingres-napoleon-i-on-his-imperial-throne',['Jean-Auguste-Dominique Ingres'],['Napoleon I on his Imperial Throne','Napoleon I. auf dem Kaiserthron']],
  ['goya-the-third-of-may-1808',['Francisco de Goya'],['The Third of May 1808','Der 3. Mai 1808']],
  ['friedrich-wanderer-above-the-sea-of-fog',['Caspar David Friedrich'],['Wanderer above the Sea of Fog','Der Wanderer über dem Nebelmeer']],
  ['courbet-a-burial-at-ornans',['Gustave Courbet'],['A Burial at Ornans','Ein Begräbnis in Ornans']],
  ['bonheur-the-horse-fair',['Rosa Bonheur'],['The Horse Fair','Der Pferdemarkt']],
  ['ivanov-the-appearance-of-christ-before-the-people',['Alexander Ivanov','Alexander Iwanow'],['The Appearance of Christ before the People','Christus erscheint dem Volk']]
]
