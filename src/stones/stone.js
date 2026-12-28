import {ends,glyph,isSign,letters} from './letters.js'

// Draws an inscription as an SVG: every letter, point and joined pair as it is carved, line by line, on a piece of stone.
//   ground  the stone, a name in grounds
//   words   [carved, resolved, English, German], in the order of the stone, with '/' between them where a line ends. letters.js tells how the letters are written.
//   high    the height of each line, 1 if missing. set: one sign for each line, f as wide as the stone, l, c and r for left, middle and right. f if missing
//   broken  the sides where the stone is broken: l, r, t, b
//   drawn   {after, high, path}: a carved picture below that line
export const grounds={limestone:['#d8ccb0','#b7a785'],sandstone:['#c99a68','#a1713f'],marble:['#e4e1da','#bdb8ad'],grey:['#a9aca9','#7c807e'],tuff:['#b8b3a5','#8c8676'],oolite:['#cdb98d','#a58d5b']}
const GAP=15,WORD=34,LEAD=48,EDGE=70,NS='http://www.w3.org/2000/svg'
const node=(name,values,...parts)=>{
  const el=document.createElementNS(NS,name)
  for(const [key,value] of Object.entries(values))el.setAttribute(key,value)
  el.append(...parts)
  return el
}
/** The signs of each line with the number of their word: [[{c,word,…}]]. */
export function lines(stone){
  const out=[[]]
  let word=-1
  for(const own of stone.words){
    if(own==='/'){out.push([]);continue}
    word++
    const line=out.at(-1)
    if(line.length)line.push({gap:true,near:isSign(line.at(-1).c)})
    for(const sign of letters(own[0]))sign.end?out.push([]):out.at(-1).push({...sign,word})
  }
  return out
}
// A broken edge, always the same for the same stone.
function rough(w,h,broken){
  let seed=7
  const by=()=>((seed=seed*16807%2147483647)/2147483647-.5),points=[]
  const side=(x1,y1,x2,y2,torn)=>{
    const n=torn?Math.round(Math.hypot(x2-x1,y2-y1)/46):6,deep=torn?26:3
    for(let i=0;i<n;i++)points.push([x1+(x2-x1)*i/n+by()*deep,y1+(y2-y1)*i/n+by()*deep])
  }
  side(8,8,w-8,8,broken.includes('t'));side(w-8,8,w-8,h-8,broken.includes('r'));side(w-8,h-8,8,h-8,broken.includes('b'));side(8,h-8,8,8,broken.includes('l'))
  return 'M'+points.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z'
}
let count=0
/** pick(word) is called for a tap on a word. */
export function carve(stone,pick){
  const id='stone'+count++,rows=lines(stone),high=i=>stone.high?.[i]||1
  const wide=row=>row.reduce((sum,s,i)=>sum+(s.gap?s.near?0:WORD-GAP:glyph(s.c)[0]+(i?GAP:0)),0)
  const width=Math.max(...rows.map((row,i)=>wide(row)*high(i))),groups=[],fields=[],art=[]
  let y=EDGE
  rows.forEach((row,i)=>{
    const scale=high(i),set=stone.set?.[i]||'f',free=width/scale-wide(row),gaps=row.filter((s,at)=>at&&!s.gap).length
    const more=set==='f'&&gaps?free/gaps:0
    let x=EDGE+(set==='c'?free/2:set==='r'?free:0)*scale
    row.forEach((s,at)=>{
      if(s.gap){x+=(s.near?0:WORD-GAP)*scale;return}
      if(at)x+=(GAP+more)*scale
      const [w,path]=glyph(s.c),place=`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})`,all=path+(isSign(s.c)?'':ends(path)),g=node('g',{transform:place,class:(s.lost?'lost':s.hurt?'hurt':'cut')+(isSign(s.c)?' sign':'')})
      g.append(node('path',{class:'light',d:all}),node('path',{class:'dark',d:all}))
      if(s.bar)for(const c of ['light','dark'])g.append(node('path',{class:c,d:`M-4-16H${w+4}`}))
      groups[s.word]??=node('g',{class:'word','data-word':s.word})
      // A field behind each piece of a word makes it easy to hit and shows which one is chosen.
      const last=fields.at(-1)
      if(last?.word===s.word&&last.line===i)last.el.setAttribute('width',(x+w*scale-last.x+20).toFixed(1))
      else{
        const el=node('rect',{class:'field',x:(x-10).toFixed(1),y:(y-18).toFixed(1),width:(w*scale+20).toFixed(1),height:(100*scale+36).toFixed(1),rx:8})
        fields.push({word:s.word,line:i,x,el})
        groups[s.word].append(el)
      }
      groups[s.word].append(g)
      x+=w*scale
    })
    y+=100*scale+LEAD
    if(stone.drawn?.after===i){
      const at=`translate(${EDGE} ${y})`
      art.push(node('g',{class:'cut',transform:at},node('path',{class:'light',d:stone.drawn.path}),node('path',{class:'dark',d:stone.drawn.path})))
      y+=stone.drawn.high+LEAD
    }
  })
  const w=width+EDGE*2,h=y-LEAD+EDGE,[light,dark]=grounds[stone.ground],edge=rough(w,h,stone.broken||'')
  const svg=node('svg',{viewBox:`0 0 ${w.toFixed()} ${h.toFixed()}`,class:'carved','aria-hidden':'true'},
    node('defs',{},node('linearGradient',{id:id+'g',x1:0,y1:0,x2:.35,y2:1},node('stop',{offset:0,'stop-color':light}),node('stop',{offset:1,'stop-color':dark})),
      node('filter',{id:id+'f',x:0,y:0,width:1,height:1},node('feTurbulence',{type:'fractalNoise',baseFrequency:'.035 .05',numOctaves:4,seed:3}),node('feColorMatrix',{values:'0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .08  0 .9 0 0 -.32'})),
      node('clipPath',{id:id+'c'},node('path',{d:edge}))),
    node('g',{'clip-path':`url(#${id}c)`},node('rect',{width:w,height:h,fill:`url(#${id}g)`}),node('rect',{width:w,height:h,filter:`url(#${id}f)`})),node('path',{class:'edge',d:edge}),...art,...groups)
  svg.style.setProperty('--ratio',(w/h).toFixed(3))
  if(pick)svg.onclick=e=>{const word=e.target.closest('.word');if(word)pick(+word.dataset.word)}
  return svg
}
