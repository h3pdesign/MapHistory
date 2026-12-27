import substances from './substances.json' with {type:'json'}
import traits from './traits.json' with {type:'json'}
import {elements} from './elements.js'

// What becomes of substances that are put together. The end is calculated: among all substances of the table that the atoms could form, those whose
// Gibbs energy is lowest at this temperature and pressure. Whether that end is reached is another matter, told by known.js: most mixtures wait until
// something heats or lights them. No drawing here, so that src/chemistry.test.js can check it. docs/chemistry.md names the sources and the limits.
export const R=.008314462 // kJ/(mol K)
const ROOM=298.15

/** Atoms in a formula: 'Ca(OH)2' gives {Ca:1,O:2,H:2}. */
export function atomsOf(formula){
  const count={},add=(text,times)=>{for(const [,sign,n] of text.matchAll(/([A-Z][a-z]?)(\d*)/g))count[sign]=(count[sign]||0)+(+n||1)*times}
  add(formula.replace(/\(([^)]+)\)(\d*)/g,(_,inside,n)=>{add(inside,+n||1);return ''}),1)
  return count
}
const sizeOf=atoms=>Object.values(atoms).reduce((a,b)=>a+b,0)
const make=([formula,...rest],pure)=>{
  const [en,de,...values]=pure?['','',...rest]:rest,[h,s,hg,sg,melts,boils,mark='']=values,atoms=atomsOf(formula),n=sizeOf(atoms)
  const own=pure&&Object.keys(atoms).length===1&&elements.find(e=>e.sign===Object.keys(atoms)[0])
  return {formula,atoms,size:n,name:own?own.name:[en||formula,de||formula],piece:formula.endsWith('•'),pure:!!own,element:own?.sign,h,s,hg,sg,melts:own?own.melts:melts,boils:own?own.boils:boils,guessed:mark.includes('s'),
    mass:Object.entries(atoms).reduce((m,[sign,k])=>m+k*elements.find(e=>e.sign===sign).mass,0),
    // Heat to warm it by a degree: three R for each atom of a solid (Dulong and Petit), for a gas between the value of a cold and of a hot one.
    warm:3*R*n,warmGas:R*(n===1?2.5:n===2?4.2:4+.8*(3*n-6))}
}
export const all=[...substances.elements.map(r=>make(r,true)),...substances.compounds.map(r=>make(r))]
const index=new Map(all.map(s=>[s.formula,s]))
export const substance=formula=>index.get(formula)
/** The form in which an element stands on the shelf: H becomes H2. */
const twins=new Set(['H','N','O','F','Cl','Br','I'])
export const formOf=sign=>twins.has(sign)?sign+'2':sign
export const signOf=formula=>formula.replace(/^(H|N|O|F|Cl|Br|I)2$/,'$1')
export const traitOf=sign=>traits[elements.findIndex(e=>e.sign===sign)]||{}

/** Substances that need a helper to form at all below about 1000 °C: without a catalyst they are left out. */
const shy={SO3:900,NH3:1500,CH4:900,N2O:1e9,NO2:1e9,N2H4:1e9}

