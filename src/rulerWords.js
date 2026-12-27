// The words of the pages of rulers and consuls, for rulerProfile.js and for the Apple TV app, scripts/tv-rulers.mjs. This file knows no page.
export const titles=[['War','Krieg'],['Administration and law','Verwaltung und Recht'],['Finances','Finanzen'],['Politics','Politik'],['Buildings and culture','Bauten und Kultur'],['What came after','Nachfolge und Erbe']]
export const short=[['War','Krieg'],['Law','Recht'],['Money','Geld'],['Politics','Politik'],['Culture','Kultur'],['Legacy','Erbe']]
export const views2={even:['All alike','Alles gleich'],war:['War','Krieg'],peace:['Peace','Frieden'],legacy:['Lasting works','Bleibendes']}
export const ends={natural:['Natural death','Natürlicher Tod'],murdered:['Murdered','Ermordet'],executed:['Put to death','Hingerichtet'],battle:['Fell in battle','In der Schlacht gefallen'],suicide:['Took their own life','Selbsttötung'],captivity:['Died in captivity','In Gefangenschaft gestorben'],accident:['Accident','Unfall'],disputed:['Disputed','Umstritten']}
export const afters={deified:['Raised to the gods after death','Nach dem Tod vergöttlicht'],condemned:['Memory condemned after death','Andenken nach dem Tod geächtet'],both:['Raised to the gods and also condemned','Vergöttlicht und auch geächtet']}
export const results={won:['Won','Gewonnen'],lost:['Lost','Verloren'],open:['Undecided','Unentschieden']}
export const starts=[['very easy','sehr leicht'],['easy','leicht'],['normal','normal'],['hard','schwer'],['desperate','verzweifelt']]
export const known=[['thin','dünn'],['fair','mittel'],['good','gut']]
export const why={
  child:['No rating: a child or youth in whose name others governed.','Keine Wertung: ein Kind oder Jugendlicher, in dessen Namen andere regierten.'],
  others:['No rating: others governed in this ruler’s name.','Keine Wertung: In diesem Namen regierten andere.'],
  junior:['No rating: only a junior emperor, who never ruled alone.','Keine Wertung: nur Unterkaiser, der nie selbst regierte.'],
  short:['No rating: the rule was too short for a fair judgement.','Keine Wertung: Die Herrschaft war zu kurz für ein gerechtes Urteil.'],
  unknown:['No rating: too little is known about this rule.','Keine Wertung: Über diese Herrschaft ist zu wenig bekannt.']
}
/** How a group felt about a ruler, from a mark of 0 to 10. */
export const feel=mark=>mark<=1?['hated','verhasst']:mark<=3?['disliked','unbeliebt']:mark<=6?['divided','geteilt']:mark<=8?['liked','beliebt']:['revered','verehrt']
// Nobody ruled as a consul: what counts there is the time from the first high command or office to the last.
export const says={
  consul:{
    years:['in public life','im öffentlichen Leben'],long:['Years in public life','Jahre im öffentlichen Leben'],rated:['rated consuls','bewerteten Konsuln'],
    short:['A short career proves little.','Eine kurze Laufbahn beweist wenig.'],start:['The times were','Die Zeiten waren'],
    marks:['The line marks the mean of all rated consuls.','Der Strich zeigt das Mittel aller bewerteten Konsuln.'],quiet:['No great battle under this command is known.','Unter diesem Befehl ist keine große Schlacht bekannt.'],
    strip:['Every rated consul by result, with Sulla and Caesar. A tap on a face opens the page.','Alle bewerteten Konsuln nach Ergebnis, dazu Sulla und Caesar. Ein Tipp auf ein Gesicht öffnet die Seite.']
  },
  ruler:{
    years:['in power','an der Macht'],long:['Years in power','Jahre an der Macht'],rated:['rated rulers','bewerteten Herrschern'],
    short:['A short rule proves little.','Eine kurze Herrschaft beweist wenig.'],start:['Conditions at the start were','Die Lage beim Antritt war'],
    marks:['The line marks the mean of all rated rulers.','Der Strich zeigt das Mittel aller bewerteten Herrscher.'],quiet:['No great battle is known from this rule.','Aus dieser Herrschaft ist keine große Schlacht bekannt.'],
    strip:['Every rated ruler by result. A tap on a face opens the page.','Alle bewerteten Herrscher nach Ergebnis. Ein Tipp auf ein Gesicht öffnet die Seite.']
  }
}
