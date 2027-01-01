import {castlePlaces,eventPlaces,sitePlaces} from './nearData.js'
import {records} from './records.js'
import {read} from './vectorMap.js'

// All places of src/nearData.js, loaded once for "History near you" and the travel routes.
let places
export const loadPlaces=()=>places??=Promise.all([read('castles/map'),read('megaliths/map'),read('megaliths/sites'),records()])
  .then(([castles,best,list,events])=>[...castlePlaces(castles),...sitePlaces(best,list),...eventPlaces(events)]).catch(error=>{places=null;throw error})
