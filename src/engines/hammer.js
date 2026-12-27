import {TAU,brass,clamp,cut,defs,flow,handles,iron,mix,part,pipe} from './kit.js'

// Nasmyth's steam hammer in section. One unit is 2 centimetres, and the top of the anvil is at 0,0. One round of the model is one blow.
const g=9.810,mass=2500,bite=.06
/** Seconds of one blow: lifting, falling and lying on the iron. */
export const times=height=>({lift:.3+height*.7,fall:Math.sqrt(2*height/g),rest:.12})
/** Height of the hammer over the iron, in metres, at a share of the round. */
export function heightAt(f,height){
  const {lift,fall,rest}=times(height),t=f*(lift+fall+rest)
  if(t<lift){const u=t/lift;return height*u*u*(3-2*u)}
  return t<lift+fall?Math.max(0,height-g*(t-lift)**2/2):0
}
const colours={steam:'#ee8650',spent:'#cfdde6',hot:'#ffb02e',iron:'#6c7981'},bottom=-206,top=-292

function drawing(name){
  return `<svg class="engineDrawing" viewBox="-260 -330 700 412" role="img" aria-label="${name}">
${defs}<rect x="-1500" y="-1200" width="3200" height="2600" fill="#efece4"/>
<g class="house"><path d="M-1500 40H1700V1400H-1500Z" fill="#d9cfbd"/><path d="M-1500 40H1700V45H-1500Z" fill="#b9ab93"/>
<g fill="#cfc4b2" transform="translate(-176 40)"><circle cy="-80" r="6.500"/><path d="M-9 -70Q0 -74 9 -70L12 -36H7L6 -52L4 0H-1L0 -30L-3 0H-8L-7 -52L-9 -36H-13Z"/></g></g>
${part('anvil',`<path d="M-46 0H46L58 24H84V82H-84V24H-58Z" ${cut}/>`)}
${part('frame',`<path d="M-150 40H-96Q-94 -70 -44 -128V-190H44V-128Q94 -70 96 40H150V30Q134 -110 74 -206H-74Q-134 -110 -150 30Z" ${iron}/><path d="M-44 -190H-36V-104H-44ZM36 -190H44V-104H36Z" ${brass}/>`)}
${part('boilerpipe',`${pipe('M420 -236H96V-254H74',13,colours.steam)}${flow('in','M420 -236H96V-254H70','live',13)}`)}
${part('exhaust',`${pipe('M76 -282H118V-400',11,colours.spent)}${flow('out','M80 -282H118V-400','spent',13)}`)}
${part('cylinder',`<path d="M-34 ${top-10}H34V${bottom+10}H-34Z" ${cut}/><path d="M-26 ${top}H26V${bottom}H-26Z" fill="${colours.spent}"/><path data-at="under" fill="${colours.steam}"/><path d="M26 ${bottom-12}H56V${bottom-4}H26Z" data-at="port"/><path d="M-34 ${top+8}H-26V${top+14}H-34Z" fill="#efece4"/>`)}
${part('valve',`<path d="M52 -296H80V-200H52Z" ${cut}/><path d="M57 -291H75V-205H57Z" fill="${colours.steam}"/><g data-at="valve"><path d="M57 -12H70V12H57V7H63V-7H57Z" ${brass}/><path d="M64 12V96" stroke="#39454c" stroke-width="3"/></g>`)}
${part('gear',`<path data-at="lever" fill="none" stroke="#39454c" stroke-width="5" stroke-linecap="round"/><path data-at="handle" stroke="#7a5630" stroke-width="5" stroke-linecap="round"/><circle cx="92" cy="-150" r="4" class="pin"/><path data-at="stop" fill="#e4c273" stroke="#5d4a1f"/>`)}
${part('piston',`<g data-at="piston"><path d="M-25 -9H25V0H-25Z" ${iron}/><path d="M-4 0H4V${-bottom-62}H-4Z" class="steel" fill="url(#seSteel)"/></g>`)}
${part('block',`<g data-at="block"><path d="M-36 -62H36V-14H26V0H-26V-14H-36Z" ${iron}/><path d="M-26 -10H26V0H-26Z" fill="#aab5bb" stroke="#39454c"/><path d="M-20 -50H20V-24H-20Z" fill="none" stroke="#aeb9bf" stroke-width="1.500"/></g>`)}
${part('forging',`<path data-at="billet" stroke="#a2421a" stroke-width="1.500"/><g data-at="sparks">${Array.from({length:22},()=>'<circle r="1.800" fill="#ff8a1e"/>').join('')}</g><path data-at="tongs" stroke="#39454c" stroke-width="5" fill="none"/>`)}
<g data-at="signs"></g>
</svg>`
}
function animate(svg){
  const {set,n,move,stream}=handles(svg),sparks=[...svg.querySelector('[data-at=sparks]').children]
  return function draw(s){
    const thick=s.thick*50,y=-thick-s.height*50,piston=y-62-(-bottom-62)+0,wide=900/thick
    move('block',0,y);move('piston',0,y-62-(-bottom-62))
    set('under',{d:`M-26 ${n(piston)}H26V${bottom}H-26Z`,fill:s.lifting?colours.steam:mix(colours.steam,colours.spent,.6)});set('port',{fill:s.lifting?colours.steam:colours.spent})
    // The slide covers steam or lets the used steam out.
    move('valve',0,s.lifting?-252:-224)
    const lean=s.lifting?-6:8
    set('lever',{d:`M64 ${s.lifting?-156:-128}L92 -150L104 ${-150+lean}`});set('handle',{d:`M104 ${-150+lean}L150 ${-128+lean}`})
    const high=n(-62-(s.force/100*1.200+.3)*50);set('stop',{d:`M44 ${high}h16v7h-16Z`})
    const glow=mix('#d9481c',colours.hot,clamp(1.200-s.blows*.09))
    set('billet',{d:`M${n(-wide)} ${n(-thick)}H${n(wide)}Q${n(wide+4)} ${n(-thick/2)} ${n(wide)} 0H${n(-wide)}Q${n(-wide-4)} ${n(-thick/2)} ${n(-wide)} ${n(-thick)}Z`,fill:glow})
    set('tongs',{d:`M${n(-wide+2)} ${n(-thick*.55)}L-96 -20L-146 -26`})
    sparks.forEach((el,i)=>{
      const u=s.after/.350,side=i%2?1:-1,far=side*(30+i*5.500)*u,h=(10+i%7*7)*4*u*(1-u)*s.hard
      el.setAttribute('cx',n(side*wide+far));el.setAttribute('cy',n(-thick/2-h));el.setAttribute('opacity',u<1?n((1-u)*s.hard):0)
    })
    stream(s.flow,{in:s.lifting?1:0,out:s.lifting?0:1})
    return {block:[-28,y-37],billet:[wide-6,-thick/2],piston:[14,piston-4]}
  }
}
/** The hammer at work on one glowing billet after another. force is how far it is lifted, from 1 to 100. */
export function create(){
  const s={turn:0,force:60,height:0,fall:.72,thick:.7,blows:0,after:1,hard:0,lifting:true,hit:0,trace:[],flow:{in:0,out:0}}
  function step(by){
    s.fall=s.force/100*1.200
    const {lift,fall,rest}=times(s.fall),all=lift+fall+rest,was=s.turn/TAU*all
    if(s.turn+by>=TAU){s.last=s.trace;s.trace=[]}
    s.turn=(s.turn+by)%TAU
    const f=s.turn/TAU,now=f*all
    s.height=heightAt(f,s.fall);s.lifting=now<lift;s.after+=by/TAU*all
    if(was<lift+fall&&now>=lift+fall){
      s.after=0;s.hit=Math.sqrt(2*g*s.fall);s.hard=Math.sqrt(s.force/100);s.blows++
      s.thick-=bite*s.force/60*(s.thick/.7)
      if(s.thick<.240||s.blows>40){s.thick=.7;s.blows=0}
    }
    s.trace.push([f,s.height]);s.flow.in+=by*(s.lifting?26:0);s.flow.out+=by*(s.lifting?0:40)
  }
  const go=way=>{for(;way>1e-6;){const by=Math.min(way,.04);step(by);way-=by}}
  go(TAU-1e-4)
  return {state:s,run(seconds){const {lift,fall,rest}=times(s.force/100*1.200);go(Math.min(seconds/(lift+fall+rest)*TAU,2*TAU))},turnTo(turn){go(((turn-s.turn)%TAU+TAU)%TAU)}}
}
const whole=[60,-126,700],work=[0,-50,330],above=[40,-220,320],parts=[
  ['block',({block})=>block,'Hammer block','Hammerbär','Two and a half tonnes of iron, held upright by its guides.','Zweieinhalb Tonnen Eisen, von Führungen gerade gehalten.'],
  ['piston',({piston})=>piston,'Piston and rod','Kolben und Stange','Fixed to the hammer. There is no crank and no wheel in between.','Fest mit dem Hammer verbunden. Dazwischen gibt es weder Kurbel noch Rad.'],
  ['cylinder',[-30,-250],'Cylinder','Zylinder','Stands upside down on top of the frame. Steam comes in below the piston.','Steht umgekehrt oben auf dem Gestell. Der Dampf strömt unter den Kolben.'],
  ['valve',[66,-284],'Slide valve','Schieber','Lets steam in, then lets it out again.','Lässt den Dampf ein und wieder aus.'],
  ['gear',[128,-140],'Lever and stop','Hebel und Anschlag','The smith sets how far the hammer rises. From 1843 the hammer turned its own valve.','Der Schmied stellt ein, wie hoch der Hammer steigt. Ab 1843 stellte der Hammer seinen Schieber selbst um.'],
  ['boilerpipe',[260,-236],'Steam pipe','Dampfrohr','Brings steam from the boiler.','Bringt Dampf vom Kessel.'],
  ['exhaust',[118,-312],'Exhaust','Auslass','Used steam blows into the open.','Der verbrauchte Dampf bläst ins Freie.'],
  ['frame',[-118,-40],'Frame','Gestell','Two arched legs leave room for large pieces.','Zwei gebogene Ständer lassen Platz für große Stücke.'],
  ['forging',({billet})=>billet,'Glowing iron','Glühendes Eisen','Flattens with every blow, then a new piece comes.','Wird mit jedem Schlag flacher, dann kommt ein neues Stück.'],
  ['anvil',[64,58],'Anvil','Amboss','Must weigh many times as much as the hammer.','Muss ein Vielfaches des Hammers wiegen.']
]
const tour=[
  [whole,[],.5,'A giant with a light touch','Ein Riese mit Feingefühl','In 1839 no hammer could forge the shaft planned for a great steamship. James Nasmyth sketched the answer: let steam lift the weight, then let it fall.','1839 konnte kein Hammer die Welle schmieden, die für ein großes Dampfschiff geplant war. James Nasmyth skizzierte die Lösung: Dampf hebt das Gewicht, dann fällt es.'],
  [above,['valve','cylinder','piston','boilerpipe'],.25,'1 · Steam lifts','1 · Dampf hebt','The valve lets steam in below the piston. It pushes up piston, rod and hammer.','Der Schieber lässt Dampf unter den Kolben. Er schiebt Kolben, Stange und Hammer hoch.',.02],
  [work,['block','frame'],.125,'2 · It falls','2 · Er fällt','The valve changes over, the steam escapes, and two and a half tonnes come down.','Der Schieber wechselt, der Dampf entweicht, und zweieinhalb Tonnen kommen herunter.',.6],
  [work,['forging','anvil','block'],.25,'3 · Blow by blow','3 · Schlag um Schlag','The blow goes deep into thick iron. A smith’s hammer only marks its skin.','Der Schlag dringt tief in dickes Eisen. Ein Schmiedehammer trifft nur die Haut.'],
  [whole,['gear'],.5,'4 · Strong or gentle','4 · Stark oder sanft','Set the force with the slider. Nasmyth liked to show visitors how his hammer cracked an egg in a wine glass and left the glass whole.','Stellen Sie die Kraft mit dem Regler ein. Nasmyth zeigte Besuchern gern, wie sein Hammer ein Ei in einem Weinglas aufschlug und das Glas heil ließ.',s=>{s.force=3}],
  [whole,[],.5,'5 · What it made possible','5 · Was er möglich machte','Shafts, anchors and guns grew far beyond what men could forge by hand. Schneider in Le Creusot had the first such hammer at work in 1840.','Wellen, Anker und Kanonen wurden weit größer, als Menschen sie schmieden konnten. Den ersten Hammer dieser Art ließ Schneider in Le Creusot 1840 arbeiten.',s=>{s.force=60}]
]
export const machine={
  drawing,animate,create,parts,tour,cut:'-190 -300 560 350',speed:.5,pulse:speed=>speed,
  speeds:[[.0625,'1/16 speed','1/16 Tempo'],[.125,'1/8 speed','1/8 Tempo'],[.25,'1/4 speed','1/4 Tempo'],[.5,'1/2 speed','1/2 Tempo'],[1,'Real speed','Echtes Tempo']],
  hand:['Lift it by hand','Von Hand heben'],
  load:{key:'force',least:1,max:100,unit:' %',label:['Force of the blow','Kraft des Schlags']},
  key:[[colours.steam,'Steam','Dampf'],[colours.spent,'Used steam','Verbrauchter Dampf'],[colours.hot,'Glowing iron','Glühendes Eisen']],
  phrase:s=>s.lifting?['Steam lifts the hammer','Dampf hebt den Hammer']:s.height>.001?['The hammer falls','Der Hammer fällt']:['Blow!','Schlag!'],
  gauges:[
    [['Blows','Schläge'],['per minute','pro Minute'],s=>{const {lift,fall,rest}=times(s.fall);return 60/(lift+fall+rest)},0],[['Fall','Fallhöhe'],'m',s=>s.fall,2],[['Speed at the blow','Tempo beim Schlag'],['metres a second','Meter/Sekunde'],s=>Math.sqrt(2*g*s.fall),1],
    [['Energy of the blow','Energie des Schlags'],'kJ',s=>mass*g*s.fall/1000,1],[['Thickness of the iron','Dicke des Eisens'],'cm',s=>s.thick*100,0]
  ],
  chart:{highest:1.25,open:true,unit:'m',marks:[[0,'0'],[.5,'0.5'],[1,'1']],words:[['start','Beginn'],['one blow','ein Schlag']],about:['Height of the hammer during one blow. It rises gently and falls freely.','Höhe des Hammers während eines Schlags. Er steigt sanft und fällt frei.']},
  intro:['James Nasmyth, sketched near Manchester in 1839, patented in 1842.','James Nasmyth, 1839 bei Manchester skizziert, 1842 patentiert.'],
  note:['Drawn for MapHistory. The weight of two and a half tonnes, the cylinder above the frame, the slide valve and the self-acting gear of 1843 follow Nasmyth’s life story and a history of the invention. Other sizes, the height of the fall and the time to lift are estimated. Speed and energy are calculated for a free fall.','Gezeichnet für MapHistory. Das Gewicht von zweieinhalb Tonnen, der Zylinder über dem Gestell, der Schieber und die Selbststeuerung von 1843 folgen Nasmyths Lebensbericht und einer Geschichte der Erfindung. Andere Maße, Fallhöhe und Hubzeit sind geschätzt. Tempo und Energie sind für den freien Fall berechnet.'],
  links:[['Grace’s Guide: James Nasmyth, chapter 15','https://www.gracesguide.co.uk/James_Nasmyth_by_James_Nasmyth:_Chapter_15'],['Scottish Inventions: steam hammer','https://scottishinventions.com/inventions/steam-hammer']],
  more:['About the invention','Zur Erfindung']
}