/** All forms (solid or liquid: gas false) that the atoms of the starting mixture could build. */
function possible(amounts,kelvin,bar,{helper=false}={}){
  const signs=new Set(),start=new Set(amounts.map(([s])=>s.formula))
  for(const [s] of amounts)for(const sign in s.atoms)signs.add(sign)
  // Nitrogen from the air does not turn to nitrates and laughing gas by itself, whatever the energies say.
  // Ammonia and the oxides of nitrogen fall apart into their elements only at great heat, unless something takes the hydrogen or the oxygen.
  const only=list=>[...signs].every(sign=>list.includes(sign)),calm=kelvin<1300&&!helper&&signs.has('N')&&!start.has('N2')&&(only(['N','O'])||only(['N','H','F'])||only(['N','H','Cl'])||only(['N','H','Br'])||only(['N','H','I']))
  const inert=amounts.some(([s])=>s.formula==='N2')&&!amounts.some(([s])=>s.atoms.N&&s.formula!=='N2')
  const forms=[]
  for(const s of all){
    if(!Object.keys(s.atoms).every(sign=>signs.has(sign)))continue
    if(!start.has(s.formula)){
      if(calm&&s.formula==='N2')continue
      if(s.formula in shy&&!helper&&!(calm&&s.formula!=='N2O')&&kelvin<shy[s.formula])continue
      if(s.piece&&kelvin<1300)continue
      if(inert&&(/NO3|N2O|NO2/.test(s.formula)))continue
    }
    if(s.h!=null&&s.s!=null&&!(s.melts==null&&s.h===0&&s.hg==null&&!s.pure))forms.push({s,gas:false,mu:s.h-kelvin*s.s/1000})
    if(s.hg!=null&&s.sg!=null)forms.push({s,gas:true,mu:s.hg-kelvin*s.sg/1000+R*kelvin*Math.log(bar)})
  }
  return {forms,signs:[...signs]}
}

/** The state of lowest Gibbs energy: moles of each form. Gases mix, solids and liquids stay apart. amounts: [[substance,moles]]. */
export function balance(amounts,kelvin,bar=1,options){
  const {forms,signs}=possible(amounts,kelvin,bar,options),m=signs.length,whole=amounts.reduce((t,[s,n])=>t+s.size*n,0)
  const a=forms.map(f=>signs.map(sign=>f.s.atoms[sign]||0)),c=forms.map(f=>f.mu/(R*kelvin)),gases=forms.map((_,i)=>i).filter(i=>forms[i].gas),solids=forms.map((_,i)=>i).filter(i=>!forms[i].gas)
  // The simplex method. At any time as many phases are in use as there are elements, at first only free atoms that cost a lot. y holds what an atom of
  // each element is worth in the phases in use; a solid, or a mixture of gases, that costs less than its atoms are worth replaces one of them.
  // The best mixture of gases for given worths is known: each gas in proportion to exp(worth - cost).
  const use=signs.map((_,j)=>({cost:1e4,parts:[],n:amounts.reduce((sum,[s,k])=>sum+(s.atoms[signs[j]]||0)*k,0)/whole*(1+1e-9*(j+1))})),inverse=signs.map((_,j)=>signs.map((_,k)=>+(j===k)))
  for(let turn=0;turn<600;turn++){
    const y=signs.map((_,j)=>use.reduce((sum,u,k)=>sum+u.cost*inverse[k][j],0)),gain=i=>a[i].reduce((sum,k,j)=>sum+k*y[j],0)-c[i]
    let best=1e-8,next
    for(const i of solids){const g=gain(i)/forms[i].s.size;if(g>best){best=g;next={cost:c[i],atoms:a[i],parts:[[i,1]]}}}
    if(gases.length){
      const g=gases.map(gain),top=Math.max(...g),sum=g.reduce((t,v)=>t+Math.exp(v-top),0),x=g.map(v=>Math.exp(v-top)/sum),atoms=signs.map((_,j)=>gases.reduce((t,i,k)=>t+x[k]*a[i][j],0)),size=atoms.reduce((t,v)=>t+v,0)
      if((top+Math.log(sum))/size>best)next={cost:x.reduce((t,v,k)=>t+(v>0?v*(c[gases[k]]+Math.log(v)):0),0),atoms,parts:gases.map((i,k)=>[i,x[k]])}
    }
    if(!next)break
    const way=inverse.map(row=>row.reduce((sum,v,j)=>sum+v*next.atoms[j],0))
    let out=-1;for(let k=0;k<m;k++)if(way[k]>1e-11&&(out<0||use[k].n/way[k]<use[out].n/way[out]))out=k
    if(out<0)break
    const n=use[out].n/way[out],pivot=inverse[out].map(v=>v/way[out])
    for(let k=0;k<m;k++)if(k!==out){use[k].n=Math.max(0,use[k].n-n*way[k]);inverse[k]=inverse[k].map((v,j)=>v-way[k]*pivot[j])}
    inverse[out]=pivot;use[out]={...next,n}
  }
  const found=forms.map(()=>0)
  for(const u of use)for(const [i,x] of u.parts)found[i]+=u.n*x*whole
  return forms.map((f,i)=>({s:f.s,gas:f.gas,n:found[i]})).filter(f=>f.n>whole*1e-5).sort((p,q)=>q.n*q.s.size-p.n*p.s.size)
}

