import {elements} from './elements.js'
import {atomsOf,equation,substance} from './react.js'

// Reactions in water, where ions swim about: metals in acids and in solutions of other metals after their standard potentials, and two solutions
// from which something falls out after its solubility product. Values: CRC Handbook of Chemistry and Physics, 25 °C.

/** Metal: potential in volts, charge of the ion, colour of the ion in water if it has one, and 1 if a skin of oxide protects it. */
export const row={
  Li:[-3.04,1],Cs:[-3.03,1],Rb:[-2.98,1],K:[-2.93,1],Ba:[-2.91,2],Sr:[-2.9,2],Ca:[-2.87,2],Na:[-2.71,1],La:[-2.38,3],Mg:[-2.37,2],Y:[-2.37,3],Ce:[-2.34,3],Pr:[-2.35,3,'#a8d08a'],Nd:[-2.32,3,'#c9a8d8'],Sm:[-2.3,3],Eu:[-1.99,3],Gd:[-2.28,3],Tb:[-2.28,3],Dy:[-2.3,3],Ho:[-2.33,3],Er:[-2.33,3,'#e8b0c4'],Tm:[-2.32,3],Yb:[-2.19,3],Lu:[-2.28,3],Sc:[-2.08,3],U:[-1.5,4,'#6a9a5a'],Be:[-1.85,2],
  Al:[-1.66,3],Ti:[-1.63,3,'#8a5a9a',1],Zr:[-1.45,4,'',1],Hf:[-1.55,4,'',1],Mn:[-1.19,2,'#f0d4d8'],V:[-1.18,3,'#4a8a5a',1],Nb:[-1.1,5,'',1],Ta:[-.6,5,'',1],Cr:[-.74,3,'#3a7a6a'],Zn:[-.76,2],Ga:[-.55,3],Fe:[-.45,2,'#b8d8a0'],Cd:[-.4,2],In:[-.34,3],Tl:[-.34,1],Co:[-.28,2,'#e08a94'],Ni:[-.26,2,'#6ac88a'],Sn:[-.14,2],Pb:[-.13,2],
  Bi:[.31,3],Cu:[.34,2,'#3f9fe0'],Ag:[.8,1],Hg:[.85,2],Pd:[.95,2,'#b8602a'],Pt:[1.18,4,'#d88a2a'],Au:[1.5,3,'#e8c02a'],Ir:[1.16,4,'',1],Rh:[.76,3,'',1],Ru:[.46,3,'',1],Os:[.84,4,'',1],W:[.1,6,'',1],Mo:[-.2,3,'',1],Re:[.3,3,'',1]
}
const ions={Cl:1,NO3:1,SO4:2,OH:1,CO3:2,I:1,Br:1,Ag:1,Na:1,K:1,Li:1,Ba:2,Ca:2,Sr:2,Mg:2,Cu:2,Fe:2,Zn:2,Pb:2,Ni:2,Co:2,NH4:1,H:1}
/** Solutions on the shelf: formula, names, positive and negative ion, colour. */
export const solutions=[
  ['HCl','Hydrochloric acid','Salzsäure','H','Cl'],['H2SO4','Dilute sulphuric acid','Verdünnte Schwefelsäure','H','SO4'],['HNO3','Nitric acid','Salpetersäure','H','NO3'],['HNO3+HCl','Aqua regia','Königswasser','H','regia','#e8a83a'],
  ['NaOH','Caustic soda','Natronlauge','Na','OH'],['Ca(OH)2','Lime water','Kalkwasser','Ca','OH'],['CuSO4','Copper sulphate','Kupfersulfat','Cu','SO4','#3f9fe0'],['AgNO3','Silver nitrate','Silbernitrat','Ag','NO3'],['Pb(NO3)2','Lead nitrate','Bleinitrat','Pb','NO3'],
  ['FeSO4','Iron sulphate','Eisensulfat','Fe','SO4','#b8d8a0'],['ZnSO4','Zinc sulphate','Zinksulfat','Zn','SO4'],['NiCl2','Nickel chloride','Nickelchlorid','Ni','Cl','#6ac88a'],['BaCl2','Barium chloride','Bariumchlorid','Ba','Cl'],['CaCl2','Calcium chloride','Calciumchlorid','Ca','Cl'],
  ['NaCl','Salt water','Salzwasser','Na','Cl'],['KI','Potassium iodide','Kaliumiodid','K','I'],['Na2CO3','Soda solution','Sodalösung','Na','CO3'],['Na2SO4','Sodium sulphate','Natriumsulfat','Na','SO4']
].map(([formula,en,de,plus,minus,colour])=>({id:formula+'(aq)',formula,name:[en,de],plus,minus,colour:colour||'#a8cfdc',wet:true}))
export const solutionOf=id=>solutions.find(s=>s.id===id)

