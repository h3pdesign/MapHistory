// Draws what was written on clay, stone, papyrus and parchment, on a flat canvas: the signs are laid out, turned into a relief together with the grain of the
// material, and lit from the upper left. Nothing is a photograph.

// A random number that is always the same for the same place, and smooth noise made of it.
const spot=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v)
  return (spot(a,b)*(1-p)+spot(a+1,b)*p)*(1-q)+(spot(a,b+1)*(1-p)+spot(a+1,b+1)*p)*q
}
const clouds=(x,y)=>noise(x,y)*.5+noise(x*2.1+9,y*2.1+3)*.28+noise(x*4.3+5,y*4.3+7)*.15+noise(x*9+1,y*9+2)*.07

// tone: three colours the noise goes through. size: how large its patches are, in parts of the height; pull: stretched along x. rough, grain: large and small bumps.
// depth: how deep a sign is cut, negative when it stands out. ink, lay: colour and strength of what lies on or in it. edge: how round the thing is. lean: widest and narrowest shape.
const materials={
  clay:{tone:['#8f6338','#b58455','#cfa472'],size:.5,rough:1.1,grain:.45,depth:5,blur:1.1,ink:'#4a2c12',lay:.5,edge:.16,round:.2,lean:[.95,2.1],rule:'#7d5530'},
  leaf:{tone:['#7c4b31','#a0684a','#b98262'],size:.5,rough:.9,grain:.5,depth:3.4,blur:.9,ink:'#3f2012',lay:.55,edge:.1,round:.5,lean:[1.7,4],rule:'#6b4029'},
  papyrus:{tone:['#b8945a','#d3b47a','#e3cb98'],size:.16,pull:9,rough:.5,grain:.25,depth:0,blur:.7,ink:'#1d1712',lay:.93,edge:.006,torn:.018,lean:[1.2,2.8],cross:1},
  basalt:{tone:['#2d2f31','#44474a','#5d6062'],size:.3,rough:1.5,grain:1,depth:5,blur:1.1,ink:'#8b8a83',lay:.5,edge:.05,torn:.035,round:.1,lean:[1,2.6]},
  marble:{tone:['#c9c6bd','#e3e1d9','#f1f0ea'],size:.6,rough:.35,grain:.25,depth:4.2,blur:1,ink:'#57524a',lay:.55,edge:.014,lean:[1.2,3],vein:1},
  sandstone:{tone:['#a98a62','#c5a67b','#d8bf98'],size:.3,pull:3,rough:.4,grain:.6,depth:4.4,blur:1,ink:'#4d371f',lay:.55,edge:.012,lean:[1.3,3],pillar:1},
  limestone:{tone:['#b9ab8d','#d2c6ab','#e4dcc7'],size:.35,rough:.8,grain:.55,depth:4.6,blur:1,ink:'#96301f',lay:.82,edge:.014,lean:[1.3,3.2],frame:1},
  limestone2:{tone:['#a9a493','#c9c5b6','#dedacd'],size:.25,rough:1.4,grain:.8,depth:4.6,blur:1.2,ink:'#5f5a4b',lay:.5,edge:.02,torn:.03,lean:[1.2,2.8]},
  bone:{tone:['#b69a6b','#d6c196','#ebdfbf'],size:.2,pull:7,rough:.5,grain:.2,depth:3,blur:.8,ink:'#3d2814',lay:.72,edge:.34,round:.5,lean:[2.6,6]},
  menhir:{tone:['#565a50','#7b7f72','#9da091'],size:.16,rough:1.5,grain:1,depth:7,blur:1.2,ink:'#1f211b',lay:.72,edge:.05,torn:.03,round:.16,lean:[.3,.44],arris:1},
  parchment:{tone:['#c9ab78','#dfc99d','#ecdfc0'],size:.45,rough:.6,grain:.18,depth:0,blur:.7,ink:'#35200f',lay:.92,edge:.006,torn:.01,lean:[1.3,2.6]},
  runestone:{tone:['#6c6560','#8f8780','#aba39b'],size:.14,rough:1.5,grain:1.5,depth:5,blur:1.3,ink:'#9c2b1c',lay:.86,edge:.05,torn:.03,round:.36,lean:[.8,.8]},
  paper:{tone:['#dccfb0','#ece2c8','#f5eedb'],size:.4,rough:.25,grain:.2,depth:0,blur:.8,ink:'#15130f',lay:.94,edge:.004,lean:[.38,.8]},
  paper2:{tone:['#d2be94','#e3d3ae','#efe4c8'],size:.4,rough:.3,grain:.25,depth:0,blur:.7,ink:'#1a1510',lay:.92,edge:.004,lean:[.38,.8],ruled:1},
  print:{tone:['#d8c8a3','#e9dec2','#f3ebd6'],size:.5,rough:.3,grain:.22,depth:.9,blur:.7,ink:'#14110d',lay:.96,edge:.004,lean:[1.3,2.8]},
  embossed:{tone:['#d9d2c0','#e9e4d6','#f4f1e8'],size:.5,rough:.15,grain:.12,depth:-7,blur:2.2,ink:'#e9e4d6',lay:0,edge:.004,lean:[1.3,3]}
}
const colour=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))

