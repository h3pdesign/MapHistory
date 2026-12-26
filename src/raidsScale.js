import {language} from './i18n.js'

// How the share of destroyed dwellings looks and reads, for the map, the overview and the start page.
const t=(en,de)=>language==='de'?de:en
// Lower end of each class with its colour, from light to dark, so that the order also shows without colours.
export const classes=[[0,'#ffd95a'],[20,'#fdae3f'],[30,'#f47f38'],[40,'#e2553c'],[50,'#c42f55'],[60,'#8f1f6d'],[80,'#4a1463']]
/** The colour of a share in percent. */
export const toneOf=share=>classes.findLast(([from])=>share>=from)[1]
export const className=from=>from===80?t('80 % or more','80 % und mehr'):from===0?t('under 20 %','unter 20 %'):from===60?'60–80 %':`${from}–${from+10} %`
// A share is known as a number or only as a class of ten percent.
export const shareText=(share,exact)=>exact?exact+' %':share===70||share===60?`${share}–${share+10} %`:className(share)
/** The number to draw: the exact share, or the middle of its class. */
export const middle=(share,exact)=>exact||(share===0?10:share===80?90:share+5)
/** A ring as SVG, filled clockwise up to a share, with its text in the middle. */
export function ring(share,exact){
  const part=middle(share,exact),round=2*Math.PI*40
  return `<svg class="raidRing" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" class="rest"/><circle cx="50" cy="50" r="40" stroke="${toneOf(exact||share)}" stroke-dasharray="${(part/100*round).toFixed(1)} 999" transform="rotate(-90 50 50)"/><text x="50" y="${exact?59:57}" font-size="${exact?25:19}">${exact?exact+' %':share===0?'< 20 %':share===80?'≥ 80 %':`${share}–${share+10}`}</text></svg>`
}