/** What falls out of water: solubility product, colour. */
const falls={
  'Ag+Cl':[1.8e-10,'#f1f1ee'],'Ag+Br':[5.4e-13,'#efe9c4'],'Ag+I':[8.5e-17,'#ecdf9a'],'Ag+CO3':[8.5e-12,'#e6dfa8'],'Ag+OH':[2e-8,'#4a382e'],'Pb+Cl':[1.7e-5,'#f4f4f2'],'Pb+I':[9.8e-9,'#f2c81e'],'Pb+SO4':[2.5e-8,'#f4f4f2'],'Pb+CO3':[7.4e-14,'#f4f4f2'],'Pb+OH':[1.4e-20,'#f4f4f2'],
  'Ba+SO4':[1.1e-10,'#f6f6f4'],'Ba+CO3':[2.6e-9,'#f6f6f4'],'Ca+CO3':[3.4e-9,'#f4f4f0'],'Ca+SO4':[4.9e-5,'#f4f4f0'],'Cu+OH':[2.2e-20,'#5fb0cf'],'Cu+CO3':[1.4e-10,'#5fb8a0'],'Fe+OH':[4.9e-17,'#6f9a7a'],'Fe+CO3':[3.1e-11,'#d8dcc4'],'Zn+OH':[3e-17,'#f4f6f6'],'Zn+CO3':[1.5e-10,'#f4f6f6'],'Ni+OH':[5.5e-16,'#8ad0a0'],'Ni+CO3':[1.4e-7,'#a0d8a8']
}
const named={'Ag+OH':['Ag2O',['Silver oxide','Silberoxid']],'Cu+CO3':['CuCO3',['Copper carbonate','Kupfercarbonat']],'Ni+CO3':['NiCO3',['Nickel carbonate','Nickelcarbonat']],'Pb+OH':['Pb(OH)2',['Lead hydroxide','Bleihydroxid']],'Fe+OH':['Fe(OH)2',['Iron(II) hydroxide','Eisen(II)-hydroxid']]}
const part=(ion,n)=>n===1?ion:/^[A-Z][a-z]?$/.test(ion)?ion+n:`(${ion})${n}`,gcd=(a,b)=>b?gcd(b,a%b):a
/** Formula of a salt from its ions and their charges. */
export const salt=(plus,p,minus,m=ions[minus])=>{const g=gcd(p,m);return part(plus,m/g)+part(minus,p/g)}
const name=formula=>substance(formula)?.name
const count=n=>n===1?'':n+' '
/** Written equation of a metal that gives its electrons to an ion. */
function swap(metal,z,plus,minus){
  const m=ions[minus],made=salt(metal,z,minus),a=atomsOf(made)[metal],ionsNeeded=a*z,hydrogen=plus==='H',p=hydrogen?1:row[plus][1],from=hydrogen?salt('H',1,minus):salt(plus,p,minus),per=hydrogen?m/gcd(1,m):atomsOf(from)[plus]*p
  // Multiply until acids and salts come out whole, and hydrogen in pairs.
  for(let k=1;k<13;k++){
    const e=ionsNeeded*k,need=e/per,out=hydrogen?e/2:e/p
    if(Number.isInteger(need)&&Number.isInteger(out))return {left:[[a*k,metal],[need,from]],right:[[k,made],[out,hydrogen?'H2':plus]]}
  }
}
const noble=new Set(['Ir','Rh','Ru','Os'])

