import {TAU,box,brass,clamp,cloud,cut,defs,degrees,fillRoom,flow,gasColour,gear,handles,iron,part,pin,pipe,rod} from '../kit.js'
import {above,axle,bell,inlet,joints,lineOf,outlet,portAt,shaft,side,size,slider,sparking,times} from './motion.js'

// The engine of Benz's car of 1886, cut open: from the side at the top, from above below it. One unit is 2 millimetres.
const half=size.bore/2,throwing=size.stroke/2,end=135,counter=[-335,60]
export const colours={mixture:'#d9e3a4',press:'#f2cf62',fire:'#ef6a2a',spent:'#b5a99f',cold:'#79b4d8',fuel:'#c99a3a',air:'#cfe3ee'}
const ways={
  air:'M-190 60V148',mixture:'M-105 104V-40H4V-13H22V14',outlet:'M22 66V90H64V155H44',tail:'M-60 155H-84V196H-420',
  vapour:'M62 6V-74',back:'M122 -66V6',wire:'M-226 150H-214V40H-24'
}
const cloudOf=name=>`<g data-at="${name}">${cloud.map(()=>'<circle class="drop" r="1.200"/>').join('')}</g>`
// The push rod of the exhaust valve runs from the cam on the upper shaft to the bell crank.
const knee=[bell[0],bell[1]-24],reach=Math.hypot(knee[0]-shaft[0],knee[1]-shaft[1]),way=[(knee[0]-shaft[0])/reach,(knee[1]-shaft[1])/reach],camRound=17,camLift=6
const cam=()=>{
  const points=[],angle=Math.atan2(way[1],way[0])
  for(let i=0;i<180;i++){const turn=i*TAU/90,at=angle-turn/2,r=camRound+camLift*outlet(turn);points.push((r*Math.cos(at)).toFixed(2)+' '+(r*Math.sin(at)).toFixed(2))}
  return 'M'+points.join('L')+'Z'
}
/** Cylinder, jacket and head in section around the line y. */
const body=y=>`<path d="M-14 ${y-41}H0V${y+41}H-14Z" ${cut}/><path d="M0 ${y-37}H${end-8}V${y-27.5}H0ZM0 ${y+27.5}H${end-8}V${y+37}H0Z" fill="${colours.cold}"/><path d="M0 ${y-41}H${end}V${y-half}H0V${y-27.5}H${end-8}V${y-37}H0ZM0 ${y+41}H${end}V${y+half}H0V${y+27.5}H${end-8}V${y+37}H0Z" ${cut}/>`
const piston=`<path d="M0 ${.4-half}H${size.pistonLong}V${6-half}H7V${half-6}H${size.pistonLong}V${half-.4}H0Z" class="iron"/>${[4,9,14].map(x=>`<path d="M${x} ${-half}h2.400v3h-2.400ZM${x} ${half}h2.400v-3h-2.400Z" fill="#e6ecee" stroke="#39454c" stroke-width=".5"/>`).join('')}<path d="M${size.pinBack-6} -9H${size.pinBack+6}V9H${size.pinBack-6}Z" class="iron"/>`

