import {motorLoops} from './motorSound.js'
import {put} from './recorded.js'

// Works out the sound of a vehicle beside the picture, for work() in src/motorSound.js.
// files: recordings that it has not been given before.
onmessage=({data:[id,m,name,passing,files=[]]})=>{for(const [file,data] of files)put(file,data);const loops=motorLoops(m,name,passing);postMessage([id,loops],loops.map(l=>l.data.buffer))}
