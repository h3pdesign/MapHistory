import {elements,elementOf,stateAt} from './elements.js'
import {aim,all,atomsOf,balance,equation,flame,formOf,guess,isGas,mixing,signOf,substance,traitOf} from './react.js'
import {alloyOf,amalgams,beginsAt,helperOf,partsOf} from './known.js'
import {inWater,solutionOf} from './wet.js'

// Decides what happens when things are put together at a temperature and pressure, with or without a spark and a catalyst.
const plainMetal=new Set('Li Na K Rb Cs Be Mg Ca Sr Ba Sc Y La Ce Pr Nd Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Ti Zr Hf V Nb Ta Cr Mo W Mn Tc Re Fe Ru Os Co Rh Ir Ni Pd Pt Cu Ag Au Zn Cd Hg Al Ga In Tl Sn Pb Bi Sb Ge Si Th U'.split(' '))
// Pairs for which the usual charges mislead: carbon forms chains and carbides of its own kinds, and only few metals take nitrogen from the air.
const bare=(a,b)=>[a,b].includes('C')||['Mo Cl','Pa S','Np S'].includes(a+' '+b)||['Mo Cl','Pa S','Np S'].includes(b+' '+a)||[a,b].includes('N')&&![a,b].some(s=>'Be Ca Sr Ba Ra Sc Y Hf La Ce Pr Nd Sm Eu Gd Tb Dy Ho Er Tm Yb Lu'.split(' ').includes(s))
const half=new Set(['Si','Ge','Sb']),noble=new Set(['He','Ne','Ar','Kr','Xe','Rn','Og'])
export const ROOM=20
/** Elements of which nobody has ever had enough to see it react on a table. */
export const tooFew=sign=>{const e=elementOf(sign);return e.number>=100||['At','Fr'].includes(sign)}

/** A thing for the table: 'Na', 'O2' or 'O' for elements, 'Fe2O3', 'HCl(aq)'. */
export function thing(id){
  const wet=solutionOf(id);if(wet)return wet
  const own=substance(id)
  if(own&&!own.piece)return own
  const e=elementOf(id);if(!e)return null
  const known=substance(formOf(id));if(known)return known
  return {formula:id,element:id,pure:true,atoms:{[id]:1},size:1,name:e.name,mass:e.mass,melts:e.melts,boils:e.boils,h:null,hg:null}
}
export const stateOf=(s,celsius,bar=1)=>s.wet?'liquid':s.pure?stateAt(elementOf(s.element),celsius+273.15)||'solid':s.hg!=null&&isGas(s,celsius+273.15,bar)||s.h==null?'gas':s.boils&&s.hg==null&&celsius+273.15>s.boils?'gas':s.melts?celsius+273.15<s.melts?'solid':'liquid':'solid'

const pairs=list=>list.flatMap((a,i)=>list.slice(i+1).map(b=>[a,b]))
/** Where a reaction of two substances begins, in °C, and whether that is known or an estimate. */
export function begin(a,b,helper=false){
  const own=beginsAt(a.formula,b.formula)
  if(own)return {at:helper&&own.helped!=null?own.helped:own.at,known:true}
  const has=f=>a.formula===f||b.formula===f,gas=s=>s.h==null||s.pure&&!!elementOf(s.element).boils&&elementOf(s.element).boils<293
  if(has('F2'))return {at:150}
  if(gas(a)&&gas(b))return {at:500}
  if(has('Cl2')||has('Br2')||has('I2'))return {at:250}
  if(has('H2O')&&(a.pure||b.pure))return {at:500}
  if(has('S')&&[a,b].some(s=>s.pure&&s.melts>1000))return {at:400}
  if([a,b].some(s=>'Na K Rb Cs'.split(' ').includes(s.element)))return {at:120}
  // Atoms in a solid begin to wander at about half of its melting point (Tammann).
  const melts=[a,b].filter(s=>!gas(s)).map(s=>s.melts||1500)
  return {at:Math.round((Math.min(...melts)*.52-273)/50)*50<100?100:Math.round((Math.min(...melts)*.52-273)/50)*50}
}
/** Amounts in moles that use everything up, as far as the energies tell. */
export function rightParts(things){
  if(things.length===1)return [1]
  if(things.length===2){const own=partsOf(things[0].formula,things[1].formula);if(own)return own}
  if(things.some(s=>s.wet||s.h==null&&s.hg==null))return things.map(()=>1)
  const top=things.length===2?8:4,test=(kelvin,options)=>{
    let best,most=-.5
    const go=(list,left)=>{
      if(left){for(let n=1;n<=top;n++)go([...list,n],left-1);return}
      if(list.reduce((g,n)=>{while(n)[g,n]=[n,g%n];return g})>1)return
      const mix=things.map((s,i)=>[s,list[i]]),result=aim(mix,kelvin,1,options),value=result.changed<.01?0:result.free/mix.reduce((t,[s,n])=>t+s.size*n,0)
      if(value<most*1.002){most=value;best=list}
    }
    go([],things.length);return best
  }
  const [a,b]=things,own=!b||things.length>2||!a.pure||!b.pure?null:guess(a.element,b.element)
  return test(298,{helper:true})||test(1300,{helper:true})||(own?simplest(things.map(s=>atomsOf(own.formula)[s.element]/s.size)):things.map(()=>1))
}

