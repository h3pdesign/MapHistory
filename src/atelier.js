import {createElement as icon,ChevronLeft,ChevronRight,Pause,Play,X} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {readingTime} from './readingTime.js'
import {createPainting} from './painting.js'
import {createStudio} from './studio.js'
import './atelier.css'

const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
const load=src=>new Promise((done,fail)=>{
  const image=new Image()
  image.onload=()=>done(image)
  image.onerror=()=>fail(Error(src))
  image.src=src
})
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,f)=>a+(b-a)*f,ease=f=>f*f*(3-2*f)
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

// The map beside the easel, in Mercator's projection from pictures of the land: west, south, east, north and the
// pixels per degree from which a finer one shows. scripts/atelier.py paints them.
const sheets={world:[-130,-50,130,76],europe:[-12,34,42,61,13],holland:[2.6,51.1,6.6,53.5,70]}
const mercator=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI
const latitude=y=>(Math.atan(Math.exp(y*Math.PI/180))*360/Math.PI)-90
function drawMap(ctx,w,h,[lon,lat,scale],step,{towns=[],maps=[]},images,share){
  const X=v=>w/2+(v-lon)*scale,Y=v=>h/2-(mercator(v)-mercator(lat))*scale
  ctx.fillStyle='#a8becb';ctx.fillRect(0,0,w,h)
  for(const [i,name] of ['world','europe',...maps].entries()){
    const [west,south,east,north,from]=sheets[name],image=images[name],show=i?clamp((scale-from)/from,0,1):1
    if(!show)continue
    ctx.globalAlpha=show
    // Rows of the picture become strips, because Mercator stretches towards the poles.
    const strip=6,left=X(west),wide=(east-west)*scale
    for(let y=Math.max(0,Math.floor(Y(north)));y<Math.min(h,Y(south));y+=strip){
      const a=latitude(mercator(lat)+(h/2-y)/scale),b=latitude(mercator(lat)+(h/2-y-strip)/scale),k=image.naturalHeight/(north-south)
      const top=clamp((north-a)*k,0,image.naturalHeight-1)
      ctx.drawImage(image,0,top,image.naturalWidth,Math.max(.5,Math.min((a-b)*k,image.naturalHeight-top)),left,y,wide,strip+.6)
    }
  }
  ctx.globalAlpha=1
  const german=Number(language==='de'),taken=[],serif='Georgia,"Times New Roman",serif'
  ctx.lineCap='round'
  for(const [a,b] of step.lines||[]){
    const x=X(a[0]),y=Y(a[1]),u=X(b[0]),v=Y(b[1]),bend=step.origin?.16:.1,cx=(x+u)/2+(v-y)*bend*(u<x?1:-1),cy=(y+v)/2-Math.abs(u-x)*bend
    ctx.beginPath();ctx.moveTo(x,y)
    let ex=x,ey=y
    for(let k=1;k<=40*share;k++){
      const f=k/40
      ex=(1-f)**2*x+2*f*(1-f)*cx+f*f*u;ey=(1-f)**2*y+2*f*(1-f)*cy+f*f*v
      ctx.lineTo(ex,ey)
    }
    ctx.setLineDash([]);ctx.strokeStyle='#fffaf0cc';ctx.lineWidth=4.5;ctx.stroke()
    ctx.setLineDash(step.origin?[6,5]:[]);ctx.strokeStyle='#9c3f2b';ctx.lineWidth=2;ctx.stroke()
    ctx.setLineDash([])
  }
  const label=(x,y,text,font,colour,strong)=>{
    ctx.font=font
    const wide=ctx.measureText(text).width,high=strong?16:13
    for(const [l,m] of [[x+8,y],[x-8-wide,y],[x-wide/2,y-high],[x-wide/2,y+high]]){
      const box=[l-2,m-high/2,l+wide+2,m+high/2]
      if(box[0]<4||box[2]>w-4||box[1]<4||box[3]>h-4||taken.some(b=>b[0]<box[2]&&b[2]>box[0]&&b[1]<box[3]&&b[3]>box[1]))continue
      taken.push(box)
      ctx.textBaseline='middle';ctx.lineJoin='round'
      ctx.strokeStyle='#fffaf0e6';ctx.lineWidth=3.5;ctx.strokeText(text,l,m)
      ctx.fillStyle=colour;ctx.fillText(text,l,m)
      return true
    }
  }
  const dot=(x,y,r,colour)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=colour;ctx.fill();ctx.strokeStyle='#fffaf0';ctx.lineWidth=1.6;ctx.stroke()}
  for(const {at} of step.spots)taken.push([X(at[0])-6,Y(at[1])-6,X(at[0])+6,Y(at[1])+6])
  for(const {at,name} of step.spots){
    dot(X(at[0]),Y(at[1]),5,'#9c3f2b')
    label(X(at[0]),Y(at[1]),name[german],'600 13.5px '+serif,'#2a2320',true)
  }
  if(scale>90)for(const [x,y,en,de=en] of towns){
    if(step.spots.some(({at})=>Math.hypot(at[0]-x,at[1]-y)<.03))continue
    if(label(X(x),Y(y),german?de:en,'12px '+serif,'#5c5148'))dot(X(x),Y(y),2.6,'#5c5148')
  }
}