/**
 * Places the signs of one or two words in a field of its own units (1000 is the size of a letter).
 * Gives {w,h,signs:[{d,line,x,y,scale,turn,mirror,box}],rules}: box is where the sign ends up, for the legend and for writing one after the other.
 */
export function layout(way,words,font,{ring}={}){
  const signs=[],rules=[]
  const shape=one=>{
    if(one.own)return one.own
    const [w,x0,y0,x1,y1,d]=font[one.k]
    return {w,box:[x0,y0,x1,y1],d,line:0}
  }
  const put=(one,s,x,y,scale=1,turn=0)=>{
    const [a,b,c,e]=s.box
    const at=turn?[x-Math.max(-b,e)*scale,y-Math.max(c,1)*scale,x+Math.max(-b,e)*scale,y+Math.max(c,1)*scale]:[x+a*scale,y+b*scale,x+c*scale,y+e*scale]
    signs.push({one,d:s.d,line:s.line,x,y,scale,turn,box:at})
  }
  let w=0,h=0
  if(way==='lines'||way==='right'||way==='joined'){
    const gap=way==='joined'?0:90
    const rows=words.map(word=>{
      let x=0;const row=[]
      for(const one of word){
        const s=shape(one)
        if(one.above){row.push([one,s,x-40]);continue}
        row.push([one,s,x]);x+=s.w+(way==='joined'&&/[0f]$/.test(one.k||'')?40:gap)
      }
      return {row,wide:x-gap}
    })
    w=Math.max(...rows.map(r=>r.wide),1)
    const all=rows.flatMap(r=>r.row.map(([,s])=>s.box)),up=Math.min(-500,...all.map(b=>b[1])),down=Math.max(20,...all.map(b=>b[3])),high=down-up,step=high*1.16
    rows.forEach(({row,wide},n)=>{
      const from=way==='lines'?0:w-wide
      for(const [one,s,x] of row)put(one,s,way==='lines'?x:from+wide-x-s.w,n*step-up)
      rules.push([0,n*step-high*.08,w,n*step-high*.08],[0,(n+1)*step-high*.08,w,(n+1)*step-high*.08])
    })
    h=(rows.length-1)*step+high
  }else if(way==='squares'){
    const rows=words.map(word=>{
      // Flat signs share a column, up to three above each other.
      const columns=[]
      for(const one of word){
        const s=shape(one),high=s.box[3]-s.box[1],flat=high<560,last=columns.at(-1)
        const need=flat?Math.max(high,230):1000
        if(flat&&last?.flat&&last.need+need<=1000&&last.list.length<3){last.list.push([one,s,high]);last.need+=need}
        else columns.push({flat,need,list:[[one,s,high]]})
      }
      let x=ring?170:0
      const row=columns.map(({list})=>{
        const wide=Math.max(...list.map(([,s])=>s.box[2]-s.box[0])),free=(1000-list.reduce((n,[,,high])=>n+high,0))/(list.length+1)
        let y=free
        const out=list.map(([one,s,high])=>{const at=[one,s,x+(wide-(s.box[2]-s.box[0]))/2-s.box[0],y-s.box[1]];y+=high+free;return at})
        x+=wide+110
        return out
      }).flat()
      return {row,wide:x-110+(ring?200:0)}
    })
    w=Math.max(...rows.map(r=>r.wide),1);h=rows.length*1000+(rows.length-1)*(ring?460:200)
    rows.forEach(({row,wide},n)=>{
      const y=n*(ring?1460:1200)
      for(const [one,s,x,down] of row)put(one,s,x,y+down)
      if(ring){
        // The ring is a rope with its knot at the end.
        const a=-60,b=y-130,c=wide-40,d=y+1130,r=380
        signs.push({ring:true,d:`M${a+r} ${b}H${c-r}A${r} ${r} 0 0 1 ${c} ${b+r}V${d-r}A${r} ${r} 0 0 1 ${c-r} ${d}H${a+r}A${r} ${r} 0 0 1 ${a} ${d-r}V${b+r}A${r} ${r} 0 0 1 ${a+r} ${b}ZM${c+52} ${b+120}V${d-120}`,line:62,x:0,y:0,scale:1,turn:0,box:[a-40,b-40,c+90,d+40]})
      }
    })
    if(ring){for(const s of signs){s.x+=100;s.y+=170;s.box=s.box.map((v,i)=>v+(i%2?170:100))}w+=120;h+=340}
  }else if(way==='columns'){
    const small='ァィゥェォャュョッヮ'
    h=Math.max(...words.map(word=>word.length),1)*1060;w=words.length*1000+(words.length-1)*260
    words.forEach((word,n)=>{
      const x=w-1000-n*1260
      word.forEach((one,i)=>{
        const s=shape(one),y=i*1060+900
        if(one.k==='ー')signs.push({one,d:s.d,line:0,x:x+500+(s.box[1]+s.box[3])/2,y:y-400-(s.box[0]+s.box[2])/2,scale:1,turn:90,flip:true,box:[x+380,i*1060+40,x+620,i*1060+960]})
        else put(one,s,x+(one.k&&small.includes(one.k)?130:0),y-(one.k&&small.includes(one.k)?150:20))
      })
    })
  }else if(way==='up'){
    // Turned by a quarter: the left side of the flat line becomes the lower end of the stone.
    const list=words.flatMap((word,n)=>n?[null,...word]:word)
    let y=0;const at=[]
    for(const one of list){if(!one){y+=260;continue}const s=shape(one);at.push([one,s,y]);y+=s.w+70}
    w=800;h=Math.max(y-70,900)
    for(const [one,s,from] of at)signs.push({one,d:s.d,line:s.line,x:400,y:h-from,scale:1,turn:-90,box:[60,h-from-s.w,740,h-from]})
  }else if(way==='band'){
    // Up the left side, over the top and down the right, as on the stones of the Viking age.
    const list=words.flatMap((word,n)=>n?[null,...word]:word).concat([null],[...'ᚱᛁᛋᛏᛁ'].map(k=>({k,extra:true})),[null],[...'ᚱᚢᚾᛅᛦ'].map(k=>({k,extra:true})))
    const dot={w:150,box:[60,-480,90,-230],d:'M75-470h.1M75-240h.1',line:95}
    let x=0;const row=list.map(one=>{const s=one?shape(one):dot,at=x;x+=s.w+95;return [one||{extra:true},s,at]})
    const length=x-95,side=length*.36,r=(length-2*side)/Math.PI,tall=900
    w=2*r+tall;h=side+r+tall/2
    for(const [one,s,from] of row){
      const mid=from+s.w/2;let px,py,turn
      if(mid<side){px=tall/2;py=h-mid;turn=-90}
      else if(mid>length-side){px=w-tall/2;py=h-(length-mid);turn=90}
      else{const a=(mid-side)/r;px=w/2-Math.cos(a)*r;py=r+tall/2-Math.sin(a)*r;turn=a*180/Math.PI-90}
      // The foot of the runes points to the inside of the stone.
      const q=turn*Math.PI/180,dx=-s.w/2,dy=355
      signs.push({one,d:s.d,line:s.line,x:px+Math.cos(q)*dx-Math.sin(q)*dy,y:py+Math.sin(q)*dx+Math.cos(q)*dy,scale:1,turn,box:[px-420,py-420,px+420,py+420]})
    }
    for(const off of [-tall/2+20,tall/2-20])rules.push({d:`M${tall/2+off} ${h}V${r+tall/2}A${r-off} ${r-off} 0 0 1 ${w-tall/2-off} ${r+tall/2}V${h}`})
  }
  return {w,h,signs,rules}
}

