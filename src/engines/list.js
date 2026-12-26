// The running engines: name of the page and of its address, event, drawing of the specials that shows the engine too, names, kind, words to find it.
export const engines=[
  ['watt-engine','1788Centrifugal governor','watt-rotary.webp',['Watt’s engine at work','Watts Maschine in Bewegung'],['Steam engine','Dampfmaschine'],'animation running parts valves condenser laufend teile ventile kondensator'],
  ['benz-engine','1886Benz presents a motor car','',['Benz’s engine at work','Benz’ Motor in Bewegung'],['Petrol engine','Benzinmotor'],'animation running parts four strokes petrol spark carburettor laufend teile viertakt otto benzin zündung vergaser patent-motorwagen'],
  ['diesel-engine','1897The diesel engine proves itself','diesel-1897.webp',['Diesel’s engine at work','Diesels Motor in Bewegung'],['Diesel engine','Dieselmotor'],'animation running parts four strokes injection compression laufend teile viertakt einspritzung verdichtung dieselmotor']
].map(([id,event,drawing,names,kind,words])=>({id,event,year:+event.slice(0,4),drawing,names,kind,words,picture:`./models/machine-${id}.webp`}))
const machines={'watt-engine':()=>import('./steam/index.js'),'benz-engine':()=>import('./benz/index.js'),'diesel-engine':()=>import('./diesel/index.js')}
/** Loads the drawing, motion and words of an engine. */
export const loadEngine=id=>machines[id]()
