// What the open lab writes down: setups for an address, tables of readings and curves through them.
const digits=v=>typeof v==='number'?Math.round(v*1e4)/1e4:v
/** A setup as text, with only what differs from a fresh part. */
export const writeSetup=(bench,{parts,env})=>JSON.stringify([parts.map(({t,...p})=>{
  const base={a:0,...bench.tools[t].base}
  return [t,Object.fromEntries(Object.entries(p).filter(([k,v])=>base[k]!==v).map(([k,v])=>[k,digits(v)]))]
}),env])
/** Reads such a text. It may come from anybody, so unknown parts are left out and every number is kept within its limits. */
export function readSetup(bench,text){
  try{
    const [parts,env]=JSON.parse(text),number=(v,min,max,or)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):or
    const settings=(props,given,base)=>Object.fromEntries(props.map(({k,min,max,options})=>[k,options?(options.some(([id])=>id===given?.[k])?given[k]:base[k]):number(given?.[k],min,max,base[k])]))
    const [W,H]=bench.world
    return {parts:parts.slice(0,60).filter(([t])=>Object.hasOwn(bench.tools,t)).map(([t,p])=>{
      const tool=bench.tools[t],own={t,...tool.base,x:number(p.x,0,W,W/2),y:number(p.y,0,H,H/2),...settings(tool.props,p,tool.base)}
      if(tool.ends){own.x2=number(p.x2,0,W,own.x+tool.ends);own.y2=number(p.y2,0,H,own.y)}
      else own.a??=number(p.a,-360,360,0)
      return own
    }),env:settings(bench.env,env,Object.fromEntries(bench.env.map(({k,value})=>[k,value])))}
  }catch{return null}
}
/** The columns worth showing: every reading, and those settings that were changed between the rows. */
export function columnsOf(rows){
  const keys=[...new Set(rows.flatMap(row=>Object.keys(row)))]
  return keys.filter(key=>rows.some(row=>row[key]?.kind==='read')||new Set(rows.map(row=>row[key]?.value)).size>1).toSorted((a,b)=>order(rows,a)-order(rows,b))
}
const order=(rows,key)=>rows.find(row=>row[key])[key].kind==='set'?0:1

/** Kinds of curve: id, name, what is put in place of x, and how it is written. */
export const curves=[
  ['none',['No curve','Keine Kurve']],
  ['line',['Straight line','Gerade'],x=>x,'x'],
  ['square',['Square: y = a·x²','Quadrat: y = a·x²'],x=>x*x,'x²'],
  ['root',['Root: y = a·√x','Wurzel: y = a·√x'],x=>Math.sqrt(x),'√x'],
  ['inverse',['Inverse: y = a ÷ x','Kehrwert: y = a ÷ x'],x=>1/x,'1/x']
]
/** The best curve of a kind through points, by least squares. A line may miss the origin, the others have one constant. */
export function fit(kind,points){
  const [,,of,sign]=curves.find(([id])=>id===kind)
  const own=points.map(([x,y])=>[of(x),y]).filter(([u])=>Number.isFinite(u)),n=own.length
  if(n<2)return null
  const sum=f=>own.reduce((all,p)=>all+f(p),0),my=sum(([,y])=>y)/n
  let a,b=0
  if(kind==='line'){
    const mx=sum(([x])=>x)/n,wide=sum(([x])=>(x-mx)**2)
    if(!wide)return null
    a=sum(([x,y])=>(x-mx)*(y-my))/wide;b=my-a*mx
  }else a=sum(([x,y])=>x*y)/sum(([x])=>x*x)
  const all=sum(([,y])=>(y-my)**2),left=sum(([x,y])=>(y-a*x-b)**2)
  return {a,b,at:x=>a*of(x)+b,r2:all?Math.max(0,1-left/all):1,text:write=>kind==='line'?`y = ${write(a)} · x`+(Math.abs(b)<1e-6*Math.sqrt(all/n)?'':` ${b<0?'−':'+'} ${write(Math.abs(b))}`):`y = ${write(a)} · ${sign}`}
}
/** Round steps for an axis from min to max. */
export function ticks(min,max,count=5){
  const wide=max-min||1,raw=wide/count,size=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].map(k=>k*size).find(s=>s>=raw*.999),all=[]
  for(let v=Math.ceil(min/step-1e-9)*step;v<=max+step*1e-6;v+=step)all.push(Math.abs(v)<step*1e-6?0:v)
  return {all,digits:Math.max(0,-Math.floor(Math.log10(step)+1e-9))}
}
