import {box,drum,gable,put,back,side,ASHLAR,PLAIN,SHINGLES} from './cityModel.js'

// The dwelling houses of Paris before the Revolution, for src/cityView.js. scripts/cityhouses.py says of each house what kind it
// is, on which side its street lies, and whether it stands at a corner. Their form follows what was usual for its kind:
//   0 a house of the Place Dauphine, of brick with stone corners
//   1 a narrow house of the Middle Ages, its gable to the street      2 a house of plastered timber or rubble, eaves to the street
//   3 a house of dressed stone with arches at street level, a balcony and a broken roof
//   4 the mansion of a nobleman between court and garden              5 the low wing with the gate before its court
//   6 a wing or workshop in the yard, its roof in one slope           7 a low house of the suburbs
// Walls between neighbours have no windows, and the chimneys stand on them.
export const PLASTER=28,MASONRY=29,FRAMED=32
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex)
const plaster=list('#e4dac3 #d9ccb0 #cfc1a3 #e9e1cf #d3c6ae #dcd1ba #c8b797 #e0d2b3'),stone=list('#dccfae #d3c49f #e2d7ba #cdbd98'),chalk=list('#ebe4d3 #e2d8c1 #ddd0b4')
const tiles=list('#8a5d48 #7b523f #966851 #84604e #6f4c3c #8f6a55 #9b6b50'),slate=list('#66707a #727b84 #5d666f #6a7178')
const trim=hex('#d9cdb0'),stack=hex('#cdbd9f'),pots=hex('#9c5e45'),iron=hex('#2f2d2b'),dark=hex('#4d3d30'),bricks=list('#a5644b #9d5d46'),woods=list('#5a4232 #6b4a35 #4a5148 #5b5f63 #6e3f30')
const pick=(list,v)=>list[Math.floor(v*97)%list.length]
const nowhere={quad(){},tri(){},round(){}}

// The four walls of a body, q0 to q1 up from the ground y. front: the pattern of the street side, or nothing for a plain wall.
function body(m,f,l,w,low,y,h,ink,kind,storey,bay,seed,front,ends,near){
  const p=(a,b,q)=>put(f,a*l/2,b*w/2,q),rows=h/storey,from=(low-y)/storey
  const face=(a,b,c,d,long,open,up)=>{
    const n=Math.max(1,Math.round(long/bay)),left=Math.floor(seed*50)*7
    // Windows to the yard count their storeys from ten on, so that they get no shops.
    if(open)m.quad(p(a,b,low),p(c,d,low),p(c,d,y+h),p(a,b,y+h),ink,kind,n,rows+up,from+up,left)
    else m.quad(p(a,b,low),p(c,d,low),p(c,d,y+h),p(a,b,y+h),ink,PLAIN)
  }
  face(-1,1,1,1,l,true,front?0:10);face(1,-1,-1,-1,l,true,10);face(1,1,1,-1,w,ends,front?0:10);face(-1,-1,-1,1,w,ends&&!near,front?0:10)
}
// A broken roof: steep below, nearly flat above.
export function broken(m,f,l,w,y,low,high,ink,wall,over){
  const p=(a,b,q)=>put(f,a*l/2,b,q),e=w/2+over,i=w/2-low*.36,s=Math.hypot(low,e-i),t=Math.hypot(high,i)
  for(const r of [1,-1]){
    m.quad(p(-r,r*e,y),p(r,r*e,y),p(r,r*i,y+low),p(-r,r*i,y+low),ink,SHINGLES,l,s)
    m.quad(p(-r,r*i,y+low),p(r,r*i,y+low),p(r,0,y+low+high),p(-r,0,y+low+high),ink,SHINGLES,l,t)
    m.quad(p(r,r*e,y),p(r,-r*e,y),p(r,-r*i,y+low),p(r,r*i,y+low),wall);m.tri(p(r,r*i,y+low),p(r,-r*i,y+low),p(r,0,y+low+high),wall)
  }
}
// A window in the roof with a small gable, standing on the wall of the street.
export function lucarne(m,f,a,b,y,deep,wide,tall,ink,roof){
  const p=(u,v,q)=>put(f,a+u*wide/2,b-v,q)
  m.quad(p(-1,0,y),p(1,0,y),p(1,0,y+tall),p(-1,0,y+tall),ink);m.quad(p(-.62,-.04,y+.25),p(.62,-.04,y+.25),p(.62,-.04,y+tall-.2),p(-.62,-.04,y+tall-.2),dark)
  m.quad(p(1,0,y),p(1,deep,y),p(1,deep,y+tall),p(1,0,y+tall),roof);m.quad(p(-1,deep,y),p(-1,0,y),p(-1,0,y+tall),p(-1,deep,y+tall),roof)
  const t=y+tall,r=wide*.42;m.quad(p(1.2,-.15,t),p(1.2,deep+.8,t),p(0,deep+.8,t+r),p(0,-.15,t+r),roof);m.quad(p(-1.2,deep+.8,t),p(-1.2,-.15,t),p(0,-.15,t+r),p(0,deep+.8,t+r),roof)
  m.tri(p(-1.1,-.05,t),p(1.1,-.05,t),p(0,-.05,t+r),ink)
}
// A flat stack of flues on the wall between two houses.
export function chimney(m,f,a,b,long,y0,y1,near){
  box(m,f,a-.32,a+.32,b-long/2,b+long/2,y0,y1,stack)
  if(near<2)return
  box(m,f,a-.42,a+.42,b-long/2-.1,b+long/2+.1,y1-.35,y1-.12,trim)
  const n=Math.max(2,Math.round(long/.6));for(let i=0;i<n;i++){const [x,,z]=put(f,a,b+((i+.5)/n-.5)*long*.86,0);drum(m,x,z,.13,.1,y1,y1+.55,pots,4)}
}