const simplest=list=>{const whole=list.some(v=>v%1)?list.map(v=>v*2):list,g=whole.reduce((x,n)=>{while(n)[x,n]=[n,x%n];return x});return whole.map(v=>v/g)}
const round=v=>Math.abs(v)<10?Math.round(v*10)/10:Math.round(v)
/** Adds the equation, if one describes what happens. */
function written(result,things,lost){
  const used=things.filter((_,i)=>lost[i]>.01),made=result.after.filter(f=>!things.includes(f.s)||!used.includes(f.s)&&false),sum=made.reduce((t,f)=>t+f.n*f.s.size,0),main=[...new Set(made.filter(f=>f.n*f.s.size>sum*.04).map(f=>f.s))]
  const fits=used.length&&main.length?equation(used,main):null
  return fits&&{left:used.map((s,i)=>[fits[0][i],s.formula]),right:main.map((s,i)=>[fits[1][i],s.formula])}
}

/**
 * ids: up to three things. conditions: celsius, bar, spark, helper (catalyst), parts (moles, else the right ones), done (it has begun already, stays so).
 * Gives {kind, ...}. kinds: reacts, sleeps (it could, but waits), never, alone, alloy, layers, guess, few, wet, calm, dissolves.
 */
export function attempt(ids,{celsius=ROOM,bar=1,spark=false,helper=false,parts,done=false}={}){
  const things=ids.map(thing),kelvin=celsius+273.15
  if(things.some(s=>s.element&&tooFew(s.element)))return {kind:'few',things,sign:things.find(s=>s.element&&tooFew(s.element)).element,guess:things.length===2&&things.every(s=>s.pure)&&!things.some(s=>noble.has(s.element))?guess(...things.map(s=>s.element)):null}
  if(things.some(s=>s.wet)){
    if(things.length===1)return {kind:'alone',things}
    return {things,...inWater(...[...things].sort((a,b)=>(b.wet||0)-(a.wet||0)).slice(0,2)),spare:things.length>2}
  }
  const metals=things.every(s=>s.pure&&plainMetal.has(s.element))
  const measured=things.every(s=>s.h!=null||s.hg!=null)
  const amounts=things.map((s,i)=>[s,(parts||[])[i]??1])
  // Substances of the tables in which two or more of the things could join
  const signs=things.map(s=>Object.keys(s.atoms)),joint=all.some(s=>!s.pure&&!s.piece&&things.length>1&&signs.filter(list=>list.some(sign=>s.atoms[sign])).length>1&&Object.keys(s.atoms).every(sign=>signs.flat().includes(sign)))
  if(things.length===2&&metals&&!(joint&&things.some(s=>half.has(s.element))&&measured))return together(things,celsius)
  if(!measured||things.length>1&&!joint){
    const own=things.length===2&&things.every(s=>s.pure)&&!things.some(s=>noble.has(s.element))&&!bare(...things.map(s=>s.element))&&guess(...things.map(s=>s.element)),en=own&&Math.max(traitOf(things[0].element).en??1.1,traitOf(things[1].element).en??1.1)
    const nobleMetal=things.some(s=>'Au Ag Pt Pd Rh Ir Ru Os Hg Cu'.split(' ').includes(s.element))
    if(own&&own.gap>=(nobleMetal?2:.95)&&en>2){const start=begin(...things,helper);return {kind:'guess',things,guess:own,start,begun:done||celsius>=start.at||spark&&own.heat<-250}}
    return {kind:'never',things,missing:!measured||!joint}
  }
  const options={helper}
  if(things.length===1){
    const end=aim(amounts,kelvin,bar,options)
    if(end.changed<.02||things[0].pure)return {kind:'alone',things,later:things[0].pure?null:from(amounts,celsius,bar,options)}
    return {kind:'reacts',things,...end,equation:written(end,things,end.lost),splits:true,flame:celsius}
  }
  // The heat at which it begins: the lowest of any two that can do something together, or one that falls apart by itself.
  const starts=pairs(things).map(([a,b])=>({...begin(a,b,helper),a,b})).filter(({a,b})=>{const n=[a,b].map(s=>amounts.find(([own])=>own===s)[1]);const t=begin(a,b,helper).at,own=aim([[a,n[0]],[b,n[1]]],Math.max(kelvin,t+273.15),bar,{helper});return own.changed>.02}).sort((p,q)=>p.at-q.at)
  const start=starts[0]||{...pairs(things).map(([a,b])=>begin(a,b,helper)).sort((p,q)=>p.at-q.at)[0],loose:true}
  const now=aim(amounts,kelvin,bar,options),wants=now.changed>.004
  const hot=wants&&now.heat<0?flame(amounts,kelvin,bar,options)-273.15:celsius
  // A spark starts what heats itself enough to go on burning.
  const lit=spark&&hot>1000&&start.at<2500
  if(wants&&(done||lit||celsius>=start.at)){
    // Once it has cooled below the beginning, nothing changes any more: the end is that of the beginning.
    const stuck=!lit&&!spark&&celsius<start.at,end=stuck?aim(amounts,start.at+273.15,bar,options):now
    return {kind:'reacts',things,...end,start,lit,equation:written(end,things,end.lost),flame:hot}
  }
  if(done&&!wants&&celsius<start.at){const end=aim(amounts,start.at+273.15,bar,options);if(end.changed>.004)return {kind:'reacts',things,...end,start,equation:written(end,things,end.lost),flame:celsius}}
  const other=!helper&&helperOf(things[0].formula,things[1].formula)&&things.length===2?beginsAt(things[0].formula,things[1].formula):null
  if(wants)return {kind:'sleeps',things,...now,start,equation:written(now,things,now.lost),flame:hot,sparks:hot>1000,helped:other?.helped}
  const later=from(amounts,celsius,bar,options)
  const cooler=celsius>100&&aim(amounts,293,bar,options).changed>.05
  return {kind:'never',things,cooler,later:!other&&later?Math.max(later,start.at):null,helped:other?.helped}
}
/** The lowest temperature up to 3000 °C from which the energies allow something. */
function from(amounts,celsius,bar,options){
  const goes=c=>{const end=aim(amounts,c+273.15,bar,options);return end.changed>.05&&end.after.some(f=>!f.s.piece&&!amounts.some(([s])=>s===f.s||s.pure&&s.element===f.s.element))}
  let high=[200,500,900,1400,2000,3000].find(c=>c>celsius&&goes(c));if(!high)return null
  let low=celsius;for(let i=0;i<9;i++){const c=(low+high)/2;if(goes(c))high=c;else low=c}
  return Math.round(high/10)*10
}
/** Two metals. */
function together(things,celsius){
  const [a,b]=things.map(s=>s.element),known=alloyOf(a,b),energy=mixing(a,b),melts=things.map(s=>s.melts-273.15),liquid=melts.map(t=>celsius>=t),mercury=[a,b].includes('Hg')
  if(mercury){const other=a==='Hg'?b:a;if(amalgams.no.includes(other))return {kind:'layers',things,energy,mercury:other};return {kind:'alloy',things,amalgam:other,energy,begun:celsius>-39}}
  const likes=known||energy!=null&&energy<9,low=Math.min(...melts),eutectic=known&&(known===alloyOf('Na','K')||known===alloyOf('Ga','In')||known===alloyOf('Al','Ga')),begun=eutectic?celsius>=15:celsius>=Math.min(Math.max(...melts),low+(Math.max(...melts)-low)*.6)
  if(energy==null&&!known)return {kind:'never',things,missing:true}
  return {kind:likes?'alloy':'layers',things,known,energy,begun,liquid,need:eutectic?15:Math.round((low+(Math.max(...melts)-low)*.6)/10)*10,bronze:likes&&energy<-15}
}

/** Substances that hold this element, simple ones first. */
export const compoundsOf=sign=>all.filter(s=>(s.h??s.hg)!=null&&!s.pure&&!s.piece&&s.atoms[sign]).sort((a,b)=>Object.keys(a.atoms).length-Object.keys(b.atoms).length||a.size-b.size)
/** Elements into which a substance falls, to make it on the table. */
export const makers=s=>Object.keys(s.atoms).map(sign=>formOf(sign))
export {signOf,atomsOf,balance,elements,round}
