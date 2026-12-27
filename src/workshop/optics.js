import {ink,lightColour,num,say} from '../labs/bench.js'

// The bench for light: rays from lamps meet glass, lenses and mirrors and are followed until they leave the table. Lengths in centimetres.
const rad=Math.PI/180,W=160,H=100
/** Refractive index after Cauchy: a + b ÷ λ², λ in micrometres. */
const glasses={water:[1.3240,.00310],crown:[1.5046,.00420],flint:[1.7280,.01342],diamond:[2.3818,.0121]}
const glassNames=[['water',['Water','Wasser']],['crown',['Window glass','Kronglas']],['flint',['Flint glass','Flintglas']],['diamond',['Diamond','Diamant']]]
export const indexOf=(glass,nm)=>glasses[glass][0]+glasses[glass][1]/(nm/1000)**2
const WHITE=Array.from({length:16},(_,i)=>400+i*20)

/** What a ray can meet: straight pieces and rounds, each with the part it belongs to. */
function shapes(p){
  const a=(p.a||0)*rad,cos=Math.cos(a),sin=Math.sin(a),at=(x,y)=>[p.x+x*cos-y*sin,p.y+x*sin+y*cos]
  const across=(h,x=0)=>({p,k:'line',a:at(x,-h/2),b:at(x,h/2)}),loop=(...corners)=>corners.map((q,i)=>({p,k:'line',a:at(...q),b:at(...corners[(i+1)%corners.length]),solid:true}))
  switch(p.t){
    case 'lens':case 'screen':case 'splitter':case 'slits':case 'grating':case 'filter':return [across(p.h)]
    // A mirror can be shifted by millionths of a millimetre.
    case 'mirror':return [across(p.h,p.fine*1e-7)]
    case 'dish':{const r=Math.abs(p.r),m=at(-p.r,0);return [{p,k:'arc',m,r,half:Math.min(p.h/2/r,1.2),face:a+(p.r>0?0:Math.PI)}]}
    case 'stop':return [{p,k:'line',a:at(0,-p.h/2),b:at(0,-p.gap/2)},{p,k:'line',a:at(0,p.gap/2),b:at(0,p.h/2)}]
    case 'prism':{const r=p.s/Math.sqrt(3);return loop([0,-r],[p.s/2,r/2],[-p.s/2,r/2])}
    case 'block':return loop([-p.w/2,-p.h/2],[p.w/2,-p.h/2],[p.w/2,p.h/2],[-p.w/2,p.h/2])
    case 'drop':return [{p,k:'round',m:[p.x,p.y],r:p.r,solid:true}]
  }
  return []
}
/** Follows every ray. Gives the pieces to draw, what reaches each screen and what happened at the first glass. */
export function trace(parts){
  const things=parts.flatMap(shapes),pieces=[],screens=new Map(parts.filter(({t})=>t==='screen').map(p=>[p,[]])),ends=[],notes={}
  let queue=[],sent=0
  parts.forEach((p,source)=>{
    if(p.t!=='lamp'&&p.t!=='candle')return
    const colours=p.light==='white'?WHITE:[p.nm],n=p.n
    for(let i=0;i<n;i++){
      const s=n>1?i/(n-1)-.5:0,a=(p.a||0)*rad+(p.t==='candle'?s*p.fan*rad:0),off=p.t==='lamp'?s*p.w:0,x=p.x-Math.sin(a)*off,y=p.y+Math.cos(a)*off
      for(const nm of colours){sent+=1/colours.length/n;queue.push({x,y,dx:Math.cos(a),dy:Math.sin(a),nm,I:1/colours.length,re:1/Math.sqrt(colours.length),im:0,way:0,id:source+'/'+i+'/'+nm,first:i===(n>>1)&&(nm===580||colours.length===1),steps:0,a0:a,n})}
    }
  })
  let guard=0
  while(queue.length&&guard++<9000){
    const ray=queue.pop();let best=1e9,on=null,at=0
    for(const s of things){
      if(s.k==='line'){
        const ex=s.b[0]-s.a[0],ey=s.b[1]-s.a[1],det=ray.dx*ey-ray.dy*ex
        if(Math.abs(det)<1e-12)continue
        const d=((s.a[0]-ray.x)*ey-(s.a[1]-ray.y)*ex)/det,u=((s.a[0]-ray.x)*ray.dy-(s.a[1]-ray.y)*ray.dx)/det
        if(d>1e-7&&d<best&&u>=0&&u<=1){best=d;on=s;at=u}
      }else{
        const fx=ray.x-s.m[0],fy=ray.y-s.m[1],b=fx*ray.dx+fy*ray.dy,q=b*b-(fx*fx+fy*fy-s.r*s.r)
        if(q<0)continue
        for(const d of [-b-Math.sqrt(q),-b+Math.sqrt(q)]){
          if(d<1e-7||d>=best)continue
          if(s.k==='arc'){const w=Math.atan2(fy+ray.dy*d,fx+ray.dx*d)-s.face;if(Math.abs(Math.atan2(Math.sin(w),Math.cos(w)))>s.half)continue}
          best=d;on=s;break
        }
      }
    }
    const far=on?best:260,x=ray.x+ray.dx*far,y=ray.y+ray.dy*far
    pieces.push([ray.x,ray.y,x,y,ray.nm,ray.I*(ray.show??1)])
    if(!on){ends.push(ray);continue}
    if(ray.steps>40)continue
    const p=on.p,way=ray.way+best
    let nx,ny
    if(on.k==='line'){const ex=on.b[0]-on.a[0],ey=on.b[1]-on.a[1],l=Math.hypot(ex,ey);nx=ey/l;ny=-ex/l}else{nx=(x-on.m[0])/on.r;ny=(y-on.m[1])/on.r}
    const dot=ray.dx*nx+ray.dy*ny,next=(dx,dy,more={})=>queue.push({...ray,x,y,dx,dy,way,steps:ray.steps+1,...more}),bounce=more=>next(ray.dx-2*dot*nx,ray.dy-2*dot*ny,more)
    const dim=k=>({I:ray.I*k,re:ray.re*Math.sqrt(k),im:ray.im*Math.sqrt(k)})
    if(p.t==='screen'){screens.get(p).push({s:(at-.5)*p.h,nm:ray.nm,I:ray.I,re:ray.re,im:ray.im,way,id:ray.id,n:ray.n});ends.push(ray)}
    else if(p.t==='mirror'||p.t==='dish')bounce()
    else if(p.t==='splitter'){next(ray.dx,ray.dy,dim(.5));bounce({I:ray.I/2,re:-ray.im*Math.SQRT1_2,im:ray.re*Math.SQRT1_2})}
    else if(p.t==='filter'){if(Math.abs(ray.nm-p.nm)<=25)next(ray.dx,ray.dy)}
    else if(p.t==='lens'){
      // A thin lens: the slope towards its axis changes by height ÷ focal length.
      const ax=Math.cos(p.a*rad),ay=Math.sin(p.a*rad),side=Math.sign(ray.dx*ax+ray.dy*ay)||1,height=(at-.5)*p.h,slope=(-ray.dx*ay+ray.dy*ax)/Math.abs(ray.dx*ax+ray.dy*ay)-height/p.f,l=Math.hypot(1,slope)
      next((side*ax-slope*ay)/l,(side*ay+slope*ax)/l,{lens:p,bent:true})
    }else if(p.t==='slits'||p.t==='grating'){
      const ax=nx*Math.sign(dot),ay=ny*Math.sign(dot),lx=-ay,ly=ax,sinIn=ray.dx*lx+ray.dy*ly
      const go=(sin,I,extra)=>{if(Math.abs(sin)<1&&I>1e-5){const cos=Math.sqrt(1-sin*sin);next(ax*cos+lx*sin,ay*cos+ly*sin,{I:ray.I*I,re:ray.re*Math.sqrt(I),im:ray.im*Math.sqrt(I),id:ray.id+'/'+sin,bent:true,...extra})}}
      if(p.t==='grating')for(let m=-3;m<=3;m++)go(sinIn+m*p.lines*1e-6*ray.nm,[.4,.2,.07,.03][Math.abs(m)])
      else{
        const N=180,most=Math.min(.6,ray.nm*1e-3/(p.gap*p.d)*1.6),list=[];let sum=0
        for(let i=0;i<=N;i++){const sin=(i/N-.5)*2*most,u=Math.PI*p.gap*p.d*sin/(ray.nm*1e-3),v=Math.PI*p.d*sin/(ray.nm*1e-3),I=(u?(Math.sin(u)/u)**2:1)*(p.open==='two'?Math.cos(v)**2:1);sum+=I;list.push([sin,I])}
        for(const [sin,I] of list)go(sinIn+sin,I/sum,{show:8})
      }
    }else if(on.solid){
      const n=indexOf(p.glass,ray.nm),out=dot>0,n1=out?n:1,n2=out?1:n,cos1=Math.abs(dot),sin2=n1/n2*Math.sqrt(Math.max(0,1-cos1*cos1)),angle=Math.acos(Math.min(1,cos1))/rad
      if(ray.first&&notes.in===undefined)notes.in=angle
      if(sin2>=1){if(ray.first&&!out===false)notes.total=true;bounce();continue}
      if(ray.first&&notes.refracted===undefined)notes.refracted=Math.asin(sin2)/rad
      // How much is thrown back at the surface, after Fresnel, for light of both directions of swing
      const cos2=Math.sqrt(1-sin2*sin2),rs=((n1*cos1-n2*cos2)/(n1*cos1+n2*cos2))**2,rp=((n1*cos2-n2*cos1)/(n1*cos2+n2*cos1))**2,back=(rs+rp)/2,s=out?1:-1,k=n1/n2
      next(k*ray.dx+(cos2-k*cos1)*nx*s,k*ray.dy+(cos2-k*cos1)*ny*s,{...dim(1-back),bent:true})
      if(back*ray.I>.0016&&ray.steps<(p.t==='drop'?4:3))bounce({...dim(back),first:false,side:true,...(p.t==='drop'&&out&&{drop:(ray.drop||0)+1})})
    }
  }
  return {pieces,screens,ends,notes,sent}
}
/** Where the rays that leave an arrangement meet again, or null. */
function meeting(ends){
  const own=ends.filter(ray=>ray.lens&&!ray.side)
  if(own.length<3)return null
  let a=0,b=0,d=0,e=0,f=0
  for(const {x,y,dx,dy} of own){a+=1-dx*dx;b+=-dx*dy;d+=1-dy*dy;e+=(1-dx*dx)*x-dx*dy*y;f+=-dx*dy*x+(1-dy*dy)*y}
  const det=a*d-b*b
  if(Math.abs(det)<1e-4)return null
  const x=(e*d-b*f)/det,y=(a*f-b*e)/det
  const miss=Math.max(...own.map(ray=>Math.abs((x-ray.x)*ray.dy-(y-ray.y)*ray.dx))),ahead=own.every(ray=>(x-ray.x)*ray.dx+(y-ray.y)*ray.dy>0)
  return miss<1.2&&ahead&&Math.hypot(x-own[0].lens.x,y-own[0].lens.y)<200?{x,y,lens:own[0].lens}:null
}
/** Light on a screen. Waves of one ray that arrive at the same place add up as waves. */
function lit(hits,p,sent){
  const together=new Map
  for(const hit of hits){const key=hit.id+'@'+Math.round(hit.s*20),was=together.get(key)||{...hit,re:0,im:0},w=2*Math.PI*((hit.way*1e7/hit.nm)%1);was.re+=hit.re*Math.cos(w)-hit.im*Math.sin(w);was.im+=hit.re*Math.sin(w)+hit.im*Math.cos(w);together.set(key,was)}
  const spots=[...together.values()].map(spot=>({s:spot.s,nm:spot.nm,I:spot.re**2+spot.im**2,n:spot.n})),all=spots.reduce((sum,{I})=>sum+I,0),mid=all?spots.reduce((sum,{s,I})=>sum+s*I,0)/all:NaN
  const strong=spots.filter(({I})=>I>all/spots.length*.05).map(({s})=>s)
  return {spots,mid,wide:strong.length?Math.max(...strong)-Math.min(...strong):NaN,bright:spots.reduce((sum,{I,n})=>sum+I/n,0)/(sent||1)*100}
}
const metal=(c,x,y,w,h)=>{const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#59686d');g.addColorStop(.35,'#c3d0d2');g.addColorStop(1,'#46545a');c.fillStyle=g;c.fillRect(x,y,w,h)}
const pane=(c,info)=>{c.fillStyle='#bfe6f030';c.strokeStyle='#cdeef5';c.fill();c.lineWidth*=1.2;c.stroke()}

const nm={k:'nm',name:['Wavelength','Wellenlänge'],min:400,max:700,step:5,unit:'nm'},height=(max=60)=>({k:'h',name:['Height','Höhe'],min:4,max,step:1,unit:'cm'}),glass={k:'glass',name:['Material','Material'],options:glassNames}
const light={k:'light',name:['Light','Licht'],options:[['white',['White','Weiß']],['one',['One colour','Eine Farbe']]]},one={...nm,when:p=>p.light==='one'}
const tools={
  lamp:{name:['Lamp with straight beam','Lampe mit geradem Strahl'],base:{light:'white',nm:590,w:0,n:1},turn:1,reach:()=>7,props:[light,one,{k:'n',name:['Rays','Strahlen'],min:1,max:15,step:1},{k:'w',name:['Width of the beam','Breite des Bündels'],min:0,max:40,step:.5,unit:'cm',digits:1,when:p=>p.n>1}]},
  candle:{name:['Point of light','Lichtpunkt'],base:{light:'one',nm:590,fan:30,n:9},turn:1,reach:()=>5,props:[light,one,{k:'n',name:['Rays','Strahlen'],min:1,max:25,step:1},{k:'fan',name:['Opening angle','Öffnungswinkel'],min:2,max:120,step:1,unit:'°'}]},
  lens:{name:['Lens','Linse'],base:{f:25,h:24},turn:1,reach:p=>p.h/2,props:[{k:'f',name:['Focal length','Brennweite'],min:-80,max:80,step:1,unit:'cm',show:v=>(v||1)+' cm'},height()]},
  mirror:{name:['Flat mirror','Ebener Spiegel'],base:{h:20,fine:0},turn:.5,reach:p=>p.h/2,props:[height(),{k:'fine',name:['Fine screw','Feinschraube'],min:0,max:1500,step:5,unit:'nm'}]},
  dish:{name:['Curved mirror','Gewölbter Spiegel'],base:{r:80,h:30},turn:.5,reach:p=>p.h/2,props:[{k:'r',name:['Radius of curvature','Krümmungsradius'],min:20,max:200,step:1,unit:'cm'},height()]},
  prism:{name:['Prism','Prisma'],base:{s:24,glass:'flint'},turn:1,reach:p=>p.s*.52,props:[glass,{k:'s',name:['Side','Seite'],min:8,max:50,step:1,unit:'cm'}]},
  block:{name:['Block of glass','Glasblock'],base:{w:40,h:24,glass:'crown'},turn:1,reach:p=>Math.min(p.w,p.h)*.6,props:[glass,{k:'w',name:['Length','Länge'],min:4,max:100,step:1,unit:'cm'},height(60)],icon:{w:32}},
  drop:{name:['Ball or drop','Kugel oder Tropfen'],base:{r:14,glass:'water'},reach:p=>p.r,props:[glass,{k:'r',name:['Radius','Radius'],min:3,max:35,step:1,unit:'cm'}]},
  splitter:{name:['Half-silvered mirror','Halb durchlässiger Spiegel'],base:{h:20},turn:.5,reach:p=>p.h/2,props:[height()]},
  slits:{name:['Two fine slits','Zwei feine Spalte'],base:{h:20,d:20,gap:.2,open:'two'},turn:1,reach:p=>p.h/2,props:[{k:'open',name:['Open','Offen'],options:[['one',['One slit','Ein Spalt']],['two',['Two slits','Zwei Spalte']]]},{k:'d',name:['Distance of the slits','Abstand der Spalte'],min:5,max:60,step:1,unit:'µm'},{k:'gap',name:['Width of a slit, as a share of it','Breite eines Spalts als Anteil davon'],min:.1,max:.5,step:.05,digits:2}]},
  grating:{name:['Grating','Gitter'],base:{h:20,lines:300},turn:1,reach:p=>p.h/2,props:[{k:'lines',name:['Lines in a millimetre','Linien je Millimeter'],min:50,max:1200,step:10}]},
  filter:{name:['Colour filter','Farbfilter'],base:{h:20,nm:640},turn:1,reach:p=>p.h/2,props:[nm]},
  stop:{name:['Screen with a hole','Blende mit Loch'],base:{h:40,gap:2},turn:1,reach:p=>p.h/2,props:[{k:'gap',name:['Hole','Loch'],min:.2,max:30,step:.2,unit:'cm',digits:1},height(80)]},
  screen:{name:['Measuring screen','Messschirm'],base:{h:40},turn:1,reach:p=>p.h/2,props:[height(90)]}
}
function draw(c,p,px,info={}){
  const line=c.lineWidth
  switch(p.t){
    case 'lamp':case 'candle':{
      if(p.t==='lamp'){const h=Math.max(5,p.n>1?p.w+3:5);metal(c,-9,-h/2,8,h);c.fillStyle='#20292c';c.fillRect(-10,-h/2-1,2,h+2)}
      else{c.fillStyle='#ffd16633';c.beginPath();c.arc(0,0,4.5,0,7);c.fill();c.fillStyle='#8a979a';c.fillRect(-1,1,2,7)}
      c.fillStyle=p.light==='white'?'#fffbe9':lightColour(p.nm);c.beginPath();c.arc(p.t==='lamp'?-.6:0,0,1.6,0,7);c.fill();break}
    case 'lens':{const h=p.h/2,b=Math.min(3.4,90/Math.max(20,Math.abs(p.f||1))+1);c.beginPath();if(p.f>=0){c.moveTo(0,-h);c.quadraticCurveTo(b*2,0,0,h);c.quadraticCurveTo(-b*2,0,0,-h)}else{c.moveTo(-b,-h);c.lineTo(b,-h);c.quadraticCurveTo(-b*.6,0,b,h);c.lineTo(-b,h);c.quadraticCurveTo(b*.6,0,-b,-h)}c.closePath();pane(c)
      if(!info.icon){c.fillStyle='#8fa5a8';for(const s of [-1,1]){c.beginPath();c.arc(s*Math.abs(p.f||1),0,.7,0,7);c.fill()}}break}
    case 'mirror':metal(c,.2,-p.h/2,1.8,p.h);c.strokeStyle='#eef6f7';c.lineWidth=line*2;c.beginPath();c.moveTo(0,-p.h/2);c.lineTo(0,p.h/2);c.stroke();break
    case 'dish':{const r=Math.abs(p.r),half=Math.min(p.h/2/r,1.2);c.lineWidth=2;c.strokeStyle='#5d6c71';c.beginPath();c.arc(-p.r+1,0,r,-half,half);c.stroke();c.lineWidth=line*2;c.strokeStyle='#eef6f7';c.beginPath();c.arc(-p.r,0,r,-half,half);c.stroke();break}
    case 'splitter':c.fillStyle='#9fd9ff44';c.fillRect(-.7,-p.h/2,1.4,p.h);c.strokeStyle='#cdeef5';c.setLineDash([line*3,line*3]);c.beginPath();c.moveTo(0,-p.h/2);c.lineTo(0,p.h/2);c.stroke();c.setLineDash([]);break
    case 'filter':c.globalAlpha=.75;c.fillStyle=lightColour(p.nm);c.fillRect(-.8,-p.h/2,1.6,p.h);c.globalAlpha=1;break
    case 'slits':case 'grating':metal(c,-.7,-p.h/2,1.4,p.h);c.fillStyle='#0b1316';if(p.t==='grating')for(let y=-p.h/2+1;y<p.h/2;y+=1.4)c.fillRect(-.8,y,1.6,.6);else for(const y of p.open==='two'?[-1,1]:[0])c.fillRect(-.9,y-.35,1.8,.7);break
    case 'stop':metal(c,-.7,-p.h/2,1.4,(p.h-p.gap)/2);metal(c,-.7,p.gap/2,1.4,(p.h-p.gap)/2);break
    case 'prism':{const r=p.s/Math.sqrt(3);c.beginPath();c.moveTo(0,-r);c.lineTo(p.s/2,r/2);c.lineTo(-p.s/2,r/2);c.closePath();pane(c);break}
    case 'block':c.beginPath();c.rect(-p.w/2,-p.h/2,p.w,p.h);pane(c);break
    case 'drop':c.beginPath();c.arc(0,0,p.r,0,7);pane(c);break
    case 'screen':metal(c,.2,-p.h/2,1.4,p.h);c.fillStyle='#f4f6f2';c.fillRect(-.3,-p.h/2,.6,p.h);break
  }
}
function simulate(state){
  const all=trace(state.parts),shown=[...all.screens].map(([p,hits])=>[p,lit(hits,p,all.sent)]),meet=meeting(all.ends),lamp=state.parts.find(({t})=>t==='lamp')
  const main=all.ends.filter(ray=>!ray.side),middle=main.find(ray=>ray.first&&ray.bent),turned=ray=>{const d=Math.atan2(ray.dy,ray.dx)-ray.a0;return Math.atan2(Math.sin(d),Math.cos(d))/rad}
  const ofColour=nm=>main.filter(ray=>ray.nm===nm&&ray.bent).toSorted((a,b)=>b.I-a.I)[0]
  return {
    step(){},
    paint(c,px,top){
      if(!top)return
      c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.globalCompositeOperation='lighter'
      for(const [x1,y1,x2,y2,nm,I] of all.pieces){
        c.strokeStyle=lightColour(nm)
        const strong=Math.min(1,Math.sqrt(I)*1.25)
        if(all.pieces.length<160){c.globalAlpha=strong*.13;c.lineWidth=7*px;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
        c.globalAlpha=strong;c.lineWidth=1.5*px;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
      }
      c.restore()
      if(meet){c.strokeStyle='#fff';c.lineWidth=1.2*px;c.beginPath();c.arc(meet.x,meet.y,5*px,0,7);c.stroke()}
      // What each screen shows, seen from the front
      shown.forEach(([p,{spots}],i)=>{
        const w=44,h=5,x=W-w-3,y=3+i*(h+4.6),most=Math.max(1e-9,...spots.map(({I,n})=>I/n))
        c.fillStyle='#050a0c';c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.globalCompositeOperation='lighter'
        for(const {s,nm,I,n} of spots){const mid=x+w*(s/p.h+.5),g=c.createLinearGradient(mid-.8,0,mid+.8,0),colour=lightColour(nm);g.addColorStop(0,'#0000');g.addColorStop(.5,colour);g.addColorStop(1,'#0000');c.globalAlpha=Math.min(1,(I/n/most)**.7*(most*n<.02?most*n*50:1));c.fillStyle=g;c.fillRect(mid-.8,y,1.6,h)}
        c.restore();c.globalAlpha=1;c.strokeStyle='#ffffff44';c.lineWidth=px;c.strokeRect(x,y,w,h);c.fillStyle=ink.soft;c.fillText(say('Screen','Schirm')+(shown.length>1?' '+(i+1):''),x,y+h+13*px)
      })
    },
    values(){
      const list=[],add=(id,name,value,unit,digits=1)=>{if(Number.isFinite(value))list.push({id,name,value,unit,digits})},{notes}=all
      add('in',['Angle of incidence α','Einfallswinkel α'],notes.in,'°');add('ref',['Angle in the glass β','Winkel im Glas β'],notes.refracted,'°')
      if(notes.refracted!==undefined){add('sina',['sin α'],Math.sin(notes.in*rad),'',3);add('sinb',['sin β'],Math.sin(notes.refracted*rad),'',3)}
      if(middle)add('turn',['Light is turned by','Licht wird abgelenkt um'],Math.abs(turned(middle)),'°',2)
      const red=ofColour(700),violet=ofColour(400)
      if(red&&violet)add('fan',['Fan from red to violet','Fächer von Rot bis Violett'],Math.abs(turned(red)-turned(violet)),'°',2)
      // Light that was thrown back once inside a drop, seen from the point opposite the Sun
      const back=all.ends.filter(ray=>ray.drop===1&&ray.nm===(lamp?.light==='one'?lamp.nm:580)).toSorted((a,b)=>b.I-a.I)[0]
      if(back)add('bow',['Comes back at an angle of','Kommt zurück im Winkel von'],180-Math.abs(turned(back)),'°')
      if(meet)add('meet',['Rays meet behind the lens at','Strahlen treffen sich hinter der Linse bei'],Math.hypot(meet.x-meet.lens.x,meet.y-meet.lens.y),'cm')
      if(lamp&&lamp.a&&Math.abs(lamp.a)<20&&state.parts.filter(({t})=>t==='lens').length===2){const ray=main.find(ray=>ray.lens&&ray.first);if(ray)add('mag',['Magnification','Vergrößerung'],Math.abs(ray.dy/ray.dx/Math.tan(lamp.a*rad)),'×')}
      shown.forEach(([,{mid,wide,bright}],i)=>{const no=shown.length>1?' '+(i+1):'';add('b'+i,['Brightness on the screen'+no,'Helligkeit auf dem Schirm'+no],bright,'%',0);if(bright>.5){add('m'+i,['Middle of the light'+no,'Mitte des Lichts'+no],mid,'cm');add('w'+i,['Width of the light'+no,'Breite des Lichts'+no],wide,'cm')}})
      return list.map(own=>own.name.length<2?{...own,name:[own.name[0],own.name[0]]}:own)
    },
    told(){
      if(!state.parts.some(({t})=>t==='lamp'||t==='candle'))return say('It is dark. Put a lamp on the table.','Es ist dunkel. Stell eine Lampe auf den Tisch.')
      if(all.notes.total)return say('Inside the glass the light meets the surface so flatly that all of it is thrown back.','Im Glas trifft das Licht so flach auf die Fläche, dass es ganz zurückgeworfen wird.')
      return meet?say('The small circle marks where the rays meet: an image forms there.','Der kleine Kreis zeigt, wo die Strahlen sich treffen: Dort entsteht ein Bild.'):''
    }
  }
}
export default {
  id:'light',world:[W,H],unit:'cm',env:[],tools,draw,simulate,
  ground(c,w,h,px){
    const g=c.createRadialGradient(w*.5,h*.45,10,w*.5,h*.5,w*.62);g.addColorStop(0,'#1a272c');g.addColorStop(1,'#0b1417');c.fillStyle=g;c.fillRect(0,0,w,h)
    // An optical table has a hole for a screw every few centimetres.
    c.fillStyle='#02060866';for(let x=5;x<w;x+=5)for(let y=5;y<h;y+=5){c.beginPath();c.arc(x,y,.42,0,7);c.fill()}
    c.fillStyle='#8fa5a8';c.fillRect(4,h-3,20,.35);c.fillRect(4,h-4,.35,1.4);c.fillRect(23.7,h-4,.35,1.4);c.fillText('20 cm',25.5,h-2.2)
  },
  facts:[{name:['Refractive index for yellow light (589 nm)','Brechzahl für gelbes Licht (589 nm)'],rows:[[['Air','Luft'],'1.0003'],...glassNames.map(([id,name])=>[name,id])].map(([name,v])=>[name,glasses[v]?['en','de'].map(l=>{const s=indexOf(v,589).toFixed(3);return l==='de'?s.replace('.',','):s}):['1.0003','1,0003']])},
    {name:['Wavelengths','Wellenlängen'],rows:[[['Violet','Violett'],'400–440 nm'],[['Blue','Blau'],'440–490 nm'],[['Green','Grün'],'500–560 nm'],[['Yellow','Gelb'],'570–590 nm'],[['Red','Rot'],'620–700 nm']]}],
  presets:[
    {id:'snell',year:'984',who:['Ibn Sahl','Ibn Sahl'],name:['The law of the bent ray','Das Gesetz vom gebrochenen Strahl'],entry:'984 Ibn Sahl finds the law of the bent ray',formula:'\\frac{\\sin α}{\\sin β}=n',
      text:['A ray changes its direction when it enters glass. Which rule does it follow?','Ein Strahl ändert die Richtung, wenn er in Glas eintritt. Welcher Regel folgt er?'],
      tasks:[['Turn the block by the round handle and write down the readings for five or six angles.','Dreh den Block am runden Griff und schreib die Messwerte für fünf oder sechs Winkel auf.'],['Draw sin α against sin β and lay a straight line through the points. Its slope is the refractive index.','Trag sin α gegen sin β auf und lege eine Gerade durch die Punkte. Ihre Steigung ist die Brechzahl.'],['Change the material. Which glass is it, going by the table of reference values?','Wechsle das Material. Welches Glas ist es nach der Tabelle zum Nachschlagen?']],
      parts:[{t:'lamp',x:16,y:46,light:'one',nm:590},{t:'block',x:84,y:50,w:34,h:46,a:-35}],pick:1},
    {id:'rainbow',year:'1307',who:['Al-Farisi','Al-Farisi'],name:['A rainbow in one drop','Ein Regenbogen in einem Tropfen'],entry:'1307 Al-Farisi explains the rainbow',
      text:['Al-Farisi let light fall on a glass ball filled with water, a drop large enough to look into. The light goes in, is thrown back at the far side and comes out in colours.','Al-Farisi ließ Licht auf eine mit Wasser gefüllte Glaskugel fallen, einen Tropfen, groß genug zum Hineinsehen. Das Licht tritt ein, wird hinten zurückgeworfen und kommt farbig heraus.'],
      tasks:[['Move the lamp up and down. At which height is the returning light turned the farthest from the drop?','Verschieb die Lampe auf und ab. Bei welcher Höhe tritt das zurückkehrende Licht am weitesten zur Seite aus?'],['The rainbow stands about 42 degrees around the point opposite the Sun. Compare that with the flattest way back here.','Der Regenbogen steht rund 42 Grad um den Punkt gegenüber der Sonne. Vergleiche das mit dem steilsten Rückweg hier.'],['Make the drop of diamond. How does the light behave now?','Mach den Tropfen aus Diamant. Wie verhält sich das Licht jetzt?']],
      parts:[{t:'lamp',x:20,y:26.6,light:'white'},{t:'drop',x:104,y:46,r:23}],pick:0},
    {id:'galilei',year:'1609',who:['Galileo','Galilei'],name:['Galileo’s telescope','Galileis Fernrohr'],entry:'1610 Galileo’s Starry Messenger',formula:'V=\\frac{f_1}{f_2}',
      text:['A long lens in front, a hollow one at the eye. Light from a star arrives as a parallel beam and leaves as one, but steeper. That is what makes things look larger.','Vorn eine lange Linse, am Auge eine hohle. Das Licht eines Sterns kommt als paralleles Bündel an und verlässt das Rohr als solches, aber steiler. Darum wirkt alles größer.'],
      tasks:[['Read the magnification. Change the second lens to −10 cm and move it until the beam is parallel again.','Lies die Vergrößerung ab. Stell die zweite Linse auf −10 cm und verschieb sie, bis das Bündel wieder parallel ist.'],['The two lenses must stand as far apart as both focal lengths together, the hollow one counted as negative.','Die Linsen müssen so weit voneinander stehen, wie beide Brennweiten zusammen ergeben, die hohle negativ gezählt.']],
      parts:[{t:'lamp',x:14,y:48,a:2,n:7,w:14,light:'one',nm:560},{t:'lens',x:44,y:50,f:76,h:26},{t:'lens',x:101,y:50,f:-19,h:14}],pick:2},
    {id:'kepler',year:'1611',who:['Kepler','Kepler'],name:['Kepler’s telescope','Keplers Fernrohr'],formula:'V=\\frac{f_1}{f_2}',
      text:['Kepler proposed two bulging lenses. The image stands on its head, but the field of view is wider, and a cross of threads can be put where the rays meet.','Kepler schlug zwei Sammellinsen vor. Das Bild steht auf dem Kopf, doch das Gesichtsfeld ist weiter, und wo die Strahlen sich treffen, lässt sich ein Fadenkreuz einsetzen.'],
      tasks:[['Compare the tilt of the beam before and behind. Why does the image stand on its head?','Vergleiche die Neigung des Bündels davor und dahinter. Warum steht das Bild auf dem Kopf?'],['Build a telescope that enlarges eight times.','Bau ein Fernrohr, das achtfach vergrößert.']],
      parts:[{t:'lamp',x:14,y:48,a:2,n:7,w:14,light:'one',nm:560},{t:'lens',x:40,y:50,f:70,h:26},{t:'lens',x:125,y:50,f:15,h:18}],pick:2},
    {id:'crucis',year:'1666',who:['Newton','Newton'],name:['Newton’s decisive experiment','Newtons entscheidender Versuch'],entry:'1704 Newton’s Opticks',
      text:['Does the prism colour the light, or are the colours in it already? Newton let a single colour through a hole and sent it through a second prism.','Färbt das Prisma das Licht, oder stecken die Farben schon darin? Newton ließ eine einzelne Farbe durch ein Loch und schickte sie durch ein zweites Prisma.'],
      tasks:[['Move the screen with the hole up and down. The second prism bends each colour but never makes new ones.','Verschieb die Blende auf und ab. Das zweite Prisma lenkt jede Farbe ab, macht aber nie neue.'],['Take the screen with the hole away. The second prism makes all colours run side by side again.','Nimm die Blende weg. Das zweite Prisma lässt alle Farben wieder nebeneinander laufen.'],['Put a lens in their way and make white of them.','Stell eine Linse in den Weg und mach Weiß daraus.']],
      parts:[{t:'lamp',x:16.6,y:60.4,a:-32,light:'white'},{t:'prism',x:48,y:48,s:24,glass:'flint'},{t:'stop',x:92,y:68,h:46,gap:1.4},{t:'prism',x:110,y:72.2,s:24,glass:'flint',a:180},{t:'screen',x:150,y:54,h:44}],pick:2},
    {id:'newton',year:'1668',who:['Newton','Newton'],name:['A telescope with a mirror','Ein Fernrohr mit Spiegel'],entry:'1668 Reflecting telescope',
      text:['Lenses make coloured edges, mirrors do not. Newton gathered the light with a hollow mirror and sent it out at the side with a small flat one.','Linsen machen farbige Ränder, Spiegel nicht. Newton sammelte das Licht mit einem Hohlspiegel und lenkte es mit einem kleinen ebenen zur Seite hinaus.'],
      tasks:[['Change the curvature of the large mirror. The rays meet at half its radius.','Ändere die Krümmung des großen Spiegels. Die Strahlen treffen sich beim halben Radius.'],['Replace the mirror by a prism and a lens. What happens to white light?','Ersetze den Spiegel durch Prisma und Linse. Was geschieht mit weißem Licht?']],
      parts:[{t:'lamp',x:12,y:50,n:8,w:32,light:'white'},{t:'dish',x:142,y:50,r:170,h:40},{t:'mirror',x:76,y:50,h:10,a:135},{t:'lens',x:76,y:22,f:9,h:14,a:90}],pick:1},
    {id:'image',year:'1611',who:['Kepler','Kepler'],name:['How a lens makes an image','Wie eine Linse ein Bild macht'],formula:'\\frac{1}{f}=\\frac{1}{g}+\\frac{1}{b}',
      text:['Rays from one point of an object meet in one point again. Where, depends on the lens and on the distance.','Strahlen von einem Punkt eines Gegenstands treffen sich wieder in einem Punkt. Wo, hängt von der Linse und vom Abstand ab.'],
      tasks:[['Move the point of light and write down five places. How does the image move?','Verschieb den Lichtpunkt und schreib fünf Orte auf. Wie wandert das Bild?'],['Bring the light closer than the focal length. Why is there no image any more?','Bring das Licht näher als die Brennweite. Warum gibt es kein Bild mehr?']],
      parts:[{t:'candle',x:20,y:50,n:11,fan:26},{t:'lens',x:74,y:50,f:28,h:34}],pick:0},
    {id:'young',year:'1801',who:['Young','Young'],name:['Two slits','Zwei Spalte'],entry:'1801 Young shows that light is a wave',formula:'s=\\frac{λL}{d}',
      text:['Behind two fine slits light plus light makes stripes, bright and dark. Only waves can do that.','Hinter zwei feinen Spalten ergibt Licht und Licht Streifen, hell und dunkel. Das können nur Wellen.'],
      tasks:[['Measure the stripes for red and for violet light. Which wave is longer?','Miss die Streifen für rotes und für violettes Licht. Welche Welle ist länger?'],['Close one slit. What is left?','Schließ einen Spalt. Was bleibt?']],
      parts:[{t:'lamp',x:14,y:50,light:'one',nm:620},{t:'slits',x:40,y:50,d:14},{t:'screen',x:148,y:50,h:36}],pick:1},
    {id:'grating',year:'1821',who:['Fraunhofer','Fraunhofer'],name:['Light through a grating','Licht durch ein Gitter'],entry:'1814 Fraunhofer finds dark lines in sunlight',formula:'\\sin α=\\frac{mλ}{d}',
      text:['Fraunhofer wound fine wires and later scratched lines into glass. A grating spreads colours by their wavelength, so that it can be measured.','Fraunhofer spannte feine Drähte und ritzte später Linien in Glas. Ein Gitter fächert Farben nach ihrer Wellenlänge auf, und so lässt sie sich messen.'],
      tasks:[['Compare with a prism: which colour is turned most here?','Vergleiche mit einem Prisma: Welche Farbe wird hier am stärksten abgelenkt?'],['Double the number of lines. What happens to the angles?','Verdopple die Zahl der Linien. Was geschieht mit den Winkeln?']],
      parts:[{t:'lamp',x:14,y:50,light:'white'},{t:'grating',x:52,y:50,lines:400},{t:'screen',x:140,y:50,h:90}],pick:1},
    {id:'michelson',year:'1887',who:['Michelson and Morley','Michelson und Morley'],name:['Michelson’s interferometer','Michelsons Interferometer'],entry:'1887 The experiment that found nothing',
      text:['A half-silvered mirror splits a ray. Both halves run to a mirror and back and meet again. If one way is longer by half a wave, they put each other out.','Ein halb durchlässiger Spiegel teilt einen Strahl. Beide Hälften laufen zu einem Spiegel und zurück und treffen sich wieder. Ist ein Weg um eine halbe Welle länger, löschen sie sich aus.'],
      tasks:[['Turn the fine screw of the right mirror and watch the brightness. Write it down every 50 nanometres.','Dreh die Feinschraube des rechten Spiegels und beobachte die Helligkeit. Schreib sie alle 50 Nanometer auf.'],['From one maximum to the next the mirror moves by half a wavelength. Which light is it?','Von einem Maximum zum nächsten rückt der Spiegel um eine halbe Wellenlänge. Welches Licht ist es?']],
      parts:[{t:'lamp',x:20,y:50,light:'one',nm:630},{t:'splitter',x:74,y:50,h:22,a:45},{t:'mirror',x:138,y:50,h:18},{t:'mirror',x:74,y:12,h:18,a:-90},{t:'screen',x:74,y:88,h:18,a:90}],pick:2}
  ]
}
