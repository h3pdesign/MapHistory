import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {elements,halls,stateAt} from './chemistry/elements.js'
import {experiments} from './chemistry/labList.js'
import {haze,signs as burning} from './chemistry/labs/fire.js'
import {bands,lines} from './chemistry/lines.js'
import {beats,blueAfter,boil,displaced,freed,halves,holds,massOf,metals,MOLAR,poolHeight,salts,share,splitting,sunk,voltage,volumeOf,waveSpeed} from './chemistry/labs/laws.js'
import {drops} from './chemistry/labs/drops.js'
import {pulse} from './chemistry/labs/quicksilver.js'
import {arms,filled,formula,known,nameOf,signOf} from './chemistry/labs/molecules.js'
import {ideas,readMix,shelved} from './chemistry/mix.js'
import {stories} from './chemistry/known.js'
import {atomsOf} from './chemistry/react.js'
import {attempt,rightParts,thing} from './chemistry/try.js'
import {useOf} from './chemistry/uses.js'
import {solutions} from './chemistry/wet.js'
import {told} from './chemistry/words.js'

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8')),there=path=>existsSync(new URL('../public/'+path,import.meta.url))
const entries=new Set(read('../public/science/science.json').rows.map(r=>r[0]+' '+r[1]))
const near=(a,b,far)=>assert.ok(Math.abs(a-b)<=far,`${a} is not ${b}`)

