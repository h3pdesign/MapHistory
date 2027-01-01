// Lessons for schools: a question, a text, things to look at in Orbiseum and a sheet with tasks to print.
// How to write one: docs/lessons.md. lessons.test.js checks every link, event and picture.
export const periods=[
  {id:'ancient',name:['Ancient world','Altertum']},
  {id:'middle',name:['Middle Ages','Mittelalter']},
  {id:'early',name:['Early modern age','Frühe Neuzeit']},
  {id:'revolutions',name:['Revolutions and industry','Revolutionen und Industrie']},
  {id:'modern',name:['20th century','20. Jahrhundert']}]
const files={ancient:()=>import('./ancient.js'),middle:()=>import('./middle.js'),early:()=>import('./early.js'),revolutions:()=>import('./revolutions.js'),modern:()=>import('./modern.js')}
// ask: the question of the lesson. years and ages: from, to. image: for the cards, by default the picture of the sheet.
export const lessons=[
  {id:'nile',period:'ancient',years:[-3300,-1000],ages:[11,13],image:'countries/egypt/granary.webp',name:['Life on the Nile','Leben am Nil'],ask:['How does a river make a state?','Wie macht ein Fluss einen Staat?']},
  {id:'athens',period:'ancient',years:[-594,-403],ages:[12,14],image:'art/works/phidias-parthenon-frieze.webp',name:['Democracy in Athens','Demokratie in Athen'],ask:['Who ruled when the people ruled?','Wer herrschte, als das Volk herrschte?']},
  {id:'rome',period:'ancient',years:[-509,476],ages:[12,14],image:'art/works/ancient-augustus-of-prima-porta.webp',name:['From republic to empire','Von der Republik zum Kaiserreich'],ask:['How did one man come to rule Rome?','Wie kam es, dass einer über Rom herrschte?']},
  {id:'castle',period:'middle',years:[1000,1500],ages:[11,13],image:'start/castle-harlech.webp',name:['The castle','Die Burg'],ask:['How did a castle protect its people?','Wie schützte eine Burg ihre Bewohner?']},
  {id:'plague',period:'middle',years:[1346,1381],ages:[13,15],image:'start/themes/medieval.avif',name:['The Black Death','Der Schwarze Tod'],ask:['What does fear do to people?','Was macht Angst mit den Menschen?']},
  {id:'columbus',period:'early',years:[1492,1545],ages:[13,15],image:'start/journeys/columbus.avif',name:['1492 and its consequences','1492 und die Folgen'],ask:['Discovery or conquest?','Entdeckung oder Eroberung?']},
  {id:'luther',period:'early',years:[1517,1555],ages:[12,14],image:'countries/germany/worms.webp',name:['Luther and the Reformation','Luther und die Reformation'],ask:['How did a monk shake the Empire?','Wie erschütterte ein Mönch das Reich?']},
  {id:'thirty',period:'early',years:[1618,1648],ages:[13,15],image:'countries/germany/defenestration.webp',name:['The Thirty Years’ War','Der Dreißigjährige Krieg'],ask:['A war about faith or about power?','Ein Krieg um Glauben oder um Macht?']},
  {id:'revolution',period:'revolutions',years:[1789,1799],ages:[13,15],image:'aufklaerung/tennis-court.webp',name:['The French Revolution','Die Französische Revolution'],ask:['Free and equal, but who?','Frei und gleich, aber wer?']},
  {id:'slavetrade',period:'revolutions',years:[1500,1888],ages:[14,16],image:'slavetrade/equiano.webp',name:['The Atlantic slave trade','Der Sklavenhandel über den Atlantik'],ask:['Who profited, who suffered, who resisted?','Wer verdiente, wer litt, wer wehrte sich?']},
  {id:'industry',period:'revolutions',years:[1764,1889],ages:[13,15],image:'countries/germany/rolling.webp',name:['Steam, factories, workers','Dampf, Fabriken, Arbeiter'],ask:['Progress for whom?','Fortschritt für wen?']},
  {id:'ww1',period:'modern',years:[1914,1919],ages:[14,16],image:'worldwars/museum/truce.webp',name:['The First World War','Der Erste Weltkrieg'],ask:['How did a murder become a world war?','Wie wurde aus einem Attentat ein Weltkrieg?']},
  {id:'dictatorship',period:'modern',years:[1932,1934],ages:[14,16],image:'worldwars/museum/books.webp',name:['The end of a democracy','Das Ende einer Demokratie'],ask:['How does a democracy become a dictatorship?','Wie wird aus einer Demokratie eine Diktatur?']},
  {id:'wall',period:'modern',years:[1945,1990],ages:[13,16],image:'countries/germany/wall61.webp',name:['Divided Berlin','Das geteilte Berlin'],ask:['Why was a wall built, and why did it fall?','Warum wurde eine Mauer gebaut, und warum fiel sie?']}]
/** The goals, text, stations and tasks of a lesson. */
export const loadLesson=async ({id,period})=>(await files[period]())[id]
/** The parts of a lesson of 45 minutes: minutes, name, what happens. */
export const course=[
  [5,['Start','Einstieg'],['Show the picture of the sheet and ask the question of the lesson. Collect guesses.','Das Bild des Blattes zeigen und die Leitfrage stellen. Vermutungen sammeln.']],
  [8,['Read','Lesen'],['Read the text together and clear up the words.','Den Text gemeinsam lesen und Begriffe klären.']],
  [12,['Look','Ansehen'],['On the big screen or in groups: the stations in Orbiseum.','An der Tafel oder in Gruppen: die Stationen in Orbiseum.']],
  [15,['Work','Arbeiten'],['The tasks of the sheet, alone or in pairs. What is left over is homework.','Die Aufgaben des Blattes, allein oder zu zweit. Der Rest ist Hausaufgabe.']],
  [5,['Talk','Gespräch'],['The last question, back to the guesses of the start.','Die Schlussfrage, zurück zu den Vermutungen vom Anfang.']]]