/** Draws a house. near: 0 for the distance, 1 for phones, 2 for everything; edges: a list for the parts only seen from close up; mark: one colour for all. */
export function parisHouse(m,house,ground,style,near=2,edges,mark){
  if(edges)m=nowhere
  const {x,z,ux,uz,l,w,h,tint,shape,kind=2,street=1,corner,rise:known}=house,whole={x,z,ux,uz,l,w},f=street<0?back(whole):whole
  const at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)})
  const y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1,top=y+h,luck=tint*13%1
  // Windows are tall in houses of stone, low in the old ones.
  const floors=n=>h/Math.max(1,Math.round(h/n))
  if(kind===6){
    const ink=mark||pick(plaster,tint),roof=mark||(shape>.85?pick(slate,luck):pick(tiles,luck)),long=l>=w,g=long?whole:side(whole),d=g.w/2,a=g.l/2,over=near?.25:0
    if(edges)return
    if(g.w<6.5){
      // One slope, down to the yard.
      const s=shape<.42?1:-1,up=Math.min(3.2,g.w*.55),c=s>0?g:back(g),p=(u,v,q)=>put(c,u*a,v*d,q)
      m.quad(p(-1,1,low),p(1,1,low),p(1,1,top),p(-1,1,top),ink,PLASTER,Math.max(1,Math.round(g.l/3)),h/floors(2.9)+10,(low-y)/floors(2.9)+10,Math.floor(tint*50)*7)
      m.quad(p(1,-1,low),p(-1,-1,low),p(-1,-1,top+up),p(1,-1,top+up),ink)
      for(const r of [1,-1]){m.quad(p(r,r,low),p(r,-r,low),p(r,-r,top+(r>0?up:0)),p(r,r,top+(r>0?0:up)),ink)}
      m.quad(put(c,-a,d+over,top),put(c,a,d+over,top),p(1,-1,top+up),p(-1,-1,top+up),roof,SHINGLES,g.l,Math.hypot(up,g.w))
    }else{
      body(m,g,g.l,g.w,low,y,h,ink,PLASTER,floors(2.9),3,tint,false,false,near)
      gable(m,g,-a,a,-d-over,d+over,top,g.w*.36,roof,ink,SHINGLES)
    }
    if(near>1&&shape>.6)chimney(m,g,(shape>.8?1:-1)*(a-.5),0,1,top,top+g.w*.36+1.3,1)
    return
  }
  if(kind===3||kind===4||kind===5){
    const ink=mark||pick(stone,tint),roof=mark||(kind===3&&shape>.75?pick(tiles,luck):pick(slate,luck)),storey=floors(kind===3?3.5:4.3),over=near?.35:0
    const steep=kind===5?0:Math.min(3.1,w*.3),flat=Math.min(2.4,w*.17),rise=known||w*.42
    if(edges){
      m=edges;box(m,f,-l/2-.05,l/2+.05,-w/2-.4,w/2+.4,top-.45,top+.02,trim);box(m,f,-l/2,l/2,w/2,w/2+.12,y+storey-.12,y+storey+.12,trim,null);box(m,f,-l/2,l/2,w/2,w/2+.1,low,y+.6,trim,null)
      for(const s of [-1,1])box(m,f,s*(l/2-.35)-.35,s*(l/2-.35)+.35,w/2,w/2+.09,y+storey,top-.4,trim,null,ASHLAR,1,.5)
      if(kind===3&&h>10){
        // A balcony of wrought iron on stone brackets along the first floor above the shops.
        const a=luck<.5?l*.44:Math.min(2.2,l*.3),q=y+storey+.1
        box(m,f,-a,a,w/2,w/2+.85,q,q+.16,trim);for(let i=0,n=Math.max(2,Math.round(a/1.2));i<n;i++){const c=((i+.5)/n*2-1)*a;box(m,f,c-.12,c+.12,w/2,w/2+.6,q-.55,q,trim)}
        rail(m,f,-a,a,w/2+.8,q+.16)
      }
      if(kind===5){const q=Math.min(h-.8,5.2);for(const s of [-1,1])box(m,f,s*2.1-.35,s*2.1+.35,w/2,w/2+.35,low,y+q,trim);box(m,f,-2.8,2.8,w/2,w/2+.5,y+q,y+q+.5,trim);const p=(a,q)=>put(f,a,w/2+.45,q);m.tri(p(-2.8,y+q+.5),p(2.8,y+q+.5),p(0,y+q+1.6),trim)}
      return
    }
    body(m,f,l,w,low,y,h,ink,MASONRY,storey,kind===3?2.7:3.1,tint,true,corner||kind===4,near)
    if(kind===4){
      // Roofs of mansions slope on all sides.
      const i=steep*.36,p=(a,b,q)=>put(f,a,b,q),a=l/2+over,b=w/2+over,ring=[[-1,1],[1,1],[1,-1],[-1,-1]],c=w/2-i,e=Math.max(.2,l/2-i-c*.8)
      ring.forEach(([u,v],k)=>{const [r,s]=ring[(k+1)%4],long=k%2?w:l;m.quad(p(u*a,v*b,top),p(r*a,s*b,top),p(r*(l/2-i),s*c,top+steep),p(u*(l/2-i),v*c,top+steep),roof,SHINGLES,long,steep*1.06);const peak=[p(r*e,0,top+steep+flat),p(u*e,0,top+steep+flat)];k%2?m.tri(p(u*(l/2-i),v*c,top+steep),p(r*(l/2-i),s*c,top+steep),peak[0],roof,SHINGLES,[0,0],[long,0],[long/2,c]):m.quad(p(u*(l/2-i),v*c,top+steep),p(r*(l/2-i),s*c,top+steep),...peak,roof,SHINGLES,long,c)})
    }else if(steep)broken(m,f,l,w,top,steep,flat,roof,ink,over)
    else gable(m,f,-l/2,l/2,-w/2-over,w/2+over,top,Math.min(3,rise),roof,ink,SHINGLES)
    if(!near)return
    if(kind===5){const p=(a,q)=>put(f,a,w/2+.06,q),q=Math.min(h-.8,5.2);m.quad(p(-1.75,low),p(1.75,low),p(1.75,y+q),p(-1.75,y+q),pick(woods,luck));return}
    const n=Math.max(1,Math.round(l/(kind===4?4.4:3.6)))
    if(near>1)for(const s of kind===4?[1,-1]:[1])for(let i=0;i<n;i++)lucarne(m,s>0?f:back(f),((i+.5)/n-.5)*(l-(kind===4?2:0)),w/2-.12,top+.1,.9,1.35,2,ink,roof)
    for(const s of luck<.4?[-1]:[-1,1])chimney(m,f,s*(l/2-(kind===4?2.4:.34)),-w*.12,Math.min(3,w*.3),top,top+steep+flat+1.4,near)
    return
  }
  const low_=kind===7,brick=!kind,ink=mark||pick(brick?bricks:low_?chalk:plaster,tint),roof=mark||(brick||!low_&&shape>.86?pick(slate,luck):pick(tiles,luck)),storey=floors(low_?2.8:3.05),over=near?.38:0
  if(kind===1){
    // The ridge runs away from the street.
    const g=side(f),rise=Math.min(7.5,l*.88),half=l/2,p=(a,b,q)=>put(f,a,b,q)
    if(edges){
      m=edges;for(const s of [-1,1]){const v=[p(s*(half+.05),w/2+.32,top-.3),p(0,w/2+.32,top+rise-.05),p(0,w/2+.32,top+rise+.22),p(s*(half+.3),w/2+.32,top-.05)];m.quad(...(s>0?v:v.reverse()),pick(woods,luck))}
      box(m,f,-half,half,w/2,w/2+.14,y+storey-.14,y+storey+.14,pick(woods,luck),null);sign(m,f,l,w,y+storey*.95,tint);return
    }
    body(m,f,l,w,low,y,h,ink,PLASTER,storey,2.4,tint,true,corner,near)
    gable(m,g,-w/2-over,w/2+over,-half-(near?.15:0),half+(near?.15:0),top,rise,roof,ink,SHINGLES)
    if(near){const q=top+rise*.16;for(const [a,b,c] of rise>5?[[-.7,.7,0],[-.4,.4,rise*.38]]:[[-.5,.5,0]]){const v=w/2+over+.04;m.quad(p(a,v,q+c),p(b,v,q+c),p(b,v,q+c+1.35),p(a,v,q+c+1.35),dark)}chimney(m,f,(tint<.5?-1:1)*(half-.36),-w*.15,Math.min(2.2,w*.22),top,top+rise+.8,near)}
    return
  }
  const rise=known||(low_?w*.4:Math.min(7,w*.56))
  if(edges){
    m=edges;box(m,f,-l/2-.02,l/2+.02,-w/2-.3,w/2+.3,top-.32,top,trim);if(low_)return
    if(brick)for(const s of [-1,1])for(let i=0,n=Math.round(h/.9);i<n;i++){const q=s*(l/2-(i%2?.3:.45)),b=i%2?.3:.45;box(m,f,q-b,q+b,-w/2-.06,w/2+.06,y+i*h/n,y+(i+.94)*h/n,trim,null)}
    box(m,f,-l/2,l/2,w/2,w/2+.09,y+storey-.1,y+storey+.12,luck<.5?pick(woods,luck):trim,null);if(shape>.3)box(m,f,-l/2,l/2,w/2,w/2+.06,y+storey*2-.08,y+storey*2+.08,trim,null)
    sign(m,f,l,w,y+storey*.95,tint);return
  }
  body(m,f,l,w,low,y,h,ink,PLASTER,storey,low_?3:2.5,tint,true,corner||low_,near)
  gable(m,f,-l/2,l/2,-w/2-over,w/2+over,top,rise,roof,ink,SHINGLES)
  if(!near)return
  const n=low_?(shape<.3?1:0):Math.max(1,Math.round(l/4.2))
  if(near>1)for(let i=0;i<n;i++)lucarne(m,f,((i+.5)/n-.5)*l,w/2-.05,top-(shape<.35?.5:0),1.5,1.25,1.7,ink,roof)
  for(const s of low_||luck<.45?[tint<.5?-1:1]:[-1,1])chimney(m,f,s*(l/2-.34),-w*.1,Math.min(2.6,w*.24),top+rise*.4,top+rise+1.3,near)
}
function rail(m,f,a0,a1,b,y){
  box(m,f,a0,a1,b-.02,b+.03,y+.82,y+.9,iron)
  for(let i=0,n=Math.round((a1-a0)/.3);i<=n;i++){const a=a0+(a1-a0)*i/n;m.quad(put(f,a-.025,b,y),put(f,a+.025,b,y),put(f,a+.025,b,y+.84),put(f,a-.025,b,y+.84),iron)}
}
// The sign of a shop hangs from an iron arm over the street.
function sign(m,f,l,w,y,tint){
  if(tint*29%1>.24)return
  const a=(tint*7%1-.5)*l*.6;box(m,f,a-.03,a+.03,w/2,w/2+1.25,y+.55,y+.61,iron);box(m,f,a-.05,a+.05,w/2+.35,w/2+1.15,y-.35,y+.5,pick(woods,tint*3%1))
}