/** The form of a substance at a temperature: gas true or false. */
export const isGas=(s,kelvin,bar=1)=>s.h==null||(s.hg!=null&&s.hg-kelvin*s.sg/1000+R*kelvin*Math.log(bar)<s.h-kelvin*s.s/1000)
const heatOf=(list,kelvin)=>list.reduce((sum,{s,gas,n})=>sum+n*((gas?s.hg:s.h)+(gas?s.warmGas:s.warm)*(kelvin-ROOM)),0)
const freeOf=(list,kelvin,bar)=>{const all=list.reduce((t,f)=>t+(f.gas?f.n:0),0);return list.reduce((sum,{s,gas,n})=>sum+n*((gas?s.hg-kelvin*s.sg/1000+R*kelvin*Math.log(Math.max(1e-30,bar*n/all)):s.h-kelvin*s.s/1000)),0)}
const asStart=(amounts,kelvin,bar)=>amounts.map(([s,n])=>({s,n,gas:isGas(s,kelvin,bar)}))

/**
 * What the energies want of a mixture: the end, the share of the mixture that changes, the heat (kJ, below zero if given off) and the free energy.
 * Substances without measured energies give null.
 */
export function aim(amounts,kelvin,bar=1,options){
  if(amounts.some(([s])=>s.h==null&&s.hg==null))return null
  const before=asStart(amounts,kelvin,bar),after=balance(amounts,kelvin,bar,options),left=s=>after.filter(f=>f.s===s||s.pure&&f.s.element===s.element).reduce((t,f)=>t+f.n*f.s.size/s.size,0)
  const lost=amounts.map(([s,n])=>Math.max(0,1-left(s)/n)),changed=Math.max(...lost)
  return {before,after,changed,lost,heat:heatOf(after,kelvin)-heatOf(before,kelvin),free:freeOf(after,kelvin,bar)-freeOf(before,kelvin,bar)}
}
/** How hot it gets if no heat escapes, in kelvins: the temperature at which the end holds as much heat as the start. */
export function flame(amounts,kelvin,bar=1,options){
  const start=heatOf(asStart(amounts,kelvin,bar),kelvin)
  let low=kelvin,high=6000
  for(let i=0;i<14;i++){const t=(low+high)/2;if(heatOf(balance(amounts,t,bar,options),t)>start)high=t;else low=t}
  return (low+high)/2
}

const divisor=(a,b)=>b?divisor(b,a%b):a
/** Whole numbers for the reaction of these substances to those: [[left],[right]], or null if the atoms do not fit in one way only. */
export function equation(left,right){
  const own=[...left,...right],signs=[...new Set(own.flatMap(s=>Object.keys(s.atoms)))]
  // Exact elimination with whole numbers
  const rows=signs.map(sign=>own.map((s,i)=>(s.atoms[sign]||0)*(i<left.length?1:-1))),pivots=[]
  let r=0
  for(let col=0;col<own.length&&r<rows.length;col++){
    const p=rows.findIndex((row,i)=>i>=r&&row[col]);if(p<0)continue
    ;[rows[r],rows[p]]=[rows[p],rows[r]]
    for(let i=0;i<rows.length;i++)if(i!==r&&rows[i][col]){
      const a=rows[r][col],b=rows[i][col];rows[i]=rows[i].map((v,k)=>v*a-rows[r][k]*b)
      const g=rows[i].reduce((x,y)=>divisor(Math.abs(x),Math.abs(y)),0)||1;rows[i]=rows[i].map(v=>v/g)
    }
    pivots.push(col);r++
  }
  const open=own.map((_,i)=>i).filter(i=>!pivots.includes(i))
  if(open.length!==1)return null
  const free=open[0],whole=pivots.reduce((l,col,i)=>{const a=Math.abs(rows[i][col]),b=Math.abs(rows[i][free]);const need=a/divisor(a,b);return l*need/divisor(l,need)},1)
  const n=own.map(()=>0);n[free]=whole;pivots.forEach((col,i)=>{n[col]=-rows[i][free]*whole/rows[i][col]})
  if(n.some(v=>v<=0))return null
  const g=n.reduce(divisor);return [n.slice(0,left.length).map(v=>v/g),n.slice(left.length).map(v=>v/g)]
}

