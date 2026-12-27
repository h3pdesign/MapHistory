// The machines that run: name of the page and of its address, event, drawing of the specials that shows it too, names, kind, words to find it, and what loads it.
export const engines=[
  ['watt-engine','1788Centrifugal governor','watt-rotary.webp',['Watt’s engine at work','Watts Maschine in Bewegung'],['Steam engine','Dampfmaschine'],'parts valves condenser teile ventile kondensator',()=>import('./steam/index.js')],
  ['rocket-engine','1829Rocket wins at Rainhill','rocket.webp',['Stephenson’s Rocket at work','Stephensons Rocket in Bewegung'],['Steam locomotive','Dampflokomotive'],'railway boiler tubes slide valve eisenbahn kessel heizrohre schieber',()=>import('./rocket.js')],
  ['bessemer-engine','1856Bessemer process','',['Bessemer’s converter at work','Bessemers Birne in Betrieb'],['Steel converter','Stahlkonverter'],'steel iron blast carbon flame stahl eisen gebläse kohlenstoff flamme bessemerbirne',()=>import('./bessemer.js')],
  ['dynamo-engine','1866Dynamo principle','',['Siemens’s dynamo at work','Siemens’ Dynamo in Bewegung'],['Dynamo','Dynamo'],'generator electricity magnet coil commutator strom spule kommutator doppel-t-anker',()=>import('./dynamo.js')],
  ['turbine-engine','1884Steam turbine','parsons.webp',['Parsons’s turbine at work','Parsons’ Turbine in Bewegung'],['Steam turbine','Dampfturbine'],'blades rotor generator power station schaufeln läufer kraftwerk',()=>import('./turbine.js')],
  ['benz-engine','1886Benz presents a motor car','',['Benz’s engine at work','Benz’ Motor in Bewegung'],['Petrol engine','Benzinmotor'],'four strokes petrol spark carburettor viertakt otto benzin zündung vergaser patent-motorwagen',()=>import('./benz/index.js')],
  ['diesel-engine','1897The diesel engine proves itself','diesel-1897.webp',['Diesel’s engine at work','Diesels Motor in Bewegung'],['Diesel engine','Dieselmotor'],'four strokes injection compression viertakt einspritzung verdichtung dieselmotor',()=>import('./diesel/index.js')]
].map(([id,event,drawing,names,kind,words,load])=>({id,event,year:+event.slice(0,4),drawing,names,kind,words:'animation running laufend '+words,picture:`./models/machine-${id}.webp`,load}))
/** Loads the drawing, motion and words of an engine. */
export const loadEngine=id=>engines.find(engine=>engine.id===id).load()
