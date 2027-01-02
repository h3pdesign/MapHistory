import {make,t} from '../biology/parts.js'
import {fetch} from '../files.js'
import {createPDF,readFont} from './pdf.js'

// Turns the sheet on the screen into a PDF: the browser lays out a copy of it in the width of a newspaper page, and every word,
// rule, picture and link is then drawn where it stands. So the PDF has the look of the edition, with text that can be searched.
const files=import.meta.glob('./pdf/*.ttf',{query:'?url',import:'default',eager:true})
const faces=Object.entries(files).map(([path,url])=>{
  const [,name,weight,style]=/\/([^/]+)-(\d+)-(\w+)\.ttf$/.exec(path)
  return {name,weight:+weight,style,url}
})
const site='https://orbiseum.com/',spare='tinos',ratio=Math.SQRT2
// A3, as the pages of many newspapers. Printed on A4 it can still be read.
const pageWidth=841.89

const loaded=new Map()
const load=face=>{
  if(!loaded.has(face))loaded.set(face,fetch(face.url).then(async answer=>{
    if(!answer.ok)throw Error(face.url+': '+answer.status)
    return readFont(await answer.arrayBuffer())
  }).catch(error=>{loaded.delete(face);throw error}))
  return loaded.get(face)
}
const faceOf=(family,weight,style)=>{
  const first=family.split(',')[0].replace(/["']/g,'').trim(),name=first==='Inter Variable'?'inter':first.startsWith('Paper ')?first.slice(6).toLowerCase().replaceAll(' ','-'):spare
  const own=faces.filter(f=>f.name===name),all=own.length?own:faces.filter(f=>f.name===spare),slanted=all.filter(f=>f.style===(style==='normal'?'normal':'italic'))
  return (slanted.length?slanted:all).reduce((a,b)=>Math.abs(b.weight-weight)<Math.abs(a.weight-weight)?b:a)
}

// Safari has no filters on a canvas, so the print of a picture is worked out for each point.
const grey=[.2126,.7152,.0722]
const mixed=(amount,to)=>[0,1,2].flatMap(row=>[0,1,2].map(column=>to[row][column]*amount+(row===column?1-amount:0)))
const filters={
  grayscale:a=>({matrix:mixed(a,[grey,grey,grey])}),saturate:a=>({matrix:mixed(1-a,[grey,grey,grey])}),
  sepia:a=>({matrix:mixed(a,[[.393,.769,.189],[.349,.686,.168],[.272,.534,.131]])}),
  contrast:a=>({slope:a,shift:127.5*(1-a)})
}
export function printed(data,filter){
  for(const [,name,amount] of filter.matchAll(/(\w+)\(([\d.]+)\)/g)){
    const {matrix:m,slope,shift}=filters[name]?.(+amount)??{}
    for(let i=0;i<data.length;i+=4){
      const [r,g,b]=[data[i],data[i+1],data[i+2]]
      if(m){data[i]=m[0]*r+m[1]*g+m[2]*b;data[i+1]=m[3]*r+m[4]*g+m[5]*b;data[i+2]=m[6]*r+m[7]*g+m[8]*b}
      else if(slope){data[i]=slope*r+shift;data[i+1]=slope*g+shift;data[i+2]=slope*b+shift}
    }
  }
}
async function pictureOf(image,w,h,paper){
  const picture=new Image()
  picture.crossOrigin='anonymous'
  picture.src=image.getAttribute('src')
  await picture.decode()
  const style=getComputedStyle(image),fine=Math.min(2,Math.max(1,picture.naturalWidth/w)),canvas=Object.assign(document.createElement('canvas'),{width:Math.round(w*fine),height:Math.round(h*fine)}),pen=canvas.getContext('2d',{willReadFrequently:true})
  const fit=Math[style.objectFit==='contain'?'min':'max'](canvas.width/picture.naturalWidth,canvas.height/picture.naturalHeight),[across,down]=style.objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const [wide,tall]=style.objectFit==='fill'?[canvas.width,canvas.height]:[picture.naturalWidth*fit,picture.naturalHeight*fit]
  pen.drawImage(picture,(canvas.width-wide)*across,(canvas.height-tall)*down,wide,tall)
  if(style.filter!=='none'){
    const points=pen.getImageData(0,0,canvas.width,canvas.height)
    printed(points.data,style.filter)
    pen.putImageData(points,0,0)
  }
  // What was cut out stands on the paper.
  pen.globalCompositeOperation='destination-over'
  pen.fillStyle=`rgb(${paper.map(v=>v*255).join(' ')})`
  pen.fillRect(0,0,canvas.width,canvas.height)
  const blob=await new Promise(done=>canvas.toBlob(done,'image/jpeg',.86))
  return [new Uint8Array(await blob.arrayBuffer()),[canvas.width,canvas.height]]
}

/** A copy of the sheet as it is to be printed, out of sight but laid out by the browser. */
async function proof(sheet){
  const copy=sheet.cloneNode(true),out=make('div','npProof',copy)
  out.inert=true
  for(const list of copy.querySelectorAll('.npWhere ol'))[...list.children].forEach((li,i)=>li.prepend(make('b','',String(i+1))))
  for(const bar of copy.querySelectorAll('.npAges i')){const part=make('u');part.style.width=100*bar.style.getPropertyValue('--share')+'%';bar.append(part)}
  for(const image of copy.querySelectorAll('img'))image.loading='eager'
  // Times stands in for the typeface of the device, which a PDF may not take along.
  await Promise.all(faces.filter(f=>f.name===spare).map(async f=>{
    if([...document.fonts].some(own=>own.family.includes('Paper Tinos')&&own.weight===String(f.weight)&&own.style===f.style))return
    document.fonts.add(await new FontFace('Paper Tinos',`url(${f.url})`,{weight:String(f.weight),style:f.style}).load())
  }))
  sheet.closest('dialog').append(out)
  await document.fonts.ready
  return {copy,out}
}

/** The edition on the sheet as the bytes of a PDF. name: the paper and its day, for the title and the heads of later pages. */
export async function typeset(sheet,name,language){
  const {copy,out}=await proof(sheet)
  try{
    // One page if the edition fits, set smaller if need be. Else it breaks between its parts.
    const inner=()=>copy.lastElementChild.getBoundingClientRect().bottom-copy.getBoundingClientRect().top+30
    let width
    for(width of [1240,1400,1560,1240]){
      copy.style.width=width+'px'
      if(inner()<=width*ratio)break
    }
    await document.fonts.ready
    const origin=copy.getBoundingClientRect(),starts=[0]
    let breaks=[],end=width*ratio
    for(const block of copy.children){
      const {top,bottom}=block.getBoundingClientRect()
      if(bottom-origin.top+30<=end||block===copy.firstElementChild)continue
      breaks.push(top-origin.top)
      end=top-origin.top+width*ratio-70
    }
    starts.push(...breaks)
    const pen=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),known=new Map()
    const rootStyle=getComputedStyle(copy)
    const paper=(()=>{pen.fillStyle=rootStyle.getPropertyValue('background-color');pen.fillRect(0,0,1,1);return [...pen.getImageData(0,0,1,1).data].slice(0,3).map(v=>v/255)})()
    /** A colour of the style sheet on the paper, or null if nothing of it is seen. */
    const colour=css=>{
      if(!known.has(css)){
        pen.clearRect(0,0,1,1);pen.fillStyle='#0000';pen.fillStyle=css;pen.fillRect(0,0,1,1)
        const [r,g,b,a]=pen.getImageData(0,0,1,1).data
        known.set(css,a?[r,g,b].map((v,i)=>v/255*a/255+paper[i]*(1-a/255)):null)
      }
      return known.get(css)
    }
    const words=[],drawings=[],rules=[],links=[]
    const pageOf=y=>{let p=0;while(p+1<starts.length&&y>=starts[p+1]-.5)p++;return p}
    const placed=r=>({x:r.left-origin.left,y:r.top-origin.top,w:r.width,h:r.height})

    const walker=document.createTreeWalker(copy,NodeFilter.SHOW_TEXT),range=document.createRange()
    for(let node=walker.nextNode();node;node=walker.nextNode()){
      const parent=node.parentElement
      if(!node.data.trim()||parent.closest('svg'))continue
      const style=getComputedStyle(parent),story=parent.closest('.np-lead .npText')
      const first=story&&document.createTreeWalker(story,NodeFilter.SHOW_TEXT).nextNode()===node
      const add=(from,to,look)=>{
        range.setStart(node,from);range.setEnd(node,to)
        const rects=[...range.getClientRects()].filter(r=>r.width)
        if(!rects.length)return
        // A word broken over two lines is set letter by letter.
        if(rects.length>1&&to-from>1){for(let i=from;i<to;i++)add(i,i+1,look);return}
        const text=node.data.slice(from,to)
        words.push({...placed(rects[0]),text:look.textTransform==='uppercase'?text.toLocaleUpperCase(language):text,space:/\s/.test(node.data[to]??' '),
          face:faceOf(look.fontFamily,+look.fontWeight,look.fontStyle),size:parseFloat(look.fontSize),spacing:parseFloat(look.letterSpacing)||0,colour:colour(look.color)})
      }
      for(const {0:word,index} of node.data.matchAll(/\S+/g)){
        let from=index
        if(first&&!node.data.slice(0,index).trim()){add(from,from+1,getComputedStyle(story,'::first-letter'));from++}
        if(from<index+word.length)add(from,index+word.length,style)
      }
    }
    for(const el of copy.querySelectorAll('*')){
      if(el.closest('svg')&&el.tagName!=='svg')continue
      const style=getComputedStyle(el),r=placed(el.getBoundingClientRect())
      if(!r.w||!r.h)continue
      if(el.tagName==='A'&&el.href){
        const address=new URL(el.getAttribute('href'),site).href
        for(const rect of el.getClientRects())if(rect.width&&rect.height)links.push({...placed(rect),address})
      }
      const ground=el.tagName!=='IMG'&&colour(style.backgroundColor)
      if(ground)rules.push({...r,colour:ground})
      const edge=Object.fromEntries(['Top','Right','Bottom','Left'].map(side=>[side,style[`border${side}Style`]==='none'?0:parseFloat(style[`border${side}Width`])]))
      const inside={x:r.x+edge.Left,y:r.y+edge.Top,w:r.w-edge.Left-edge.Right,h:r.h-edge.Top-edge.Bottom}
      if(el.tagName==='IMG')drawings.push({...inside,image:await pictureOf(el,inside.w,inside.h,paper)})
      if(el.tagName==='svg')drawings.push({...r,map:[...el.children].map(shape=>{const s=getComputedStyle(shape);return {shape,fill:colour(s.fill==='none'?'#0000':s.fill),edge:s.stroke==='none'?null:colour(s.stroke),line:parseFloat(s.strokeWidth),r:parseFloat(s.r),face:faceOf(s.fontFamily,+s.fontWeight,'normal'),size:parseFloat(s.fontSize)}})})
      for(const [side,wide] of Object.entries(edge)){
        if(!wide)continue
        const flat=side==='Top'||side==='Bottom',double=style[`border${side}Style`]==='double'&&wide>=3,line=double?wide/3:wide,tone=colour(style[`border${side}Color`])
        for(const shift of double?[0,wide-line]:[0])rules.push(flat?{x:r.x+(double&&shift===(side==='Top'?wide-line:0)?edge.Left&&edge.Left-line:0),y:side==='Top'?r.y+shift:r.y+r.h-wide+shift,w:r.w-(double&&shift===(side==='Top'?wide-line:0)&&edge.Left?2*(edge.Left-line):0),h:line,colour:tone}
          :{y:r.y+(double&&shift===(side==='Left'?wide-line:0)&&edge.Top?edge.Top-line:0),x:side==='Left'?r.x+shift:r.x+r.w-wide+shift,h:r.h-(double&&shift===(side==='Left'?wide-line:0)&&edge.Top?2*(edge.Top-line):0),w:line,colour:tone})
      }
      // The browser tells of no rules between columns, so they stand in the middle between them.
      if(el.classList.contains('npColumns')){
        const lefts=[...new Set([...el.children].map(c=>Math.round(c.getBoundingClientRect().left-origin.left)))].sort((a,b)=>a-b)
        for(const left of lefts.slice(1))rules.push({x:left-parseFloat(style.columnGap)/2,y:r.y,w:1,h:r.h,colour:colour(style.columnRuleColor)})
      }
    }
    const fonts=new Map(await Promise.all([...new Set([...words,...drawings.flatMap(d=>d.map?.filter(m=>m.shape.tagName==='text')??[])].map(w=>w.face))].map(async face=>[face,await load(face)])))
    const pdf=createPDF({title:name,language,scale:pageWidth/width}),ink=colour(rootStyle.color)
    starts.forEach((start,p)=>{
      // A later page has room for its head. A part longer than a page makes its page longer.
      const head=p?70:0,top=y=>y-start+head,here=list=>list.filter(r=>pageOf(r.y)===p)
      const last=Math.max(...[...copy.children].map(c=>placed(c.getBoundingClientRect())).filter(r=>pageOf(r.y)===p).map(r=>top(r.y+r.h)))
      pdf.page(width,Math.max(width*ratio,last+30))
      pdf.rect(0,0,width,Math.max(width*ratio,last+30),paper)
      if(p){
        const face=words[0].face,font=fonts.get(face)
        const set=(text,right)=>{
          const wide=text=>[...text].reduce((sum,c)=>sum+font.width(font.letters.get(c.codePointAt(0))??0)*.014,0)
          pdf.word(text,font,14,right?width-40-wide(text):40,40,wide(text),ink)
        }
        set(name);set(t(`Page ${p+1}`,`Seite ${p+1}`),true)
        pdf.rect(40,50,width-80,1,ink)
      }
      for(const r of here(rules))if(r.colour)pdf.rect(r.x,top(r.y),r.w,r.h,r.colour)
      for(const d of here(drawings)){
        if(d.image)pdf.image(...d.image,d.x,top(d.y),d.w,d.h)
        else for(const m of d.map){
          const {shape}=m,k=d.w/shape.ownerSVGElement.viewBox.baseVal.width,at=side=>parseFloat(shape.getAttribute(side))*k
          if(shape.tagName==='path')pdf.path(shape.getAttribute('d'),[d.x,top(d.y)],k,[d.x,top(d.y),d.w,d.h],{colour:m.fill,edge:m.edge,line:m.line*k})
          else if(shape.tagName==='circle')pdf.circle(d.x+at('cx'),top(d.y)+at('cy'),m.r*k,m.fill,m.edge,m.line*k)
          else{
            const font=fonts.get(m.face),size=m.size*k,wide=[...shape.textContent].reduce((sum,c)=>sum+font.width(font.letters.get(c.codePointAt(0))??0)*size/1000,0)
            pdf.word(shape.textContent,font,size,d.x+at('x')-wide/2,top(d.y)+at('y')+size*.36,wide,m.fill)
          }
        }
      }
      for(const w of here(words)){
        const font=fonts.get(w.face)
        // The box of a word reaches from the top of its typeface to the bottom.
        pdf.word(w.text,font,w.size,w.x,top(w.y)+w.h*font.ascent/(font.ascent-font.descent),w.w,w.colour,w)
      }
      for(const l of here(links))pdf.link(l.x,top(l.y),l.w,l.h,l.address)
    })
    return await pdf.bytes()
  }finally{out.remove()}
}