export function engineDrawing(name,t=en=>en){
  const spokes=Array.from({length:6},(_,i)=>`<path d="M-8 -16L-5.500 -138H5.500L8 -16Z" transform="rotate(${i*60})"/>`).join('')
  return `<svg class="engineDrawing" viewBox="-514 -125 1028 605" role="img" aria-label="${name}">
${defs}
<rect x="-1500" y="-1100" width="3000" height="2700" fill="#f8f4ea"/>
<g class="house">
<image href="./inventions/plates/benz.webp" x="-500" y="232" width="350" height="220"/><rect x="-500" y="232" width="350" height="220" fill="none" stroke="#c9bba3"/>
<g fill="#6b5f4e" font-size="11" font-family="inherit"><text x="-500" y="467">${t('The engine in the car, from the US patent','Der Motor im Wagen, aus dem US-Patent')}</text><text x="430" y="45">${t('From the side','Von der Seite')}</text><text x="430" y="325">${t('From above','Von oben')}</text></g></g>
${part('belt',`<g data-at="counter"><circle r="44" ${iron}/><circle r="37" fill="#8b989f"/><path d="M-37 0H37M0 -37V37" stroke="#55626a" stroke-width="7"/><circle r="8" ${iron}/></g><g data-at="pulley"><circle r="36" ${iron}/><circle r="30" fill="#8b989f"/><path d="M-30 0H30M0 -30V30" stroke="#55626a" stroke-width="5"/></g><path data-at="strap" d="M${axle} -116.500L${counter[0]} 13.500M${axle} -39.500L${counter[0]} 106.500" stroke="#8a5a33" stroke-width="5"/><path d="M${axle} -116.500A38.500 38.500 0 0 1 ${axle} -39.500M${counter[0]} 13.500A46.500 46.500 0 0 0 ${counter[0]} 106.500" fill="none" stroke="#8a5a33" stroke-width="5"/><path data-at="marks" d="M${axle} -116.500L${counter[0]} 13.500M${counter[0]} 106.500L${axle} -39.500" stroke="#e6c79f" stroke-width="1.600" stroke-dasharray="6 24"/>`)}
${part('tank',`${pipe('M62 6V-64',7,colours.cold)}${pipe('M122 6V-64',7,colours.cold)}<path d="M36 -118H152V-62H36Z" ${brass}/><path d="M41 -113H147V-67H41Z" fill="#eef4f6"/><path d="M41 -92H147V-67H41Z" fill="${colours.cold}"/><path d="M86 -124H102V-118H86Z" ${brass}/>${[52,72,94,116,136].map(x=>`<path d="M${x} -94q-4 -5 0 -9t0 -9" fill="none" stroke="#b9c9cf" stroke-width="1.500"/>`).join('')}${flow('water',ways.vapour,'water thin',9)}${flow('water',ways.back,'water thin',9)}`)}
${part('carburettor',`${pipe('M-190 56V150',6,colours.air)}<path d="M-206 92H-84V182H-206Z" fill="#c67a4a" stroke="#6b3a1d"/><path d="M-201 97H-89V177H-201Z" fill="${colours.mixture}"/><path d="M-201 132H-89V177H-201Z" fill="${colours.fuel}"/>${pipe('M-190 97V150',5,colours.air)}<path d="M-206 182H-84V190H-206Z" fill="${colours.spent}" stroke="#6b3a1d"/><path d="M-160 82H-136V92H-160Z" ${brass}/>${[[-184,146],[-178,140],[-170,148],[-164,139]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.400" fill="#f4f7dc" stroke="#8a6a20" stroke-width=".6"/>`).join('')}${flow('air',ways.air,'spent thin',9)}`)}
${part('gasslide',`${pipe('M-105 97V-40H4V-18',9,colours.mixture)}<path d="M-64 -54H-42V-26H-64Z" ${brass}/><path d="M-60 -44.500H-46V-35.500H-60Z" fill="${colours.mixture}"/><g data-at="gate"><path d="M-55 -45H-51V-35H-55ZM-54 -45V-72H-52V-45Z" ${iron}/><circle cx="-53" cy="-73" r="4.500" ${brass}/></g>`)}
${part('ignition',`<path d="M-312 128H-226V190H-312Z" fill="url(#seWood)" stroke="#7a5630"/><path d="M-304 140H-258V160H-304Z" fill="#8a3d22" stroke="#4d2010"/>${Array.from({length:11},(_,i)=>`<path d="M${-301+i*4} 140V160" stroke="#c97a4f"/>`).join('')}<path d="M-250 138H-234V184H-250Z" fill="#dfe6e9" stroke="#39454c"/><path d="M-247 134V138M-237 134V138" stroke="#39454c" stroke-width="2.500"/><path d="M-304 168H-258V184H-304Z" fill="#dfe6e9" stroke="#39454c"/><path d="${ways.wire}" fill="none" stroke="#8a3d22" stroke-width="2.200"/><path data-at="current" d="${ways.wire}" fill="none" stroke="#fff06a" stroke-width="1.600" stroke-dasharray="7 5"/><path d="M-14 34.500H-3V45.500H-14Z" ${brass}/><path d="M-26 36.500H-14V43.500H-26Z" fill="#fbfaf4" stroke="#39454c"/><path d="M-24 40H4M-3 46H5V43" fill="none" stroke="#39454c" stroke-width="1.300"/>`)}
${part('exhaust',`${pipe('M30 90H64V155H40',9,colours.spent)}${pipe('M-60 155H-84V196H-430',7,colours.spent)}<path d="M-64 141H44V169H-64Z" ${iron}/><path d="M-59 146H39V164H-59Z" fill="${colours.spent}"/><path d="M-30 146V158M0 152V164M20 146V158" stroke="#55626a" stroke-width="2"/>`)}
${part('pushrod',`<line data-at="push" class="steel" stroke-width="3.400"/>`)}
${part('frame',`<path d="M${end} 0H${axle+62}V12H${end}ZM${end} 68H${axle+62}V80H${end}Z" ${iron}/><path d="M${axle+50} 12H${axle+62}V68H${axle+50}Z" ${iron}/><path d="M${axle-11} -5H${axle+11}V15H${axle-11}ZM${axle-11} 65H${axle+11}V85H${axle-11}Z" ${brass}/><path d="M${axle-12} 134H${axle+12}V146H${axle-12}Z" ${iron}/>`)}
${part('jacket',`${body(side)}`)}
${part('cylinder',`<path data-at="gas"/>${cloudOf('dots')}`)}
${part('slide',`<path d="M-46 -19H86V-1H-46Z" ${cut}/><path d="M-43 -16H83V-1H-43Z" data-at="chest"/><path d="M12 -1H32V17.500H12Z" ${cut}/><path d="M16 -1H28V17.500H16Z" data-at="port"/><g data-at="slider"><path d="M-38 -6H-6V-1H-38ZM6 -6H16V-1H6Z" class="iron"/></g>${rod('sliderRod',3)}${flow('inlet',ways.mixture,'spent thin',9)}`)}
${part('valve',`<path d="M8 81H36V102H8Z" ${cut}/><path d="M9.500 62.500H34.500V84H9.500Z" ${cut}/><path d="M14 62.500H30V84H34V97H11V84H14Z" fill="${colours.spent}"/><path d="M30 85.500H40V94.500H30Z" fill="${colours.spent}"/>${flow('outlet',ways.outlet,'smoke',12)}${flow('tail',ways.tail,'smoke thin',12)}<g data-at="poppet"><path d="M12 -1H32L28 3H16Z" ${brass}/><path d="M22 2V46" class="steel" stroke-width="3"/></g><g data-at="bell"><path d="M-3.500 3.500V-26H3.500V-3.500H22V3.500Z" ${iron}/><circle r="2.600" class="pin"/></g>`)}
<path data-at="hidden" stroke="#39454c" stroke-width="1.100" stroke-dasharray="4 4" opacity=".55"/>
${part('gears',`<g data-at="bevel"><path d="${gear(23,24)}" fill="#c4a052" stroke="#6d5320"/><circle r="17" fill="#8f7434" opacity=".4"/></g>`)}
${part('crank',`<path d="M${axle-4.500} -58H${axle+4.500}V26H${axle-4.500}ZM${axle-4.500} 54H${axle+4.500}V136H${axle-4.500}Z" class="steel" fill="url(#seSteel)" stroke="#39454c" stroke-width=".7"/><path data-at="webs" ${iron}/><path data-at="pinSide" class="iron"/>`)}
<g class="part" data-part="gears"><path d="M${axle-13} -45H${axle+13}L${axle+8} -56H${axle-8}Z" fill="#c4a052" stroke="#6d5320"/><path data-at="teeth" stroke="#6d5320" stroke-width="1.200"/></g>
${part('flywheel',`<path d="M${axle-150} 100H${axle+150}V118H${axle-150}Z" ${iron}/><path d="M${axle-150} 104H${axle+150}" stroke="#a9b4ba" stroke-width="1.600"/><path data-at="edge" stroke="#2f3a40" stroke-width="1.400"/><path d="M${axle-16} 96H${axle+16}V122H${axle-16}Z" ${iron}/>
<g data-at="wheel"><g ${iron}>${spokes}</g><circle r="142" fill="none" stroke="#39454c" stroke-width="17"/><circle r="142" fill="none" stroke="#6b7982" stroke-width="15"/><circle r="137" fill="none" stroke="#8b989f"/><circle cy="-142" r="3.500" fill="#e4c273"/><circle r="17" ${iron}/></g>`)}
${part('jacket',body(above))}
${part('cylinder',`<path data-at="gasAbove"/>${cloudOf('dotsAbove')}<path d="M16 ${above-6}H28V${above+6}H16Z" fill="none" stroke="#39454c" stroke-dasharray="2.500 2"/>`)}
${part('ignition',`<path d="M-26 ${above-3.500}H-14V${above+3.500}H-26Z" fill="#fbfaf4" stroke="#39454c"/><path d="M-14 ${above-5.500}H-3V${above+5.500}H-14Z" ${brass}/><path d="M-24 ${above}H4" stroke="#39454c" stroke-width="1.300"/>${['spark','sparkAbove'].map((n,i)=>`<g data-at="${n}" transform="translate(6 ${i?above:side})"><circle r="9" fill="#fff06a" opacity=".5"/><path d="M0 -10L2 -3L9 -5L4 1L9 7L1 4L-2 11L-3 3L-8 0L-2 -2Z" fill="#fff" stroke="#f0a020"/></g>`).join('')}`)}
${part('piston',`<g data-at="piston">${piston}</g><g data-at="pistonAbove">${piston}</g>`)}
${part('rod',`<path data-at="barSide" class="iron"/><g data-at="rodAbove"><path d="M0 -4.500H${size.rod}V4.500H0Z" class="iron"/><circle r="8" class="iron"/><circle cx="${size.rod}" r="10" ${brass}/></g><circle data-at="wrist" class="pin" r="4"/>`)}
${part('crank',`<g data-at="crankAbove"><path d="M4 -9H-${throwing}A9 9 0 0 0 -${throwing} 9H4L10 17Q32 14 32 0Q32 -14 10 -17Z" ${iron}/><circle r="7" class="pin"/><circle cx="-${throwing}" r="5" class="pin"/></g>`)}
${part('cam',`<path data-at="cam" d="${cam()}" fill="#dfe6e9" stroke="#39454c"/><circle data-at="roller" r="4" ${brass}/>`)}
${part('eccentric',`<g data-at="strapRing"><circle r="30" fill="#cfa650" fill-opacity=".3" stroke="#6d5320" stroke-width="4.500"/><circle r="30" fill="none" stroke="#dcb866" stroke-width="2.600"/></g>${rod('eccentricRod',4)}${pin('lug',3)}<circle cx="${axle}" cy="${shaft[1]}" r="5" class="pin"/>`)}
${part('oiler',[[axle+24,0],[100,-1]].map(([x,y])=>`<path d="M${x-2} ${y}V${y-6}H${x+2}V${y}Z" ${brass}/><path d="M${x-6} ${y-24}H${x+6}V${y-6}H${x-6}Z" fill="#f6ecc9" stroke="#6d5320"/><path d="M${x-5.500} ${y-17}H${x+5.500}V${y-6.500}H${x-5.500}Z" fill="#d6a93c"/>`).join(''))}
<g data-at="signs"></g>
</svg>`
}

/** Joins the drawing to the engine: draw(state,time) moves all parts. */
export function animate(svg){
  const {all,set,n,move,line,dot,stream}=handles(svg),dots=[...all.dots.children],dotsAbove=[...all.dotsAbove.children]
  return function draw(s,time){
    const turn=s.turn,j=joints(turn),pinX=j.pin[0],{centre,lug,off}=slider(turn),open=outlet(turn),burnt=turn>times.fire[0]+.05||turn<.1,shareIn=clamp(.15+s.mass*.6)
    const colour=gasColour(s.heat,burnt,colours.mixture)
    for(const [gas,d,y] of [['gas',dots,side],['gasAbove',dotsAbove,above]]){
      set(gas,{d:`M0 ${y-half}H${n(j.face)}V${y+half}H0Z`,fill:colour})
      fillRoom(d,[2,y-half+2,j.face-2,y+half-2],shareIn,time,n)
    }
    move('piston',j.face,side);move('pistonAbove',j.face,above)
    // From the side the crank pin only seems to go to and fro.
    set('barSide',{d:`M${n(j.wrist)} ${side-5}H${n(pinX)}V${side+5}H${n(j.wrist)}Z`});dot('wrist',[j.wrist,side])
    const [a,b]=[Math.min(pinX,axle)-8,Math.max(pinX,axle)+8]
    set('webs',{d:`M${n(a)} 24H${n(b)}V31H${n(a)}ZM${n(a)} 49H${n(b)}V56H${n(a)}Z`});set('pinSide',{d:`M${n(pinX-5)} 31H${n(pinX+5)}V49H${n(pinX-5)}Z`})
    const pinned=[pinX,above+j.pin[1]]
    move('rodAbove',j.wrist,above,degrees(Math.atan2(pinned[1]-above,pinned[0]-j.wrist)))
    move('crankAbove',axle,above,-degrees(turn));move('wheel',axle,above,-degrees(turn))
    // Marks on the rim and teeth of the small bevel wheel, both seen on their edge.
    set('edge',{d:Array.from({length:12},(_,i)=>i*TAU/12-turn).filter(v=>Math.sin(v)>0).map(v=>`M${n(axle+149*Math.cos(v))} 106V117`).join('')||'M0 0'})
    set('teeth',{d:Array.from({length:12},(_,i)=>i*TAU/12-turn).filter(v=>Math.sin(v)>0).map(v=>`M${n(axle+12.500*Math.cos(v))} -45.500L${n(axle+7.700*Math.cos(v))} -55.500`).join('')||'M0 0'})
    move('bevel',...shaft,degrees(j.half));move('pulley',...shaft,degrees(j.half));move('counter',...counter,degrees(j.half)*36/44);move('cam',...shaft,degrees(j.half))
    set('marks',{'stroke-dashoffset':n(j.half*38%30)})
    move('strapRing',...centre);line('eccentricRod',[centre[0]+(lug-centre[0])*.2,centre[1]+(lineOf-centre[1])*.2],[lug,lineOf]);dot('lug',[lug,lineOf]);move('slider',portAt+off,0);line('sliderRod',[portAt+off+15,lineOf],[lug,lineOf])
    // Cam, roller, push rod and bell crank lift the exhaust valve.
    const push=camRound+camLift*open+4,roller=[shaft[0]+way[0]*push,shaft[1]+way[1]*push],swing=Math.asin(camLift*open/24),top=[bell[0]-24*Math.sin(swing),bell[1]-24*Math.cos(swing)]
    dot('roller',roller);line('push',roller,top);set('hidden',{d:`M${n(roller[0])} ${n(roller[1])}L${n(top[0])} ${n(top[1])}`})
    move('bell',...bell,-degrees(swing));move('poppet',0,side+half-20*Math.sin(swing))
    const spark=sparking(turn)?.5+.5*Math.abs(Math.sin(turn*40)):0
    for(const name of ['spark','sparkAbove','current'])set(name,{opacity:n(spark)})
    move('gate',0,-(s.gas/100)*10)
    set('chest',{fill:colours.mixture});set('port',{fill:inlet(turn)>.02?colours.mixture:colour})
    const q=s.flow
    stream({air:q.in,inlet:q.in,outlet:q.out,tail:q.out,water:q.water*.5},{air:inlet(turn)*2,inlet:inlet(turn)*2,outlet:open*2,tail:.8})
    return j
  }
}
