import {make,of,t} from './parts.js'

// How an erection works, beside the model of the body: a slice of the spongy tissue, magnified, before and after blood has filled it.
// The museum explains it at the tissue. The body itself is shown at rest.
const source='https://openstax.org/books/anatomy-and-physiology-2e/pages/27-1-anatomy-and-physiology-of-the-testicular-reproductive-system'
const steps=[
  ['Artery','Arterie','Nerves release nitric oxide. The muscle in the wall of the artery relaxes, it widens, and more blood flows in.','Nerven setzen Stickstoffmonoxid frei. Der Muskel in der Wand der Arterie erschlafft, sie wird weiter, und mehr Blut strömt ein.'],
  ['Chambers','Hohlräume','At rest they are narrow slits. Now they fill with blood and swell.','In Ruhe sind sie enge Spalten. Nun füllen sie sich mit Blut und schwellen an.'],
  ['Veins','Venen','The full chambers press the thin veins flat, so that hardly any blood flows out.','Die vollen Hohlräume drücken die dünnen Venen flach, sodass kaum Blut abfließt.'],
  ['Casing','Hülle','The firm casing hardly gives way. So the pressure rises and the tissue becomes stiff. When the artery narrows again, the blood flows off.','Die feste Hülle gibt kaum nach. So steigt der Druck, und das Gewebe wird steif. Wird die Arterie wieder enger, fließt das Blut ab.']]
const {cos,sin,PI}=Math
/** A round slice at x, full from 0 (at rest) to 1. */
function slice(x,full){
  const R=70+12*full,ring=(n,r,turn,draw)=>Array.from({length:n},(_,i)=>{const a=(i+turn)/n*2*PI,k=1+.12*sin(i*5.3);return draw(x+cos(a)*r*k,100+sin(a)*r*k,a*180/PI+90,i)}).join('')
  const room=(long,wide)=>(u,v,a,i)=>`<ellipse cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" rx="${(long*(.9+.2*(i%3)/2)).toFixed(1)}" ry="${wide.toFixed(1)}" transform="rotate(${(a+(i%2?9:-9)).toFixed(0)} ${u.toFixed(1)} ${v.toFixed(1)})"/>`
  return `<circle cx="${x}" cy="100" r="${R}" fill="#f1e4d3" stroke="#b99a7a" stroke-width="5"/><circle cx="${x}" cy="100" r="${R-9}" fill="#d9958c"/>
    <g fill="#a32a2c">${ring(7,R*.36,.3,room(8+2.5*full,2+6.2*full))}${ring(12,R*.63,0,room(9+1.5*full,2+7*full))}</g>
    <g fill="#4a6fb5">${ring(9,R-5.5,.2,room(5.5,3.6-2.5*full))}</g>
    <circle cx="${x}" cy="100" r="${5+4.5*full}" fill="#d8322c" stroke="#f6d9cf" stroke-width="${4.5-2*full}"/>`
}
const dot=(n,x,y,u,v)=>`<path d="M${x} ${y}L${u} ${v}" stroke="currentColor" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="10" fill="#2b3a3a"/><text x="${x}" y="${y+4}" fill="#fff" font-size="12" font-weight="650" text-anchor="middle">${n}</text>`
export function filling(){
  const art=make('div','bioSlices'),trial=make('div','bioSlices bioTry'),slide=Object.assign(make('input'),{type:'range',min:0,max:100,value:0}),flow=make('output')
  art.innerHTML=`<svg viewBox="0 0 400 214" role="img">${slice(98,0)}${slice(298,1)}${dot(1,200,30,300,95)}${dot(2,200,72,252,88)}${dot(3,200,128,223,117)}${dot(4,200,170,238,153)}<g fill="currentColor" font-size="13" text-anchor="middle"><text x="98" y="205">${t('At rest','In Ruhe')}</text><text x="298" y="205">${t('Filled with blood','Mit Blut gefüllt')}</text></g></svg>`
  art.firstChild.setAttribute('aria-label',t('Slice of the spongy tissue, at rest and filled with blood','Schnitt durch das Schwellgewebe, in Ruhe und mit Blut gefüllt'))
  const show=()=>{
    const full=slide.value/100
    trial.innerHTML=`<svg viewBox="0 0 400 200" aria-hidden="true">${slice(200,full)}</svg>`
    flow.textContent=full<.05?t('At rest: as much blood flows in as out.','In Ruhe: Es fließt so viel Blut ein wie aus.'):full<.6?t('The artery widens. More blood flows in than out.','Die Arterie wird weiter. Es fließt mehr Blut ein als aus.'):full<.95?t('The full chambers begin to press on the veins.','Die vollen Hohlräume drücken auf die Venen.'):t('The veins are flat. The blood stays, the pressure is high.','Die Venen sind flach. Das Blut bleibt, der Druck ist hoch.')
    slide.setAttribute('aria-valuetext',flow.textContent)
  }
  slide.setAttribute('aria-label',t('Blood in the spongy tissue','Blut im Schwellgewebe'));slide.oninput=show;show()
  return make('section','bioFilling',make('h4','',t('How an erection works','Wie eine Erektion entsteht')),art,
    make('ol','',steps.map(([en,de,text,said])=>make('li','',make('b','',of([en,de])+': '),of([text,said])))),
    make('h4','',t('Try it','Ausprobieren')),trial,make('label','bioSlide',make('span','',t('At rest','In Ruhe')),slide,make('span','',t('Filled','Gefüllt'))),flow,
    make('p','bioNote',t('A slice of one spongy body, enlarged and simplified. Source: ','Schnitt durch einen Schwellkörper, vergrößert und vereinfacht. Quelle: '),Object.assign(make('a','','OpenStax, Anatomy and Physiology 2e, 27.1'),{href:source,target:'_blank',rel:'noopener'})))
}
