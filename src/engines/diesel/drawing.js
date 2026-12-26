import {TAU,box,brass,brick,clamp,cloud,cut,defs,degrees,fillRoom,flow,gasColour,gear,handles,iron,part,pin,pipe,rod,wood} from '../kit.js'
import {inlet,joints,needle,outlet,size,times} from './motion.js'

// Diesel's engine of 1897 from the front, cut open. One unit is 6 millimetres; the crankshaft lies at 0,300.
const half=size.bore/2,{axle,head}=size,cams=-132,base=8
export const colours={air:'#cfe3ee',press:'#f2cf62',fire:'#ef6a2a',spent:'#b5a99f',cold:'#79b4d8',fuel:'#8f7a2c',blast:'#a9d6c9'}
const ways={
  inlet:'M-95 60V-66H-13V-44',outlet:'M13 -44V-66H225V318H300',cold:'M-70 440V62H-38',water:'M-31 62V-30',warm:'M38 -30H142V440',
  suck:'M-120 78V48H-300V108',blast:'M-300 100V-88H-3V-44',fuel:'M160 -106V-74H68',dose:'M56 -92H4V-46'
}
const camshape=name=>`<path data-at="${name}" ${brass}/>`
const spring=name=>`<path data-at="${name}" fill="none" stroke="#5f6d75" stroke-width="1.300"/>`

