import {createElement as icon,Waves} from 'lucide'
import {language} from './i18n.js'

// The sea to choose on the ships one can walk on, from calm to storm. wave: size of the sea of src/walks/sky.js, swell: of the sea of src/seaLight.js (none
// where the time of day brings its own), roll and pitch: how far a small boat leans, in degrees, cloud: the least cover of the sky.
export const seas={
  calm:{name:['Calm','Ruhig'],wave:.12,swell:.28,roll:.5,pitch:.15,cloud:0},
  moderate:{name:['Moderate','Bewegt'],wave:.8,roll:3.2,pitch:.9,cloud:0},
  rough:{name:['Rough','Grob'],wave:1.7,swell:2.1,roll:7.5,pitch:2.2,cloud:.8},
  storm:{name:['Storm','Sturm'],wave:3,swell:2.9,roll:13,pitch:4,cloud:1}
}
/** A row of buttons, one for each sea. pick(id) is called when one is pressed. */
export function seaSwitch(pick){
  const el=Object.assign(document.createElement('div'),{className:'seaSwitch'}),buttons=Object.keys(seas).map(id=>Object.assign(document.createElement('button'),{type:'button',value:id,onclick:()=>pick(id)}))
  el.setAttribute('role','group');el.append(icon(Waves),...buttons)
  return {el,show(now){
    const de=language==='de'?1:0;el.setAttribute('aria-label',['Sea','Seegang'][de])
    for(const b of buttons){b.textContent=seas[b.value].name[de];b.setAttribute('aria-pressed',String(b.value===now))}
  }}
}
/** How a small boat lies in the sea after some seconds: roll and pitch in radians, heave in metres. size: 1 for the whole movement of that sea. */
export function rolling({roll,pitch,wave},time,size=1){
  const k=Math.PI/180*size
  return {roll:roll*k*(.68*Math.sin(time*.74)+.32*Math.sin(time*1.13+1.2)),pitch:pitch*k*(.7*Math.sin(time*.93+.6)+.3*Math.sin(time*.51)),heave:wave*size*.3*Math.sin(time*.93-.9)}
}
