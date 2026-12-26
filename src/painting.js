// A picture that grows on the easel. Each layer has a target, computed from work, the finished picture, and brush strokes that
// uncover it. The strokes follow the forms of the picture and go from place to place as a hand would.
const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
function chance(seed){
  return ()=>{
    seed=seed+0x6D2B79F5|0
    let t=Math.imul(seed^seed>>>15,1|seed)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}
// Three box blurs of one channel come close to a soft lens.
function blur(data,w,h,r){
  let from=data
  for(let turn=0;turn<3;turn++)for(const [n,m,step,next] of [[w,h,1,w],[h,w,w,1]]){
    const to=new Float32Array(from.length)
    for(let j=0;j<m;j++){
      const at=i=>from[j*next+clamp(i,0,n-1)*step]
      let sum=0
      for(let i=-r;i<=r;i++)sum+=at(i)
      for(let i=0;i<n;i++){to[j*next+i*step]=sum/(2*r+1);sum+=at(i+r+1)-at(i-r)}
    }
    from=to
  }
  return from
}
/** images: work, the finished picture, fresh, the same as it left the studio if that is known, and its parts as a map of greys. W: width in pixels. */
export function createPainting(data,images,W){
  const {work,fresh=work,parts}=images,H=Math.round(W*work.naturalHeight/work.naturalWidth)
  // Looks are worked out on a small copy. w and h are its size.
  const w=540,h=Math.round(w*H/W),small=(...pictures)=>{
    const c=sheet(w,h),ctx=c.getContext('2d',{willReadFrequently:true})
    for(const p of pictures)ctx.drawImage(p,0,0,w,h)
    return ctx.getImageData(0,0,w,h).data
  }
  const start=small(fresh),labels=small(parts),n=w*h
  const channel=k=>Float32Array.from({length:n},(_,i)=>start[i*4+k])
  const rgb=[0,1,2].map(channel),light=rgb[0].map((v,i)=>(v*.3+rgb[1][i]*.59+rgb[2][i]*.11)/255)
  const softLight=blur(light,w,h,4),softRgb=rgb.map(c=>blur(c,w,h,5)),part=i=>data.parts[Math.round(labels[i*4]/(data.grey||30))]
  // The direction of the forms: along the lines of equal brightness.
  const gx=new Float32Array(n),gy=new Float32Array(n),gz=new Float32Array(n)
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,a=softLight[i+1]-softLight[i-1],b=softLight[i+w]-softLight[i-w]
    gx[i]=a*a;gy[i]=b*b;gz[i]=a*b
  }
  const [xx,yy,xy]=[gx,gy,gz].map(c=>blur(c,w,h,7))
  const direction=(x,y,rest)=>{
    const i=clamp(Math.round(y*h),0,h-1)*w+clamp(Math.round(x*w),0,w-1)
    return xx[i]+yy[i]<2e-5?rest:Math.atan2(2*xy[i],xx[i]-yy[i])/2+Math.PI/2
  }
  const ovals=Object.fromEntries(Object.entries(data.oval||{}).map(([name,o])=>[name,Array.isArray(o[0])?o:[o]]))
  const inOval=([cx,cy,rx,ry],x,y)=>Math.hypot((x-cx)/rx,(y-cy)/ry)
  const inside=(name,i)=>name==='all'||(name==='figure'?part(i)!=='ground':part(i)===name)
  // The part as opacity with soft edges.
  const masks=new Map()
  function mask(name){
    if(!masks.has(name)){
      const m=new Float32Array(n)
      for(let i=0;i<n;i++){
        if(ovals[name])m[i]=clamp((1.1-Math.min(...ovals[name].map(o=>inOval(o,i%w/w,(i/w|0)/h))))*4)
        else m[i]=inside(name,i)?1:0
      }
      // The first layer reaches a little farther, so that no ground shows between the parts.
      masks.set(name,ovals[name]?m:name==='figure'?blur(m,w,h,2).map(v=>clamp(v*3)):blur(m,w,h,1))
    }
    return masks.get(name)
  }
  const mix=(a,b,t)=>a+(b-a)*t
  const umber=data.under||[[24,17,13],[74,49,31],[137,103,69],[186,164,132]]
  const looks={
    // The black layer under the curtain, with the strokes of a broad brush.
    dark:(i,x,y)=>{const s=.5+.2*Math.sin(x*31+y*17)+.2*Math.sin(x*67+y*43+2*Math.sin(y*5))+.1*Math.sin(x*140+y*83);return [mix(28,41,s),mix(24,34,s),mix(20,28,s)]},
    under:i=>{
      const v=clamp(softLight[i]*1.35-.05)*2.999,k=v|0,f=(v-k)**2
      return umber[k].map((c,j)=>mix(c,umber[k+1][j],f))
    },
    // How the curtain may have looked. Only the upper right still shows its folds.
    curtain:(i,x,y)=>{
      const fold=(.5+.5*Math.sin((x*1.5-y*.75)*34+Math.sin(y*7)*1.4))*clamp((x-.45)*2.2)*clamp(1.15-y*1.3),l=.55+light[i]*1.4+fold*.75
      return [23*l,58*l,43*l]
    },
    soft:i=>softRgb.map((c,j)=>mix(c[i],[228,203,170][j],.05)),
    pale:i=>{const l=.55+softLight[i]*.75;return [132*l,158*l,196*l]}
  }
  // A colour such as #8fa6b5 lays the part in with one tone, lighter and darker as the picture is there.
  const tone=colour=>{
    const c=[1,3,5].map(k=>parseInt(colour.slice(k,k+2),16))
    return i=>{const l=.45+softLight[i]*1.05;return c.map(v=>Math.min(255,v*l))}
  }
  // The look of one layer, cut to its part.
  function target(name,look){
    const small=sheet(w,h),s=small.getContext('2d'),image=s.createImageData(w,h),m=mask(name)
    const photo=look==='fine'||look==='final',colour=photo?null:looks[look]||tone(look)
    for(let i=0;i<n;i++){
      if(m[i]<.004)continue
      if(!photo){
        const c=colour(i,i%w/w,(i/w|0)/h)
        for(let j=0;j<3;j++)image.data[i*4+j]=c[j]
      }
      image.data[i*4+3]=255*m[i]
    }
    s.putImageData(image,0,0)
    const c=sheet(W,H),ctx=c.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(small,0,0,W,H)
    if(photo){
      ctx.globalCompositeOperation='source-in'
      ctx.drawImage(look==='final'?work:fresh,0,0,W,H)
    }
    return c
  }
  function lines(){
    const c=sheet(W,H),ctx=c.getContext('2d')
    ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=(data.line||'#120d0a')+'c0';ctx.lineWidth=W*.0036
    for(const l of data.outline)path(ctx,l,1)
    return c
  }
  // A line through all its points with rounded corners, or its first part.
  function path(ctx,l,upTo){
    const count=l.length/2,end=Math.max(1,upTo*(count-1))
    ctx.beginPath();ctx.moveTo(l[0]*W,l[1]*H)
    let tip=[l[0],l[1]]
    for(let k=1;k<=Math.ceil(end);k++){
      const f=Math.min(1,end-k+1),x=mix(l[k*2-2],l[k*2],f),y=mix(l[k*2-1],l[k*2+1],f)
      if(k<Math.ceil(end)&&k<count-1)ctx.quadraticCurveTo(l[k*2]*W,l[k*2+1]*H,(l[k*2]+l[k*2+2])/2*W,(l[k*2+1]+l[k*2+3])/2*H)
      else ctx.lineTo(x*W,y*H)
      tip=[x,y]
    }
    ctx.stroke()
    return tip
  }
  function strokes(name,r,seed){
    const random=chance(seed),m=mask(name),list=[],gap=r*1.15,ratio=W/H,cell=r*7
    const has=(x,y)=>x>=0&&y>=0&&x<1&&y<1&&m[(y*h|0)*w+(x*w|0)]>.35
    for(let y=0;y<1/ratio+gap;y+=gap)for(let x=0;x<1+gap;x+=gap){
      const px=x+(random()-.5)*gap,py=(y+(random()-.5)*gap)*ratio
      if(!has(px,py))continue
      // Whole patches are done one after the other, from row to row and back again.
      const row=py/ratio/cell|0,column=px/cell|0
      list.push({x:px,y:py,order:row*1000+(row%2?999-column:column)+random()*.9})
    }
    list.sort((a,b)=>a.order-b.order)
    const reach=ovals[name]?1.6:4.5
    for(const s of list){
      const rest=name==='ground'?-1+random()*.5:.9+random()*.5,points=[]
      let turn=direction(s.x,s.y,rest)+(random()-.5)*.35
      s.turn=turn;s.w=r*(.75+random()*.5)
      let x=s.x-Math.cos(turn)*r*reach*.5,y=s.y-Math.sin(turn)*r*reach*.5*ratio
      for(let k=0;k<5;k++){
        points.push(x*W,y*H)
        const next=direction(x,y,rest),d=Math.atan2(Math.sin(2*(next-turn)),Math.cos(2*(next-turn)))/2
        turn+=d*.5
        x+=Math.cos(turn)*r*reach/4;y+=Math.sin(turn)*r*reach/4*ratio
      }
      s.points=points
      s.hairs=Array.from({length:4},()=>[(random()-.5)*2,.35+random()*.5])
    }
    // Where the hand is: the middle of the last strokes.
    let hx=list[0]?.x,hy=list[0]?.y
    for(const s of list){hx+=(s.x-hx)*.07;hy+=(s.y-hy)*.07;s.hand=[hx,hy]}
    return list
  }
  function lay(ctx,s){
    const p=s.points,line=(dx,dy)=>{
      ctx.beginPath();ctx.moveTo(p[0]+dx,p[1]+dy)
      for(let k=2;k<p.length-2;k+=2)ctx.quadraticCurveTo(p[k]+dx,p[k+1]+dy,(p[k]+p[k+2])/2+dx,(p[k+1]+p[k+3])/2+dy)
      ctx.lineTo(p.at(-2)+dx,p.at(-1)+dy);ctx.stroke()
    }
    ctx.globalAlpha=.62;ctx.lineWidth=s.w*W*1.35;line(0,0)
    for(const [side,alpha] of s.hairs){
      ctx.globalAlpha=alpha;ctx.lineWidth=s.w*W*.42
      line(-Math.sin(s.turn)*side*s.w*W,Math.cos(s.turn)*side*s.w*W)
    }
  }
  const canvas=sheet(W,H),ctx=canvas.getContext('2d')
  // The state before each step. They stay, so that leafing through the chapters is quick.
  const states=[],draft=sheet(W,H),b=draft.getContext('2d')
  let step=-1,layers=[],shown=0
  const grain=sheet(128,128)
  {
    const g=grain.getContext('2d'),image=g.createImageData(128,128),random=chance(7)
    for(let i=0;i<128*128;i++){
      const v=128+(Math.sin(i%128*1.57)+Math.sin((i>>7)*1.57))*16+(random()-.5)*30
      image.data.set([v,v,v,26],i*4)
    }
    g.putImageData(image,0,0)
  }
  function prime(){
    b.globalAlpha=1
    const g=b.createLinearGradient(0,0,W,H)
    const [from,to]=data.primed||['#a49b8b','#8b8273']
    g.addColorStop(0,from);g.addColorStop(1,to)
    b.fillStyle=g;b.fillRect(0,0,W,H)
    b.fillStyle=b.createPattern(grain,'repeat');b.fillRect(0,0,W,H)
  }
  const layersOf=k=>data.layers[data.steps[k].paint].map(([name,look,r,share],i)=>name==='lines'?{lines:true,share,make:lines}:{name,look,r,share,make:()=>target(name,look),seed:k*31+i})
  /** Works out the state before step k. Returns false once all states up to it are there. */
  function prepare(k=data.steps.length-1){
    const at=states.length
    if(at>k)return false
    if(!at)prime()
    else{
      b.globalAlpha=1;b.drawImage(states[at-1],0,0)
      for(const layer of layersOf(at-1))b.drawImage(layer.make(),0,0)
      if(data.steps[at-1].paint==='age')b.drawImage(work,0,0,W,H)
    }
    const kept=sheet(W,H)
    kept.getContext('2d').drawImage(draft,0,0)
    states.push(kept)
    return true
  }
  function enter(k){
    while(prepare(k));
    step=k;shown=0
    let from=0
    layers=layersOf(k).map(l=>{
      const layer={...l,from,made:l.make()}
      from+=l.share
      if(!l.lines)layer.strokes=strokes(l.name,l.r,l.seed)
      layer.next=0
      return layer
    })
    ctx.globalAlpha=1
    ctx.drawImage(states[k],0,0)
  }
  /** Brings the picture to share p of step k. Returns where the brush is, as shares of width and height, or null. */
  function to(k,p){
    if(k!==step||p<shown)enter(k)
    shown=p
    let tip=null
    if(data.steps[k].paint==='age'){
      ctx.globalAlpha=1;ctx.drawImage(states[k],0,0)
      ctx.globalAlpha=p;ctx.drawImage(work,0,0,W,H)
      ctx.globalAlpha=1
      return null
    }
    if(data.steps[k].paint==='signature'){
      const [x,y,wide]=data.sign||[.08,.062,.05]
      return p>.08&&p<.5?{x:x+(p-.08)/.42*wide,y,turn:Math.sin(p*160)*1.5,r:.004}:null
    }
    for(const layer of layers){
      if(p<=layer.from||layer.over)continue
      const q=clamp((p-layer.from)/layer.share)
      if(layer.lines){
        const at=q*data.outline.length
        ctx.globalAlpha=1;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=(data.line||'#120d0a')+'14';ctx.lineWidth=W*.0036
        for(let i=layer.next;i<Math.min(data.outline.length,Math.ceil(at));i++){
          const f=Math.min(1,at-i),[x,y]=path(ctx,data.outline[i],f)
          tip={x,y,turn:0,r:.001}
          if(f===1)layer.next=i+1
        }
        if(q===1)layer.over=true
        continue
      }
      ctx.lineCap=ctx.lineJoin='round'
      ctx.strokeStyle=layer.pattern??=ctx.createPattern(layer.made,'no-repeat')
      const count=Math.ceil(clamp(q/.9)*layer.strokes.length)
      for(;layer.next<count;layer.next++)lay(ctx,layer.strokes[layer.next])
      const last=layer.strokes[Math.max(0,layer.next-1)]
      if(last&&q<1)tip={x:last.hand[0],y:last.hand[1],turn:last.turn,r:layer.r}
      // At the end the gaps between the strokes close.
      if(q>.88){ctx.globalAlpha=q===1?1:.07;ctx.drawImage(layer.made,0,0)}
      if(q===1){layer.over=true;layer.pattern=null}
    }
    ctx.globalAlpha=1
    return p<1?tip:null
  }
  return {canvas,to,prepare,W,H}
}