export function engineDrawing(name){
  const spokes=Array.from({length:6},(_,i)=>`<path d="M-9 -20L-6 -192H6L9 -20Z" transform="rotate(${i*60})"/>`).join('')
  const leg=side=>`<path d="M${side*28} 74H${side*46}L${side*122} 330V345H${side*58}V330L${side*20} 190V84Z" ${iron}/><path d="M${side*40} 96L${side*92} 318H${side*72}L${side*32} 186Z" fill="#46535b" opacity=".45"/>`
  return `<svg class="engineDrawing" viewBox="-565 -165 1130 665" role="img" aria-label="${name}">
${defs}
<rect x="-1500" y="-1100" width="3000" height="2700" fill="#f8f4ea"/>
<g class="house"><path d="M-1500 -1100H1500V345H-1500Z" fill="#f4eee1"/><path d="M-1500 345H-225V520H225V345H1500V1600H-1500Z" ${brick}/><path d="M-225 345H225V520H-225Z" fill="#ddd3c2"/><path d="M-130 345H130V520H-130Z" ${brick}/><path d="M-52 340H52V356H-52Z" fill="#ddd3c2"/>
<g fill="#cfc4b2"><circle cx="-450" cy="78" r="17"/><path d="M-476 104Q-450 92 -424 104L-416 200H-426L-430 150L-431 222L-434 345H-448L-450 236L-452 345H-466L-469 222L-470 150L-474 200H-484Z"/></g></g>
${part('flywheel',`<g data-at="wheel"><g ${iron}>${spokes}</g><circle r="199" fill="none" stroke="#39454c" stroke-width="22"/><circle r="199" fill="none" stroke="#6b7982" stroke-width="19.500"/><circle r="193" fill="none" stroke="#8b989f"/><circle cx="0" cy="-199" r="3.500" fill="#e4c273"/><circle r="24" ${iron}/></g>`)}
${part('water',`${pipe('M-70 440V62H-40',6,colours.cold)}${pipe('M40 -30H142V440',6,'#c3a3c4')}${flow('water',ways.cold,'water thin',9)}${flow('warm',ways.warm,'water thin',9)}`)}
${part('camgear',`<g data-at="gearA"><path d="${gear(70,44)}" fill="#c4a052" stroke="#6d5320"/><circle r="54" fill="#8f7434" opacity=".35"/><g stroke="#6d5320" stroke-width="5"><path d="M-54 0H54M0 -54V54"/></g></g>`)}
<g class="frame">${leg(-1)}${leg(1)}<path d="M-20 88H-14V190H-20ZM14 88H20V190H14Z" ${iron}/></g>
${part('airpump',`<path d="M-60 118L-96 132V142H-68L-60 160Z" ${iron}/><path d="M-134 74H-106V140H-111V79H-129V140H-134Z" ${cut}/><path data-at="pumpAir"/><g data-at="plunger"><path d="M-128.500 0H-111.500V32H-128.500Z" class="iron"/><path d="M-128.500 5H-111.500M-128.500 10H-111.500" stroke="#c9d1d5"/></g>${rod('plungerRod',4)}${rod('lever',6)}${rod('leverLink',4)}${pin('leverEnd',3)}<circle cx="-75" cy="150" r="4" class="pin"/>`)}
${part('bottle',`${pipe('M-120 76V48H-300V96',4.500,colours.blast)}${pipe('M-300 96V-88H-5',3.600,colours.blast)}<path d="M-322 140Q-322 104 -300 100Q-278 104 -278 140V335H-322Z" ${iron}/><path d="M-317 142Q-317 111 -300 106Q-283 111 -283 142V330H-317Z" fill="${colours.blast}"/><circle cx="-300" cy="28" r="11" fill="#fff" stroke="#39454c" stroke-width="2"/><path d="M-300 28L-294 21" stroke="#b23c12" stroke-width="1.600"/><path d="M-330 335H-270V345H-330Z" ${iron}/>${flow('suck',ways.suck,'smoke thin',10)}${flow('blast',ways.blast,'water thin',10)}`)}
${part('fuel',`<path d="M130 -152H190V-106H130Z" ${iron}/><path d="M134 -138H186V-110H134Z" fill="${colours.fuel}"/><path d="M190 -128H208M190 -112L208 -128" stroke="#39454c" stroke-width="2.500"/><path d="M208 -160V-96" stroke="#39454c" stroke-width="4"/>${pipe('M160 -106V-74H66',3,colours.fuel)}${pipe('M54 -92H5',2.400,colours.fuel)}<path d="M50 -108H70V-68H50Z" ${cut}/><path d="M55 -108H65V-72H55Z" fill="${colours.fuel}"/><path data-at="dose" d="M55.500 0H64.500V20H55.500Z" ${brass}/>${rod('doseRod',2.600)}${flow('fuel',ways.fuel,'water thin',9)}${flow('dose',ways.dose,'water thin',7)}`)}
${part('exhaust',`${pipe('M40 -66H225V318H262',13,colours.spent)}<path d="M262 296H372V340H262Z" ${iron}/><path d="M280 340H292V345H280ZM342 340H354V345H342Z" fill="#39454c"/>${pipe('M372 318H420V-1100',11,colours.spent)}`)}
${part('inlet',`${pipe('M-40 -66H-95V42',13,colours.air)}<path d="M-103 40H-87V66H-103Z" ${iron}/><path d="M-103 46H-87M-103 52H-87M-103 58H-87" stroke="#dfe6e9" stroke-width="2.500"/>`)}
${part('jacket',`<path d="M-41 -39H-36V72H-41ZM36 -39H41V72H36Z" ${cut}/><path d="M-36 -39H-25V67H-36Z" fill="${colours.cold}"/><path d="M25 -39H36V67H25Z" fill="${colours.cold}"/><path d="M-46 67H-25V77H-46ZM25 67H46V77H25Z" ${cut}/>${flow('water',ways.water,'water thin',9)}`)}
${part('cylinder',`<path d="M-25 -39H${-half}V72H-25ZM${half} -39H25V72H${half}Z" ${cut}/><path data-at="gas"/><g data-at="dots">${cloud.map(()=>'<circle class="drop" r="1.200"/>').join('')}</g>`)}
${part('head',`<path d="M-41 -82H41V-39H-41Z" ${cut}/>${[-1,1].map(d=>`<path d="M${d*42} -72.500H${d*13}Q${d*5} -72.500 ${d*5} -64V-39H${d*21}V-50Q${d*21} -59.500 ${d*28} -59.500H${d*42}Z" fill="${d<0?colours.air:colours.spent}" stroke="#39454c"/>`).join('')}`)}
${flow('inlet',ways.inlet,'spent thin',10)}${flow('outlet',ways.outlet,'smoke',13)}
${part('injector',`<path d="M-4.500 -98H4.500V-46L2 -39H-2L-4.500 -46Z" ${brass}/><path d="M-2.300 -90H2.300V-46H-2.300Z" fill="${colours.blast}"/><path data-at="needle" d="M-.900 0H.900V60L0 64L-.900 60Z" fill="#39454c"/><path data-at="collar" d="M-4 0H4V3H-4Z" ${brass}/><path data-at="flame" d="M0 0C-3 1 -19 3 -20 6H20C19 3 3 1 0 0Z" fill="url(#seFire)"/><path data-at="spray" d="M0 -39L-14 -34M0 -39L-7 -33.500M0 -39L7 -33.500M0 -39L14 -34" stroke="${colours.fuel}" stroke-width="1.200"/>`)}
${part('valves',`${['in','out'].map((n,i)=>`<g data-at="${n}Valve"><path d="M${(i?13:-13)-7.500} 0H${(i?13:-13)+7.500}L${(i?13:-13)+4.500} -3.500H${(i?13:-13)-4.500}Z" ${brass}/><path d="M${i?13:-13} -3V-85" class="steel" stroke-width="2.600"/><path d="M${(i?13:-13)-5} -82H${(i?13:-13)+5}V-79H${(i?13:-13)-5}Z" ${brass}/></g>${spring(n+'Spring')}`).join('')}`)}
${part('camshaft',`<path d="M-34 ${cams-2.500}H88V${cams+2.500}H-34Z" ${iron}/><path d="M-32 -146H-26V-82H-32ZM40 -146H46V-82H40Z" ${iron}/>${camshape('camIn')}${camshape('camOut')}${camshape('camNeedle')}${camshape('camDose')}<path d="M72 ${cams-10}L80 ${cams-5}V${cams+5}L72 ${cams+10}Z" ${brass}/><path d="M75 ${cams+13}H95L90 ${cams+5}H80Z" ${brass}/>${rod('rocker',3.200)}<circle cx="17" cy="-114" r="2.400" class="pin"/><path d="M17 -114V-82" class="steel" stroke-width="2"/>`)}
${part('upright',`<path d="M83 ${cams+10}H87V322H83Z" fill="url(#seSteel)" stroke="#39454c" stroke-width=".7"/><path d="M76 278H94V322H76Z" fill="#c4a052" stroke="#6d5320"/><clipPath id="seScrew"><path d="M76 278H94V322H76Z"/></clipPath><g clip-path="url(#seScrew)"><g data-at="screw" stroke="#6d5320" stroke-width="1.800">${Array.from({length:9},(_,i)=>`<path d="M74 ${272+i*8}L96 ${264+i*8}"/>`).join('')}</g></g><path d="M78 322H92V332H78ZM78 -40H92V-34H78Z" ${iron}/>`)}
${part('governor',`<g data-at="arms"></g><path data-at="sleeve" d="M78 -3H92V3H78Z" ${brass}/>${rod('govRod',2.200)}`)}
${part('piston',`<g data-at="piston"><path d="M${-half+.4} 0H${half-.4}V40H${half-6}V7H${-half+6}V40H${-half+.4}Z" class="iron"/><path d="M-6 7H6V40H-6Z" class="iron"/>${[5,9.500,14,18.500].map(y=>`<path d="M${-half} ${y}h3v2.400h-3ZM${half} ${y}h-3v2.400h3Z" fill="#e6ecee" stroke="#39454c" stroke-width=".5"/>`).join('')}</g>${rod('pistonRod',7)}`)}
${part('crosshead',`<g data-at="cross"><path d="M-14 -13H14V13H-14Z" class="iron"/><path d="M-14 -13H-11V13H-14ZM11 -13H14V13H11Z" ${brass}/></g>`)}
${part('conrod',`<g data-at="conrod"><path d="M0 -5H${size.rod}V5H0Z" class="iron" /><path d="M-8 -8H10V8H-8Z" class="iron"/><path d="M${size.rod-11} -11H${size.rod+11}V11H${size.rod-11}Z" ${brass}/></g>${pin('crossPin',4)}`)}
${part('crank',`<g data-at="crank"><path d="M-8 -${size.stroke/2+9}H8L15 6Q34 14 26 38Q0 50 -26 38Q-34 14 -15 6Z" ${iron}/><circle r="11" ${iron}/><circle r="5" fill="#39454c"/><circle cy="-${size.stroke/2}" r="6" class="pin"/></g>`)}
<g data-at="signs"></g>
</svg>`
}

