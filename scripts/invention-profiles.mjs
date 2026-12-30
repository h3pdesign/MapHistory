// Bake paths for the museum renderer, including Apple TV where there is no
// document. Our 240 × 150 drawings contain only these four SVG primitives.
import {readFileSync,writeFileSync} from 'node:fs'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import {exhibits} from '../src/exhibits.js'
const read=file=>readFileSync(new URL('../public/inventions/'+file,import.meta.url),'utf8')
globalThis.DOMParser=class{
  parseFromString(text){
    const nodes=[...text.matchAll(/<(svg|path|circle|ellipse|rect)\b([^>]*)>/g)].map(([,nodeName,source])=>{
      const attrs=Object.fromEntries([...source.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>m.slice(1)))
      return {nodeName,nodeType:1,childNodes:[],getAttribute:k=>attrs[k]??null,hasAttribute:k=>k in attrs}
    })
    const documentElement=nodes.shift()
    documentElement.childNodes=nodes
    return {documentElement,querySelectorAll:()=>[]}
  }
}
const loader=new SVGLoader(),profiles={}
for(const [year,title,file,subject] of JSON.parse(read('browse.json')).inventions){
  const id=file.replace('.webp','')
  if(exhibits[year+' '+title]||profiles[id]||/^us\d+$/.test(id))continue
  const lines=[]
  for(const path of loader.parse(read(id+'.svg')).paths){
    const node=path.userData.node,c=node.getAttribute('class')||''
    for(const line of path.subPaths){
      const xy=line.getPoints(8).map(p=>p.toArray().map(n=>Math.round(n*10)/10))
      if(xy.length<2)continue
      const type=node.nodeName==='path'?(line.autoClose||c==='f'||c==='s'?'solid':'wire'):node.nodeName
      lines.push([type,c,...xy.flat()])
    }
  }
  if(!lines.length||!lines.every(row=>row.slice(2).every(Number.isFinite)))throw Error(id)
  profiles[id]=[subject,lines]
}
writeFileSync(new URL('../src/inventions/profiles.json',import.meta.url),JSON.stringify(profiles)+'\n')
console.log(Object.keys(profiles).length,'illustrated subjects')