test('every element has a hall, texts in two languages, a specimen and a picture',()=>{
  const stills=read('./chemistry/stills.json'),code=readFileSync(new URL('./chemistry/specimens.js',import.meta.url),'utf8')
  assert.deepEqual(elements.map(e=>e.number),[...Array(118)].map((_,i)=>i+1))
  assert.equal(new Set(elements.map(e=>e.sign)).size,118)
  for(const e of elements){
    assert.ok(halls.some(h=>h.id===e.hall),e.sign)
    for(const pair of [e.name,e.shown,e.text])assert.ok(pair.length===2&&pair.every(s=>s?.length>2),e.sign)
    assert.equal(e.shells.reduce((a,b)=>a+b),e.number,e.sign)
    assert.ok(stills[e.sign]?.length===2&&there(`chemistry/elements/${e.sign}.webp`),e.sign+' has no picture')
    if(e.entry)assert.ok(entries.has(e.entry),e.entry)
  }
  assert.ok(there('chemistry/case.webp')&&code.includes('export function buildSpecimen'))
  assert.deepEqual(elements.filter(e=>stateAt(e,298)==='liquid').map(e=>e.sign),['Br','Hg'])
  for(const sign of Object.keys(lines))assert.ok(elements.some(e=>e.sign===sign),sign)
})
test('every experiment has its code, a picture, texts in two languages and leads to things that exist',async()=>{
  for(const {id,title,ask,text,signs=[],entry,load} of experiments){
    assert.equal(typeof await load(),'function',id)
    assert.ok([title,ask,text].every(pair=>pair.length===2&&pair.every(s=>s.length>4)),id)
    assert.ok(there(`chemistry/labs/${id}.webp`),id+' has no picture')
    assert.ok(signs.every(s=>elements.some(e=>e.sign===s)),id)
    if(entry)assert.ok(entries.has(entry),entry)
  }
})
test('every element in the flame has something to show in the spectroscope',()=>{
  assert.deepEqual(experiments.find(e=>e.id==='flames').signs,burning)
  for(const sign of burning)assert.ok(lines[sign]||bands[sign]||haze[sign],sign)
  for(const [nm,power] of Object.values(bands).flat())assert.ok(nm>385&&nm<785&&power>0&&power<=1)
})
test('the laws of the laboratory give the measured values',()=>{
  near(freed(1,96485,2),.5,1e-4);near(freed(1,600,2)*MOLAR,74.8,.1)
  // The anode is the side with the lower potential, whichever glass it stands in
  const pole=(...of)=>halves(...of).anode
  assert.equal(pole('Zn','Cu'),0);assert.equal(pole('Cu','Zn'),1);assert.equal(pole('Cu','Cu'),-1)
  assert.equal(pole('Sn','Pb'),0);assert.equal(pole('Sn','Pb',1e-3),1);assert.equal(pole('Pb','Sn',1e-3),0);assert.equal(pole('Cu','Cu',1e-2),1);near(halves('Cu','Cu',1e-2).volts,.0592,.0002);near(halves('Cu','Ag').volts,.458,.001)
  near(voltage('Zn','Cu'),1.1,.01);near(voltage('Zn','Cu',1,.1),1.074,.002);assert.ok(Object.keys(metals).every(s=>elements.some(e=>e.sign===s)))
  near(boil(0).t,100,.05);near(boil(1).t,78.3,.1);near(boil(.05).vapour,.33,.02)
  // The mixture that cannot be parted: 95.6 % by mass, 78.15 °C
  const at=.894;near(boil(at).vapour,at,.001);near(boil(at).t,78.15,.05);near(volumeOf(massOf(at)),97.2,.2)
  for(const id of Object.keys(salts))assert.ok(holds(id,90)>holds(id,10),id)
  near(splitting(298.15),.147,.004)
  // Measured by a class in Salamanca: 27 s at 14.8 °C, 17.6 s at 23 °C
  near(blueAfter(.025,.0125,14.82),27.1,6);near(blueAfter(.025,.0125,23),17.55,2);assert.equal(blueAfter(.01,.03,20),Infinity)
  near(waveSpeed(.25),6.57,.01)
  // Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag
  const {grown,dissolved}=displaced('Cu','Ag',.02);near(grown,2.157,.001);near(dissolved,.6355,.001);assert.equal(displaced('Ag','Cu',1).grown,0)
  // The shares fit the constant: K = 4a²/(1-a²) · p
  const n=.0024,v=.06,a=share(n,v,298.15);near(4*a*a/(1-a*a)*n*(1+a)*.08314462*298.15/v,splitting(298.15),1e-3)
})
test('mercury runs together, bursts, and beats only when the nail is at the right place',()=>{
  near(poolHeight('mercury'),3.6,.05);near(beats(3,11),3.77,.05);near(sunk(1),.5,1e-9);near(sunk(9),1,1e-9)
  const all=drops();all.pour(-.45,0,90);all.pour(.45,0,90);assert.equal(all.pieces(),2)
  const wait=(seconds,lean=[0,0])=>{for(let i=0;i<seconds*60;i++)all.move(1/60,lean)}
  wait(3,[1,0]);assert.equal(all.pieces(),1);assert.equal(all.count,180)
  let most=1;all.hit(all.x[0],all.y[0],.6,5);for(let i=0;i<10;i++){wait(.1);most=Math.max(most,all.pieces())}assert.ok(most>1)
  for(let i=0;i<all.count;i++)assert.ok(Math.hypot(all.x[i],all.y[i])<1)
  const count=gap=>{const state={film:0,out:0,speed:0};let n=0;for(let i=0;i<1200;i++)n+=pulse(state,1/60,3,gap);return n}
  assert.ok(count(-.05)<2&&count(.25)<2);near(count(.05)/20,3,.5)
})
test('molecules are recognised however they are built',()=>{
  const signs=known.map(({name,atoms,bonds})=>{
    const all=filled(atoms,bonds),turned={atoms:[...all.atoms].reverse(),bonds:all.bonds.map(([a,b,o])=>[all.atoms.length-1-b,all.atoms.length-1-a,o]).reverse()}
    assert.deepEqual(nameOf(turned.atoms,turned.bonds),name)
    all.atoms.forEach((s,i)=>assert.equal(all.bonds.reduce((n,[a,b,o])=>n+(a===i||b===i?o:0),0),arms[s],name[0]))
    return signOf(all.atoms,all.bonds)
  })
  assert.equal(new Set(signs).size,known.length)
  const of=name=>{const own=known.find(k=>k.name[0].startsWith(name));return formula(filled(own.atoms,own.bonds).atoms)}
  for(const [name,text] of [['Water','H₂O'],['Caffeine','C₈H₁₀N₄O₂'],['Aspirin','C₉H₈O₄'],['Vanillin','C₈H₈O₃'],['Glycine','C₂H₅NO₂'],['Benzene','C₆H₆'],['Freon','CCl₂F₂']])assert.equal(of(name),text)
})
test('what an element is good for is told for all that have a use',()=>{
  for(const {sign,number} of elements)if(number<104)assert.ok(useOf(sign).length===2&&useOf(sign)[0]!==useOf('Og')[0],sign)
  for(const {sign} of elements)assert.ok(useOf(sign).every(s=>s.length>8),sign)
})
const go=(ids,given={})=>attempt(ids,{celsius:20,bar:1,parts:rightParts(ids.map(thing)),...given}),written=r=>r.equation&&[r.equation.left,r.equation.right].map(side=>side.map(([n,f])=>(n>1?n+' ':'')+f).join(' + ')).join(' = ')
test('the table gives known reactions, and nothing where nothing happens',()=>{
  assert.equal(go(['H','O']).kind,'sleeps')
  for(const [ids,given,text] of [
    [['H','O'],{spark:true},'2 H2 + O2 = 2 H2O'],[['Na','Cl'],{celsius:120},'2 Na + Cl2 = 2 NaCl'],[['Fe2O3','Al'],{spark:true},'Fe2O3 + 2 Al = 2 Fe + Al2O3'],[['Na','H2O'],{},'2 Na + 2 H2O = 2 NaOH + H2'],
    [['Ca','H2O'],{},'Ca + 2 H2O = Ca(OH)2 + H2'],[['Fe','Cl'],{celsius:300},'2 Fe + 3 Cl2 = 2 FeCl3'],[['Mg','CO2'],{celsius:700},'2 Mg + CO2 = 2 MgO + C'],[['Hg','S'],{},'Hg + S = HgS']
  ]){const r=go(ids,given);assert.equal(r.kind,'reacts',ids.join('+'));assert.deepEqual(written(r).split(' = ').map(s=>s.split(' + ').sort()),text.split(' = ').map(s=>s.split(' + ').sort()))}
  for(const ids of [['Au','O'],['He','F'],['Ne','Na'],['Cu','HCl(aq)'],['Pt','HNO3(aq)']])assert.ok(['never','calm'].includes(go(ids).kind),ids.join('+'))
  // Limestone burns from about 850 °C; ammonia after Haber at 200 bar and at one
  assert.equal(go(['CaCO3'],{celsius:700}).kind,'alone');assert.equal(go(['CaCO3'],{celsius:950}).kind,'reacts')
  const ammonia=bar=>go(['N','H'],{celsius:450,bar,helper:true}).lost[0];assert.ok(ammonia(200)>.4&&ammonia(200)<.65);assert.ok(ammonia(1)<.03)
  assert.equal(go(['Cu','Sn'],{celsius:1100}).kind,'alloy');assert.equal(go(['Fe','Pb'],{celsius:1600}).kind,'layers')
  assert.equal(go(['Au','HNO3+HCl(aq)']).kind,'wet');assert.equal(go(['Pb(NO3)2(aq)','KI(aq)']).solid.formula,'PbI2')
})
test('no atom is lost, and every result can be told',()=>{
  const count=list=>list.reduce((sum,[n,atoms])=>{for(const [sign,k] of Object.entries(atoms))sum[sign]=(sum[sign]||0)+n*k;return sum},{})
  const ids=[...elements.map(e=>e.sign),...shelved,...solutions.map(s=>s.id)]
  for(let i=0;i<ids.length;i++)for(let j=i;j<ids.length;j++){
    if((i*7+j*13)%23)continue
    const own=i===j?[ids[i]]:[ids[i],ids[j]],parts=rightParts(own.map(thing)),r=attempt(own,{celsius:i%2?20:800,bar:1,parts}),name=own.join('+')
    if(r.kind==='reacts'){const before=count(own.map((id,k)=>[parts[k],thing(id).atoms])),after=count(r.after.map(f=>[f.n,f.s.atoms]));const whole=Object.values(before).reduce((a,b)=>a+b);for(const sign of Object.keys(before))near(after[sign]||0,before[sign],2e-4*whole)}
    for(const e of [r.equation,r.left&&r])if(e)assert.deepEqual(Object.entries(count(e.left.map(([n,f])=>[n,atomsOf(f)]))).sort(),Object.entries(count(e.right.map(([n,f])=>[n,atomsOf(f)]))).sort(),name)
    const w=told(r,{celsius:20});assert.ok(w.title&&w.text&&!/undefined|null|NaN|\[object/.test([w.title,w.text,w.story,w.sure,...w.facts.flat()].join()),name)
  }
})
test('stories, shelf, ideas and links from the laboratory lead to things that exist',()=>{
  for(const [name,[en,de,lab]] of Object.entries(stories)){assert.ok(en&&de,name);if(lab)assert.ok(experiments.some(e=>e.id===lab),name)}
  for(const id of [...shelved,...ideas.flat().filter(id=>typeof id==='string'),...experiments.flatMap(e=>(e.mix||[]).flat())])assert.ok(thing(id),id)
  assert.deepEqual(readMix('Na,Cl,Quatsch'),['Na','Cl'])
})
