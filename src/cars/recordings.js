// Free recordings of engines for the cars, cut by scripts/car-sounds.py into public/carsounds. A car without one has the sound worked out in src/motorSound.js.
// what is heard: the car itself, or a sister with the same or nearly the same engine, which the page says. loop: the seconds that repeat; without it the car drives off.
const commons=name=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(name.replaceAll(' ','_'))
const goodwood=name=>({by:'Edvvc',licence:'CC BY-SA 3.0',url:commons(name)})
export const recordings={
  modelt:{what:['a Ford Model T, cranked by hand','ein Ford Modell T, mit der Kurbel angeworfen'],by:'USC Optical Sound Effects Library',licence:'CC0',url:'https://archive.org/details/Red_Library_Cars_3',loop:[3.3,20.1]},
  beetle:{what:['a Beetle 1300 of 1972','ein Käfer 1300 von 1972'],by:'LUNI Classic Cars',licence:'CC BY',url:commons('Volkswagen Beetle 1300 (1972) - engine and exhaust sound (YouTube 6eRGDPTtxYI).opus'),loop:[1.55,17.15]},
  samba:{what:['a Beetle with a larger engine of the same kind, 1.6 litres','ein Käfer mit einem größeren Motor derselben Bauart, 1,6 Liter'],by:'Work With Sounds / Technical Museum of Slovenia',licence:'CC BY 4.0',url:commons('WWS VolkswagenBeetle8211engine.ogg'),loop:[2.78,22.18]},
  bugatti35:{what:['a Bugatti Type 51 of 1931, the later sister with compressor','ein Bugatti Typ 51 von 1931, die spätere Schwester mit Kompressor'],...goodwood('Bugatti Type 51 (1931).ogg')},
  etype:{what:['a Jaguar D-Type of 1956, a racing car with the same kind of engine','ein Jaguar D-Type von 1956, ein Rennwagen mit einem Motor derselben Bauart'],...goodwood('Jaguar D-Type Long Nose (1956).ogg')},
  gto250:{what:['a Ferrari 250 GT SWB “Breadvan” of 1961, with the same kind of engine','ein Ferrari 250 GT SWB „Breadvan“ von 1961 mit einem Motor derselben Bauart'],...goodwood('Ferrari 250 GT SWB Breadvan (1961).ogg')},
  mustang:{what:['an AC Cobra of 1964, with a Ford V8 of the same family','ein AC Cobra von 1964 mit einem Ford V8 derselben Familie'],...goodwood('AC Cobra (1964).ogg')},
  p911:{what:['a Porsche 911 R of 1967, the light racing version','ein Porsche 911 R von 1967, die leichte Rennausführung'],...goodwood('Porsche 911R (1967).ogg')},
  cv2:{what:['a 2CV6 Charleston of 1987','ein 2CV6 Charleston von 1987'],by:'Work With Sounds, Technical Museum of Slovenia',licence:'CC BY 4.0',url:commons('WWS CITROEN2CV6Charlestonengine.ogg')},
  mini:{what:['a Morris Mini Cooper of 1969 with a larger engine of the same kind','ein Morris Mini Cooper von 1969 mit einem größeren Motor derselben Bauart'],by:"Luciano's Classics",licence:'CC BY',url:commons('Morris Mini - engine and exhaust sound (YouTube K-j53v8lwzM).opus'),loop:[.8,17.4]},
  miura:{what:['a Lamborghini Espada, with a V12 of the same family','ein Lamborghini Espada mit einem V12 derselben Familie'],by:'NICKATION',licence:'CC BY',url:commons('Lamborghini Espada - engine and exhaust sound (YouTube 3D3ryefwttM).opus')},
  fairlady240zg:{what:['a Datsun 240Z, the export version with the same kind of engine','ein Datsun 240Z, die Exportausführung mit einem Motor derselben Bauart'],by:'Played N Faved',licence:'CC BY',url:commons('Datsun 240Z - engine and exhaust sound (YouTube onKs-1u-Aeo).opus')},
  skyline32:{what:['a Skyline GT-R R34, the later sister with the same kind of engine','ein Skyline GT-R R34, die spätere Schwester mit einem Motor derselben Bauart'],by:'D9 x',licence:'CC BY',url:commons('Nissan Skyline - engine and exhaust sound (YouTube 96H5NNx74rQ).opus')}
}
/** The recording as a source on the page of the car: [[English, German], address]. */
export const recordingSource=id=>{const r=recordings[id];return r&&[[`Sound: ${r.what[0]}. Recorded by ${r.by}, ${r.licence}, shortened and made even in loudness`,`Ton: ${r.what[1]}. Aufnahme von ${r.by}, ${r.licence}, gekürzt und in der Lautstärke angeglichen`],r.url]}
