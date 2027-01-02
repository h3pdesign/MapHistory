// Writes a PDF: pages with text in embedded typefaces, rules, outlines, pictures and links. Free of the page, so that it can be tested.
const packed=async bytes=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())
const hex=(n,size=4)=>n.toString(16).toUpperCase().padStart(size,'0')
const n=value=>String(Math.round(value*1000)/1000)
const text16=text=>'<FEFF'+Array.from({length:text.length},(_,i)=>hex(text.charCodeAt(i))).join('')+'>'
const joined=parts=>{const all=new Uint8Array(parts.reduce((sum,p)=>sum+p.length,0));let at=0;for(const p of parts){all.set(p,at);at+=p.length}return all}

/** A TrueType file of src/paper/pdf, made by scripts/paper-fonts.py: no composite glyphs, and a table of letters in format 4. */
export function readFont(buffer){
  const view=new DataView(buffer),tables={}
  for(let i=0;i<view.getUint16(4);i++){
    const at=12+16*i,tag=String.fromCharCode(...new Uint8Array(buffer,at,4))
    tables[tag]={at:view.getUint32(at+8),size:view.getUint32(at+12)}
  }
  const {head,hhea,hmtx,maxp,cmap,loca,glyf}=tables,units=view.getUint16(head.at+18),long=view.getInt16(head.at+50)===1,many=view.getUint16(hhea.at+34),count=view.getUint16(maxp.at+4)
  const letters=new Map()
  for(let i=0;i<view.getUint16(cmap.at+2);i++){
    const at=cmap.at+view.getUint32(cmap.at+8+8*i)
    if(view.getUint16(at)!==4)continue
    const double=view.getUint16(at+6)
    for(let s=0;s<double;s+=2){
      const last=view.getUint16(at+14+s),first=view.getUint16(at+16+double+s),delta=view.getUint16(at+16+2*double+s),ranges=at+16+3*double+s,offset=view.getUint16(ranges)
      for(let code=first;code<=last&&code<0xffff;code++){
        const glyph=offset?view.getUint16(ranges+offset+2*(code-first)):code
        if(glyph||!offset)letters.set(code,glyph+delta&0xffff)
      }
    }
  }
  const scale=1000/units,place=i=>long?view.getUint32(loca.at+4*i):2*view.getUint16(loca.at+2*i)
  return {letters,
    ascent:view.getInt16(hhea.at+4)*scale,descent:view.getInt16(hhea.at+6)*scale,box:[36,38,40,42].map(at=>Math.round(view.getInt16(head.at+at)*scale)),
    width:glyph=>view.getUint16(hmtx.at+4*Math.min(glyph,many-1))*scale,
    /** The file with the outlines of the given glyphs only. Their numbers stay. */
    only(used){
      const outlines=[],places=new DataView(new ArrayBuffer(4*(count+1)))
      let at=0
      for(let i=0;i<count;i++){
        places.setUint32(4*i,at)
        if(!used.has(i)&&i)continue
        const part=new Uint8Array(buffer,glyf.at+place(i),place(i+1)-place(i))
        outlines.push(part,new Uint8Array(-part.length&3))
        at+=part.length+(-part.length&3)
      }
      places.setUint32(4*count,at)
      const start=new Uint8Array(buffer.slice(head.at,head.at+head.size))
      new DataView(start.buffer).setInt16(50,1)
      const parts=[['glyf',joined(outlines)],['head',start],['hhea'],['hmtx'],['loca',new Uint8Array(places.buffer)],['maxp']].map(([tag,bytes])=>[tag,bytes??new Uint8Array(buffer,tables[tag].at,tables[tag].size)])
      const index=new DataView(new ArrayBuffer(12+16*parts.length)),body=[]
      index.setUint32(0,0x10000);index.setUint16(4,parts.length);index.setUint16(6,64);index.setUint16(8,2);index.setUint16(10,16*parts.length-64)
      let next=index.byteLength
      parts.forEach(([tag,bytes],i)=>{
        const entry=12+16*i,padded=joined([bytes,new Uint8Array(-bytes.length&3)]),words=new DataView(padded.buffer)
        let sum=0
        for(let k=0;k<padded.length;k+=4)sum=sum+words.getUint32(k)>>>0
        for(let k=0;k<4;k++)index.setUint8(entry+k,tag.charCodeAt(k))
        index.setUint32(entry+4,sum);index.setUint32(entry+8,next);index.setUint32(entry+12,bytes.length)
        next+=padded.length
        body.push(padded)
      })
      return joined([new Uint8Array(index.buffer),...body])
    }}
}

