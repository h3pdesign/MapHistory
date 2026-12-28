import {ink,num,say} from '../labs/bench.js'

// The bench for substances: what is put into a glass is counted in moles, and the mixture is worked out from known rules: metals by
// their order, precipitates, carbonates, and the acidity from the balance of charges. Lengths in centimetres on a table seen from the side.
const W=64,H=40,TABLE=34
/**
 * Substances: name, how it is measured (ml or g), what a millilitre or gram brings in millimoles, and its colour as powder or metal.
 * Ions: na k ca mg zn fe cu ag (positive), cl so no (negative), ac acetate and acetic acid, c carbonate, h acid set free, oh base.
 */
export const stuff={
  none:{name:['Nothing','Nichts']},
  water:{name:['Water','Wasser'],ml:{}},
  hcl:{name:['Hydrochloric acid 1 mol/l','Salzsäure 1 mol/l'],ml:{cl:1}},
  hclThin:{name:['Hydrochloric acid 0.1 mol/l','Salzsäure 0,1 mol/l'],ml:{cl:.1}},
  vinegar:{name:['Vinegar (acetic acid 0.8 mol/l)','Essig (Essigsäure 0,8 mol/l)'],ml:{ac:.8}},
  acetic:{name:['Acetic acid 0.1 mol/l','Essigsäure 0,1 mol/l'],ml:{ac:.1}},
  naoh:{name:['Sodium hydroxide 1 mol/l','Natronlauge 1 mol/l'],ml:{na:1,base:1}},
  naohThin:{name:['Sodium hydroxide 0.1 mol/l','Natronlauge 0,1 mol/l'],ml:{na:.1,base:.1}},
  soda:{name:['Washing soda solution 0.5 mol/l','Sodalösung 0,5 mol/l'],ml:{na:1,c:.5}},
  salt:{name:['Salt water 1 mol/l','Kochsalzlösung 1 mol/l'],ml:{na:1,cl:1}},
  calcium:{name:['Calcium chloride 0.5 mol/l','Calciumchlorid 0,5 mol/l'],ml:{ca:.5,cl:1}},
  copperSalt:{name:['Copper sulphate 0.5 mol/l','Kupfersulfat 0,5 mol/l'],ml:{cu:.5,so:.5}},
  silverSalt:{name:['Silver nitrate 0.1 mol/l','Silbernitrat 0,1 mol/l'],ml:{ag:.1,no:.1}},
  zinc:{name:['Zinc','Zink'],g:{Zn:1000/65.38},colour:'#aab6bd'},
  iron:{name:['Iron','Eisen'],g:{Fe:1000/55.85},colour:'#6e7478'},
  magnesium:{name:['Magnesium','Magnesium'],g:{Mg:1000/24.31},colour:'#d7dee2'},
  copper:{name:['Copper','Kupfer'],g:{Cu:1000/63.55},colour:'#c9743c'},
  marble:{name:['Marble (calcium carbonate)','Marmor (Calciumcarbonat)'],g:{CaCO3:1000/100.09},colour:'#efeee8'},
  baking:{name:['Baking soda','Natron'],g:{na:1000/84.01,c:1000/84.01},colour:'#ffffff'}
}
// Molar masses of solids and gases, heat of formation of the ions of metals in kJ/mol, and how fast each metal reacts (seconds)
const weight={Zn:65.38,Fe:55.85,Mg:24.31,Cu:63.55,Ag:107.87,CaCO3:100.09,AgCl:143.32,'Cu(OH)2':97.56,'Fe(OH)2':89.86,'Zn(OH)2':99.4,'Mg(OH)2':58.32,CuCO3:123.55,H2:2.016,CO2:44.01}
const metals=[['Mg','mg',-467,2],['Zn','zn',-154,7],['Fe','fe',-89,14],['Cu','cu',65,5]]
const tint={AgCl:'#f3f3f0','Cu(OH)2':'#4aa3dc',CaCO3:'#f4f2ea','Fe(OH)2':'#7fae92','Zn(OH)2':'#eef1f2','Mg(OH)2':'#eef1f2',CuCO3:'#57b9a6',Cu:'#b0603a',Ag:'#8f989c'}
export const words={AgCl:['silver chloride','Silberchlorid'],'Cu(OH)2':['copper hydroxide','Kupferhydroxid'],CaCO3:['chalk','Kalk'],'Fe(OH)2':['iron hydroxide','Eisenhydroxid'],'Zn(OH)2':['zinc hydroxide','Zinkhydroxid'],'Mg(OH)2':['magnesium hydroxide','Magnesiumhydroxid'],CuCO3:['copper carbonate','Kupfercarbonat'],Cu:['copper','Kupfer'],Ag:['silver','Silber']}
const KW=1e-14,KA=1.75e-5,K1=4.45e-7,K2=4.69e-11
/** pH of a solution: all charges together must be zero. strong is positive minus negative ions that take no part, in mol/l. */
export function acidity(strong,ac,c){
  let low=-1,high=15
  for(let i=0;i<60;i++){
    const mid=(low+high)/2,h=10**-mid,d=h*h+K1*h+K1*K2
    if(strong+h-KW/h-ac*KA/(KA+h)-c*(K1*h+2*K1*K2)/d>0)low=mid;else high=mid
  }
  return Math.abs(low)<1e-9?0:(low+high)/2
}
/**
 * What becomes of a mixture. fill is a list of [substance, amount], share(metal or marble) says how much of it has reacted already (0 to 1).
 * Amounts in millimoles, volume in millilitres, heat in joules.
 */
