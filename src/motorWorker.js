import {motorLoops} from './motorSound.js'

// Works out the sound of what comes by in a battle beside the picture, for passingLoops in src/motorSound.js.
onmessage=({data:[m,name]})=>{const loops=motorLoops(m,name,true);postMessage([name,loops],loops.map(l=>l.data.buffer))}
