import {motorLoops} from './motorSound.js'

// Works out the sound of a vehicle beside the picture, for work() in src/motorSound.js.
onmessage=({data:[id,m,name,passing]})=>{const loops=motorLoops(m,name,passing);postMessage([id,loops],loops.map(l=>l.data.buffer))}