// The middle and scale that show all places of a step, or the given ones on a panel of 350 pixels.
function placeOf({map,spots,near=150,note},w,h){
  if(map!=='fit')return [map[0],map[1],map[2]*clamp(Math.min(w,h*1.3)/350,.75,1.6)]
  const xs=spots.map(s=>s.at[0]),ys=spots.map(s=>mercator(s.at[1])),[a,b,c,d]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]
  const [low,high]=[mercator(-49),mercator(75)],scale=Math.max(w/255,h/(high-low),Math.min(Math.max(w*.5,w-110)/(b-a),Math.max(h*.42,h-(note&&near<150?160:110))/(d-c),near))
  return [clamp((a+b)/2,w/2/scale-130,130-w/2/scale),latitude(clamp((c+d)/2+(note&&near<150&&h>200?-22:8)/scale,low+h/2/scale,high-h/2/scale)),scale]
}

/** The artist at work: a studio where the picture grows, and beside it the story with a map. */
export function createAtelier(data,close){
  const el=make('div','atelier')
  el.tabIndex=-1
  el.innerHTML=`<header><div><strong></strong><span></span></div><button data-close></button></header>
    <div class="easel"><canvas role="img"></canvas><p></p></div>
    <div class="tale"><div class="taleText" aria-live="polite"></div><div class="taleMap"><canvas role="img"></canvas><small></small></div></div>
    <div class="taleBar"><button data-by="-1"></button><button data-play></button><button data-by="1"></button><div class="chapters" role="group"></div></div>`
  const q=s=>el.querySelector(s),stage=q('.easel canvas'),map=q('.taleMap canvas'),bar=q('.chapters')
  const ends=[languageButton(q('header'))]
  q('header').append(q('[data-close]'))
  q('[data-close]').onclick=()=>close()
  // A studio of its own kind has a canvas in perspective. Vermeer's is put together from pieces.
  const {canvas:frame,hand,sleeve,size,quad}=data.scene
  let images,painting,studio,k=0,time=0,playing=false,last=0,view=data.steps[0].view,place=null,from,spot=hand&&{x:hand.grip[0]+38,y:hand.grip[1]-62},running=0,near=1,ahead=0

  const words=i=>{const s=data.steps[i];return t(...s.title)+t(...s.text)+t(...s.easel)+(s.detail?t(...s.detail):'')}
  const length=i=>readingTime(words(i),9000)
  const yearOf=s=>Array.isArray(s.year)?t(...s.year):s.year
  function write(){
    const s=data.steps[k]
    q('header strong').textContent=t(...data.title)
    q('header span').textContent=t(...data.artist)
    q('.taleText').replaceChildren(make('p','kicker',yearOf(s)),make('h2','',t(...s.title)),make('p','',t(...s.text)),...s.detail?[make('p','detail',make('b','',k?t('Good to know','Gut zu wissen'):t('The painting','Das Bild')),t(...s.detail))]:[])
    q('.easel p').replaceChildren(make('span','',t(...s.easel)),s.colours.length?make('span','pigments',...s.colours.map(([colour,...name])=>{
      const dot=make('i')
      dot.style.background=colour
      return make('b','',dot,t(...name))
    })):'')
    q('.taleMap small').textContent=s.origin?t('The lines show where the material came from, not its route.','Die Linien zeigen die Herkunft des Materials, nicht seinen Weg.'):s.note?t(...s.note):''
    stage.setAttribute('aria-label',t(...s.easel))
    map.setAttribute('aria-label',t('Map: ','Karte: ')+s.spots.map(p=>t(...p.name)).join(', '))
    const label=(b,sign,text)=>{b.replaceChildren(icon(sign));b.setAttribute('aria-label',text)}
    label(q('[data-by="-1"]'),ChevronLeft,t('Previous','Zurück'));label(q('[data-by="1"]'),ChevronRight,t('Next','Weiter'))
    label(q('[data-close]'),X,t('Close','Schließen'));label(q('[data-play]'),playing?Pause:Play,playing?t('Pause','Anhalten'):t('Play','Abspielen'))
    q('[data-by="-1"]').disabled=!k;q('[data-by="1"]').disabled=k===data.steps.length-1
    bar.setAttribute('aria-label',t('Chapters','Kapitel'))
    if(bar.children.length!==data.steps.length)bar.replaceChildren(...data.steps.map((_,i)=>{
      const b=make('button','',make('i'))
      b.onclick=()=>go(i)
      return b
    }))
    ;[...bar.children].forEach((b,i)=>{
      const text=yearOf(data.steps[i])+': '+t(...data.steps[i].title)
      b.setAttribute('aria-label',text);b.title=text
      if(i===k)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
    })
  }
  function go(i,at=0){
    k=clamp(i,0,data.steps.length-1)
    from={view:[...view],place:place&&[...place],at:performance.now()}
    studio?.leave()
    // Someone who only leafs through sees each finished state at once.
    time=playing?at:length(k)
    q('.taleText').scrollTop=0
    write();wake()
  }
  function play(on){
    playing=on
    if(on&&k===data.steps.length-1&&time>=length(k))return go(0)
    if(on&&time>=length(k))time=0
    write();wake()
  }
  function stop(){playing=false;cancelAnimationFrame(running);clearTimeout(ahead);running=0;window.removeEventListener('resize',wake)}
  function wake(){if(!running&&images){last=performance.now();running=requestAnimationFrame(tick)}}

  function fit(canvas){
    const dpr=Math.min(2,window.devicePixelRatio||1),{clientWidth:w,clientHeight:h}=canvas,W=Math.round(w*dpr),H=Math.round(h*dpr)
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    const ctx=canvas.getContext('2d')
    ctx.setTransform(dpr,0,0,dpr,0,0)
    return [ctx,w,h]
  }
  function draw(tip,now,f){
    const [ctx,w,h]=fit(stage)
    if(!w||!h)return true
    if(studio)return studio.draw(ctx,w,h,stage.width/w,data.steps[k].view,f,tip,now,still())
    // The view keeps its middle and never leaves the studio.
    const [cx,cy,wide]=view,scale=Math.max(Math.min(w,h*1.02)/wide,w/size[0],h/size[1]),vw=w/scale,vh=h/scale
    const left=clamp(cx-vw/2,0,size[0]-vw),top=clamp(cy-vh/2,0,size[1]-vh)
    ctx.scale(scale,scale);ctx.translate(-left,-top)
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(images.room,0,0,...size)
    const [x,y,fw,fh]=frame
    ctx.save()
    ctx.shadowColor='#000000b0';ctx.shadowBlur=26*scale;ctx.shadowOffsetX=9*scale;ctx.shadowOffsetY=6*scale
    ctx.fillStyle='#6d6351';ctx.fillRect(x,y,fw,fh)
    ctx.restore()
    ctx.fillStyle='#8f8470';ctx.fillRect(x+fw-1,y,4,fh)
    ctx.drawImage(painting.canvas,x,y,fw,fh)
    // The light of the room lies on the canvas, less so from close by.
    const room=clamp((wide-360)/500,0,1)
    const shade=ctx.createLinearGradient(x,y,x+fw,y+fh)
    shade.addColorStop(0,`rgba(255,240,205,${.05*room})`);shade.addColorStop(.45,'rgba(30,22,12,0)');shade.addColorStop(1,`rgba(20,14,8,${.42*room})`)
    ctx.fillStyle=shade;ctx.fillRect(x,y,fw,fh)
    // Between two pieces of work his arm sinks, so that the picture is free.
    const [gx,gy]=hand.grip,idle=k?{x:hand.down[0]+30,y:hand.down[1]-52}:{x:gx+30,y:gy-52},goal=tip?{x:x+tip.x*fw,y:y+tip.y*fh}:idle
    if(tip){
      const swing=Math.sin(now/55)*Math.min(9,tip.r*fw*1.3)
      goal.x+=Math.cos(tip.turn)*swing;goal.y+=Math.sin(tip.turn)*swing
    }
    const follow=still()?1:tip?.3:.06
    spot.x=mix(spot.x,goal.x,follow);spot.y=mix(spot.y,goal.y,follow)
    const [x0,y0,x1,y1]=hand.reach,grip=[clamp(spot.x-30,x0,x1),clamp(spot.y+52,y0,y1)],dx=grip[0]-gx,dy=grip[1]-gy
    near=clamp(near+(vw>455?.05:-.05),0,1)
    const close=ease(near)
    // Brush
    const away=Math.hypot(spot.x-grip[0],spot.y-grip[1])||1,ux=(grip[0]-spot.x)/away,uy=(grip[1]-spot.y)/away
    const thin=clamp(vw/640,.28,1),long=away+46
    const at=d=>[spot.x+ux*d,spot.y+uy*d]
    if(tip||close>0){
      ctx.save();ctx.globalAlpha=tip?1:close;ctx.lineCap='round'
      const piece=(a,b,width,colour)=>{ctx.beginPath();ctx.moveTo(...at(a));ctx.lineTo(...at(b));ctx.lineWidth=width*thin;ctx.strokeStyle=colour;ctx.stroke()}
      ctx.shadowColor='#0008';ctx.shadowBlur=5*scale;ctx.shadowOffsetX=5*scale*thin;ctx.shadowOffsetY=4*scale*thin
      piece(16*thin,long,3.6,'#7a4a26')
      ctx.shadowColor='transparent'
      piece(20*thin,long,1.2,'#c08a55')
      piece(10*thin,18*thin,4.2,'#b9ab8d')
      ctx.beginPath();ctx.moveTo(spot.x,spot.y)
      const [bx,by]=at(11*thin),s=2.5*thin
      ctx.quadraticCurveTo(bx-uy*s*1.5,by+ux*s*1.5,bx-uy*s,by+ux*s);ctx.lineTo(bx+uy*s,by-ux*s);ctx.quadraticCurveTo(bx+uy*s*1.5,by-ux*s*1.5,spot.x,spot.y)
      ctx.fillStyle='#3a2a1c';ctx.fill()
      ctx.restore()
    }
    if(close>0){
      ctx.save();ctx.globalAlpha=close
      // He leans towards the work, turning on his stool, and the sleeve follows for the rest.
      const lean=clamp(dx/1900,-.02,.085),[px,py]=[480,880],turned=([a,b])=>[px+(a-px)*Math.cos(lean)-(b-py)*Math.sin(lean),py+(a-px)*Math.sin(lean)+(b-py)*Math.cos(lean)]
      const [[sx,sy],[tx,ty]]=sleeve.shoulder.map(turned),[[ax,ay],[bx,by]]=sleeve.cuff.map(([a,b])=>[a+dx,b+dy])
      ctx.beginPath();ctx.moveTo(sx,sy)
      ctx.quadraticCurveTo((sx+ax)/2+5,(sy+ay)/2-9,ax,ay);ctx.lineTo(bx,by)
      ctx.quadraticCurveTo((tx+bx)/2-3,(ty+by)/2+13,tx,ty);ctx.closePath()
      const mx=(sx+ax)/2,my=(sy+ay)/2,cloth=ctx.createLinearGradient(mx,my,(tx+bx)/2,(ty+by)/2+8)
      cloth.addColorStop(0,'#12100e');cloth.addColorStop(.3,'#24211d');cloth.addColorStop(.55,'#171411');cloth.addColorStop(.75,'#201c18');cloth.addColorStop(1,'#0c0a08')
      ctx.fillStyle=cloth;ctx.fill()
      // The slashes of the sleeve open as it stretches.
      const open=clamp(dx/70-.3,0,1)*clamp(1.3-dy/160,0,1)
      if(open)for(const [side,from,to,width,colour] of [[.2,.1,.62,3.4,'#8d8676'],[.42,.02,.5,2.6,'#5f594b'],[.63,.14,.7,3,'#4d483c'],[.82,.05,.45,2,'#3b372e']]){
        const line=f=>[mix(mix(sx,tx,side),mix(ax,bx,side),f),mix(mix(sy,ty,side),mix(ay,by,side),f)],[u,v]=line(from),[p,q]=line(to),[c,d]=line((from+to)/2)
        ctx.beginPath();ctx.moveTo(u,v);ctx.quadraticCurveTo(c+3-width/2,d+4-width/2,p,q);ctx.quadraticCurveTo(c+3+width/2,d+4+width/2,u,v)
        ctx.globalAlpha=close*open*.75;ctx.fillStyle=colour;ctx.fill()
      }
      ctx.globalAlpha=close
      const [ox,oy]=hand.at,[hw,hh]=hand.size
      ctx.translate(gx+dx,gy+dy+90);ctx.rotate(dx/1400);ctx.translate(-gx,-gy-90)
      ctx.drawImage(images.hand,ox,oy,hw,hh)
      ctx.restore()
      ctx.save();ctx.globalAlpha=close
      ctx.translate(px,py);ctx.rotate(lean);ctx.translate(-px,-py)
      // He breathes.
      if(!still())ctx.translate(0,Math.sin(now/1500)*.5)
      ctx.drawImage(images.painter,0,0,...size)
      ctx.restore()
    }
    const [ix,iy]=k?hand.down:hand.grip
    return (near===0||near===1)&&Math.hypot(spot.x-ix-30,spot.y-iy+52)<1
  }
  // While someone reads, the pictures of the next chapters are worked out.
  function plan(){
    clearTimeout(ahead)
    ahead=setTimeout(()=>{if(painting?.prepare())plan()},400)
  }
  function tick(now){
    running=0
    const step=data.steps[k],whole=length(k),passed=Math.min(64,now-last)
    last=now
    if(playing)time+=passed
    if(playing&&time>=whole&&k<data.steps.length-1)return go(k+1)
    if(playing&&time>=whole){time=whole;playing=false;write()}
    const f=from&&!still()?ease(clamp((now-from.at)/2200,0,1)):1
    if(from&&!studio){
      view=step.view.map((v,i)=>mix(from.view[i],v,f))
    }
    const [mapping,w,h]=fit(map),aim=placeOf(step,w,h)
    if(from?.place&&f<1){
      // The map draws back before it goes far away, so that the way there can be followed.
      const [a,b]=[from.place,aim],far=Math.hypot(a[0]-b[0],a[1]-b[1]),low=Math.min(a[2],b[2],220/(far||.01))
      place=[mix(a[0],b[0],f),mix(a[1],b[1],f),Math.exp(mix(Math.log(a[2]),Math.log(b[2]),f)+Math.min(0,Math.log(low/Math.min(a[2],b[2])))*Math.sin(f*Math.PI))]
    }else place=aim
    if(f===1)from=null
    const share=still()&&!playing?1:clamp((time/whole-.07)/.8,0,1),tip=painting.to(k,still()?1:share)
    const rest=draw(tip,now,f)
    if(w&&h)drawMap(mapping,w,h,place,step,data,images,still()?1:clamp(time/whole*4-.6,0,1))
    ;[...bar.children].forEach((b,i)=>b.firstChild.style.setProperty('--part',i<k?1:i>k?0:time/whole))
    if(playing||from||!(rest&&!tip)&&(!still()||near>0&&near<1))wake()
  }
  q('[data-play]').onclick=()=>play(!playing)
  for(const b of el.querySelectorAll('[data-by]'))b.onclick=()=>go(k+Number(b.dataset.by))
  el.addEventListener('keydown',e=>{
    if(e.key===' '&&!e.target.closest('button')){e.preventDefault();play(!playing)}
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(k+(e.key==='ArrowLeft'?-1:1))}
  })
  ends.push(onLanguage(()=>{if(images){write();wake()}}))
  el.start=async()=>{
    write()
    el.classList.add('loading')
    const own=quad?['room','front','parts']:['work','fresh','room','painter','hand','parts'],shared=['world','europe',...data.maps||[]]
    const all=await Promise.all([...quad?[load('./art/works/'+data.work+'.webp')]:[],...own.map(n=>load('./'+data.folder+n+(n==='parts'?'.png':'.webp'))),...shared.map(n=>load('./art/atelier/'+n+'.webp'))])
    // It may be closed again before all is there.
    if(!el.isConnected)return
    images=Object.fromEntries([...quad?['work']:[],...own,...shared].map((n,i)=>[n,all[i]]))
    // Phones hold a smaller picture.
    painting=createPainting(data,images,Math.min(1320,Math.max(820,Math.round(Math.min(innerWidth,innerHeight)*Math.min(2,devicePixelRatio)*.9))))
    if(quad)studio=createStudio({...data.scene,chalk:data.chalk},images,painting)
    plan()
    el.classList.remove('loading')
    window.addEventListener('resize',wake)
    el.focus({preventScroll:true})
    playing=!still()
    go(0)
  }
  el.stop=()=>{stop();studio?.end();images=painting=studio=null;for(const end of ends)end()}
  // For tests and pictures: one state without waiting.
  el.show=(i,share)=>{stop();k=i;time=length(i)*(share*.8+.07);view=data.steps[i].view;from=null;place=null;write();for(let n=0;n<30;n++){last=performance.now();tick(last)}cancelAnimationFrame(running);running=0}
  return el
}