export function mixture(fill,share=()=>1){
  const n={na:0,ca:0,mg:0,zn:0,fe:0,cu:0,ag:0,cl:0,so:0,no:0,ac:0,c:0,base:0},solid={},gas={H2:0,CO2:0},made={};let ml=0,mass=0,heat=0
  for(const [id,amount] of fill){
    const own=stuff[id]
    if(!own||!amount||id==='none')continue
    if(own.ml){ml+=amount;mass+=amount;for(const [k,v] of Object.entries(own.ml))n[k]+=v*amount}
    else{mass+=amount;for(const [k,v] of Object.entries(own.g))if(k in n)n[k]+=v*amount;else solid[k]=(solid[k]||0)+v*amount}
  }
  const free=()=>n.na+2*(n.ca+n.mg+n.zn+n.fe+n.cu)+n.ag-n.cl-2*n.so-n.no
  if(ml>0){
    // Acid and base find each other at once.
    const acid=Math.max(0,n.cl+2*n.so+n.no-(n.na-n.base)-2*(n.ca+n.cu)-n.ag)+n.ac
    heat+=Math.min(acid,n.base)*55.8
    // A metal pushes nobler ones out of their salts, and hydrogen out of acids.
    for(const [metal,ion,warmth] of metals){
      let left=(solid[metal]||0)*share(metal)
      if(!left)continue
      const has=solid[metal]
      const swap=(x,gain)=>{solid[metal]-=x;n[ion]+=x;left-=x;heat-=x*(warmth-gain)}
      if(n.ag>0){const x=Math.min(left,n.ag/2);swap(x,2*105.6);n.ag-=2*x;made.Ag=(made.Ag||0)+2*x}
      if(metal!=='Cu'){
        if(n.cu>0){const x=Math.min(left,n.cu);swap(x,65);n.cu-=x;made.Cu=(made.Cu||0)+x}
        const x=Math.min(left,Math.max(0,n.ac-free())/2);swap(x,0);gas.H2+=x
      }
      if(solid[metal]<has*1e-9)solid[metal]=0
    }
    // Marble dissolves in acid.
    if(solid.CaCO3){const x=Math.min(solid.CaCO3*share('CaCO3'),Math.max(0,n.ac+n.c-free())/2);if(x>0){solid.CaCO3-=x;n.ca+=x;n.c+=x}}
    // What does not dissolve falls out.
    const fall=(name,x)=>{if(x>1e-9)made[name]=(made[name]||0)+x}
    {const x=Math.max(0,Math.min(n.ag,n.cl)-.013e-3*ml);n.ag-=x;n.cl-=x;fall('AgCl',x);heat+=x*65.5}
    {const x=Math.min(n.ca,Math.max(0,free()-n.ac-n.c),n.c);if(x>0){n.ca-=x;n.c-=x;fall('CaCO3',x)}}
    for(const [ion,name] of [['cu','Cu(OH)2'],['fe','Fe(OH)2'],['zn','Zn(OH)2'],['mg','Mg(OH)2']]){
      const spare=Math.max(0,free()-n.ac-(ion==='cu'?0:n.c)),x=Math.min(n[ion],spare/2)
      if(x<=1e-9)continue
      n[ion]-=x
      const k=ion==='cu'?Math.min(x,n.c):0
      if(k){n.c-=k;fall('CuCO3',k)}
      fall(name,x-k)
    }
    // Carbonic acid beyond what water can hold leaves as bubbles.
    const loose=Math.max(0,n.c-Math.max(0,free()-n.ac)-.033*ml)
    n.c-=loose;gas.CO2=loose
  }
  const litre=ml/1000,pH=ml?acidity(free()/1000/litre,n.ac/1000/litre,n.c/1000/litre):NaN
  const lost=Object.entries(gas).reduce((sum,[k,v])=>sum+v*weight[k]/1000,0)
  return {n,solid,made,gas,ml,mass,lost,heat,pH,grams:Object.fromEntries(Object.entries(made).map(([k,v])=>[k,v*weight[k]/1000])),gasMl:(gas.H2+gas.CO2)*24.06}
}
const slow={Mg:2,Zn:7,Fe:14,Cu:5,CaCO3:6}
// Indicators: colours at a pH, between which the colour changes evenly
const papers={
  none:['None','Keiner'],litmus:['Litmus','Lackmus'],phenol:['Phenolphthalein','Phenolphthalein'],cabbage:['Red cabbage juice','Rotkohlsaft'],universal:['Universal indicator','Universalindikator']
}
const scale={
  litmus:[[4.5,'#e2475a'],[6.5,'#a45bb0'],[8.3,'#3f67d8']],
  phenol:[[8.2,'#ffffff00'],[9,'#f7a6d4'],[10,'#e63fa5']],
  cabbage:[[1.5,'#e8264f'],[4,'#d2519b'],[6.5,'#8b5cc4'],[8,'#4c74c9'],[10,'#2fa19a'],[12,'#5fb14b'],[13.5,'#d9cf3a']],
  universal:[[1,'#e02b2b'],[3,'#ee6a2c'],[5,'#f2c531'],[7,'#5cb748'],[9,'#2f8fb8'],[11,'#3f58b5'],[13,'#6a3a9c']]
}
const channels=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).concat(hex.length>7?parseInt(hex.slice(7),16)/255:1)
export function indicated(id,pH){
  const list=scale[id]
  if(!list||!Number.isFinite(pH))return null
  const i=list.findIndex(([at])=>pH<at)
  if(i===0)return channels(list[0][1])
  if(i<0)return channels(list.at(-1)[1])
  const [a,from]=list[i-1],[b,to]=list[i],k=(pH-a)/(b-a),p=channels(from),q=channels(to)
  return p.map((v,j)=>v+(q[j]-v)*k)
}
const slots=[['a','am'],['b','bm'],['d','dm']]
const options=Object.entries(stuff).map(([id,{name}])=>[id,name]),liquids=options.filter(([id])=>id==='none'||stuff[id].ml)
const amount=(k,id)=>({k,name:['Amount','Menge'],min:0,max:100,step:1,when:p=>p[id]!=='none',show:(v,p)=>stuff[p[id]].g?num(v/10,1)+' g':v+' ml'})
// Solids come in tenths of a gram on the same slider.
export const contents=p=>slots.filter(([id])=>p[id]&&p[id]!=='none').map(([id,m])=>[p[id],stuff[p[id]].g?p[m]/10:p[m]])
const glassProps=[
  {k:'a',name:['First substance','Erster Stoff'],options},amount('am','a'),
  {k:'b',name:['Second substance','Zweiter Stoff'],options,when:p=>p.a!=='none'},{...amount('bm','b'),when:p=>p.a!=='none'&&p.b!=='none'},
  {k:'d',name:['Third substance','Dritter Stoff'],options,when:p=>p.b!=='none'},{...amount('dm','d'),when:p=>p.b!=='none'&&p.d!=='none'},
  {k:'dye',name:['Indicator','Indikator'],options:Object.entries(papers)}
]
const base={a:'water',am:50,b:'none',bm:20,d:'none',dm:20,dye:'none'}
const stand=(state,w)=>{const xs=state.parts.map(p=>p.x);let x=9;while(xs.some(at=>Math.abs(at-x)<12)&&x<w-8)x+=1;return x}
const tools={
  beaker:{name:['Beaker','Becherglas'],base,reach:()=>7,place:(s,w)=>[stand(s,w),TABLE-7],props:glassProps},
  flask:{name:['Flask','Kolben'],base:{...base,cork:false},reach:()=>8,place:(s,w)=>[stand(s,w),TABLE-8],props:[...glassProps,{k:'cork',name:['Stopper','Stopfen'],options:[[false,['Open','Offen']],[true,['Closed','Zu']]]}]},
  burette:{name:['Burette','Bürette'],base:{what:'naohThin',ml:0},reach:()=>9,place:(s,w)=>[s.parts.find(({t})=>t==='beaker'||t==='flask')?.x??w/2,10],props:[{k:'what',name:['Filled with','Gefüllt mit'],options:liquids.slice(1)},{k:'ml',name:['Let out','Ausgelassen'],min:0,max:50,step:.5,unit:'ml',digits:1}]},
  burner:{name:['Hot plate','Heizplatte'],base:{heat:50},reach:()=>5,place:(s,w)=>[s.parts.find(({t})=>t==='beaker'||t==='flask')?.x??w/2,TABLE+.5],props:[{k:'heat',name:['Power','Leistung'],min:0,max:100,step:5,unit:'%'}]}
}
const isGlass=({t})=>t==='beaker'||t==='flask'
const colour=(m,dye)=>{
  // Copper salts are blue, iron salts pale green; an indicator lies over that.
  const litre=Math.max(1e-3,m.ml/1000),cu=Math.max(0,Math.min(1,m.n.cu/1000/litre/.35)),fe=Math.max(0,Math.min(1,m.n.fe/1000/litre/.8)),own=indicated(dye,m.pH)
  let r=196,g=226,b=236,a=.26
  const over=([R,G,B],k)=>{r+=(R-r)*k;g+=(G-g)*k;b+=(B-b)*k;a+=(.82-a)*k}
  if(fe)over([150,200,150],fe*.6)
  if(cu)over([38,130,216],Math.sqrt(cu)*.9)
  if(own)over(own,.92*own[3])
  return [r,g,b,a]
}
const shapeOf=p=>p.t==='beaker'?{w:11,h:13}:{w:13,h:15}
function outline(c,p,level){
  // The inside of a glass up to a level between 0 and 1, from the middle of the part
  const {w,h}=shapeOf(p),low=h/2
  c.beginPath()
  if(p.t==='beaker'){const y=low-h*.94*level;c.moveTo(-w/2,y);c.lineTo(-w/2,low-1);c.quadraticCurveTo(-w/2,low,-w/2+1,low);c.lineTo(w/2-1,low);c.quadraticCurveTo(w/2,low,w/2,low-1);c.lineTo(w/2,y);return y}
  const y=low-h*.62*level,half=v=>{const k=(low-v)/(h*.62);return w/2-(w/2-1.7)*Math.min(1,k)};c.moveTo(-half(y),y);c.lineTo(-w/2,low-1);c.quadraticCurveTo(-w/2,low,-w/2+1,low);c.lineTo(w/2-1,low);c.quadraticCurveTo(w/2,low,w/2,low-1);c.lineTo(half(y),y);return y
}
const spot=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)}
function draw(c,p,px,info={}){
  const line=c.lineWidth
  if(isGlass(p)){
    const {w,h}=shapeOf(p),low=h/2,cell=info.cell,level=info.icon?.45:Math.min(1,(cell?.now.ml||0)/(p.t==='beaker'?170:150))
    const [r,g,b,a]=cell?colour(cell.now,p.dye):[92,200,255,.4]
    if(level>0){
      const y=outline(c,p,level),fade=c.createLinearGradient(-w/2,0,w/2,0);c.closePath()
      for(const [at,k] of [[0,.86],[.25,1.1],[1,.78]])fade.addColorStop(at,`rgba(${Math.min(255,r*k)|0},${Math.min(255,g*k)|0},${Math.min(255,b*k)|0},${a})`)
      c.fillStyle=fade;c.fill()
      if(cell){
        c.save();c.clip()
        // Bits of metal or marble, what has fallen out, and bubbles
        const solids=[...Object.entries(cell.now.solid).filter(([,v])=>v>.05).map(([k,v])=>[k,v*weight[k]/1000,Object.values(stuff).find(({g})=>g?.[k])?.colour||tint[k]])]
        let i=0;for(const [,grams,fill] of solids){c.fillStyle=fill;for(let j=0;j<Math.min(34,4+grams*5);j++,i++){const s=.35+.5*spot(i,1);c.beginPath();c.ellipse((spot(i,2)-.5)*(w-2.4),low-.5-spot(i,3)*Math.min(2.2,.4+grams*.25),s,s*.55,spot(i,4)*3,0,7);c.fill()}}
        for(const [name,grams] of Object.entries(cell.now.grams)){const deep=Math.min(level*h*.5,Math.min(1.4,.25+grams*.8));c.globalAlpha=.9;c.fillStyle=tint[name];c.fillRect(-w/2,low-deep,w,deep);c.globalAlpha=Math.min(.5,grams*.35);c.fillRect(-w/2,y,w,low-y);c.globalAlpha=1}
        c.strokeStyle='#ffffffcc';c.lineWidth=line*.9
        const busy=Math.min(60,cell.fizz*6+(cell.temp>97?26:0))
        for(let j=0;j<busy;j++){const k=(spot(j,5)+cell.time*(.35+spot(j,6)*.4))%1,s=.14+.3*spot(j,7)*(.4+k);c.beginPath();c.arc((spot(j,8)-.5)*(w-2)+Math.sin(k*9+j)*.25,low-.6-k*(low-y),s,0,7);c.stroke()}
        c.restore()
        c.strokeStyle='#ffffff66';c.lineWidth=line;c.beginPath();c.ellipse(0,y,Math.max(.1,p.t==='beaker'?w/2:w/2-(w/2-1.7)*level),.5,0,0,7);c.stroke()
      }
    }
    c.strokeStyle='#dcecf0';c.lineWidth=line*1.7
    c.beginPath()
    if(p.t==='beaker'){c.moveTo(-w/2-.7,-low);c.quadraticCurveTo(-w/2,-low,-w/2,-low+.8);c.lineTo(-w/2,low-1);c.quadraticCurveTo(-w/2,low,-w/2+1,low);c.lineTo(w/2-1,low);c.quadraticCurveTo(w/2,low,w/2,low-1);c.lineTo(w/2,-low);c.stroke()}
    else{c.moveTo(-1.9,-low);c.lineTo(-1.7,-low+h*.38);c.lineTo(-w/2,low-1);c.quadraticCurveTo(-w/2,low,-w/2+1,low);c.lineTo(w/2-1,low);c.quadraticCurveTo(w/2,low,w/2,low-1);c.lineTo(1.7,-low+h*.38);c.lineTo(1.9,-low);c.stroke();if(p.cork){c.fillStyle='#b98a55';c.fillRect(-1.6,-low-1.3,3.2,2.6)}}
    // Light on the glass
    const shine=c.createLinearGradient(-w/2,0,-w/2+2.6,0);shine.addColorStop(0,'#ffffff00');shine.addColorStop(.5,'#ffffff30');shine.addColorStop(1,'#ffffff00');c.fillStyle=shine;if(p.t==='beaker')c.fillRect(-w/2+.6,low-h*.92,2,h*.86)
    c.strokeStyle='#dcecf088';c.lineWidth=line;for(let i=1;i<4;i++){const y=low-h*(p.t==='beaker'?.94*50*i/170:.62*50*i/150);if(p.t==='flask'&&i>2)break;c.beginPath();c.moveTo(p.t==='beaker'?w/2-2.4:1,y);c.lineTo(p.t==='beaker'?w/2-1:2.4,y);c.stroke()}
    if(info.name){c.fillStyle=ink.text;c.textAlign='center';c.fillText(info.name,0,-low-8*px-(p.cork?1.3:0))}
  }else if(p.t==='burette'){
    c.fillStyle='#5a686d';if(!info.icon)c.fillRect(8.4,-9,.6,TABLE-p.y+9)
    c.fillStyle='#7d8b90';c.fillRect(-1.6,-3,10.4,.7)
    const left=1-(p.ml||0)/50;c.fillStyle='#8fd6ff77';c.fillRect(-1,-9+15*(1-left),2,15*left)
    c.strokeStyle='#dcecf0';c.lineWidth=line*1.5;c.beginPath();c.moveTo(-1,-9.4);c.lineTo(-1,6);c.lineTo(-.3,7.4);c.lineTo(-.3,9.4);c.moveTo(1,-9.4);c.lineTo(1,6);c.lineTo(.3,7.4);c.lineTo(.3,9.4);c.stroke()
    c.lineWidth=line;c.strokeStyle='#dcecf099';for(let i=0;i<=10;i++){c.beginPath();c.moveTo(1,-9+i*1.5);c.lineTo(i%5?.4:0,-9+i*1.5);c.stroke()}
    c.fillStyle='#e2574c';c.fillRect(-1.5,6.3,3,.9)
    if(info.drop!==undefined){c.fillStyle='#bfe9ff';c.beginPath();c.arc(0,9.8+info.drop*info.fall,.35,0,7);c.fill()}
  }else{
    const s=info.icon?.6:(p.heat||0)/100,g=c.createLinearGradient(0,-3*s-.5,0,-.4);g.addColorStop(0,'#ff7a3c00');g.addColorStop(1,`rgba(255,122,60,${.5*s})`);c.fillStyle=g;c.fillRect(-5.6,-3*s-.5,11.2,3*s+.1)
    c.fillStyle='#5d6b70';c.beginPath();c.roundRect(-6,-.5,12,1.2,.3);c.fill();c.fillStyle=`rgb(${90+165*s|0},${100+10*s|0},${104-60*s|0})`;c.fillRect(-5.6,-.5,11.2,.35)
  }
}
/** What a glass holds with everything that drips into it from above. */
const recipe=(state,p)=>[...contents(p),...state.parts.filter(q=>q.t==='burette'&&q.ml&&Math.abs(q.x-p.x)<5).map(q=>[q.what,q.ml])]
function simulate(state,was){
  const cells=new Map,past={t:[],all:[]};let time=0,told=''
  const slowKey=p=>JSON.stringify(contents(p))
  for(const p of state.parts.filter(isGlass))cells.set(p,{key:slowKey(p),done:{},extra:0,fizz:0,time:0,temp:20,now:null})
  const settle=()=>{
    const wanted=state.parts.filter(isGlass)
    for(const p of [...cells.keys()])if(!wanted.includes(p))cells.delete(p)
    for(const p of wanted){
      let cell=cells.get(p)
      if(!cell)cells.set(p,cell={key:'',done:{},extra:0,fizz:0,time:0,temp:20})
      if(cell.key!==slowKey(p)){cell.key=slowKey(p);cell.done={};cell.extra=0}
      cell.now=mixture(recipe(state,p),name=>cell.done[name]||0)
      cell.end=mixture(recipe(state,p))
      cell.temp=Math.min(100,20+cell.now.heat/Math.max(1,cell.now.mass*4.18)+cell.extra)
    }
  }
  settle()
  const total=p=>{const {now}=cells.get(p);return now.mass-(p.t==='flask'&&p.cork?0:now.lost)}
  return {
    changed(){settle();return false},
    step(dt){
      time+=dt
      for(const [p,cell] of cells){
        cell.time=time
        const before=cell.now.gasMl
        // Only a shrinking part of what is left reacts in each moment, so everything slows down towards the end.
        for(const name of Object.keys(slow))if(cell.now.solid[name])cell.done[name]=1-(1-(cell.done[name]||0))*Math.exp(-dt/slow[name])
        const fire=state.parts.filter(q=>q.t==='burner'&&Math.abs(q.x-p.x)<6).reduce((sum,q)=>sum+q.heat,0)
        if(cell.now.mass)cell.extra+=dt*(fire*8/cell.now.mass-(cell.temp-20)*.012)
        cell.extra=Math.min(cell.extra,100-20-cell.now.heat/Math.max(1,cell.now.mass*4.18))
        settleOne(p,cell)
        cell.fizz+=((cell.now.gasMl-before)/Math.max(dt,1e-3)-cell.fizz)*Math.min(1,dt*4)
      }
      if(!past.t.length||time-past.t.at(-1)>.25){past.t.push(time);past.all.push([...cells].map(([p,cell])=>[p,cell.temp,cell.now.gasMl]));if(past.t.length>480){past.t.shift();past.all.shift()}}
    },
    info(p){
      if(isGlass(p)){const own=[...cells.keys()];return {cell:cells.get(p),name:own.length>1?String(own.indexOf(p)+1):''}}
      if(p.t==='burette'){const under=[...cells.keys()].find(q=>Math.abs(q.x-p.x)<5);return p.ml&&under&&time%1.2<.6?{drop:(time%1.2)/.6,fall:Math.max(1,under.y-p.y-9.8)}:{}}
      return {time}
    },
    paint(c,px,top){
      if(top)return
      // Every glass stands on a pair of scales that shows its contents.
      for(const [p] of cells){const y=p.y+shapeOf(p).h/2;if(Math.abs(y-TABLE)<2.5){c.fillStyle='#2b383d';c.beginPath();c.roundRect(p.x-5.9,TABLE+.2,11.8,3.6,.5);c.fill();c.fillStyle='#8df0b2';c.textAlign='center';c.fillText(num(total(p),2)+' g',p.x,TABLE+2.6);c.textAlign='left'}}
    },
    values(chosen){
      const own=[...cells.keys()],one=state.parts[chosen],list=[]
      const show=one&&isGlass(one)?[one]:one?own.filter(p=>Math.abs(p.x-one.x)<6):own.slice(0,3)
      for(const p of show.length?show:own.slice(0,3)){
        const cell=cells.get(p),i=own.indexOf(p),tag=own.length>1?` (${i+1})`:'',add=(id,en,de,value,unit,digits)=>list.push({id:id+i,name:[en+tag,de+tag],value,unit,digits})
        if(!cell.now.mass)continue
        if(cell.now.ml)add('ph','pH','pH',cell.now.pH,'',2)
        add('t','Temperature','Temperatur',cell.temp,'°C',1);add('m','Mass','Masse',total(p),'g',2)
        if(show.length<3||one){
          if(cell.end.gasMl>1)add('g',cell.end.gas.H2>cell.end.gas.CO2?'Hydrogen':'Carbon dioxide',cell.end.gas.H2>cell.end.gas.CO2?'Wasserstoff':'Kohlendioxid',cell.now.gasMl,'ml',0)
          for(const name of Object.keys(cell.end.grams))if(cell.end.grams[name]>.005)add('s'+name,'New: '+words[name][0],'Neu: '+words[name][1],cell.now.grams[name]||0,'g',2)
        }
      }
      return list
    },
    course(){
      if(past.t.length<8)return null
      const own=[...cells.keys()].filter(p=>cells.get(p).end.gasMl>1||Math.abs(cells.get(p).temp-20)>1).slice(0,2),lines=[]
      for(const p of own){const at=k=>past.all.map(row=>row.find(([q])=>q===p)?.[k]??0),tag=cells.size>1?` (${[...cells.keys()].indexOf(p)+1})`:'';if(cells.get(p).end.gasMl>1)lines.push({name:['Gas in ml'+tag,'Gas in ml'+tag],values:at(2)});lines.push({name:['Temperature in °C'+tag,'Temperatur in °C'+tag],values:at(1)})}
      return lines.length?{t:past.t,lines:lines.slice(0,3)}:null
    },
    told(){
      const [p,cell]=[...cells].find(([,cell])=>cell.end.gasMl>1||Object.keys(cell.end.grams).length)||[]
      if(!p)return ''
      const left=Object.entries(cell.end.solid).some(([,v])=>v>.05)
      return cell.fizz>.5?say('It fizzes. The reaction runs faster here than in a real glass.','Es sprudelt. Die Reaktion läuft hier schneller ab als im echten Glas.'):cell.now.gasMl>.98*cell.end.gasMl&&cell.end.gasMl>1?(left?say('The reaction is over: the acid is used up.','Die Reaktion ist zu Ende: Die Säure ist verbraucht.'):say('The reaction is over: the solid is used up.','Die Reaktion ist zu Ende: Der feste Stoff ist verbraucht.')):Object.keys(cell.end.grams).length?say('A new substance has formed that does not dissolve.','Ein neuer Stoff ist entstanden, der sich nicht löst.'):''
    }
  }
  function settleOne(p,cell){cell.now=mixture(recipe(state,p),name=>cell.done[name]||0);cell.temp=Math.min(100,20+cell.now.heat/Math.max(1,cell.now.mass*4.18)+cell.extra)}
}
const glass=(t,x,more)=>({t,x,y:TABLE-(t==='beaker'?6.5:7.5),...more})
export default {
  id:'chemistry',world:[W,H],unit:'cm',live:true,env:[],tools,draw,simulate,
  ground(c,w,h){
    const g=c.createLinearGradient(0,0,0,TABLE);g.addColorStop(0,'#0c1518');g.addColorStop(1,'#22343a');c.fillStyle=g;c.fillRect(0,0,w,TABLE)
    const glow=c.createRadialGradient(w/2,TABLE-10,3,w/2,TABLE-10,38);glow.addColorStop(0,'#bfe6f018');glow.addColorStop(1,'#bfe6f000');c.fillStyle=glow;c.fillRect(0,0,w,TABLE)
    // White tiles far behind, and the top of the table
    c.strokeStyle='#ffffff09';c.lineWidth=.12;for(let x=0;x<=w;x+=8){c.beginPath();c.moveTo(x,0);c.lineTo(x,TABLE);c.stroke()}for(let y=3;y<TABLE;y+=8){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
    const top=c.createLinearGradient(0,TABLE,0,h);top.addColorStop(0,'#46565c');top.addColorStop(.12,'#2a363b');top.addColorStop(1,'#12191c');c.fillStyle=top;c.fillRect(0,TABLE,w,h-TABLE)
  },
  facts:[{name:['Order of the metals: the upper one drives out the lower','Reihe der Metalle: Das obere verdrängt das untere'],rows:[[['Magnesium','Magnesium'],'−2.37 V'],[['Zinc','Zink'],'−0.76 V'],[['Iron','Eisen'],'−0.45 V'],[['Hydrogen','Wasserstoff'],'0 V'],[['Copper','Kupfer'],'+0.34 V'],[['Silver','Silber'],'+0.80 V']].map(([name,v])=>[name,[v,v.replace('.',',')]])},
    {name:['What does not dissolve','Was sich nicht löst'],rows:[[['Silver and salt','Silber und Kochsalz'],['white silver chloride','weißes Silberchlorid']],[['Copper and base','Kupfer und Lauge'],['blue copper hydroxide','blaues Kupferhydroxid']],[['Calcium and soda','Calcium und Soda'],['white chalk','weißer Kalk']]]},
    {name:['Mass of one mole','Masse von einem Mol'],rows:[[['Zinc','Zink'],'65.4 g'],[['Iron','Eisen'],'55.8 g'],[['Magnesium','Magnesium'],'24.3 g'],[['Marble CaCO₃','Marmor CaCO₃'],'100.1 g'],[['Carbon dioxide','Kohlendioxid'],'44.0 g']].map(([name,v])=>[name,[v,v.replace('.',',')]])}],
  presets:[
    {id:'air',year:'1756',who:['Black','Black'],name:['Black’s fixed air','Blacks „fixe Luft“'],entry:'1754 Black finds a gas that is not air',formula:'\\text{CaCO}_3+2\\text{HCl}→\\text{CaCl}_2+\\text{H}_2\\text{O}+\\text{CO}_2',
      text:['Marble fizzes in acid and gets lighter. Black weighed carefully and found that a gas had been bound in the stone: the first one known besides air.','Marmor sprudelt in Säure und wird leichter. Black wog genau und fand, dass im Stein ein Gas gebunden war: das erste, das man außer Luft kannte.'],
      tasks:[['Watch the scales under both flasks. Only one has a stopper.','Achte auf die Waagen unter beiden Kolben. Nur einer hat einen Stopfen.'],['How much gas does one gram of marble give? Write down three amounts.','Wie viel Gas ergibt ein Gramm Marmor? Schreib drei Mengen auf.']],
      parts:[glass('flask',19,{a:'hcl',am:60,b:'marble',bm:25}),glass('flask',45,{a:'hcl',am:60,b:'marble',bm:25,cork:true})]},
    {id:'hydrogen',year:'1766',who:['Cavendish','Cavendish'],name:['Cavendish’s light gas','Cavendishs leichtes Gas'],entry:'1766 Cavendish collects hydrogen',formula:'\\text{Zn}+2\\text{H}^+→\\text{Zn}^{2+}+\\text{H}_2',
      text:['Zinc, iron and tin give off a gas in acid that burns. Cavendish found that it is many times lighter than air. Later it was called hydrogen.','Zink, Eisen und Zinn setzen in Säure ein Gas frei, das brennt. Cavendish fand, dass es viele Male leichter ist als Luft. Später nannte man es Wasserstoff.'],
      tasks:[['Compare the metals: which reacts fastest, which not at all?','Vergleiche die Metalle: Welches reagiert am schnellsten, welches gar nicht?'],['Does it depend on the metal or on the acid how much gas comes? Change one, then the other.','Hängt die Menge des Gases vom Metall ab oder von der Säure? Ändere erst das eine, dann das andere.']],
      parts:[glass('beaker',13,{a:'hcl',am:60,b:'magnesium',bm:5}),glass('beaker',32,{a:'hcl',am:60,b:'zinc',bm:13}),glass('beaker',51,{a:'hcl',am:60,b:'copper',bm:13})]},
    {id:'lavoisier',year:'1789',who:['Lavoisier','Lavoisier'],name:['Nothing is lost','Nichts geht verloren'],entry:'1789 Lavoisier’s new chemistry',
      text:['Lavoisier weighed everything before and after, the gases too. In a closed vessel the mass never changes, whatever happens inside.','Lavoisier wog alles vorher und nachher, auch die Gase. In einem geschlossenen Gefäß ändert sich die Masse nie, was auch darin geschieht.'],
      tasks:[['Watch the mass while baking soda and vinegar react. Then take the stopper out and start again.','Beobachte die Masse, während Natron und Essig reagieren. Nimm dann den Stopfen heraus und fang von vorn an.'],['Work out the missing mass from the volume of the gas: a litre of carbon dioxide weighs 1.8 grams.','Berechne die fehlende Masse aus dem Volumen des Gases: Ein Liter Kohlendioxid wiegt 1,8 Gramm.']],
      parts:[glass('flask',32,{a:'vinegar',am:80,b:'baking',bm:20,cork:true})],pick:0},
    {id:'colours',year:'1664',who:['Boyle','Boyle'],name:['Plant juices show acids','Pflanzensäfte zeigen Säuren'],entry:"1661 Boyle's The Sceptical Chymist",
      text:['Boyle noticed that syrup of violets turns red with acids and green with bases. Red cabbage does it as well and shows a whole row of colours.','Boyle bemerkte, dass Veilchensirup mit Säuren rot und mit Laugen grün wird. Rotkohl kann das auch und zeigt eine ganze Reihe von Farben.'],
      tasks:[['Put the glasses in order of their pH. Add a fourth one with baking soda.','Ordne die Gläser nach ihrem pH-Wert. Stell ein viertes mit Natron dazu.'],['Try the other indicators. Which one tells least?','Probier die anderen Indikatoren. Welcher verrät am wenigsten?']],
      parts:[glass('beaker',8,{a:'hclThin',am:70,dye:'cabbage'}),glass('beaker',20,{a:'vinegar',am:70,dye:'cabbage'}),glass('beaker',32,{a:'water',am:70,dye:'cabbage'}),glass('beaker',44,{a:'soda',am:70,dye:'cabbage'}),glass('beaker',56,{a:'naoh',am:70,dye:'cabbage'})]},
    {id:'titration',year:'1855',who:['Mohr','Mohr'],name:['How sour is it? Titration','Wie sauer ist es? Titration'],formula:'c_1V_1=c_2V_2',
      text:['Base drips into acid until the colour changes. From the amount used follows how much acid there was. Friedrich Mohr made this a method for every laboratory.','Lauge tropft in Säure, bis die Farbe umschlägt. Aus der verbrauchten Menge folgt, wie viel Säure da war. Friedrich Mohr machte daraus ein Verfahren für jedes Labor.'],
      tasks:[['Let out base in steps of 2 ml, close to the change in steps of half a millilitre, and write down each reading.','Lass die Lauge in Schritten von 2 ml aus, nahe am Umschlag in halben Millilitern, und schreib jeden Wert auf.'],['Draw the pH against the volume. The steep part marks the point where acid and base are equal.','Trag den pH-Wert gegen das Volumen auf. Die steile Stelle zeigt, wo Säure und Lauge gleich viel sind.'],['Do the same with acetic acid. The curve starts higher and passes a flat stretch.','Mach dasselbe mit Essigsäure. Die Kurve beginnt höher und hat ein flaches Stück.']],
      parts:[glass('beaker',32,{a:'hclThin',am:25,b:'water',bm:25,dye:'phenol'}),{t:'burette',x:32,y:10,what:'naohThin',ml:0}],pick:1},
    {id:'tree',year:['old','alt'],who:['Alchemists','Alchemisten'],name:['Iron turns to copper?','Wird Eisen zu Kupfer?'],formula:'\\text{Fe}+\\text{Cu}^{2+}→\\text{Fe}^{2+}+\\text{Cu}',
      text:['Iron in blue vitriol is covered with copper. Alchemists took it for a transformation. In truth the metals change places: iron dissolves, copper comes out.','Eisen in blauem Vitriol überzieht sich mit Kupfer. Alchemisten hielten das für eine Verwandlung. In Wahrheit tauschen die Metalle den Platz: Eisen löst sich, Kupfer kommt heraus.'],
      tasks:[['Watch the colour of the solution. Where does the blue go?','Beobachte die Farbe der Lösung. Wohin verschwindet das Blau?'],['Try zinc, magnesium and silver nitrate with copper. Put the metals in order.','Probier Zink, Magnesium und Silbernitrat mit Kupfer. Bring die Metalle in eine Reihe.']],
      parts:[glass('beaker',19,{a:'copperSalt',am:60,b:'iron',bm:25}),glass('beaker',45,{a:'silverSalt',am:80,b:'copper',bm:12})]},
    {id:'silver',year:'1832',who:['Gay-Lussac','Gay-Lussac'],name:['Testing silver with salt','Silber mit Salz prüfen'],
      text:['Salt water makes silver fall out as a white cloud. Gay-Lussac used this for the Paris mint: from the salt used up he knew how much silver a coin held.','Salzwasser lässt Silber als weiße Wolke ausfallen. Gay-Lussac nutzte das für die Pariser Münze: Aus dem verbrauchten Salz wusste er, wie viel Silber eine Münze enthielt.'],
      tasks:[['Let salt water drip in and write down the new substance. From when on does it not grow any more?','Lass Salzwasser zutropfen und schreib den neuen Stoff auf. Ab wann wächst er nicht mehr?'],['Which other pairs make a cloud? Try copper sulphate with base, and calcium chloride with soda.','Welche anderen Paare ergeben eine Wolke? Probier Kupfersulfat mit Lauge und Calciumchlorid mit Soda.']],
      parts:[glass('beaker',32,{a:'silverSalt',am:100}),{t:'burette',x:32,y:10,what:'salt',ml:2}],pick:1},
    {id:'hess',year:'1840',who:['Hess','Hess'],name:['Heat of acid and base','Wärme aus Säure und Lauge'],formula:'\\text{H}^++\\text{OH}^-→\\text{H}_2\\text{O}',
      text:['Acid and base warm each other. Germain Hess measured such heats and found that the way does not matter, only beginning and end.','Säure und Lauge erwärmen einander. Germain Hess maß solche Wärmen und fand, dass der Weg keine Rolle spielt, nur Anfang und Ende.'],
      tasks:[['Mix 50 ml of each and write down the temperature at once. Then mix 30 with 70.','Misch je 50 ml und schreib die Temperatur gleich auf. Misch dann 30 mit 70.'],['Every mole of water that forms gives 55.8 kilojoules. Do the sum: 4.18 joules warm a gram by one degree.','Jedes Mol Wasser, das entsteht, liefert 55,8 Kilojoule. Rechne nach: 4,18 Joule erwärmen ein Gramm um ein Grad.']],
      parts:[glass('beaker',32,{a:'hcl',am:50,b:'naoh',bm:50})],pick:0}
  ]
}
