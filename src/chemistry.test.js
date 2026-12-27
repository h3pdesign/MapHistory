import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {elements,halls,stateAt} from './chemistry/elements.js'
import {experiments} from './chemistry/labList.js'
import {lines} from './chemistry/lines.js'
import {boil,freed,holds,massOf,metals,MOLAR,salts,share,splitting,voltage,volumeOf} from './chemistry/labs/laws.js'
import {arms,filled,formula,known,nameOf,signOf} from './chemistry/labs/molecules.js'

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
test('the laws of the laboratory give the measured values',()=>{
  near(freed(1,96485,2),.5,1e-4);near(freed(1,600,2)*MOLAR,74.8,.1)
  near(voltage('Zn','Cu'),1.1,.01);near(voltage('Zn','Cu',1,.1),1.074,.002);assert.ok(Object.keys(metals).every(s=>elements.some(e=>e.sign===s)))
  near(boil(0).t,100,.05);near(boil(1).t,78.3,.1);near(boil(.05).vapour,.33,.02)
  // The mixture that cannot be parted: 95.6 % by mass, 78.15 °C
  const at=.894;near(boil(at).vapour,at,.001);near(boil(at).t,78.15,.05);near(volumeOf(massOf(at)),97.2,.2)
  for(const id of Object.keys(salts))assert.ok(holds(id,90)>holds(id,10),id)
  near(splitting(298.15),.147,.004)
  // The shares fit the constant: K = 4a²/(1-a²) · p
  const n=.0024,v=.06,a=share(n,v,298.15);near(4*a*a/(1-a*a)*n*(1+a)*.08314462*298.15/v,splitting(298.15),1e-3)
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