/** Joins the drawing to the engine: draw(state,time) moves all parts. */
export function animate(svg){
  const {all,set,n,move,line,dot,stream}=handles(svg),dots=[...all.dots.children]
  all.arms.innerHTML='<line class="steel" stroke-width="2.600"/><line class="steel" stroke-width="2.600"/><line class="steel" stroke-width="1.800"/><line class="steel" stroke-width="1.800"/><circle r="6" fill="url(#seBall)" stroke="#6d5320"/><circle r="6" fill="url(#seBall)" stroke="#6d5320"/>'
  const arms=[...all.arms.children],stretch=(el,x1,y1,x2,y2)=>{el.setAttribute('x1',n(x1));el.setAttribute('y1',n(y1));el.setAttribute('x2',n(x2));el.setAttribute('y2',n(y2))}
  // A cam seen from its edge reaches as far down as its lift now, and as far up as its lift one turn later.
  const cam=(name,x,wide,at,turn)=>set(name,{d:`M${x-wide/2} ${n(cams-base-at(turn+TAU))}H${x+wide/2}V${n(cams+base+at(turn))}H${x-wide/2}Z`})
  const open=at=>turn=>6*at(turn),dose=turn=>3-3*Math.cos(turn/2-.4)
  return function draw(s,time){
    const j=joints(s.turn),turn=s.turn,burnt=turn>times.fire[0]+.05,colour=gasColour(s.heat,burnt||turn<.1)
    move('wheel',0,axle,degrees(turn));move('crank',0,axle,degrees(turn));move('gearA',0,axle,degrees(turn)%360)
    move('piston',0,j.piston);move('cross',...j.cross);dot('crossPin',j.cross)
    line('pistonRod',[0,j.piston+36],[0,j.cross[1]-12])
    move('conrod',...j.cross,degrees(Math.atan2(j.pin[1]-j.cross[1],j.pin[0]-j.cross[0])))
    const room=[-half,head,half,j.piston]
    set('gas',{d:`M${-half} ${head}H${half}V${n(j.piston)}H${-half}Z`,fill:colour})
    fillRoom(dots,[-half+2,head+1.500,half-2,j.piston-1.500],clamp(.15+s.mass*.6),time,n)
    const a=inlet(turn),b=outlet(turn),f=needle(turn)
    move('inValve',0,head+4.700*a);move('outValve',0,head+4.700*b)
    const coil=(x,top)=>{let d=`M${x-5} ${n(top)}`;for(let i=1;i<=6;i++)d+=`L${i%2?x+5:x-5} ${n(top+(-82-top)*i/6)}`;return d}
    set('inSpring',{d:coil(-13,head+4.700*a-79)});set('outSpring',{d:coil(13,head+4.700*b-79)})
    // The stems end where their cam stands.
    cam('camIn',-13,8,open(inlet),turn);cam('camOut',13,8,open(outlet),turn);cam('camNeedle',34,7,x=>4*needle(x),turn);cam('camDose',60,7,dose,turn)
    all.inValve.children[1].setAttribute('d',`M-13 -3V${n(cams+base+6*a-head-4.700*a)}`);all.outValve.children[1].setAttribute('d',`M13 -3V${n(cams+base+6*b-head-4.700*b)}`)
    line('rocker',[34,cams+base+4*f],[0,-104-4*f]);move('collar',0,-104-4*f);move('needle',0,-104-3*f)
    const press=dose(turn)
    line('doseRod',[60,cams+base+press],[60,-106+press]);move('dose',0,-106+press)
    set('flame',{opacity:s.burning?1:0,transform:`translate(0 ${head}) scale(1 ${n(Math.max(.9,(room[3]-head)/6))})`});set('spray',{opacity:f>.05?1:0})
    // Air pump, driven by the crosshead through a lever.
    const [x,y]=j.lever,right=[-9,150+(j.cross[1]-135)*66/75]
    line('lever',[x,y],right);line('leverLink',right,[-9,j.cross[1]]);dot('leverEnd',[x,y]);line('plungerRod',[x,y],[-120,y-12]);move('plunger',0,y-42)
    set('pumpAir',{d:`M-129 79H-111V${n(y-42)}H-129Z`,fill:colours.blast})
    set('screw',{transform:`translate(0 ${n(-(turn/TAU*32%8))})`})
    // The balls swing out by about 25 degrees from slow to fast.
    const lean=.35+.55*s.balls,side=Math.sin(lean)*(.72+.28*Math.abs(Math.cos(turn*2))),hang=Math.cos(lean),top=0,sleeve=top+44*hang
    stretch(arms[0],85,top,85-34*side,top+34*hang);stretch(arms[1],85,top,85+34*side,top+34*hang)
    stretch(arms[2],85-22*side,top+22*hang,85,sleeve);stretch(arms[3],85+22*side,top+22*hang,85,sleeve)
    arms[4].setAttribute('cx',n(85-34*side));arms[5].setAttribute('cx',n(85+34*side));for(const k of [4,5])arms[k].setAttribute('cy',n(top+34*hang))
    move('sleeve',0,sleeve);line('govRod',[79,sleeve],[66,-80+(sleeve-40)*.4])
    const q=s.flow
    stream({inlet:q.in,outlet:q.out,water:q.water,warm:q.water,suck:q.water*.6,blast:q.water*.5,fuel:q.water*.3,dose:q.water*.8},{inlet:a*2,outlet:b*2,dose:f*2,suck:.8,blast:.7})
    return j
  }
}
