import {ink,num,say} from '../labs/bench.js'

// The bench for minerals: pieces of stone or metal and the tests by which a geologist tells them apart in the field. Each test works on the
// piece next to it. Hardness, density and streak are usual values; real pieces vary with impurities, and faces of a crystal in hardness too.
const W=400,H=250,WATER=.998
/** Minerals: name, hardness after Mohs, density in g/cm³, streak (name, colour) or none, colours light and dark, shape, magnetic, fizzes in acid. */
const none=[['white or none','weiß oder keiner'],'#f4f4f0']
export const kinds={
  talc:{name:['Talc','Talk'],h:1,d:2.7,streak:none,ink:['#e9f1e2','#92a68c'],form:'lump'},
  gypsum:{name:['Gypsum','Gips'],h:2,d:2.3,streak:none,ink:['#fbf7ee','#b7ab97'],form:'plate'},
  calcite:{name:['Calcite','Calcit'],h:3,d:2.7,streak:none,ink:['#fffaf0','#bda987'],form:'rhomb',fizz:true},
  fluorite:{name:['Fluorite','Fluorit'],h:4,d:3.2,streak:none,ink:['#c9b2f5','#58419a'],form:'octa'},
  apatite:{name:['Apatite','Apatit'],h:5,d:3.2,streak:none,ink:['#a9e0c4','#2f7a62'],form:'prism'},
  feldspar:{name:['Orthoclase','Orthoklas'],h:6,d:2.6,streak:none,ink:['#f6cdb8','#a2644e'],form:'block'},
  quartz:{name:['Quartz','Quarz'],h:7,d:2.6,streak:none,ink:['#f4fbff','#8fa9b8'],form:'prism'},
  corundum:{name:['Corundum','Korund'],h:9,d:4,streak:none,ink:['#f08aa0','#7a1f3c'],form:'prism'},
  halite:{name:['Rock salt','Steinsalz'],h:2.5,d:2.2,streak:none,ink:['#ffffff','#b9c3c9'],form:'cube'},
  galena:{name:['Galena','Bleiglanz'],h:2.5,d:7.6,streak:[['lead grey','bleigrau'],'#5d6166'],ink:['#d5dbe2','#4d545d'],form:'cube'},
  gold:{name:['Gold','Gold'],h:2.75,d:19.3,streak:[['golden','goldgelb'],'#e3b23a'],ink:['#ffe48a','#a96f12'],form:'nugget'},
  chalcopyrite:{name:['Chalcopyrite','Kupferkies'],h:3.75,d:4.2,streak:[['greenish black','grünschwarz'],'#2e3b30'],ink:['#f0cf6a','#7a5a22'],form:'lump'},
  pyrite:{name:['Pyrite','Pyrit'],h:6.25,d:5,streak:[['greenish black','grünschwarz'],'#2c352b'],ink:['#f6e2a0','#80662c'],form:'cube'},
  hematite:{name:['Hematite','Hämatit'],h:5.5,d:5,streak:[['reddish brown','rotbraun'],'#8c3524'],ink:['#8e8a92','#2a2329'],form:'bubbles'},
  magnetite:{name:['Magnetite','Magnetit'],h:6,d:5,streak:[['black','schwarz'],'#17181a'],ink:['#6f757c','#15171a'],form:'octa',magnetic:true}
}
// Gold with 30 per cent of silver by weight. Both keep their volume.
const alloy={...kinds.gold,name:['Gold with 30 % silver','Gold mit 30 % Silber'],d:1/(.7/19.3+.3/10.5),ink:['#fff0ac','#a88635'],form:'crown'}
const secret={find1:kinds.pyrite,find2:kinds.gold,find3:kinds.chalcopyrite,find4:kinds.hematite,find5:kinds.magnetite,find6:kinds.quartz,find7:kinds.calcite,crown:alloy}
const names={find1:['Find A','Fund A'],find2:['Find B','Fund B'],find3:['Find C','Fund C'],find4:['Find D','Fund D'],find5:['Find E','Fund E'],find6:['Find F','Fund F'],find7:['Find G','Fund G'],crown:['The king’s crown','Die Krone des Königs']}
export const mineral=p=>secret[p.what]||kinds[p.what]
const nameOf=(p,open)=>names[p.what]&&!open?names[p.what]:mineral(p).name
export const testers={nail:[['Fingernail','Fingernagel'],2.5],copper:[['Copper wire','Kupferdraht'],3.5],knife:[['Knife blade','Messerklinge'],5.5],other:[['Next piece beside it','Nächstes Stück daneben'],0]}
/** Weight in grams in air and hanging in water. */
export const weigh=p=>{const m=mineral(p).d*p.size;return {air:m,water:m-WATER*p.size}}