/** scale: points for each unit of the drawing, whose zero lies at the top left. Colours are [red, green, blue] from 0 to 1. */
export function createPDF({title,language,scale}){
  const pages=[],fonts=new Map(),images=[]
  let ops,links,height
  const y=value=>height-value,fill=colour=>colour.map(n).join(' ')+' rg',stroke=colour=>colour.map(n).join(' ')+' RG'
  const pdf={
    page(width,tall){height=tall;ops=[];links=[];pages.push({width,height,ops,links})},
    rect(x,top,w,h,colour){ops.push(`${fill(colour)} ${n(x)} ${n(y(top+h))} ${n(w)} ${n(h)} re f`)},
    circle(x,at,r,colour,edge,line){
      const k=r*.5523,c=y(at),curve=(...v)=>v.map(n).join(' ')+' c'
      ops.push(`${fill(colour)} ${edge?`${stroke(edge)} ${n(line)} w `:''}${n(x+r)} ${n(c)} m ${curve(x+r,c+k,x+k,c+r,x,c+r)} ${curve(x-k,c+r,x-r,c+k,x-r,c)} ${curve(x-r,c-k,x-k,c-r,x,c-r)} ${curve(x+k,c-r,x+r,c-k,x+r,c)} ${edge?'b':'f'}`)
    },
    /** An outline of the commands M, L and Z, cut off at the box [x, top, width, height]. */
    path(d,at,factor,box,{colour,edge,line}){
      const out=[]
      for(const [,sign,numbers] of d.matchAll(/([MLZ])([^MLZ]*)/g)){
        if(sign==='Z'){out.push('h');continue}
        const values=numbers.trim().split(/[\s,]+|(?<=\d)(?=-)/).map(Number)
        for(let i=0;i<values.length;i+=2)out.push(`${n(at[0]+values[i]*factor)} ${n(y(at[1]+values[i+1]*factor))} ${sign==='M'&&!i?'m':'l'}`)
      }
      if(!out.length)return
      const [x,top,w,h]=box
      ops.push(`q ${n(x)} ${n(y(top+h))} ${n(w)} ${n(h)} re W n`,(colour?fill(colour)+' ':'')+(edge?`${stroke(edge)} ${n(line)} w 1 j `:'')+out.join(' ')+(colour?edge?' B*':' f*':' S'),'Q')
    },
    image(jpeg,pixels,x,top,w,h){
      images.push({jpeg,pixels})
      ops.push(`q ${n(w)} 0 0 ${n(h)} ${n(x)} ${n(y(top+h))} cm /I${images.length} Do Q`)
      pages.at(-1).images=[...pages.at(-1).images??[],images.length]
    },
    /** One word on its baseline, drawn exactly as wide as asked. space: a blank follows, for those who copy the text. */
    word(text,font,size,x,baseline,wide,colour,{spacing=0,space=false}={}){
      if(!fonts.has(font))fonts.set(font,{name:'F'+(fonts.size+1),used:new Map()})
      const {name,used}=fonts.get(font),glyphs=[...text].map(sign=>{
        const glyph=font.letters.get(sign.codePointAt(0))??0
        if(!used.has(glyph))used.set(glyph,sign)
        return glyph
      })
      const own=glyphs.reduce((sum,g)=>sum+font.width(g)*size/1000+spacing,0)
      if(!own)return
      if(space){const glyph=font.letters.get(32);used.set(glyph,' ');glyphs.push(glyph)}
      ops.push(`BT ${fill(colour)} /${name} ${n(size)} Tf ${n(wide/own*100)} Tz ${n(spacing)} Tc ${n(x)} ${n(y(baseline))} Td <${glyphs.map(g=>hex(g)).join('')}> Tj ET`)
    },
    link(x,top,w,h,address){links.push({box:[x,y(top+h),x+w,y(top)],address})},
    async bytes(){
      const encode=new TextEncoder(),objects=[]
      const add=(head,body)=>{objects.push(body?[encode.encode(`<<${head}/Length ${body.length}>>\nstream\n`),body,encode.encode('\nendstream')]:[encode.encode(head)]);return objects.length}
      const reserve=()=>{objects.push(null);return objects.length}
      const set=(id,text)=>{objects[id-1]=[encode.encode(text)]}
      const root=reserve(),tree=reserve(),info=add(`<</Title ${text16(title)}/Producer (orbiseum.com)>>`)
      const names=[]
      for(const [font,{name,used}] of fonts){
        const file=font.only(new Set(used.keys())),all=[...used].sort((a,b)=>a[0]-b[0])
        const data=add(`/Filter/FlateDecode/Length1 ${file.length}`,await packed(file))
        const base=`AAAA${String.fromCharCode(65+names.length/26,65+names.length%26)}+Gazette${names.length+1}`
        const about=add(`<</Type/FontDescriptor/FontName/${base}/Flags 4/FontBBox[${font.box.join(' ')}]/ItalicAngle 0/Ascent ${Math.round(font.ascent)}/Descent ${Math.round(font.descent)}/CapHeight 700/StemV 80/FontFile2 ${data} 0 R>>`)
        const child=add(`<</Type/Font/Subtype/CIDFontType2/BaseFont/${base}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${about} 0 R/CIDToGIDMap/Identity/W[${all.map(([g])=>`${g}[${n(font.width(g))}]`).join('')}]>>`)
        const lines=all.filter(([g])=>g).map(([g,sign])=>`<${hex(g)}><${Array.from({length:sign.length},(_,i)=>hex(sign.charCodeAt(i))).join('')}>`),blocks=[]
        while(lines.length){const part=lines.splice(0,100);blocks.push(`${part.length} beginbfchar\n${part.join('\n')}\nendbfchar`)}
        const letters=add('/Filter/FlateDecode',await packed(encode.encode(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /Letters def /CMapType 2 def\n1 begincodespacerange <0000><FFFF> endcodespacerange\n${blocks.join('\n')}\nendcmap CMapName currentdict /CMap defineresource pop end end`)))
        names.push(`/${name} ${add(`<</Type/Font/Subtype/Type0/BaseFont/${base}/Encoding/Identity-H/DescendantFonts[${child} 0 R]/ToUnicode ${letters} 0 R>>`)} 0 R`)
      }
      const drawn=images.map(({jpeg,pixels:[w,h]})=>add(`/Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`,jpeg))
      const kids=[]
      for(const page of pages){
        const content=add('/Filter/FlateDecode',await packed(encode.encode(`${n(scale)} 0 0 ${n(scale)} 0 0 cm\n${page.ops.join('\n')}`)))
        const annotations=page.links.map(({box,address})=>add(`<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${box.map(v=>n(v*scale)).join(' ')}]/A<</S/URI/URI(${address.replace(/[\\()]/g,'\\$&')})>>>>`)+' 0 R')
        kids.push(add(`<</Type/Page/Parent ${tree} 0 R/MediaBox[0 0 ${n(page.width*scale)} ${n(page.height*scale)}]/Contents ${content} 0 R/Annots[${annotations.join(' ')}]/Resources<</Font<<${names.join('')}>>/XObject<<${(page.images??[]).map(i=>`/I${i} ${drawn[i-1]} 0 R`).join('')}>>>>>>`)+' 0 R')
      }
      set(tree,`<</Type/Pages/Kids[${kids.join(' ')}]/Count ${kids.length}>>`)
      set(root,`<</Type/Catalog/Pages ${tree} 0 R/Lang(${language})/ViewerPreferences<</DisplayDocTitle true>>>>`)
      const parts=[encode.encode('%PDF-1.7\n'),new Uint8Array([37,226,227,207,211,10])],offsets=[]
      let at=parts[0].length+parts[1].length
      const put=bytes=>{parts.push(bytes);at+=bytes.length}
      objects.forEach((object,i)=>{offsets.push(at);put(encode.encode(`${i+1} 0 obj\n`));object.forEach(put);put(encode.encode('\nendobj\n'))})
      const start=at
      put(encode.encode(`xref\n0 ${objects.length+1}\n0000000000 65535 f \n${offsets.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${objects.length+1}/Root ${root} 0 R/Info ${info} 0 R>>\nstartxref\n${start}\n%%EOF\n`))
      return joined(parts)
    }
  }
  return pdf
}
