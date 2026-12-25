import {fetch} from './files.js'
import {technicalDrawing} from './technicalDrawing.js'

// scripts/plates.py builds the list from data/invention-plates.txt.
let all
const load=()=>all??=fetch('./inventions/plates/plates.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('plates');return r.json()}).catch(()=>{all=null;return {}})
/** Original technical drawings of an event of the history globe, or an empty list. */
export const platesOf=async(year,title)=>((await load())[year+' '+title]||[]).map(plate=>technicalDrawing({...plate,picture:'./inventions/plates/'+plate.picture}))
