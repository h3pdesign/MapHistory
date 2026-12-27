// The benches of the open lab: id, field whose colour it takes, name, what can be done there, and its code, which loads when it is opened.
export const benches=[
  {id:'light',field:'physics',name:['Light','Licht'],text:['Lenses, prisms, mirrors and slits. Every ray is calculated.','Linsen, Prismen, Spiegel und Spalte. Jeder Strahl wird berechnet.'],load:()=>import('./optics.js')},
  {id:'motion',field:'earth',name:['Motion','Bewegung'],text:['Balls, pendulums, springs and slopes, on the Earth, on the Moon or without gravity.','Kugeln, Pendel, Federn und Rampen, auf der Erde, auf dem Mond oder ohne Schwerkraft.'],load:()=>import('./mechanics.js')},
  {id:'electricity',field:'technology',name:['Electricity','Elektrizität'],text:['Batteries, lamps, coils and meters on a board, wired as you like.','Batterien, Lampen, Spulen und Messgeräte auf einem Brett, frei verdrahtet.'],load:()=>import('./circuits.js')},
  {id:'chemistry',field:'chemistry',name:['Substances','Stoffe'],text:['Acids, metals and salts in glasses, with scales, thermometer and pH meter.','Säuren, Metalle und Salze in Gläsern, mit Waage, Thermometer und pH-Messer.'],load:()=>import('./chemistry.js')},
  {id:'orbits',field:'astronomy',name:['Sky','Himmel'],text:['Stars, planets, moons and probes that attract each other after Newton.','Sterne, Planeten, Monde und Sonden, die einander nach Newton anziehen.'],load:()=>import('./orbits.js')},
  {id:'earthquakes',field:'earth',name:['Earthquakes','Erdbeben'],text:['Waves through the inside of the Earth, and seismographs that record them.','Wellen durch das Innere der Erde und Seismografen, die sie aufzeichnen.'],load:()=>import('./earthquakes.js')},
  {id:'heredity',field:'plants',name:['Inheritance','Vererbung'],text:['Plants with genes of your choice. Cross them, count the seeds and find the law.','Pflanzen mit Genen nach Wahl. Kreuze sie, zähl die Samen und finde das Gesetz.'],load:()=>import('./heredity.js')}
]
