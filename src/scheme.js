// The light or dark setting of the device, for what is drawn on a canvas. The style sheets use light-dark() instead.
const query=typeof matchMedia==='undefined'?{matches:false}:matchMedia('(prefers-color-scheme: dark)')
/** The first colour on light, the second on dark. */
export const shade=(light,dark)=>query.matches?dark:light
/** A colour of a topic such as #1f3a73, made lighter on dark so that it stays readable. */
export const readable=hex=>query.matches?'#'+hex.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*.55+255*.45).toString(16).padStart(2,'0')).join(''):hex
/** Calls a function whenever the setting changes. */
export const onScheme=action=>query.addEventListener?.('change',action)
