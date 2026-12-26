import {boiler,bottom,condenser,falling,joints,lever,size,top,valves} from './motion.js'

// The section through the engine, as SVG. One unit is one centimetre; the axle of the beam lies at 0,0.
const TAU=2*Math.PI,[sunX,sunY]=size.sun,degrees=a=>a*180/Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const mix=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('')
export const colours={steam:'#ee8650',spent:'#cfdde6',cold:'#79b4d8',warm:'#c3a3c4'}
/** Steam under pressure is orange, thin steam pale blue. */
const tint=p=>mix(colours.spent,colours.steam,clamp((p-condenser)/(boiler-condenser)))

function gear(radius,teeth){
  const points=[]
  for(let i=0;i<teeth;i++)for(const [at,r] of [[-.27,-2.6],[-.13,2.4],[.13,2.4],[.27,-2.6]]){
    const a=(i+at)*TAU/teeth
    points.push(((radius+r)*Math.cos(a)).toFixed(2)+' '+((radius+r)*Math.sin(a)).toFixed(2))
  }
  return 'M'+points.join('L')+'Z'
}
const part=(id,inside,more='')=>`<g class="part" data-part="${id}"${more}>${inside}</g>`
const pipe=(d,wide,fill,name='')=>`<path d="${d}" fill="none" stroke="#39454c" stroke-width="${wide+3.4}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${wide}" stroke-linejoin="round"${name&&` data-at="${name}"`}/>`
const flow=(name,d,kind,gap=9)=>`<path class="flow ${kind}" data-flow="${name}" data-gap="${gap}" d="${d}" stroke-dasharray="0 ${gap}"/>`
const box=(x,y,w,h,style='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${style}/>`
const rod=(name,wide,look='steel')=>`<line data-at="${name}" class="${look}" stroke-width="${wide}"/>`
const pin=(name,r=3.4)=>`<circle data-at="${name}" class="pin" r="${r}"/>`
// Even points for the steam in the cylinder, with the same spread in both directions.
const cloud=Array.from({length:44},(_,i)=>[(i*.7548776662+.5)%1,(i*.5698402910+.5)%1])
const drops=name=>cloud.map(()=>`<circle class="drop" r="1.5" data-cloud="${name}"/>`).join('')

// Where the steam and water run.
const ways={
  main:'M400 176V132H151',duct:'M151 132H131V280H151',
  inTop:'M151 132V154H181',inBottom:'M151 280V304H181',
  outTop:'M181 154H151V176H116',outBottom:'M181 304H151V325H116',
  exhaust:'M116 176V338Q116 350 128 354Q148 360 148 376',
  toPump:'M140 450H104',toWell:'M100 374H74',feed:'M70 346V316H28V486H308V106H344V256',cold:'M-60 505V330H47V349',gas:'M350 304Q374 289 400 290H508V326H538V-290'
}
const brick='fill="url(#seBrick)" stroke="#a48d78" stroke-width="1"',cut='fill="url(#seCut)" stroke="#39454c" stroke-width="1.2"',brass='fill="#cfa650" stroke="#6d5320" stroke-width=".9"'
const valve=(name,y)=>`<g data-at="${name}"><path d="M143.5 ${y-2.2}H156.5L154.5 ${y+1.6}H145.5Z" ${brass}/>`

export function engineDrawing(name){
  const chest=(y,h)=>box(136,y,30,h,cut),room=(y,h,at,fill)=>box(139,y,24,h,`fill="${fill}"${at?` data-at="${at}"`:''}`)
  const arms=n=>Array.from({length:6},(_,i)=>`<path d="M-5 -14L-3.6 -151H3.6L5 -14Z" transform="rotate(${i*60+n})"/>`).join('')
  return `<svg class="engineDrawing" viewBox="-385 -70.500 960 565" role="img" aria-label="${name}">
<defs>
<pattern id="seBrick" width="24" height="16" patternUnits="userSpaceOnUse"><path d="M0 0H24V16H0Z" fill="#e3d2bf"/><path d="M0 .5H24M0 8.5H24M6 0V8M18 8V16" stroke="#c8b19b" stroke-width="1"/></pattern>
<pattern id="seCut" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H4V4H0Z" fill="#8f9ca4"/><path d="M0 0V4" stroke="#66757e" stroke-width="1.6"/></pattern>
<linearGradient id="seIron" x2="0" y2="1"><stop stop-color="#7d8a92"/><stop offset="1" stop-color="#55626a"/></linearGradient>
<linearGradient id="seWood" x2="0" y2="1"><stop stop-color="#c49a66"/><stop offset=".5" stop-color="#b38755"/><stop offset="1" stop-color="#96693c"/></linearGradient>
<linearGradient id="seSteel"><stop stop-color="#8d999f"/><stop offset=".45" stop-color="#f1f4f5"/><stop offset="1" stop-color="#7d8a92"/></linearGradient>
<radialGradient id="seBall" cx=".35" cy=".3"><stop stop-color="#f3d58a"/><stop offset="1" stop-color="#9a7226"/></radialGradient>
<linearGradient id="seFire" x2="0" y2="1"><stop stop-color="#ffb347" stop-opacity=".25"/><stop offset=".6" stop-color="#ff8a2a"/><stop offset="1" stop-color="#e2401b"/></linearGradient>
</defs>
<rect x="-1200" y="-900" width="2600" height="2300" fill="#f8f4ea"/>
<g class="house">
<path d="M-385 320H-18V-300H-385Z" fill="#f1eadb"/><path d="M-18 320H284V-300H-18ZM298 368H1400V-900H298Z" fill="#f4eee1"/>
<path d="M-380 320V480H-22V320Z" fill="#ddd3c2"/>
<path d="M-1200 320H-380V480H-22V320H40V474H178V320H284V-900H298V368H1400V1400H-1200Z" ${brick}/>
<path d="M298 330H318V368H298Z" fill="#ddd3c2"/>
<path d="M-18 27H284V37H-18Z" fill="url(#seWood)" stroke="#7a5630" stroke-width=".8"/>
<path d="M187 37H213V54H206V70H194V54H187Z" fill="url(#seWood)" stroke="#7a5630" stroke-width=".8"/>
</g>
${part('flywheel',`<g data-at="wheel"><g fill="url(#seIron)" stroke="#39454c" stroke-width="1">${arms(0)}</g><circle r="156" fill="none" stroke="#39454c" stroke-width="19"/><circle r="156" fill="none" stroke="#6b7982" stroke-width="16.6"/><circle r="151" fill="none" stroke="#8b989f" stroke-width="1"/>${Array.from({length:6},(_,i)=>`<circle r="2.4" fill="#39454c" cx="${(156*Math.cos((i+.5)*TAU/6)).toFixed(1)}" cy="${(156*Math.sin((i+.5)*TAU/6)).toFixed(1)}"/>`).join('')}<circle r="18" fill="url(#seIron)" stroke="#39454c"/></g>`)}
${part('boiler',`<path d="M318 210V368H524V-300H516V200H500Z" ${brick}/><path d="M318 200H516V368H318Z" ${brick}/><path d="M524 -300H552V368H524Z" fill="#8a7c70"/><path d="M516 -300H524V312H516ZM552 -300H560V368H552Z" ${brick}/>
<path d="M326 286V318H378V302H392V316H516V338H524V312H508V270H326Z" fill="#7b6a5e"/><path d="M326 322H378V360H326Z" fill="#6d5e53"/>
<path d="M326 288V207Q326 168 366 168H462Q502 168 502 207V288Q414 272 326 288Z" fill="#39454c"/>
<clipPath id="seShell"><path d="M330 283V208Q330 172 367 172H461Q498 172 498 208V283Q414 268 330 283Z"/></clipPath>
<g clip-path="url(#seShell)">${box(326,168,180,52,`fill="${colours.steam}"`)}<path data-at="boilerWater" fill="${colours.cold}"/><g data-at="bubbles" fill="#fff" opacity=".75">${cloud.slice(0,30).map(()=>'<circle r="1.6"/>').join('')}</g></g>
<path d="M462 168V152H468V168Z" ${brass}/><path d="M458 152L465 146L472 152Z" ${brass}/><path d="M462 146H506" class="steel" stroke-width="2.6"/><circle cx="502" cy="153" r="6" fill="url(#seIron)" stroke="#39454c"/>`)}
${part('fire',`<g data-at="flames" fill="url(#seFire)">${Array.from({length:6},(_,i)=>`<path d="M0 0C-7 -8 -3 -13 0 -24C3 -13 7 -8 0 0Z" data-x="${331+i*8.4}"/>`).join('')}</g><path d="M326 316Q332 309 338 314Q344 308 351 313Q358 308 364 313Q371 309 378 316V319H326Z" fill="#3a2c27"/><path d="M328 316L338 314L350 316L362 314L376 316" stroke="#ff7a2e" stroke-width="2" fill="none"/>
<path d="M324 320.500H380" stroke="#39454c" stroke-width="4" stroke-dasharray="4 2.500"/><path d="M314 292H320V318H314Z" fill="url(#seIron)" stroke="#39454c"/><path d="M314 305H309" class="steel" stroke-width="2"/>${flow('gas',ways.gas,'smoke',14)}`)}
${part('feed',`${pipe('M62 316H28V486H308V106H344',4,colours.warm)}<path d="M337 98H351V112H347V256H341V112H337Z" fill="${colours.warm}" stroke="#39454c" stroke-width="1.4"/><path d="M344 96H366" class="steel" stroke-width="2"/><path d="M364 96V212" stroke="#39454c" stroke-width=".9"/><path d="M356 212H372V219H356Z" fill="#b9b3a6" stroke="#39454c"/>
<path d="M62 300H78V352H62Z" ${cut}/><path d="M65 296H75V352H65Z" fill="${colours.warm}"/>${flow('feed',ways.feed,'water')}
<g data-at="plunger"><path d="M66 0H74V22H66Z" class="iron"/></g>${rod('feedRod',2.6)}${pin('feedPin',2.6)}`)}
${part('main',`${pipe('M400 172V132H163',11,colours.steam)}<path d="M392 164H408V170H392ZM284 122H288V142H284ZM294 122H298V142H294Z" fill="url(#seIron)" stroke="#39454c" stroke-width="1"/>${flow('main',ways.main,'live')}`)}
${part('throttle',`<circle cx="262" cy="132" r="10.500" fill="url(#seIron)" stroke="#39454c"/><circle cx="262" cy="132" r="7.300" fill="${colours.steam}"/><g data-at="disc"><path d="M-7 0H7" stroke="#6d5320" stroke-width="2.6"/><path d="M0 0H12" class="steel" stroke-width="1.8" data-at="discArm"/></g><circle cx="262" cy="132" r="2" class="pin"/>${rod('throttleRod',1.8)}<path data-at="bell" class="steel" stroke-width="2.4" fill="none"/><circle cx="262" cy="87" r="2.4" class="pin"/>${rod('throttleBar',2)}<path d="M259 37H265V85H259Z" fill="url(#seIron)" stroke="#39454c" stroke-width=".7"/>`)}
${part('column',`<path d="M-8 60H8L11 306H-11Z" fill="url(#seWood)" stroke="#7a5630"/><path d="M-15 306H15V320H-15ZM-14 40H14L9 60H-9Z" fill="url(#seIron)" stroke="#39454c"/><path d="M-20 27H20V40H-20Z" fill="url(#seIron)" stroke="#39454c"/><path d="M-13 27Q-13 8 0 8Q13 8 13 27Z" fill="url(#seIron)" stroke="#39454c"/>`)}
${part('coldpump',`${pipe('M-60 440V540',7,colours.cold)}${pipe('M-51 330H47V346',5,colours.cold)}<path d="M-73 318H-47V444H-73Z" ${cut}/><path d="M-69 318H-51V440H-69Z" fill="${colours.cold}"/><path d="M-77 312H-43V319H-77Z" fill="url(#seIron)" stroke="#39454c"/><path d="M-69 432H-63V436H-69ZM-57 432H-51V436H-57Z" fill="#39454c"/><path data-at="coldFoot" d="M0 0H-9V-2.500H0Z" ${brass}/>${flow('cold',ways.cold,'water')}
<g data-at="coldBucket"><path d="M-69 -5H-63V5H-69ZM-57 -5H-51V5H-57Z" class="iron"/><path d="M-63 0V-14H-57V0" fill="none" class="steel" stroke-width="1.8"/></g><path data-at="coldFlap" d="M0 0H-8V-2.500H0Z" ${brass}/>${rod('coldRod',3)}${pin('coldPin',2.8)}`)}
${part('cistern',`<path d="M36 340H41V469H177V340H182V474H36Z" fill="url(#seWood)" stroke="#7a5630"/><path data-at="cisternWater" fill="${colours.cold}"/>`)}
${part('condenser',`<path d="M126 370H170V460H126Z" ${cut}/><path d="M130 374H166V456H130Z" fill="${colours.spent}" data-at="condenserSteam"/><path d="M130 445H166V456H130Z" fill="${colours.warm}"/><path d="M109 443H131V456H109Z" fill="${colours.warm}" stroke="#39454c" stroke-width="1"/>
<g stroke="${colours.cold}" stroke-width="1.6" fill="none">${Array.from({length:7},(_,i)=>`<path class="spray" data-flow="spray" data-gap="8" stroke-dasharray="5 3" d="M158 424Q${(151-i*2.6).toFixed(1)} ${398+i*2.5} ${(154-i*3.6).toFixed(1)} ${(382+i*6).toFixed(1)}"/>`).join('')}</g><path d="M172 424H160L154 418M160 424L155 430" stroke="#39454c" stroke-width="4" fill="none"/><path d="M176 424H161" stroke="${colours.cold}" stroke-width="1.8"/><path d="M174 419V429" class="steel" stroke-width="2.4"/><path d="M174 419V336" class="steel" stroke-width="1.6"/><path d="M168 336H180" class="steel" stroke-width="2.6"/>
<path data-at="foot" d="M-1.300 0H1.300V12H-1.300Z" ${brass}/>${flow('toPump',ways.toPump,'water')}`)}
${part('hotwell',`<path d="M50 352H86V404H50Z" ${cut}/><path d="M54 352H86V400H54Z" fill="${colours.spent}"/><path data-at="wellWater" fill="${colours.warm}"/><path d="M66 340H74V392H66Z" fill="${colours.warm}" stroke="#39454c" stroke-width="1.200"/>`)}
${part('airpump',`<path d="M82 362H118V460H82Z" ${cut}/><path d="M86 367H114V456H86Z" fill="#dde6ea"/><path d="M80 370H87V382H80Z" fill="${colours.warm}"/><path data-at="pumpBelow" fill="${colours.warm}"/><path data-at="pumpAbove" fill="${colours.warm}"/><path d="M113.500 444H118.500V456H113.500Z" fill="${colours.warm}"/><path d="M94 352H106V362H94Z" fill="url(#seIron)" stroke="#39454c"/>
<path data-at="wellFlap" d="M-1.200 0H1.200V12H-1.200Z" ${brass}/><g data-at="bucket"><path d="M86 -5H93V6H86ZM107 -5H114V6H107ZM97 -5H103V6H97Z" class="iron"/><path d="M88 -5Q100 -16 112 -5" fill="none" class="steel" stroke-width="2.4"/></g><path data-at="flapA" d="M0 0H-6V-2H0Z" ${brass}/><path data-at="flapB" d="M0 0H6V-2H0Z" ${brass}/>${rod('pumpRod',3.4)}`)}
${part('jacket',`<path d="M166 145H234V152H227V306H234V318H166V306H173V152H166Z" ${cut}/><path d="M171 152H176V306H171ZM224 152H229V306H224Z" fill="${colours.steam}"/><path d="M168.500 152H171V306H168.500ZM229 152H231.500V306H229Z" ${cut}/>`)}
${part('cylinder',`<path d="M172.700 151H176.200V307H172.700ZM223.800 151H227.300V307H223.800Z" ${cut}/>${box(176.2,151,47.6,156,`fill="${colours.spent}"`)}<path data-at="above"/><path data-at="below"/>${drops('above')}${drops('below')}<path d="M191 133H195.500V146H191ZM204.500 133H209V146H204.500ZM188 131H196V135H188ZM204 131H212V135H204Z" fill="url(#seIron)" stroke="#39454c" stroke-width=".9"/><path d="M195.500 137H197.700V151H195.500ZM202.300 137H204.500V151H202.300Z" ${brass}/>`)}
${part('duct',`${pipe('M140 132H131V280H140',7,colours.steam)}${flow('duct',ways.duct,'live')}`)}
${part('exhaust',`${pipe('M140 176H116V338Q116 350 128 354Q148 358 148 375',8.5,colours.spent,'exhaustFill')}${pipe('M140 325H116',8.500,colours.spent,'exhaustFill2')}<path d="M116 318V332" stroke="${colours.spent}" stroke-width="8.500" data-at="exhaustFill3"/>${flow('exhaust',ways.exhaust,'spent')}`)}
${part('valves',`${chest(119,68)}${chest(267,70)}${room(122,21,'',colours.steam)}${room(146,18,'midTop',colours.steam)}${room(167,17,'',colours.spent)}${room(270,21,'',colours.steam)}${room(294,18,'midBottom',colours.spent)}${room(315,19,'',colours.spent)}
<path d="M134 127.500H140V136.500H134Z" fill="${colours.steam}"/><path d="M134 275.500H140V284.500H134Z" fill="${colours.steam}"/><path d="M134 171.500H140V180.500H134ZM134 320.500H140V329.500H134Z" fill="${colours.spent}"/>
<path d="M162 151.500H176.500V158.500H162Z" data-at="portTop" stroke="#39454c" stroke-width="1"/><path d="M162 300H176.500V307H162Z" data-at="portBottom" stroke="#39454c" stroke-width="1"/><path d="M161 152H164V158H161ZM175.500 152H178V158H175.500Z" data-at="portTop2"/><path d="M161 300.500H164V306.500H161ZM175.500 300.500H178V306.500H175.500Z" data-at="portBottom2"/>
${[143,164,291,312].map(y=>`<path d="M146 ${y-.4}H154V${y+3.4}H146Z" data-at="seat${y}"/>`).join('')}
${flow('inTop',ways.inTop,'live')}${flow('inBottom',ways.inBottom,'live')}${flow('outTop',ways.outTop,'spent')}${flow('outBottom',ways.outBottom,'spent')}
${valve('steamTop',143)}<path d="M150 141V108" class="steel" stroke-width="2"/><path d="M146.500 109.500H153.500V112H146.500Z" ${brass}/></g>
${valve('steamBottom',291)}<path d="M150 289V256" class="steel" stroke-width="2"/><path d="M146.500 257.500H153.500V260H146.500Z" ${brass}/></g>
${valve('spentTop',164)}<path d="M150 165V190" class="steel" stroke-width="2"/></g>${valve('spentBottom',312)}<path d="M150 313V340" class="steel" stroke-width="2"/></g>`)}
${part('piston',`<g data-at="piston"><path d="M176.600 -9H223.400V9H176.600Z" class="iron"/><path d="M176.600 -4H181V4H176.600ZM219 -4H223.400V4H219Z" fill="#a78a5a" stroke="#5d4a28" stroke-width=".7"/><path d="M193 -9L196.500 -17H203.500L207 -9Z" class="iron"/></g>${rod('pistonRod',5)}`)}
${part('governor',`<path d="M${sunX} 287H36M${sunX} 313H36" stroke="#8a5a34" stroke-width="2"/><circle cx="36" cy="300" r="13" fill="url(#seWood)" stroke="#5d3f20"/><g data-at="pulley"><path d="M-10 0H10M0 -10V10" stroke="#5d3f20" stroke-width="2"/></g>
<path d="M26 312H46V320H26Z" fill="url(#seIron)" stroke="#39454c"/><path d="M33.800 74H38.200V287H33.800Z" fill="url(#seSteel)" stroke="#39454c" stroke-width=".7"/><g data-at="spin" stroke="#39454c" stroke-width=".8"></g><path d="M24 283H48L42 277H30ZM29 180H43V184H29Z" fill="url(#seIron)" stroke="#39454c" stroke-width=".8"/>
<g data-at="arms"></g><path data-at="collar" d="M30 -3.500H42V3.500H30Z" ${brass}/><path data-at="crank" class="steel" stroke-width="2.6" fill="none"/><path d="M52 37H56V87H52Z" fill="url(#seIron)" stroke="#39454c" stroke-width=".7"/><circle cx="54" cy="87" r="2.6" class="pin"/>`)}
${part('gear',`<path d="M98.200 0H101.800V120H98.200Z" class="iron" data-at="plug"/><g data-at="pegs"><path d="M96 0H107V5H96Z" ${brass}/><path d="M96 63H107V68H96Z" ${brass}/></g>
<path d="M114 217H122V233H114Z" fill="url(#seIron)" stroke="#39454c"/>${rod('rodA',2.2)}${rod('rodB',2.2)}${rod('armA1',2.8)}${rod('armA2',2.8)}${rod('armB1',2.8)}${rod('armB2',2.8)}${rod('valveLever',4)}
${[[120.3,190],[120.3,262],[135.5,114],[135.5,342]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" class="pin"/>`).join('')}<circle cx="118" cy="225" r="3" class="pin"/>`)}
${part('sunplanet',`<path d="M${sunX-17} 320L${sunX-9} 292H${sunX+9}L${sunX+17} 320Z" fill="url(#seIron)" stroke="#39454c"/><g data-at="sun"><path d="${gear(30.5,size.teeth)}" fill="#d0a950" stroke="#6d5320"/><circle r="21" fill="none" stroke="#a37f33" stroke-width="2"/><path d="M-2.500 -8H2.500V-16H-2.500Z" fill="#6d5320"/><circle r="8" fill="url(#seIron)" stroke="#39454c"/></g><g data-at="planet"><path d="${gear(30.5,size.teeth)}" fill="#e2c277" stroke="#6d5320"/><circle r="21" fill="none" stroke="#a37f33" stroke-width="2"/></g>`)}
${part('conrod',`<g data-at="conrod"><path d="M0 -6L60 -8H230L292 -7V7L230 8H60L0 6Z" fill="url(#seWood)" stroke="#7a5630"/><path d="M-8 -8H26V8H-8ZM266 -10H316V10H266Z" fill="url(#seIron)" stroke="#39454c"/><circle cx="276" cy="0" r="1.800" class="pin"/><circle cx="288" cy="0" r="1.800" class="pin"/><circle cx="312" cy="0" r="1.800" class="pin"/></g><path data-at="tie" class="steel" stroke-width="7"/><circle cx="${sunX}" cy="${sunY}" r="6" class="pin"/>${pin('planetPin',6)}`)}
${part('parallel',`${rod('linkA',7,'steel')}${rod('linkB',7,'steel')}${rod('tieBar',3.6)}${rod('bridle',3.6)}${pin('anchor',3.6)}${pin('corner',3.6)}${pin('pumpPin',3)}${pin('head',4)}`)}
${part('beam',`<g data-at="beam"><path d="M-208 -10L-60 -20H60L208 -10V10L60 20H-60L-208 10Z" fill="url(#seWood)" stroke="#7a5630" stroke-width="1.200"/><path d="M-200 -3H200M-190 4H190" stroke="#9a6f41" stroke-width=".8"/>${[-206,-128,-24,18,92,190].map(x=>`<path d="M${x} ${-11-(1-Math.min(1,Math.abs(x+4)/200))*10}h${Math.abs(x)>180?16:8}V${11+(1-Math.min(1,Math.abs(x+4)/200))*10}h-${Math.abs(x)>180?16:8}Z" fill="url(#seIron)" stroke="#39454c" stroke-width=".9"/>`).join('')}</g><circle r="9" class="pin"/><circle r="3" fill="#39454c"/>${pin('left',5)}${pin('end',5)}${pin('half',4)}`)}
<g data-at="signs"></g>
</svg>`
}

/** Joins the drawing to the engine: draw(state) moves all parts. */
export function animate(svg){
  const all={},flows=[...svg.querySelectorAll('[data-flow]')],clouds={above:[...svg.querySelectorAll('[data-cloud=above]')],below:[...svg.querySelectorAll('[data-cloud=below]')]}
  for(const el of svg.querySelectorAll('[data-at]'))all[el.dataset.at]=el
  const set=(name,attributes)=>{for(const [k,v] of Object.entries(attributes))all[name].setAttribute(k,v)}
  const n=v=>v.toFixed(2),move=(name,x,y,turn=0)=>set(name,{transform:`translate(${n(x)} ${n(y)})`+(turn?` rotate(${n(turn)})`:'')})
  const line=(name,[x1,y1],[x2,y2])=>set(name,{x1:n(x1),y1:n(y1),x2:n(x2),y2:n(y2)})
  const dot=(name,[x,y])=>set(name,{cx:n(x),cy:n(y)})
  const flames=[...all.flames.children],bubbles=[...all.bubbles.children],fill=(names,colour)=>{for(const name of names)all[name].setAttribute('fill',colour)}
  all.arms.innerHTML='<line class="steel" stroke-width="3"/><line class="steel" stroke-width="3"/><line class="steel" stroke-width="2.200"/><line class="steel" stroke-width="2.200"/><circle r="6.500" fill="url(#seBall)" stroke="#6d5320"/><circle r="6.500" fill="url(#seBall)" stroke="#6d5320"/><circle cx="36" cy="112" r="2.600" class="pin"/>'
  const arms=[...all.arms.children],line2=(el,x1,y1,x2,y2)=>{el.setAttribute('x1',n(x1));el.setAttribute('y1',n(y1));el.setAttribute('x2',n(x2));el.setAttribute('y2',n(y2))}
  const wave=(x1,x2,y,floor,time,high)=>{
    let d=`M${x1} ${floor}V${n(y)}`
    for(let x=x1;x<=x2;x+=6)d+=`L${x} ${n(y+high*Math.sin(x*.21+time*2.1)+high*.5*Math.sin(x*.47-time*3))}`
    return d+`L${x2} ${n(y)}V${floor}Z`
  }
  return function draw(s,time){
    const j=joints(s.turn),v=lever(s.turn),{down,up}=valves(s.turn),drop=falling(s.turn),at=(j.piston-top)/(bottom-top)
    set('wheel',{transform:`translate(${sunX} ${sunY}) rotate(${n(degrees(j.wheel))})`})
    move('sun',sunX,sunY,degrees(j.wheel));move('planet',...j.planet,degrees(j.lean));move('conrod',...j.left,degrees(j.lean))
    set('tie',{d:`M${sunX} ${sunY}L${n(j.planet[0])} ${n(j.planet[1])}`})
    dot('planetPin',j.planet)
    set('beam',{transform:`rotate(${n(degrees(j.tilt))})`})
    for(const name of ['left','end','half','corner','anchor','head'])dot(name,j[name])
    dot('pumpPin',j.pump)
    line('linkA',j.end,j.head);line('linkB',j.half,j.corner);line('tieBar',j.corner,j.head);line('bridle',j.anchor,j.corner)
    line('pistonRod',j.head,[200,j.piston-16]);move('piston',0,j.piston)
    // The cylinder above and below the piston.
    const high=j.piston-9,low=j.piston+9
    set('above',{d:`M176.200 151H223.800V${n(high)}H176.200Z`,fill:tint(s.above)});set('below',{d:`M176.200 ${n(low)}H223.800V307H176.200Z`,fill:tint(s.below)})
    for(const [name,a,b,p] of [['above',151,high,s.above],['below',low,307,s.below]]){
      const shown=clamp((p-6)/100)*cloud.length
      clouds[name].forEach((el,i)=>{
        const [u,w]=cloud[i],x=179+42*clamp(u+.03*Math.sin(time*3+i)),y=a+2+(b-a-4)*clamp(w+.03*Math.cos(time*2.6+i*2))
        el.setAttribute('cx',n(x));el.setAttribute('cy',n(y));el.setAttribute('opacity',n(clamp(shown-i,.12)*.8))
      })
    }
    fill(['midTop','portTop','portTop2'],tint(s.above));fill(['midBottom','portBottom','portBottom2'],tint(s.below))
    fill(['seat143'],down?tint(s.above):'#66757e');fill(['seat164'],up?tint(s.above):'#66757e');fill(['seat291'],up?tint(s.below):'#66757e');fill(['seat312'],down?tint(s.below):'#66757e')
    // The spent steam fills its pipe most just after a valve has opened.
    const puff=Math.max(up*s.above,down*s.below,condenser),haze=tint(condenser+(puff-condenser)*.6)
    for(const name of ['exhaustFill','exhaustFill2','exhaustFill3'])all[name].setAttribute('stroke',haze)
    all.condenserSteam.setAttribute('fill',tint(condenser+(puff-condenser)*.25))
    // Valve gear: pegs on the plug rod push the lever, which pulls one rod down and the other up.
    const way=(bottom-top)/2,ride=at*way,lean=Math.asin(v*4/14),reach=11*Math.sin(lean),gain=2.23
    move('pegs',0,229+ride-way-5);set('plug',{transform:`translate(0 ${n(150+ride-61)})`})
    line('valveLever',[118-17*Math.cos(lean),225+17*Math.sin(lean)],[118+20*Math.cos(lean),225-20*Math.sin(lean)])
    line('rodA',[107,190+reach],[107,262+reach]);line('rodB',[129,114-reach],[129,342-reach])
    const arm=(name,x,pivot,y,by)=>line(name,[x,y+by],[151,y-by*(151-pivot)/(pivot-x)])
    arm('armA1',107,120.3,190,reach);arm('armA2',107,120.3,262,reach);arm('armB1',129,135.5,114,-reach);arm('armB2',129,135.5,342,-reach)
    const lift=f=>-f*.65*3.14*gain
    move('steamTop',0,lift(down));move('spentBottom',0,lift(down));move('steamBottom',0,lift(up));move('spentTop',0,lift(up))
    // Condenser, air pump and pumps.
    line('pumpRod',j.pump,[100,j.bucket-13]);move('bucket',0,j.bucket)
    const open=drop?-38:0
    move('flapA',97,j.bucket-5,-open);move('flapB',103,j.bucket-5,open)
    const held=drop?18*clamp((at-.8)/.2):Math.min(18,j.bucket-5-371),floor=drop?Math.min(456,Math.max(442,j.bucket+6)):442
    set('pumpAbove',{d:`M86 ${n(j.bucket-5-Math.max(0,held))}H114V${n(j.bucket-5)}H86Z`});set('pumpBelow',{d:`M86 ${n(Math.min(456,floor))}H114V456H86Z`})
    const pouring=!drop&&j.bucket-5-18<374
    move('wellFlap',83,370,pouring?34:0);move('foot',122,444,drop?0:28)
    set('wellWater',{d:wave(54,86,368-(pouring?1.5:0),400,time,.5)});set('cisternWater',{d:wave(41,177,351,469,time,.8)})
    const feedPoint=[70*Math.cos(j.tilt),70*Math.sin(j.tilt)],plunger=306+feedPoint[1]*.8
    dot('feedPin',feedPoint);line('feedRod',feedPoint,[70,plunger]);move('plunger',0,plunger-2)
    const coldPoint=[-60*Math.cos(j.tilt),-60*Math.sin(j.tilt)],cold=382+coldPoint[1]
    dot('coldPin',coldPoint);line('coldRod',coldPoint,[-60,cold-14]);move('coldBucket',0,cold)
    // On this side of the beam the pump goes up when the piston goes down.
    move('coldFlap',-56,cold-5,drop?0:35);move('coldFoot',-55.500,432,drop?35:0)
    // Governor and throttle.
    const a=s.balls,turning=2.2*j.wheel,flat=.72+.28*Math.abs(Math.cos(turning)),side=Math.sin(a)*flat,hang=Math.cos(a)
    line2(arms[0],36+16*side,112-16*hang,36-size.ball*side,112+size.ball*hang);line2(arms[1],36-16*side,112-16*hang,36+size.ball*side,112+size.ball*hang)
    const collar=112-32*hang
    line2(arms[2],36+16*side,112-16*hang,36,collar);line2(arms[3],36-16*side,112-16*hang,36,collar)
    arms[4].setAttribute('cx',n(36-size.ball*side));arms[5].setAttribute('cx',n(36+size.ball*side));arms[4].setAttribute('cy',n(112+size.ball*hang));arms[5].setAttribute('cy',n(112+size.ball*hang))
    move('collar',0,collar);move('pulley',36,300,degrees(j.wheel)%360)
    const swing=(collar-86.500)/18,pull=14*swing
    set('crank',{d:`M36 ${n(collar)}L54 87L${n(54-pull)} 73`});line('throttleBar',[54-pull,73],[262-pull,73]);set('bell',{d:`M${n(262-pull)} 73L262 87L276 ${n(87-pull)}`})
    const shut=(1-s.open)*78
    move('disc',262,132,-shut);line('throttleRod',[276,87-pull],[262+12*Math.cos(shut*Math.PI/180),132-12*Math.sin(shut*Math.PI/180)])
    // Fire and water in the boiler move with time alone, not with the piston.
    flames.forEach((el,i)=>el.setAttribute('transform',`translate(${el.dataset.x} 316) scale(${n(1+.15*Math.sin(time*7+i*2))} ${n(.95+.28*Math.sin(time*9+i*1.7))}) skewX(${n(-8+7*Math.sin(time*5+i))})`))
    set('boilerWater',{d:wave(326,506,217,292,time,1)})
    bubbles.forEach((el,i)=>{const [u,w]=cloud[i],f=(w+time*(.35+.25*u))%1;el.setAttribute('cx',n(334+160*u+2*Math.sin(time*4+i)));el.setAttribute('cy',n(280-60*f));el.setAttribute('r',n(.8+1.3*f))})
    const f=s.flow,run={main:f.steam*.5,duct:f.below*.6,inTop:f.above*.6,inBottom:f.below*.6,outTop:f.outAbove*.6,outBottom:f.outBelow*.6,exhaust:f.out*.6,toPump:f.water*.5,feed:f.water*.25,cold:f.water*.7,gas:time*22,spray:f.water*1.5}
    const seen={inTop:down,inBottom:up,duct:.3+up,outTop:up,outBottom:down}
    for(const el of flows){
      const gap=+el.dataset.gap
      el.setAttribute('stroke-dashoffset',n(-(run[el.dataset.flow]%gap)))
      el.setAttribute('opacity',n(clamp(seen[el.dataset.flow]??1)))
    }
    return j
  }
}