/** Two things on the table of which at least one is a solution. first and second: a solution, or an element or substance of react.js. */
export function inWater(first,second){
  const r=meet(first,second)
  if(typeof r.left?.[0]!=='string')return r
  const own=side=>side.map(formula=>({formula,atoms:atomsOf(formula)})),n=equation(own(r.left),own(r.right))
  if(!n)return {kind:'calm',how:'nothing',w:r.w,other:r.from}
  return {...r,left:r.left.map((f,i)=>[n[0][i],f]),right:r.right.map((f,i)=>[n[1][i],f])}
}
function meet(first,second){
  const [w,other]=first.wet?[first,second]:[second,first]
  if(other.wet)return mixed(w,other)
  const sign=other.element,m=sign&&row[sign]
  if(other.formula==='H2O')return {kind:'dissolves',how:'thin',w}
  if(m){
    const [e,z,colour='',skin]=m,strong=e<-2.2||sign==='Ca'
    if(strong&&sign in {Li:1,Na:1,K:1,Rb:1,Cs:1,Ca:1,Sr:1,Ba:1}&&w.plus!=='H'){const water=substance('H2O'),base=salt(sign,z,'OH');return {kind:'wet',how:'water',metal:sign,left:[[z===1?2:1,sign],[2,'H2O']],right:[[z===1?2:1,base],[1,'H2']],volts:null,colour:w.colour,w,water}}
    if(w.plus==='H'){
      if(w.minus==='regia'){
        if(noble.has(sign)||['Ta','Nb','W','Ti','Zr','Hf'].includes(sign))return {kind:'calm',how:'resists',metal:sign,w}
        if(sign==='Ag')return {kind:'calm',how:'silver',metal:sign,w}
        if(sign==='Au')return {kind:'wet',how:'regia',metal:sign,left:[[1,'Au'],[1,'HNO3'],[4,'HCl']],right:[[1,'HAuCl4'],[1,'NO'],[2,'H2O']],colour:colour||w.colour,w}
        if(sign==='Pt')return {kind:'wet',how:'regia',metal:sign,left:[[3,'Pt'],[4,'HNO3'],[18,'HCl']],right:[[3,'H2PtCl6'],[4,'NO'],[8,'H2O']],colour,w}
        return {kind:'wet',how:'regia',metal:sign,colour:colour||w.colour,w}
      }
      if(skin)return {kind:'calm',how:'skin',metal:sign,w}
      if(w.minus==='NO3'){
        if(sign==='Al'||sign==='Cr')return {kind:'calm',how:'passive',metal:sign,w}
        if(e>.957)return {kind:'calm',how:'nobler',metal:sign,volts:.957-e,w}
        const g=gcd(3,z),a=3/g,n=z/g // a M + (a z + n) HNO3 → a M(NO3)z + n NO + 2n H2O
        return {kind:'wet',how:'nitric',metal:sign,volts:.957-e,left:[[a,sign],[a*z+n,'HNO3']],right:[[a,salt(sign,z,'NO3')],[n,'NO'],[2*n,'H2O']],colour:colour||w.colour,gas:'NO2',w}
      }
      if(e>=0)return {kind:'calm',how:'nobler',metal:sign,volts:-e,w}
      if(sign==='Pb')return {kind:'calm',how:'leadskin',metal:sign,w}
      return {kind:'wet',how:'acid',metal:sign,volts:-e,...swap(sign,z,'H',w.minus),colour:colour||w.colour,gas:'H2',slow:sign==='Al'||e>-.3,w}
    }
    const target=row[w.plus]
    if(target&&target[0]>e+.02&&w.plus!==sign&&target[0]>-1)return {kind:'wet',how:'swap',metal:sign,volts:target[0]-e,...swap(sign,z,w.plus,w.minus),colour:colour||'#a8cfdc',grows:w.plus,slow:!!skin,w}
    if(w.minus==='OH'&&sign==='Al')return {kind:'wet',how:'lye',metal:sign,...(w.plus==='Ca'?{left:[[2,'Al'],[1,'Ca(OH)2'],[6,'H2O']],right:[[1,'CaAl2(OH)8'],[3,'H2']]}:{left:[[2,'Al'],[2,'NaOH'],[6,'H2O']],right:[[2,'NaAl(OH)4'],[3,'H2']]}),colour:w.colour,gas:'H2',w}
    return {kind:'calm',how:target?'nobler':'ions',metal:sign,volts:target?target[0]-e:null,w}
  }
  const f=other.formula,made=/^([A-Z][a-z]?)(\d?)(O|\(OH\)|CO3|\(CO3\)|OH|S)(\d?)$/.exec(f)
  if(w.plus==='H'&&['CuS','Cu2S','PbS','Ag2S','HgS'].includes(f)&&w.minus!=='NO3'&&w.minus!=='regia')return {kind:'calm',how:'ore',w,other}
  if(w.plus==='H'&&w.minus!=='regia'&&!(w.minus==='NO3'&&/S$|S2$/.test(f))&&(made&&ions[made[1]]&&made[1]!=='H'||f in {Fe2O3:1,Al2O3:1,NaHCO3:1})){
    const kind=/CO3/.test(f)?'CO2':/S/.test(f)?'H2S':'',metal=made?.[1]||f.slice(0,2),z=f==='Fe2O3'||f==='Al2O3'?3:ions[metal],result=salt(metal,z,w.minus),stuck=falls[`${metal}+${w.minus}`]
    return {kind:'wet',how:kind==='CO2'?'fizz':kind==='H2S'?'stink':'oxide',from:other,left:[f,w.formula],right:[result,...(kind==='CO2'?['CO2','H2O']:kind==='H2S'?['H2S']:['H2O'])],colour:row[metal]?.[2]||w.colour,gas:kind,solid:stuck?{formula:result,name:name(result),colour:stuck[1]}:null,w}
  }
  if(f==='CO2'&&w.id==='Ca(OH)2(aq)')return {kind:'wet',how:'lime',left:['Ca(OH)2','CO2'],right:['CaCO3','H2O'],colour:w.colour,solid:{formula:'CaCO3',name:name('CaCO3'),colour:'#f4f4f0'},w}
  const halogen={Cl2:1.36,Br2:1.07,I2:.54}
  if(halogen[f]&&w.minus==='I'&&f!=='I2')return {kind:'wet',how:'halogen',left:[f,'KI'],right:[f==='Cl2'?'KCl':'KBr','I2'],colour:'#8a3a1a',w}
  return {kind:'calm',how:'nothing',w,other}
}
function mixed(a,b){
  if([a,b].some(s=>s.minus==='regia'))return {kind:'calm',how:a.plus==='H'&&b.plus==='H'?'acids':'nothing',w:a}
  if(a.plus==='H'&&b.plus==='H')return a.minus===b.minus||![a,b].some(s=>s.minus==='NO3')||![a,b].some(s=>s.minus==='Cl')?{kind:'calm',how:'acids',w:a}:{kind:'wet',how:'mixregia',colour:'#e8a83a',w:a}
  const acid=[a,b].find(s=>s.plus==='H'),other=acid===a?b:a
  if(acid&&other.minus==='OH'){
    const m=ions[acid.minus],z=ions[other.plus],g=gcd(m,z)
    return {kind:'wet',how:'neutral',heat:-56,left:[[z/g,salt('H',1,acid.minus)],[m/g,salt(other.plus,z,'OH')]],right:[[1,salt(other.plus,z,acid.minus)],[z*m/g,'H2O']],colour:'#a8cfdc',w:acid}
  }
  if(acid&&other.minus==='CO3')return {kind:'wet',how:'fizz',left:['Na2CO3',acid.formula],right:[salt('Na',1,acid.minus),'CO2','H2O'],colour:'#a8cfdc',gas:'CO2',w:acid}
  // Of two salts that could fall out, the one that dissolves less
  for(const [p,q] of [[a,b],[b,a]].sort((l,r)=>(falls[l[0].plus+'+'+l[1].minus]?.[0]??1)-(falls[r[0].plus+'+'+r[1].minus]?.[0]??1))){
    const id=p.plus+'+'+q.minus,hit=falls[id]
    if(hit&&p!==q){
      const [formula,own]=named[id]||[salt(p.plus,ions[p.plus],q.minus)],rest=salt(q.plus,ions[q.plus],p.minus),also=falls[q.plus+'+'+p.minus]
      return {kind:'wet',how:'falls',product:hit[0],solid:{formula,name:own||name(formula)||[formula,formula],colour:hit[1]},left:[p.formula,q.formula],right:[formula,rest,...(id==='Ag+OH'?['H2O']:[])],also:also&&rest,colour:'#a8cfdc',w:p}
    }
  }
  return {kind:'calm',how:'clear',w:a}
}
export {falls}
export const metalsInOrder=Object.entries(row).sort((a,b)=>a[1][0]-b[1][0]).map(([s])=>s).filter(s=>elements.some(e=>e.sign===s))
