import {say} from '../labs/bench.js'
import {between,chain,cloth,cord,rope} from './leonardo.js'
import {knock,ring,wake} from './sound.js'
import {across,brass,dark,drum,iron,oak,pale,place,upright} from './tools.js'
export const look=[46,16,1.2]
const HIP=[-.12,.66,0],plate=['#a9afb3','bright'],edge=['#c9a14d','bright'],under=['#5a4030','leather'],A=[.44,.23]
export function draw(k,o){
  Object.assign(o,{lean:0,arms:.25,bend:.5,visor:0,open:0,turn:0})
  k.pad([0,.04,0],[1.7,.08,1.2],dark,[],.02)
  // The bench, with the drum behind it from which the cables run
  k.pad([-.24,.5,0],[.72,.06,.86],oak,[],.014);for(const x of [-.54,.06])for(const z of [-.38,.38])k.pad([x,.28,z],[.06,.42,.06],oak,[],.01);for(const z of [-.38,.38])k.pad([-.24,.2,z],[.56,.045,.04],oak,[],.01)
  // Legs in armour: they sit still
  for(const s of [-1,1]){
    const z=s*.115;k.tube([[-.1,.63,z],[.08,.64,z*1.1],[.27,.63,z*1.2]],[[.1,.095],[.095,.09],[.07,.072]],plate,{n:20});k.ball([.31,.62,z*1.22],[.075,.08,.07],plate,{n:20});across(k,[[-.012,0],[-.012,.05],[.012,.03],[.012,0]].map(([a,r])=>[a*s+0,r]),edge,[.31,.62,z*1.22+s*.07],20)
    k.tube([[.31,.58,z*1.22],[.33,.42,z*1.22],[.3,.26,z*1.22],[.29,.15,z*1.22]],[.062,.074,.055,.045],plate,{n:20});k.ring([.29,.155,z*1.22],.047,.006,edge,[Math.PI/2,0,0],22);k.ring([.31,.565,z*1.22],.062,.006,edge,[Math.PI/2,0,0],22)
    k.tube([[.26,.13,z*1.22],[.33,.125,z*1.24],[.41,.105,z*1.26],[.47,.095,z*1.27]],[[.05,.045],[.052,.042],[.045,.026],[.015,.012]],plate,{n:16});k.box([.35,.085,z*1.24],[.24,.014,.09],under)
  }
  const trunk=()=>place(...HIP,[0,0,o.lean])
  k.moves(trunk,()=>{
    // Skirt of lames, back plate and the wooden core
    for(let i=0;i<4;i++)k.tube([[0,.02+i*.034,0],[0,.06+i*.034,0]],[[.2-i*.008,.17-i*.012],[.194-i*.008,.162-i*.012]],plate,{n:32,steps:1})
    k.box([0,.32,0],[.05,.5,.05],oak);k.box([0,.5,0],[.05,.05,.36],oak)
    const half=(from,to)=>[[.14,.165,.115],[.2,.185,.125],[.3,.21,.15],[.4,.215,.155],[.49,.18,.13],[.54,.11,.09]].map(([y,w,d])=>Array.from({length:17},(_,i)=>{const a=from+(to-from)*i/16;return [Math.cos(a)*d*(Math.cos(a)>0?1.12:1),y,Math.sin(a)*w]}))
    cloth(k,half(Math.PI/2,Math.PI*1.5),plate)
    // Pulleys inside for the cables of the arms
    for(const s of [-1,1]){across(k,drum(-.012,.012,.045),brass,[.045,.44,s*.09],24);across(k,drum(-.012,.012,.03),brass,[.045,.27,s*.06],20);k.bar([.045,.44,s*.13],[.045,.44,s*.05],.006,iron);k.bar([.05,.485,s*.095],[0,.51,s*.21],.0045,rope);k.bar([.075,.44,s*.09],[.07,.27,s*.06],.0045,rope);k.bar([.02,.27,s*.06],[.0,.03,s*.03],.0045,rope)}
    k.at([.045,.35,0],[],()=>{across(k,drum(-.015,.015,.055),pale,[0,0,0],26);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;k.box([Math.cos(a)*.058,Math.sin(a)*.058,0],[.016,.012,.024],oak,[0,0,a])}})
    // Neck and helmet
    upright(k,[[.52,.1],[.54,.105],[.57,.075],[.62,.068],[.63,.075]],plate,[0,0,0],28)
    k.tube([[-.01,.62,0],[-.005,.68,0],[0,.75,0],[-.005,.82,0],[-.01,.86,0]],[[.082,.1],[.095,.118],[.097,.122],[.075,.095],[.02,.03]],plate,{n:28});k.tube([[-.125,.75,0],[-.1,.85,0],[-.01,.888,0],[.07,.85,0],[.1,.79,0]],[.004,.009,.01,.009,.004],edge,{n:8})
    k.at([.085,.735,0],[],()=>{k.pad([.01,0,0],[.06,.13,.12],pale,[],.02);for(const s of [-1,1])k.ball([.042,.02,s*.028],.009,dark,{n:8});k.box([.043,-.03,0],[.008,.007,.05],dark)})
  })
  // The breastplate is a door on the left side
  k.moves(()=>chain(trunk(),place(0,0,.21,[0,-o.open*2.1,0])),()=>{
    const row=[[.14,.165,.115],[.2,.185,.13],[.3,.21,.165],[.4,.215,.165],[.49,.18,.135],[.54,.11,.09]].map(([y,w,d])=>Array.from({length:17},(_,i)=>{const a=-Math.PI/2+Math.PI*i/16;return [Math.cos(a)*d*1.18,y,Math.sin(a)*w-.21]}))
    cloth(k,row,plate);k.tube(row[5],.007,edge,{n:7});k.tube(row[0],.007,edge,{n:7});k.tube(row.map(r=>[r[8][0]+.002,r[8][1],r[8][2]]),.005,plate,{n:7})
  })
  k.moves(()=>chain(trunk(),place(.0,.755,0,[0,0,o.visor*1.15])),()=>{
    const rows=[[-.075,.6],[-.045,.95],[0,1.06],[.03,1.02],[.052,.94]].map(([y,f])=>Array.from({length:15},(_,i)=>{const a=-1.5+3*i/14;return [Math.cos(a)*.135*f,y,Math.sin(a)*.128*Math.min(1,f)]}))
    cloth(k,rows,plate);k.tube(rows[4],.005,edge,{n:7});for(const s of [-1,1])across(k,drum(-.008,.008,.022),edge,[0,0,s*.128],18);for(let i=-2;i<3;i++)k.box([.145,.026,i*.03],[.008,.008,.02],dark,[0,-i*.22,0]);for(const s of [-1,1])for(let i=0;i<4;i++)k.ball([.132-i*.007,-.022,s*(.03+i*.017)],.005,dark,{n:7})
  })
  for(const s of [-1,1]){
    const upper=()=>chain(trunk(),place(0,.49,s*A[1],[s*-.1,0,o.arms])),lower=()=>chain(upper(),place(0,-.27,0,[0,0,o.bend]))
    k.moves(upper,()=>{
      for(let i=0;i<4;i++)k.ball([0,.01-i*.024,s*(.012+i*.004)],[.085-i*.004,.062,.075-i*.003],plate,{n:20,to:Math.PI*.55});k.ring([0,-.075,s*.022],.066,.005,edge,[Math.PI/2,0,0],22)
      k.tube([[0,-.05,0],[0,-.15,0],[0,-.25,0]],[.052,.054,.044],plate,{n:18});k.ball([0,-.27,0],.052,plate,{n:18});across(k,[[-.01,0],[-.01,.052],[.012,.034],[.012,0]].map(([a,r])=>[a*s,r]),edge,[0,-.27,s*.05],20)
    })
    k.moves(lower,()=>{
      k.tube([[0,-.03,0],[0,-.12,0],[0,-.22,0],[0,-.27,0]],[.046,.05,.036,.052],plate,{n:18});k.ring([0,-.272,0],.052,.005,edge,[Math.PI/2,0,0],22);k.pad([0,-.31,0],[.036,.09,.07],plate,[],.014)
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)k.pad([.004+j*.012,-.365-j*.027,(i-1.5)*.018],[.017,.03,.016],plate,[0,0,.25+j*.4],.005)
    })
    // Cables from the arms down to the drum
    const wrist=()=>{const e=chain(lower(),place(0,-.2,0)).elements;return [e[12],e[13],e[14]]},shoulder=()=>{const e=chain(trunk(),place(.05,.46,s*.17)).elements;return [e[12],e[13],e[14]]}
    k.moves(()=>o.open>.04?between(wrist(),shoulder()):place(0,0,0,[],1e-5),()=>k.bar([0,0,0],[0,1,0],.0045,rope,.0045,6))
    cord(k,()=>[-.62,.42,s*.05],()=>{const e=chain(trunk(),place(-.11,.2,s*.05)).elements;return [e[12],e[13],e[14]]},.0045)
  }
  for(const z of [-.2,.2])k.pad([-.64,.27,z],[.08,.4,.05],oak,[],.01)
  k.moves(()=>place(-.64,.4,0,[0,0,-o.turn]),()=>{across(k,[[-.15,0],[-.15,.075],[-.135,.075],[-.13,.045],[.13,.045],[.135,.075],[.15,.075],[.15,0]],pale,[0,0,0],28);across(k,drum(-.24,.3,.016),iron,[0,0,0],12);k.bar([0,0,.3],[0,.13,.3],.013,iron);k.bar([0,.13,.29],[0,.13,.4],.02,oak);for(let i=0;i<8;i++)k.ring([0,0,-.09+i*.024],.049,.006,rope,[],20)})
}
export function use(b,m){
  const {s}=m,now={lean:1.05,arms:.15,bend:.2,visor:0,open:0},goal={...now};let was=0
  Object.assign(s,now)
  const keys=[],say2=t=>b.tell(t),flip=(name,on,off,make,text)=>{const key=b.button(on,()=>{wake();const yes=key.dataset.on!=='1';key.dataset.on=yes?'1':'';key.textContent=yes?off:on;make(yes);say2(text);knock({f:1900,long:.05,loud:.4})});keys.push(key);return key}
  const sit=flip('sit',say('Sit up','Aufsetzen'),say('Lie back','Zurücklegen'),yes=>{goal.lean=yes?0:1.05},say('One cable runs over a pulley to the back and draws the knight upright.','Ein Seil läuft über eine Rolle zum Rücken und zieht den Ritter hoch.'));sit.classList.add('main')
  flip('arms',say('Move the arms','Arme bewegen'),say('Lower the arms','Arme senken'),yes=>{goal.arms=yes?1.25:.15;goal.bend=yes?1.2:.2},say('Both arms rise and close at once, as if they embraced someone: one drum pulls all their cables.','Beide Arme heben und schließen sich zugleich, wie zu einer Umarmung: Eine Trommel zieht alle ihre Seile.'))
  flip('visor',say('Open the visor','Visier öffnen'),say('Close the visor','Visier schließen'),yes=>{goal.visor=yes?1:0},say('Behind the visor there was no face. The one of wood here is invented.','Hinter dem Visier war kein Gesicht. Das hölzerne hier ist erfunden.'))
  flip('open',say('Look inside','Hineinsehen'),say('Close the armour','Rüstung schließen'),yes=>{goal.open=yes?1:0},say('Pulleys, cables and a gear are on the surviving sheets; how they fitted together is a reconstruction.','Rollen, Seile und ein Zahnrad stehen auf den erhaltenen Blättern; wie sie zusammengehörten, ist rekonstruiert.'))
  m.spot(()=>[-.64,.45,.34],.2,()=>sit.click(),{active:()=>s.lean>.9})
  b.tell(say('The knight lies back on his bench. Turn the drum with the cables: sit him up first.','Der Ritter liegt auf seiner Bank. Drehe die Trommel mit den Seilen: Setz ihn zuerst auf.'))
  return past=>{
    let d=0;for(const q in now){const step=Math.max(-past*.75,Math.min(past*.75,goal[q]-now[q]));now[q]+=step;if(q!=='open')d+=Math.abs(step);const e=q==='lean'?1.05:1;s[q]=q==='visor'||q==='open'?now[q]*now[q]*(3-2*now[q]):now[q]*e/e}
    s.turn+=d*4;if((was+=d)>.22){was=0;knock({f:1500,long:.035,loud:.22})}
    if(d&&Object.keys(now).every(q=>Math.abs(goal[q]-now[q])<1e-6))ring({f:1300,long:.35,loud:.12})
    m.at(m.clock+past)
  }
}