// Miedema's third term: metals with p electrons bind stronger to transition metals. Numbers of the one kind, and those of the other that are not 1.
const hybrid={Li:.001,Na:.001,K:.001,Rb:.001,Cs:.001,Be:.4,Mg:.4,Ca:.4,Sr:.4,Ba:.4,Zn:1.4,Cd:1.4,Hg:1.4,Al:1.9,Ga:1.9,In:1.9,Tl:1.9,Sn:2.1,Pb:2.1,Bi:2.3,Sb:2.3,Si:2.1,Ge:2.1},early={Cu:.3,Ag:.15,Au:.3,Sc:.7,Y:.7,La:.7}
/** Two metals after Miedema's model: heat of mixing of equal parts of the melts in kJ per mole of atoms. Below zero they like each other. */
export function mixing(a,b){
  const [p,q]=[a,b].map(sign=>traitOf(sign).mix);if(!p||!q)return null
  const [i,j]=[a,b].map(sign=>hybrid[sign]),pull=!i&&!j?14.2:i&&j?10.7:12.35,extra=!i!==!j?.73*(i||j)*(early[i?b:a]??1):0
  const bond=(1/Math.cbrt(p[2])+1/Math.cbrt(q[2]))/2,va=p[1]**(2/3),vb=q[1]**(2/3)
  const energy=pull*(-((p[0]-q[0])**2)+9.4*(Math.cbrt(p[2])-Math.cbrt(q[2]))**2-extra)
  return 2*(va*vb)/(va+vb)*energy/(2*bond)*.5
}
// Charges that a metal takes with a partner where its highest one is only reached with oxygen or fluorine.
const tamed={Tc:{Cl:4},Ce:{H:3,N:3,S:3},Eu:{H:2,S:2},Yb:{H:2},V:{S:3},Nb:{S:4},Ta:{S:4},Pu:{Cl:3,S:3},Np:{O:4,Cl:4},Bk:{O:4}}
// Heat of a bond in kJ against the difference of electronegativity: slope and start of a line through the measured compounds of our tables. Half of them lie within 7 to 20 per cent of it.
const bonds={O:[157,-93],S:[124,2],F:[283,-266],Cl:[275,-216],Br:[273,-199],I:[278,-200],N:[0,72],H:[0,90]}
/** The formula two elements would have after their usual charges, for pairs that the tables lack; heat in kJ for a mole of it. */
export function guess(a,b){
  const [p,q]=[traitOf(a),traitOf(b)],[m,x]=(p.en??1.3)<=(q.en??1.3)?[a,b]:[b,a],up=tamed[m]?.[x]||Math.max(...(traitOf(m).states||[]).filter(v=>v>0)),down=-Math.min(...(traitOf(x).states||[]).filter(v=>v<0))
  if(!Number.isFinite(up)||!Number.isFinite(down))return null
  const g=divisor(up,down),i=down/g,k=up/g,gap=(traitOf(x).en??0)-(traitOf(m).en??1.1),[slope,zero]=bonds[x]||bonds.S
  return {formula:m+(i>1?i:'')+x+(k>1?k:''),gap,heat:-Math.max(10,slope*gap+zero)*up*i}
}
