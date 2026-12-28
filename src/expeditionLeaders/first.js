const key='maphistory.expeditionsFirst'
/** Whether the section Expeditions opens with the overview of the leaders or, if the person chose so, with the globe. */
export function overviewFirst(){try{return localStorage.getItem(key)!=='globe'}catch{return true}}
export function openFirst(view){try{localStorage.setItem(key,view)}catch{}}
