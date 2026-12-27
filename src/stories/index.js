import {readingTime} from '../readingTime.js'

// Milliseconds a step stays: to read its text in English (0) or German (1) and then to look around. stay is the least, for scenes that play.
export const stepTime=({text,stay},i)=>Math.max(stay||0,readingTime(text[i])+7000)
// Guided stories: short tours through the maps, battles, ships, cities and works that the atlas has anyway.
// How to write one: docs/history-of-the-world.md, "Guided stories". years, steps and minutes are checked by stories.test.js.
// more: where to go on after the last step, before the next story. large: a wider picture for the start page, if there is one.
export const stories=[
  {id:'augustus',years:[-49,14],steps:15,minutes:7,image:'art/works/ancient-augustus-of-prima-porta.webp',large:'start/city-rome-large.avif',
    name:['From Caesar to Augustus','Von Caesar zu Augustus'],
    text:['A murder in the Senate, a boy of eighteen and the end of the Republic, from the Rubicon to the marble city.','Ein Mord im Senat, ein Achtzehnjähriger und das Ende der Republik, vom Rubikon bis zur Stadt aus Marmor.'],
    more:[[['Rome’s emperors in busts','Roms Kaiser in Büsten'],'#rulers?show=emperors'],[['Actium in 3D','Actium in 3D'],'#actium-3d']],
    load:()=>import('./augustus.js')},
  {id:'bismarck',years:[1941,1941],steps:13,minutes:6,image:'start/bismarck.webp',large:'start/seabattles.webp',
    name:['The hunt for the Bismarck','Die Jagd auf die Bismarck'],
    text:['Nine days in May: a whole fleet looks for one ship, on the map by the hour and in 3D in the gale.','Neun Tage im Mai: Eine ganze Flotte sucht ein Schiff, auf der Karte nach Stunden und in 3D im Sturm.'],
    more:[[['Museum of ships','Museum der Schiffe'],'#ships?view=museum'],[['Battles at sea','Schlachten zur See'],'#battlefields?kind=sea']],
    load:()=>import('./bismarck.js')},
  {id:'napoleon',years:[1769,1840],steps:16,minutes:7,image:'art/works/david-napoleon-crossing-the-alps.webp',
    name:['Napoleon’s rise and fall','Napoleons Aufstieg und Fall'],
    text:['From a house in Corsica to the crown in Notre-Dame, into the Russian snow and to an island in the Atlantic.','Von einem Haus auf Korsika zur Krone in Notre-Dame, in den russischen Schnee und auf eine Insel im Atlantik.'],
    more:[[['Napoleon museum','Napoleon-Museum'],'#napoleon'],[['His 26 marshals','Seine 26 Marschälle'],'#napoleon?hall=marshals']],
    load:()=>import('./napoleon.js')},
  {id:'longitude',years:[1530,1884],steps:14,minutes:6,image:'longitude.webp',large:'start/themes/longitude.avif',
    name:['Lost at sea: the longitude','Verloren auf See: der Längengrad'],
    text:['A fleet on the rocks, a prize of 20,000 pounds and a carpenter who builds a watch against the Moon.','Eine Flotte auf den Felsen, ein Preis von 20.000 Pfund und ein Zimmermann, der mit einer Uhr gegen den Mond antritt.'],
    more:[[['Longitude on the map','Der Längengrad auf der Karte'],'#history?area=ľ'],[['Great astronomers','Große Astronomen'],'#science?astronomers']],
    load:()=>import('./longitude.js')}
]