function blurred(field,w,h,r){
  r=Math.max(1,Math.round(r))
  const out=new Float32Array(field.length),n=2*r+1
  for(let pass=0;pass<2;pass++){
    for(let y=0;y<h;y++){let sum=0;for(let x=-r;x<=r;x++)sum+=field[y*w+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){out[y*w+x]=sum/n;sum+=field[y*w+Math.min(w-1,x+r+1)]-field[y*w+Math.max(0,x-r)]}}
    for(let x=0;x<w;x++){let sum=0;for(let y=-r;y<=r;y++)sum+=out[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){field[y*w+x]=sum/n;sum+=out[Math.min(h-1,y+r+1)*w+x]-out[Math.max(0,y-r)*w+x]}}
  }
  return field
}
const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})

/**
 * Draws the thing with its writing. wide and high are the pixels at most. Gives {canvas,blank,boxes}: the finished picture, the same without signs, and where each sign stands.
 */
export function paint(name,plan,wide,high,{blank=false}={}){
  const m=materials[name],upright=m.lean[1]<=1
  // The thing follows the shape of the text within its limits; margins are part of the height of a letter.
  const edge=name==='runestone'?.08:name==='menhir'?.1:name==='bone'||name==='leaf'?.24:.17
  let ratio=(plan.w*(1+edge)+380)/(plan.h*(1+edge)+380)
  ratio=Math.min(m.lean[1],Math.max(m.lean[0],ratio))
  const room=.93,k=Math.min(wide*room/ratio,high*room),H=Math.round(k),W=Math.round(k*ratio)
  const w=Math.round(W/room),h=Math.round(H/room),left=Math.round((w-W)/2),top=Math.round((h-H)*.35)
  const unit=H/460
  const fit=Math.min(W*(1-edge*(upright?1:.75))/plan.w,H*(1-edge*(m.frame?2.1:1.6))/plan.h)*(name==='runestone'?.98:1),scale=Math.min(fit,H*(upright?.3:.55)/900)
  const ox=left+(W-plan.w*scale)/2,oy=top+(H-plan.h*scale)/2+(name==='runestone'?H*.04:0)
  // The outline of the thing.
  const outline=new Path2D
  const r=Math.min(W,H)*(m.round||.012),torn=(m.torn||0)*Math.min(W,H)
  if(name==='runestone'||name==='menhir'){
    const steps=160
    for(let i=0;i<steps;i++){
      const a=i/steps*2*Math.PI,c=Math.cos(a),s=Math.sin(a),e=name==='menhir'?.3:.42,jut=1-torn/W*3*noise(i*.16,3)-torn/W*.5*noise(i*.8,5)
      const px=Math.sign(c)*Math.abs(c)**e*(s<0?1-.13*Math.abs(s)**3:1),py=Math.sign(s)*Math.abs(s)**e
      outline[i?'lineTo':'moveTo'](left+W/2+px*W/2*jut,top+H/2+py*H/2*jut)
    }
    outline.closePath()
  }else if(torn){
    const along=(x0,y0,x1,y1,n,seed)=>{for(let i=0;i<n;i++){const f=i/n,d=noise(i*.7,seed)*torn,dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy);outline.lineTo(x0+dx*f-dy/l*-d*-1,y0+dy*f+dx/l*d)}}
    outline.moveTo(left+r,top)
    const n=Math.round(40*W/H)
    along(left+r,top,left+W-r,top,n,1);along(left+W,top+r,left+W,top+H-r,40,2);along(left+W-r,top+H,left+r,top+H,n,3);along(left,top+H-r,left,top+r,40,4)
    outline.closePath()
  }else outline.roundRect(left,top,W,H,r)
  const layer=draw=>{
    const c=sheet(w,h),g=c.getContext('2d',{willReadFrequently:true});draw(g)
    const data=g.getImageData(0,0,w,h).data,out=new Float32Array(w*h)
    for(let i=0;i<out.length;i++)out[i]=data[i*4+3]/255
    return out
  }
  const body=layer(g=>g.fill(outline)),soft=blurred(body.slice(),w,h,Math.max(1,m.edge*Math.min(W,H)*.5))
  const boxes=plan.signs.map(({box})=>[ox+box[0]*scale,oy+box[1]*scale,(box[2]-box[0])*scale,(box[3]-box[1])*scale])
  const draw=(g,s)=>{
    g.save();g.translate(ox+s.x*scale,oy+s.y*scale)
    if(s.turn)g.rotate(s.turn*Math.PI/180)
    g.scale(s.scale*scale,s.scale*scale*(s.flip?-1:1))
    const path=new Path2D(s.d)
    if(s.line){g.lineWidth=s.line;g.lineCap=name==='marble'||name==='limestone'?'butt':'round';g.lineJoin=g.lineCap==='butt'?'miter':'round';g.stroke(path)}else g.fill(path)
    g.restore()
  }
  const lines=layer(g=>{
    g.lineWidth=Math.max(1,1.6*unit)
    if(m.rule)for(const [,y,,y2] of plan.rules){g.beginPath();g.moveTo(left,oy+y*scale);g.lineTo(left+W,oy+y2*scale);g.stroke()}
    if(name==='runestone')for(const {d} of plan.rules){g.save();g.translate(ox,oy);g.scale(scale,scale);g.lineWidth=40;g.stroke(new Path2D(d));g.restore()}
    if(m.frame){const a=H*.07;g.strokeRect(left+a,top+a,W-2*a,H-2*a);g.strokeRect(left+a*1.3,top+a*1.3,W-2.6*a,H-2.6*a)}
    if(m.ruled){const n=Math.max(1,Math.round(plan.w/1260+.2));for(let i=0;i<=n;i++){const x=ox+(plan.w/2+(i-n/2)*1260)*scale;g.beginPath();g.moveTo(x,top+H*.05);g.lineTo(x,top+H*.95);g.stroke()}}
  })
  const first=plan.signs.findIndex(s=>s.one)
  const text=layer(g=>plan.signs.forEach(s=>draw(g,s))),initial=name==='print'?layer(g=>first>=0&&draw(g,plan.signs[first])):null
  const [low,mid,bright]=m.tone.map(colour),ink=colour(m.ink),size=m.size*H,pull=m.pull||1
  const ground=new Float32Array(w*h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)ground[y*w+x]=clouds(x/size/pull*1.5,y/size*1.5)
  const render=signs=>{
    const cut=signs?blurred(text.slice(),w,h,m.blur*unit):null,groove=blurred(lines.slice(),w,h,unit*.6),relief=new Float32Array(w*h)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=y*w+x;if(!body[i])continue
      let z=Math.sin(Math.min(1,Math.max(0,(soft[i]-.25)/.75))*Math.PI/2)*Math.min(30,m.edge*170)*unit
      z+=ground[i]*m.rough*9*unit+(spot(x,y)-.5)*m.grain*.55+(noise(x/3/unit,y/3/unit)-.5)*m.grain*1.6*unit
      if(m.pillar)z+=Math.sqrt(Math.max(0,1-((y-top-H/2)/(H/2))**2))*30*unit
      // The edge that ogham runs along.
      if(m.arris)z-=Math.abs(x-left-W/2)*.34
      if(cut)z-=cut[i]*m.depth*unit
      if(m.rule||m.frame||name==='runestone')z-=groove[i]*(m.rule?1.3:3)*unit
      relief[i]=z
    }
    const c=sheet(w,h),g=c.getContext('2d'),image=g.createImageData(w,h),out=image.data
    const fromLeft=m.rough*.5+1
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=y*w+x;if(!body[i])continue
      const a=x&&body[i-1]?relief[i-1]:relief[i],b=x<w-1&&body[i+1]?relief[i+1]:relief[i],u=y&&body[i-w]?relief[i-w]:relief[i],d=y<h-1&&body[i+w]?relief[i+w]:relief[i]
      const nx=(a-b)*.5,ny=(u-d)*.5,len=Math.sqrt(nx*nx+ny*ny+1)
      // The light comes from the upper left: a slope that rises to the right faces it.
      let light=(nx*-.5+ny*-.55+.72)/len/.72
      light=.42+.58*Math.min(1.75,Math.max(0,light))
      let n=Math.min(1,Math.max(0,(ground[i]-.25)*2))
      if(m.cross)n=n*.6+clouds(x/H*60,y/H*3)*.4
      const q=n<.5?n*2:n*2-1,from=n<.5?low:mid,to=n<.5?mid:bright
      let vein=0
      if(m.vein){const v=Math.abs(noise(x/H*2.2+ground[i]*3,y/H*3.4+ground[i]*4)-.5);vein=Math.max(0,1-v*26)*.22}
      const cover=signs?text[i]*m.lay*(m.depth?1:.9+.1*spot(x,y)):0,red=signs&&initial?initial[i]*.92:0,rule=m.ruled?lines[i]*.55:name==='runestone'?lines[i]*.75:0
      for(let j=0;j<3;j++){
        let v=from[j]+(to[j]-from[j])*q
        v*=1-vein
        v+=(ink[j]-v)*Math.max(cover,rule)
        if(red)v+=([168,38,24][j]-v)*red
        out[i*4+j]=v*(1+(light-1)*fromLeft*.62)
      }
      out[i*4+3]=body[i]*255
    }
    g.putImageData(image,0,0)
    const whole=sheet(w,h),p=whole.getContext('2d')
    p.shadowColor='rgba(0,0,0,.55)';p.shadowBlur=12*unit;p.shadowOffsetX=5*unit;p.shadowOffsetY=8*unit
    p.drawImage(c,0,0)
    return whole
  }
  return {canvas:render(true),blank:blank?render(false):null,boxes,w,h}
}
