/** A year such as "c. 3200 BCE", "um 270 n. Chr." or "1446". */
export const yearName=(year,exact,german)=>(exact?'':german?'um ':'c. ')+(year<0?-year+(german?' v. Chr.':' BCE'):year<1000?year+(german?' n. Chr.':' CE'):year)
/** Every cell in order of time: the steps of the slider. */
export const steps=cells=>[...new Set(cells.filter(c=>c.origin!=='none'&&c.origin!=='known').map(c=>c.year))].sort((a,b)=>a-b)