/** The fronts as the graphics card draws them: a part of the pattern in src/cityView.js, with its names. */
export const fronts=`else if(kind==28||kind==29||kind==32){
          // 28: plaster, windows with small panes, shops of wood. 29: dressed stone, arches at street level, windows in frames.
          // 32: plaster with frames of pale stone, a stone storey with arches at the street, for Lisbon.
          bool plain_=kind==32,cut_=kind==29||plain_;
          float luck=chance(cell),own=chance(vec2(floor(p.x/7.),3.)),level_=cell.y,shop=step(level_,.5)*up,high=min(.84,cut_?.86:.8)-.025*min(level_,6.);
          float half_=cut_?.2:.19,low=cut_?.13:.2;
          vec3 pale=plain_?vec3(.74,.70,.60):cut_?paint*1.1:vec3(.74,.68,.55),wall_=paint*(cut_?1.:.94+.1*grain(p*vec2(1.7,2.3)));if(plain_)wall_=mix(wall_,pale*.93,shop);
          // Joints between the stones.
          if(cut_&&!(plain_&&shop<.5)){vec2 s=vec2(p.x*3.4,p.y*7.);s.x+=.5*step(.5,fract(floor(s.y)*.5));float close_=clamp(1.5-3.*max(wide.x*3.4,wide.y*7.),0.,1.);wall_*=(1.-.13*close_*max(step(.93,fract(s.x)),step(.9,fract(s.y))))*(.95+.09*chance(floor(s))*close_);}
          // The head of a window is a flat arch in stone and straight in plaster.
          float bow=cut_?.045*(1.-c.x*c.x/(half_*half_)):0.,frame_=WITHIN(c.x,half_+.045)*BAND(c.y,low-.035,high+bow+.05),hole=WITHIN(c.x,half_)*BAND(c.y,low,high+bow);
          vec2 s=c+lean*.2;
          float pane=clamp(1.7-22.*max(wide.x,wide.y),0.,1.);
          float bar=max(step(abs(s.x),.017),max(step(.86,fract((s.x+half_)/half_*2.)),step(.86,fract((s.y-low)/(high-low)*5.))));
          vec3 glass=mix(vec3(.055,.062,.066),mix(vec3(.03,.038,.045),vec3(.15,.19,.21),step(.62,chance(floor(vec2(s.x/half_*2.,s.y*7.))+cell*9.))*.6),pane);
          vec3 near_=mix(wall_,pale,frame_*(plain_?.95:cut_?.75:.5));
          near_=mix(near_,mix(wall_*(s.y<low?.95:s.x<0.?.78:.42),mix(glass,vec3(.42,.39,.33),mix(.16,bar,pane)),step(abs(s.x),half_)*step(low,s.y)*step(s.y,high+bow)),hole);
          near_=mix(near_,near_*.5,hole*BAND(c.y,high+bow-.05,high+bow+.02));
          // A rail of iron or wood before the window.
          near_=mix(near_,cut_?vec3(.03,.028,.026):vec3(.16,.1,.06),WITHIN(c.x,half_+.01)*max(BAND(c.y,low+.2,low+.225),BAND(c.y,low,low+.21)*step(.72,fract(c.x*26.))*pane)*step(.5,level_));
          if(!cut_){
            // Shutters on some houses, on all their windows.
            vec3 wood=own<.55?vec3(.3,.25,.18):own<.75?vec3(.14,.17,.14):vec3(.2,.11,.07);
            near_=mix(near_,wood*(1.3-.35*step(.5,fract(c.y*20.))),WITHIN(abs(c.x)-half_-.07,.062)*BAND(c.y,low,high)*step(own,.42)*step(.12,luck)*step(.5,level_));
          }
          // At street level: shops with a counter below a beam, or arches of stone, and here and there a door.
          bool door=luck<.3;
          vec3 timber=own<.3?vec3(.16,.09,.05):own<.55?vec3(.09,.13,.1):own<.8?vec3(.2,.07,.045):vec3(.1,.12,.15);
          float arch_=arch(vec2(c.x,c.y*tall),door?.24:.36,(door?.24:.36)*.9+tall*.28),mouth=cut_?(1.-smoothstep(-edge,edge,arch_)):WITHIN(c.x,door?.2:.41)*BAND(c.y,-1.,.7);
          vec3 inner=door?timber*(1.1-.3*step(.9,fract(c.x*9.))):c.y<.24?timber*1.5*(1.-.25*step(.9,fract(c.x*7.))):mix(vec3(.035,.026,.02),vec3(.2,.17,.12),step(.88,fract(c.x*8.+.5))*.6);
          vec3 street_=mix(wall_,pale,cut_?(1.-smoothstep(-edge,edge,arch_-.05))*.6:0.);
          street_=mix(street_,inner*(1.-.5*BAND(c.y,.6,.72)),mouth);
          if(!cut_)street_=mix(street_,timber*1.8,WITHIN(c.x,.5)*BAND(c.y,.7,.83)*step(luck,.86));
          near_=mix(near_,street_,shop);
          // Bands between the storeys, soot and rain below the sills.
          near_*=(1.+.08*BAND(c.y,.95,1.1)-.16*BAND(c.y,.92,.95)*up)*base_*(1.-.1*WITHIN(c.x,half_)*BAND(c.y,-.1,low)*(1.-shop));
          paint=mix(paint*(cut_?.86:.84),near_,far);
          GLOW(max(hole*(1.-.75*bar*pane)*(1.-shop),door?0.:mouth*shop*step(.55,luck)*step(.24,c.y)*.8),1.);
          WASH(p.y);
        }`