const reach=p=>11+7*Math.cbrt(p.size/10)
const tools={
  piece:{name:['Mineral','Mineral'],base:{what:'quartz',size:20},reach,icon:{what:'fluorite'},props:[{k:'what',name:['Which','Welches'],options:[...Object.entries(kinds).map(([id,{name}])=>[id,name]),...Object.entries(names)]},{k:'size',name:['Volume','Volumen'],min:1,max:100,step:.1,digits:1,show:(v,p)=>p?.what in names?say('hidden','verdeckt'):num(v,1)+' cm³'}]},
  scratch:{name:['Scratch test','Ritzprobe'],base:{by:'knife'},reach:()=>14,props:[{k:'by',name:['Scratch with','Ritzen mit'],options:Object.entries(testers).map(([id,[name]])=>[id,name])}]},
  plate:{name:['Streak plate','Strichtafel'],base:{},reach:()=>17,props:[]},
  scales:{name:['Scales with a glass of water','Waage mit Wasserglas'],base:{},reach:()=>22,props:[]},
  magnet:{name:['Magnet','Magnet'],base:{},reach:()=>13,props:[]},
  acid:{name:['Drop of dilute acid','Tropfen verdünnte Säure'],base:{},reach:()=>11,props:[]}
}
const poly=(c,points,fill)=>{c.beginPath();points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}}
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')
/** A piece about r wide, lit from the upper left. */
function stone(c,{form,ink:[light,dark]},r){
  const at=k=>mix(light,dark,k),edge=()=>{c.strokeStyle='#ffffff50';c.lineWidth=r*.035;c.stroke()}
  c.fillStyle='#00000055';c.beginPath();c.ellipse(r*.12,r*.72,r*1.02,r*.3,0,0,7);c.fill()
  const face=(points,k)=>{poly(c,points.map(([x,y])=>[x*r,y*r]),at(k));edge()}
  if(form==='cube'){for(const [x,y,s] of [[-.12,.02,.78],[.52,.38,.42]]){const f=(px,py)=>[x+px*s,y+py*s];face([f(-1,-.4),f(0,-.85),f(1,-.4),f(0,.05)],.02);face([f(-1,-.4),f(0,.05),f(0,1),f(-1,.55)],.38);face([f(1,-.4),f(0,.05),f(0,1),f(1,.55)],.72)}}
  else if(form==='octa'){face([[0,-1],[-.85,.05],[-.1,.3]],.08);face([[0,-1],[-.1,.3],[.85,-.02]],.4);face([[-.85,.05],[-.1,.3],[0,.85]],.62);face([[.85,-.02],[-.1,.3],[0,.85]],.88)}
  else if(form==='rhomb'){face([[-.95,-.25],[-.1,-.7],[1,-.4],[.2,.08]],.02);face([[-.95,-.25],[.2,.08],[.05,.8],[-1,.42]],.3);face([[.2,.08],[1,-.4],[.88,.28],[.05,.8]],.6)}
  else if(form==='block'){face([[-.95,-.3],[-.3,-.72],[.95,-.55],[.35,-.08]],.05);face([[-.95,-.3],[.35,-.08],[.3,.72],[-.9,.5]],.35);face([[.35,-.08],[.95,-.55],[.9,.25],[.3,.72]],.7)}
  else if(form==='prism'){for(const [x,s,t] of [[.5,.6,.25],[-.45,.55,-.3],[0,1,.03]]){c.save();c.translate(x*r,r*.55);c.rotate(t);const f=(px,py)=>[px*s*r,py*s*r],q=(points,k)=>{poly(c,points,at(k));edge()};q([f(-.38,0),f(-.38,-.95),f(-.12,-.85),f(-.12,.1)],.25);q([f(-.12,.1),f(-.12,-.85),f(.2,-.85),f(.2,.1)],.02);q([f(.2,.1),f(.2,-.85),f(.38,-.95),f(.38,0)],.65);q([f(-.38,-.95),f(0,-1.45),f(-.12,-.85)],.12);q([f(-.12,-.85),f(0,-1.45),f(.2,-.85)],0);q([f(.2,-.85),f(0,-1.45),f(.38,-.95)],.5);c.restore()}}
  else if(form==='plate'){for(let i=4;i>=0;i--){const y=.45-i*.2,s=1-i*.07;face([[-.95*s,y],[-.2,y-.36],[.95*s,y-.1],[.2,y+.28]],i===4?0:.1+(4-i)*.13)}}
  else if(form==='bubbles'){for(const [x,y,s] of [[-.5,.2,.5],[.5,.22,.48],[0,-.2,.6],[-.05,.4,.42],[.42,-.22,.36],[-.5,-.24,.34]]){const g=c.createRadialGradient((x-s*.35)*r,(y-s*.4)*r,s*r*.05,x*r,y*r,s*r);g.addColorStop(0,'#ffffff');g.addColorStop(.22,light);g.addColorStop(1,dark);c.fillStyle=g;c.beginPath();c.arc(x*r,y*r,s*r,0,7);c.fill()}}
  else if(form==='crown'){const g=c.createLinearGradient(-r,0,r,0);g.addColorStop(0,dark);g.addColorStop(.3,light);g.addColorStop(.55,at(.45));g.addColorStop(.75,light);g.addColorStop(1,dark);c.fillStyle=g;c.beginPath();c.moveTo(-.95*r,.5*r);for(let i=0;i<=10;i++)c.lineTo((-1+i*.2)*r,(i%2?.05:-.62)*r);c.lineTo(.95*r,.5*r);c.quadraticCurveTo(0,.85*r,-.95*r,.5*r);c.fill();edge();c.fillStyle=at(.8);c.fillRect(-.93*r,.3*r,1.86*r,.06*r);for(let i=0;i<=5;i++){c.fillStyle=light;c.beginPath();c.arc((-1+i*.4)*r,-.66*r,.09*r,0,7);c.fill()}}
  else{
    const n=form==='nugget'?11:9,g=c.createRadialGradient(-r*.35,-r*.4,r*.05,0,0,r*1.1);g.addColorStop(0,'#ffffff');g.addColorStop(.2,light);g.addColorStop(1,dark);c.fillStyle=g;c.beginPath()
    const p=i=>{const a=i/n*2*Math.PI,k=r*(.78+.2*Math.sin(i*2.7));return [Math.cos(a)*k,Math.sin(a)*k*.8]};for(let i=0;i<=n;i++){const [x,y]=p(i%n),[u,v]=p((i+1)%n);i?c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2):c.moveTo((x+u)/2,(y+v)/2)}c.fill()
    c.fillStyle='#ffffff40';for(const [x,y,s] of [[-.3,-.3,.18],[.2,-.1,.12],[-.05,.25,.1]]){c.beginPath();c.ellipse(x*r,y*r,s*r,s*r*.6,.4,0,7);c.fill()}
  }
}
function draw(c,p,px,info={}){
  const {target,other,text}=info
  if(p.t==='piece'){stone(c,mineral(p),info.icon?14:reach(p));if(info.name){c.fillStyle='#fff';c.textAlign='center';c.font=`600 ${12*px}px Inter Variable,Inter,sans-serif`;c.fillText(say(...info.name),0,reach(p)*.95+14*px)}return}
  if(p.t==='scratch'){
    c.save();c.rotate(-.5)
    if(p.by==='nail'){c.fillStyle='#e9b99a';c.beginPath();c.roundRect(-13,-4.2,21,8.4,4);c.fill();c.fillStyle='#fbe6da';c.beginPath();c.roundRect(1.5,-3,8.5,6,3);c.fill()}
    else if(p.by==='copper'){c.strokeStyle='#d9824a';c.lineWidth=2;c.beginPath();c.moveTo(-13,2);c.quadraticCurveTo(-4,-6,12,0);c.stroke()}
    else if(p.by==='other'){c.strokeStyle='#ffd166';c.lineWidth=1.6;c.beginPath();c.moveTo(-9,-3);c.lineTo(9,-3);c.lineTo(5,-6);c.moveTo(9,3);c.lineTo(-9,3);c.lineTo(-5,6);c.stroke()}
    else{const g=c.createLinearGradient(0,-3,0,3);g.addColorStop(0,'#eef4f7');g.addColorStop(1,'#8c9aa2');c.fillStyle=g;c.beginPath();c.moveTo(-2,-3);c.lineTo(10,-2.4);c.quadraticCurveTo(14,-.5,14,2);c.lineTo(-2,2.6);c.fill();c.fillStyle='#6b4426';c.beginPath();c.roundRect(-14,-3.6,12.5,7,2);c.fill()}
    c.restore()
  }else if(p.t==='plate'){
    c.fillStyle='#00000050';c.beginPath();c.roundRect(-14,-8,30,20,2);c.fill();c.fillStyle='#fbfaf4';c.beginPath();c.roundRect(-15,-10,30,20,2);c.fill()
    const m=info.icon?kinds.hematite:target&&mineral(target)
    if(m){if(m.h>=7){c.strokeStyle='#b9b4a6';c.lineWidth=.6;c.beginPath();for(const y of [-3,-1,1.4]){c.moveTo(-10,y+2);c.lineTo(10,y-2)}c.stroke()}else{c.strokeStyle=m.streak[1];c.lineWidth=4;c.globalAlpha=m.streak===none?.9:.85;if(m.streak===none)c.strokeStyle='#dfddd2';c.beginPath();c.moveTo(-10,3.5);c.quadraticCurveTo(0,-4,10,-3);c.stroke();c.globalAlpha=1}}
  }else if(p.t==='scales'){
    // A beam that carries the piece in air on the left and in water on the right
    c.fillStyle='#5a666c';c.fillRect(-.9,-18,1.8,34);c.beginPath();c.roundRect(-9,14,18,3.4,1.4);c.fill();c.strokeStyle='#d9e2e5';c.lineWidth=1.6;c.beginPath();c.moveTo(-15,-16);c.lineTo(15,-16);c.stroke();c.lineWidth=.6;c.beginPath();c.moveTo(-15,-16);c.lineTo(-15,-3);c.moveTo(15,-16);c.lineTo(15,2);c.stroke()
    c.fillStyle='#8fd6ff55';c.fillRect(8,-2.5,14,16);c.strokeStyle='#dcecf0';c.lineWidth=.9;c.beginPath();c.moveTo(8,-6);c.lineTo(8,13.5);c.lineTo(22,13.5);c.lineTo(22,-6);c.stroke()
    const m=info.icon?kinds.gold:target&&mineral(target);if(m)for(const [x,y] of [[-15,1],[15,5]]){c.save();c.translate(x,y);stone(c,m,4.6);c.restore()}
  }else if(p.t==='magnet'){
    c.lineWidth=6;c.lineCap='butt';c.strokeStyle='#d8433b';c.beginPath();c.arc(0,-1,7.5,Math.PI,0);c.stroke();c.beginPath();c.moveTo(-7.5,-1);c.lineTo(-7.5,6);c.moveTo(7.5,-1);c.lineTo(7.5,6);c.stroke();c.strokeStyle='#e6ecee';c.beginPath();c.moveTo(-7.5,6);c.lineTo(-7.5,11);c.moveTo(7.5,6);c.lineTo(7.5,11);c.stroke();c.lineCap='round'
  }else{
    c.fillStyle='#7d4a2a';c.beginPath();c.roundRect(-5,-3,10,13,2);c.fill();c.fillStyle='#f3efe2';c.fillRect(-5,1,10,5);c.fillStyle='#22282b';c.beginPath();c.roundRect(-2.4,-10,4.8,7,1.4);c.fill();c.fillStyle='#22282b';c.font=`600 ${3.4}px Inter Variable,Inter,sans-serif`;c.textAlign='center';c.fillText('HCl',0,4.8)
  }
  if(text){c.fillStyle='#fff';c.textAlign='center';c.font=`600 ${12*px}px Inter Variable,Inter,sans-serif`;text.forEach((line,i)=>c.fillText(line,0,tools[p.t].reach(p)+(12+i*14)*px))}
}
function simulate(state){
  let pieces,tests
  const open=()=>state.env.open==='yes'
  function settle(){
    pieces=state.parts.filter(({t})=>t==='piece')
    tests=state.parts.filter(({t})=>t!=='piece').map(p=>{const near=pieces.map(q=>[q,Math.hypot(q.x-p.x,q.y-p.y)]).toSorted((a,b)=>a[1]-b[1]);const target=near[0]?.[1]<110?near[0][0]:null;return {p,target,other:near[1]?.[1]<150?near[1][0]:null}})
  }
  settle()
  /** What a test shows, in short lines. */
  function result({p,target,other}){
    if(!target)return null
    const m=mineral(target)
    if(p.t==='scratch'){
      const h=p.by==='other'?other&&mineral(other).h:testers[p.by][1]
      if(!h)return null
      const who=say(...nameOf(target,open()))
      if(p.by==='other')return h===m.h?[say('equally hard','gleich hart')]:[say(`${who} ${h>m.h?'is scratched':'scratches'}`,`${who} ${h>m.h?'wird geritzt':'ritzt'}`)]
      return [h>m.h?say('scratches it','ritzt es'):say('no scratch','ritzt nicht')]
    }
    if(p.t==='plate')return [m.h>=7?say('harder than the plate','härter als die Tafel'):say(...m.streak[0])]
    if(p.t==='scales'){const w=weigh(target);return [say('air ','Luft ')+num(w.air,1)+' g',say('water ','Wasser ')+num(w.water,1)+' g']}
    if(p.t==='magnet')return [m.magnetic?say('pulls strongly','zieht kräftig'):say('no pull','zieht nicht')]
    return [m.fizz?say('it fizzes','es sprudelt'):say('nothing happens','nichts geschieht')]
  }
  return {
    changed(){settle();return false},
    info(p){if(p.t==='piece')return {name:nameOf(p,open())};const own=tests.find(test=>test.p===p);return {...own,text:own&&result(own)}},
    paint(c,px,top){
      if(!top){for(const {p,target,other} of tests)for(const q of p.t==='scratch'&&p.by==='other'?[target,other]:[target])if(q){c.strokeStyle='#ffe2a877';c.lineWidth=1.3*px;c.setLineDash([4*px,4*px]);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();c.setLineDash([])}return}
      for(const {p,target} of tests)if(target){
        const m=mineral(target),r=reach(target)
        if(p.t==='acid'&&m.fizz){c.strokeStyle='#fff';c.lineWidth=.6;for(let i=0;i<16;i++){const v=Math.abs(Math.sin(i*12.9)*43758.5)%1,u=Math.abs(Math.sin(i*78.2)*24634.6)%1;c.beginPath();c.arc(target.x+(v-.5)*r*1.1,target.y-r*(.1+u*.8),.7+u*1.3,0,7);c.stroke()}}
        if(p.t==='scratch'){const h=p.by==='other'?0:testers[p.by][1];if(h>m.h){c.strokeStyle='#ffffffcc';c.lineWidth=.8;c.beginPath();c.moveTo(target.x-r*.35,target.y+r*.05);c.lineTo(target.x+r*.3,target.y-r*.22);c.stroke()}}
      }
    },
    values(chosen){
      const p=state.parts[chosen],list=[],target=p?.t==='piece'?p:tests.find(own=>own.p===p)?.target||pieces[0]
      if(!target)return list
      for(const {p:q,target:own} of tests)if(own===target&&q.t==='scales'&&!list.length){const w=weigh(target);list.push({id:'a',name:['Weight in air','Gewicht in Luft'],value:w.air,unit:'g',digits:1},{id:'w',name:['Weight in water','Gewicht im Wasser'],value:w.water,unit:'g',digits:1},{id:'l',name:['Lifted by the water','Auftrieb'],value:w.air-w.water,unit:'g',digits:1})}
      if(open()||!names[target.what]){const m=mineral(target);list.push({id:'h',name:['Hardness after Mohs','Härte nach Mohs'],value:m.h,unit:'',digits:Number.isInteger(m.h)?0:2},{id:'d',name:['Density','Dichte'],value:m.d,unit:'g/cm³',digits:1})}
      return list
    },
    told(){
      if(!pieces.length)return say('Take a mineral from the shelf and put a test beside it.','Nimm ein Mineral aus dem Regal und stell eine Prüfung daneben.')
      if(!tests.length)return say('Put a test beside a piece: scratch it, streak it, weigh it.','Stell eine Prüfung neben ein Stück: Ritze es, streich es ab, wieg es.')
      return pieces.some(p=>names[p.what])&&!open()?say('Every test works on the nearest piece. Reveal the names when you are sure.','Jede Prüfung gilt dem nächsten Stück. Deck die Namen auf, wenn du sicher bist.'):say('Every test works on the nearest piece.','Jede Prüfung gilt dem nächsten Stück.')
    }
  }
}
const piece=(what,x,y,size=20)=>({t:'piece',what,x,y,size})
export default {
  id:'minerals',world:[W,H],unit:'',tools,draw,simulate,
  env:[{k:'open',name:['Names of unknown pieces','Namen unbekannter Stücke'],value:'no',options:[['no',['Hidden','Verdeckt']],['yes',['Revealed','Aufgedeckt']]]}],
  ground(c,w,h){
    // A table of dark slate under a lamp
    const g=c.createRadialGradient(w*.42,h*.3,10,w/2,h/2,w*.65);g.addColorStop(0,'#46535a');g.addColorStop(.5,'#2b353a');g.addColorStop(1,'#12181b');c.fillStyle=g;c.fillRect(0,0,w,h)
    c.strokeStyle='#ffffff08';c.lineWidth=.6;for(let i=0;i<26;i++){const y=i*10+4*Math.sin(i*2.1);c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+6*Math.sin(i),w*.6,y-6*Math.cos(i*1.7),w,y+3);c.stroke()}
  },
  facts:[
    {name:['Hardness after Mohs, density in g/cm³, streak','Härte nach Mohs, Dichte in g/cm³, Strich'],rows:Object.values(kinds).toSorted((a,b)=>a.h-b.h).map(({name,h,d,streak})=>[name,[0,1].map(i=>`${h} · ${d}`.replaceAll('.',i?',':'.')+' · '+(h>=7?['none','keiner'][i]:streak[0][i]))]),source:['University of Massachusetts Lowell; Handbook of Mineralogy (gold)','University of Massachusetts Lowell; Handbook of Mineralogy (Gold)']},
    {name:['To scratch with','Zum Ritzen'],rows:[[['Fingernail','Fingernagel'],'2.5'],[['Copper wire','Kupferdraht'],'3.5'],[['Knife blade, window glass','Messerklinge, Fensterglas'],'5.5'],[['Streak plate','Strichtafel'],'7']].map(([name,v])=>[name,[v,v.replace('.',',')]])},
    {name:['Simplified here','Hier vereinfacht'],rows:[[['Every piece is pure and has no cracks','Jedes Stück ist rein und ohne Risse'],'']]}
  ],
  presets:[
    {id:'finds',year:['field','Feld'],who:['Field work','Feldarbeit'],name:['Seven unknown finds','Sieben unbekannte Funde'],pick:7,
      text:['A geologist needs no big machine to name a mineral. Scratch it, draw a streak, weigh it in air and water, hold a magnet to it and let a drop of acid fall. Colour alone deceives.','Um ein Mineral zu bestimmen, braucht ein Geologe keine große Maschine. Ritzen, einen Strich ziehen, in Luft und Wasser wiegen, einen Magneten daran halten und einen Tropfen Säure darauf fallen lassen. Die Farbe allein trügt.'],
      tasks:[['Three finds shine like gold. Which one is it?','Drei Funde glänzen wie Gold. Welcher ist es?'],['Move the tests from piece to piece and name all seven with the table of reference values.','Schieb die Prüfungen von Stück zu Stück und benenne alle sieben mit der Tabelle zum Nachschlagen.'],['Then reveal the names. Which test helped most?','Deck dann die Namen auf. Welche Prüfung half am meisten?']],
      parts:[piece('find1',45,55,14),piece('find2',120,50,8),piece('find3',195,55,18),piece('find4',45,185,22),piece('find5',125,190,16),piece('find6',205,190,26),piece('find7',285,55,24),{t:'plate',x:72,y:122},{t:'scales',x:165,y:120},{t:'scratch',x:262,y:125,by:'knife'},{t:'magnet',x:290,y:195},{t:'acid',x:352,y:95}]},
    {id:'mohs',year:'1812',who:['Mohs','Mohs'],name:['Which one scratches which?','Wer ritzt wen?'],pick:4,
      text:['Friedrich Mohs put ten common minerals in a row in which each scratches the one before it. The numbers only give the order: from 9 to 10, from corundum to diamond, the step is far larger than all others.','Friedrich Mohs stellte zehn häufige Minerale in eine Reihe, in der jedes das vorige ritzt. Die Zahlen geben nur die Reihenfolge an: Von 9 zu 10, vom Korund zum Diamanten, ist der Schritt weit größer als alle anderen.'],
      tasks:[['Rub pairs against each other and put the four in order.','Reibe je zwei aneinander und bring die vier in eine Reihe.'],['Which of them can you scratch with a fingernail, which with a knife?','Welche davon kannst du mit dem Fingernagel ritzen, welche mit dem Messer?']],
      parts:[piece('calcite',75,65),piece('quartz',210,65,28),piece('gypsum',75,190,24),piece('fluorite',210,190),{t:'scratch',x:142,y:65,by:'other'},{t:'scratch',x:142,y:190,by:'nail'},{t:'scratch',x:290,y:125,by:'knife'}]},
    {id:'crown',year:['215 BCE','215 v. Chr.'],who:['Archimedes','Archimedes'],name:['Archimedes and the crown','Archimedes und die Krone'],entry:'-215 Archimedes tests the golden crown',pick:1,formula:'ρ=\\frac{m}{m-m_W}ρ_W',
      text:['King Hiero suspected that a goldsmith had mixed silver into his crown. Archimedes compared how much water it displaced with gold of the same weight. This way with a balance is the finer one that Galileo thought more likely. The weights here are made up.','König Hieron hatte den Verdacht, ein Goldschmied habe Silber in seine Krone gemischt. Archimedes verglich, wie viel Wasser sie verdrängte, mit Gold vom gleichen Gewicht. Dieser Weg mit der Waage ist der feinere, den Galilei für wahrscheinlicher hielt. Die Gewichte hier sind erfunden.'],
      tasks:[['Both weigh a kilogram in air. Compare them in water.','Beide wiegen in Luft ein Kilogramm. Vergleiche sie im Wasser.'],['Work out the density of the crown and compare it with gold, 19.3, and silver, 10.5.','Berechne die Dichte der Krone und vergleiche sie mit Gold, 19,3, und Silber, 10,5.']],
      parts:[piece('gold',90,75,51.8),piece('crown',290,75,64.8),{t:'scales',x:90,y:165},{t:'scales',x:290,y:165}]},
    {id:'density',year:['today','heute'],who:['Your turn','Du bist dran'],name:['Weight against volume','Gewicht gegen Volumen'],pick:0,formula:'ρ=\\frac{m}{V}',
      text:['A large piece is heavier than a small one, but the weight of a cubic centimetre stays the same. That makes density a sign by which to know a substance, whatever its shape.','Ein großes Stück ist schwerer als ein kleines, aber das Gewicht eines Kubikzentimeters bleibt gleich. Darum erkennt man einen Stoff an der Dichte, welche Form er auch hat.'],
      tasks:[['Change the volume, write down each weight and draw a straight line through the points. What does its slope mean?','Ändere das Volumen, schreib jedes Gewicht auf und leg eine Gerade durch die Punkte. Was bedeutet ihre Steigung?'],['Do the same with quartz. The two lines part more and more.','Mach dasselbe mit Quarz. Die beiden Geraden laufen immer weiter auseinander.']],
      parts:[piece('galena',140,115,30),{t:'scales',x:235,y:115}]}
  ]
}
