// Pit 1 beside the tomb of the First Emperor of China as it can be seen today: eleven corridors between walls of rammed earth, the figures set up again in bare
// clay, a hall of steel above them. They look along x, to the east. The pit as it was around 210 BCE is terracotta210.js.
import {clay,kit,luck,pole} from './homes.js'
import {distant,soldier,steed} from './army.js'

const {sin,cos,PI,abs,round,max,min,exp,sqrt}=Math
const TOP=4.6,PITCH=5,HALF=1.6,SIDE=26.6,EAST=5.2,WEST=-27,RUN=14.4,sun=[.36,.82,.44]
export const about={id:'terracotta',eye:1.56,pace:1.7,exposure:1.12,walk:{cell:.12,box:[-7.6,19,-12,12],low:-.5,high:7,figure:{tall:1.68,step:.46,body:.19}}}
const earth=clay('#a48f72'),dry=clay('#b39f82'),steel=[.5,.56,.6]

export function build(){
  const k=kit({grid:.5}),next=luck(33),pick=l=>l[next()*l.length|0],day={ambient:[.15,.145,.14],sky:[.86,.89,.92],sun:{to:sun,power:[1.5,1.38,1.16]},open:true}
  k.zone('pit',{...day,sees:['deep','side','top','far'],near:['top','deep'],cube:.11,bounce:.6})
  k.zone('deep',{...day,sees:['pit','side','top','far'],near:['top','pit'],cube:.12,bounce:.6})
  k.zone('side',{...day,sees:['pit','deep','top','far'],cube:.22,bounce:.6})
  k.zone('top',{...day,sees:['pit','deep','side','far'],cube:.25,bounce:.4})
  k.zone('far',{...day,ambient:[.34,.35,.36],sees:['pit','deep','side','top'],cube:1.5})
  const zoneOf=z=>k.zone(abs(z)<7.4?'deep':'side')

  // --- Earth: the walls between the corridors. Their tops still show the print of the logs that lay side by side on them. ---
  const rough=(x,y,z)=>.5*sin(x*2.1+z*1.3+y*3)+.3*sin(x*5.3-z*4.1+y*7)+.2*sin(x*11.7+y*9.1+z*8)
  const layers=(x,y,z)=>{const t=.86+.1*sin(round(y/.085)*5.7)+.07*rough(x*.6,y,z*.6);return earth.map(v=>v*t)}
  for(let i=0;i<10;i++){
    const c=-22.5+i*PITCH,w=PITCH/2-HALF,near=abs(c)<7.4;zoneOf(c)
    const high=x=>2.3+.28*sin(x*.33+c)+.12*sin(x*1.1+c*2)-(x<-20?.3:0),print=x=>.1*sqrt(abs(sin(x*PI/.44)))-.07
    k.use('earth',()=>{
      k.sheet(near?260:124,near?6:2,(u,v)=>{const x=WEST*(1-u),z=c+w*(1-2*v),e=1-(2*v-1)**6;return [x,high(x)*(.965+.035*e)+print(x)*(.4+.6*e)*(near?1:.6),z]},{tint:(u,v,p)=>dry.map(q=>q*(.62+.42*sqrt(abs(sin(p[0]*PI/.44)))+.1*rough(...p)))})
      for(const s of [-1,1])k.sheet(near?62:30,near?10:5,(u,v)=>{const x=s>0?WEST*(1-u):WEST*u,y=high(x)*.965*v,d=.05*rough(x,y,c*s)-.07*(1-v)**3;return [x,y+(v>.99?print(x)*.4:0),c+s*(w-d*.8)]},{tint:(u,v,p)=>layers(...p)})
      k.sheet(6,8,(u,v)=>{const z=c+w*(1-2*u),y=high(0)*.965*v;return [.04*rough(z,y,c)+.03-.1*v*v,y,z]},{tint:(u,v,p)=>layers(...p)})
    })
    // Charred stumps of the posts that carried the roof
    if(near)for(const s of [-1,1])for(let x=-.5;x>-20;x-=1.75){const h=.18+next()*.5,z=c+s*(w+.05);k.use('coal',[1.6,1.35,1.15],()=>k.at({x,z,turn:next()*30},()=>k.pipe([[0,-.02,0],[.01,h*.6,0],[0,h,.01]],t=>.085-.03*t,7)))}
  }
  // Edges of the pit, cut by the excavators
  const cliff=(a,b,y1=TOP,n=60)=>k.use('earth',()=>k.sheet(n,9,(u,v)=>{const x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,y=y1*v,d=.05*rough(x+z,y,x-z)+.16*(1-v);return [x+nx*d,y,z+nz*d]},{tint:(u,v,p)=>layers(...p)}))
  k.zone('pit');cliff([EAST,1.7],[EAST,8],TOP,20);cliff([EAST,-8],[EAST,-1.7],TOP,20)
  k.zone('side');cliff([EAST,8],[EAST,SIDE],TOP,40);cliff([EAST,-SIDE],[EAST,-8],TOP,40);cliff([EAST,SIDE],[WEST-9,SIDE]);cliff([WEST-9,-SIDE],[EAST,-SIDE])
  // Floor of grey bricks, with earth trodden into the joints
  const floor=(x0,x1,z0,z1)=>k.use('mudbrick',()=>k.sheet(round((x1-x0)/.5),round((z1-z0)/.5),(u,v)=>[x0+(x1-x0)*u,0,z1+(z0-z1)*v],{uv:(u,v)=>[(x1-x0)*u,(z1-z0)*v],tint:(u,v,p)=>{const t=.85+.25*rough(p[0]*.7,0,p[2]*.7);return [.33*t,.4*t,.58*t]}}))
  k.zone('pit');floor(0,EAST,-8,8);k.zone('deep');floor(WEST,0,-7.5,7.5);k.zone('side');for(const s of [-1,1])floor(WEST,EAST,...s<0?[-SIDE,-7.5]:[7.5,SIDE])
  // The ramp
  k.zone('pit');k.use('earth',()=>{
    k.sheet(26,8,(u,v)=>[EAST+(RUN-EAST)*u,TOP*u+.012*rough(u*40,0,v*9),1.7-3.4*v],{tint:(u,v,p)=>dry.map(q=>q*(.9+.12*rough(...p)))})
    for(const s of [-1,1])k.sheet(24,8,(u,v)=>{const x=s>0?RUN+(EAST-RUN)*u:EAST+(RUN-EAST)*u,f=max(0,(x-EAST)/(RUN-EAST)*TOP-.05),y=f+(TOP-f)*v;return [x,y,s*(1.7+.03*rough(x,y,s))]},{tint:(u,v,p)=>layers(...p)})
  })

  // --- The army: three rows in front, then four files in each corridor, a file on each side that looks outwards ---
  const robes=['#3f8f62','#a5392b','#3a669c','#7d5190','#4a8f7a'],look=more=>({robe:pick(robes),under:pick(robes),trousers:pick(robes),seed:next()*9,tall:.98+next()*.08,painted:next()<.3?.1:next()*.05,...more})
  const stand=(x,z,turn,level,o)=>k.at({x,z,turn:turn+(next()-.5)*5,roll:(next()-.5)*1.2},()=>level<0?distant(k,o):soldier(k,{level,...o}))
  for(let r=0;r<3;r++)for(let i=-32;i<=32;i++){
    const z=i*.82+(next()-.5)*.05,q=abs(z);if(q<1.2)continue;if(next()<.05&&q>5)continue;k.zone(q<8?'pit':'side')
    stand(2.95-r*.82,z,0,r===0&&q>1.5&&q<3.9&&(z>0||q<2.9)?3:r<2&&q<4.6?2:q<7?1:q<11&&r<1?0:-1,look({kind:r>0&&next()<.45?'plates':'robe',arms:next()<.6?'bow':'spear',lost:q>3&&next()<.05?['head']:next()<.06?[-1]:[]}))
  }
  for(let c=-25;c<=25;c+=PITCH)for(const z of c?[-1.05,-.35,.35,1.05]:[-1.12,1.12])for(let i=0;i<(c?abs(c)>15?15:17:4);i++){
    const x=-.62-i*1.08;zoneOf(c);if(next()<(i>10?.3:.04)&&c)continue
    const edge=abs(c)===25&&z*c>0
    stand(x,c+z,edge?c>0?-90:90:0,c===0?(z>0&&i<2||z<0&&i===0?3:2):abs(c)===5?i<2?1:i<5?0:-1:-1,look({arms:next()<.7?'spear':'hang',lost:c&&next()<.1?['head']:next()<.07?[1]:[],...c===0&&i===0&&z<0?{kind:'officer',arms:'hang',lost:[],tall:1.05,seed:4.4}:{}}))
  }
  // Four horses in the middle corridor. Of their chariot only the prints of the wheels were left in the earth.
  k.zone('deep');for(const z of [-1.08,-.37,.37,1.08])k.at({x:-8.9+(abs(z)<.5?.1:0),z},()=>steed(k,{seed:z*3+5,painted:.06,level:2}))
  for(const c of [-10,10,20])for(const z of [-1.05,-.35,.35,1.05]){zoneOf(c);k.at({x:-20.2,z:c+z},()=>steed(k,{seed:c+z,level:1}))}
  k.zone('deep');k.use('plaster',[.16,.125,.09],()=>{for(const s of [-1,1])k.sheet(26,2,(u,v)=>{const a=u*PI,r=.66-.07*v;return [-11.6+r*cos(a),.012+.03*sin(a),s*.98-.05+.09*v*0+r*sin(a)*.12]},{both:true});for(const s of [-1,1])k.box(-13,-10.3,.002,.01,s*.98-.05,s*.98+.05)})
  for(const [x,z,o] of [[-12.4,0,{kind:'driver',arms:'rein',hair:'cap'}],[-12.6,-.8,{}],[-12.6,.8,{}]])k.at({x,z},()=>soldier(k,look({level:0,...o})))

  // --- Broken figures, as they were found: fallen over one another, heads and sherds between lumps of burnt earth ---
  const lie=(x,y,z,turn,roll,o)=>k.at({x,y,z,turn,tip:84,roll},()=>k.at({},()=>soldier(k,look({base:false,level:2,...o}))))
  lie(-5.05,.2,.62,15,0,{lost:['head',1],kind:'plates'});lie(-6.3,.19,1.14,-165,8,{lost:['head'],kind:'robe'})
  for(const [x,z,turn,tip,s] of [[-4.75,1.25,-60,70,1.3],[-6.55,.5,120,-76,3.6]])k.at({x,y:.1,z,turn,tip},()=>k.at({y:-1.62},()=>soldier(k,{level:2,seed:s,onlyHead:true})))
  const sherd=(x,z,y=.01)=>{const r=.03+next()*.07,a=next()*6,t=(next()-.5)*50;k.use('fired',pick([[.3,.25,.2],[.36,.31,.25],[.24,.2,.16]]),()=>k.at({x,y:y+r*.3,z,turn:a*57,tip:t,roll:t*.7},()=>{const n=5,ring=Array.from({length:n},(_,i)=>{const b=i/n*2*PI;return [r*(.7+.5*next())*cos(b),r*(.7+.5*next())*sin(b)]});k.plate(ring,-.008,.008)}))}
  for(let i=0;i<110;i++)sherd(-4.5-next()*2.7,.25+next()*1.2)
  for(let i=0;i<26;i++){const x=-4.4-next()*2.9,z=.35+next()*1.15,r=.03+next()*.06,o=next()*9;k.use('earth',clay(pick(['#8f5c40','#a08c70','#7a4a35'])),()=>k.sheet(7,5,(u,v)=>{const a=u*2*PI,e=(v-.5)*PI,q=r*(1+.35*sin(a*2+o)*cos(e*2)+.25*sin(a*3+e*4+o*2));return [x+q*cos(e)*cos(a),max(0,r*.4+q*.7*sin(e)),z-q*cos(e)*sin(a)]}))}
  // At the far end the excavation goes on: figures half in the earth
  for(let c=-20;c<=20;c+=PITCH){zoneOf(c);k.use('earth',()=>k.sheet(18,10,(u,v)=>{const x=WEST+6.5*u,z=c+HALF*(1-2*v);return [x,1.5*(1-u)**1.3+.16*rough(x*2,c,z*2)*(1-u)+.01,z]},{tint:(u,v,p)=>earth.map(q=>q*(.84+.16*rough(...p)))}))
    for(let i=0;i<4;i++)k.at({x:-22.6-next()*1.6,y:-.35-next()*.4+.2*i,z:c+(i-1.5)*.7,turn:next()*40-20,tip:next()*40-10,roll:next()*30-15},()=>distant(k,look()))}

  // --- Above: a path for visitors, a railing, the hall ---
  k.zone('top');const paving=[.5,.49,.46]
  k.use('stone',paving,()=>{const o={cut:1.2,skip:'yxXzZ'};k.box(EAST,19.5,TOP-.1,TOP,1.7,32,o);k.box(EAST,19.5,TOP-.1,TOP,-32,-1.7,o);k.box(RUN,19.5,TOP-.1,TOP,-1.7,1.7,o);for(const s of [-1,1])k.box(-120,EAST,TOP-.1,TOP,...s<0?[-32,-SIDE]:[SIDE,32],{...o,cut:3})})
  const rail=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/1.5));k.use('steel',steel,()=>{for(const y of [.12,.55,1.02])k.pipe([[a[0],TOP+y,a[1]],[b[0],TOP+y,b[1]]],y>1?.028:.014,6);for(let i=0;i<=n;i++){const t=i/n;k.cyl(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.022,TOP,TOP+1.03,6)}})}
  for(const s of [-1,1]){rail([EAST+.35,s*1.95],[EAST+.35,s*(SIDE+.3)]);rail([EAST+.35,s*1.95],[RUN-.1,s*1.95]);rail([EAST+.35,s*(SIDE+.3)],[-60,s*(SIDE+.3)])}
  // Earth that has not been dug yet, behind the part that has
  k.zone('far');k.use('earth',()=>{k.sheet(46,26,(u,v)=>{const x=-120+(WEST+120)*u,z=SIDE*(1-2*v);return [x,u>.985?0:2.7+1.9*(2*v-1)**10+.3*rough(x*.3,1,z*.5),z]},{tint:(u,v,p)=>earth.map(q=>q*(.9+.14*rough(p[0]*.4,0,p[2]*.4)))})})
  // The hall: arches of steel, a pale skin with bands of glass, windows in the end walls
  const W=33,H=17.5,arch=(t,o=0)=>{const a=PI*t;return [TOP-.1+(H+o)*sin(a)**.92,(W+o)*cos(a)]},X0=-120,X1=19.5
  const skin=(t0,t1,surface,ink)=>k.ghost(()=>k.use(surface,ink,()=>k.sheet(surface==='glow'?1:12,surface==='glow'?2:6,(u,v)=>{const [y,z]=arch(t0+(t1-t0)*v);return [X1+(X0-X1)*u,y,z]},{both:true})))
  let t=0;for(const g of [.2,.34,.5,.66,.8]){skin(t,g-.013,'paint',[.62,.65,.66]);skin(g-.013,g+.013,'glow',[1.15,1.22,1.3]);t=g+.013}skin(t,1,'paint',[.62,.65,.66])
  k.ghost(()=>k.use('steel',steel,()=>{
    for(let x=16;x>-118;x-=x>-30?6:15){const fine=x>-20?22:12,p=(o,i)=>{const [y,z]=arch(i/fine,o);return [x,y,z]};for(const o of [-.25,-1.25])k.pipe(Array.from({length:fine+1},(_,i)=>p(o,i)),.07,4,{caps:false});if(x>-30)for(let i=0;i<fine;i++)k.pipe([p(i%2?-.25:-1.25,i),p(i%2?-1.25:-.25,i+1)],.04,3,{caps:false})}
    for(const t of [.12,.27,.42,.58,.73,.88]){const [y,z]=arch(t,-.3);k.pipe([[X1,y,z],[X0,y,z]],.07,5)}
  }))
  for(const x of [X1,X0]){const s=x>0?-1:1,ring=Array.from({length:25},(_,i)=>arch(i/24));k.ghost(()=>k.use('glow',[.2,.215,.225],()=>k.sheet(24,1,(u,v)=>{const [y,z]=arch(s<0?u:1-u);return [x,v?y:TOP-.1,z]},{both:true})));k.ghost(()=>k.use('glow',[1.35,1.5,1.65],()=>{for(let i=-7;i<=7;i++){const z=i*3.6,h=TOP-1+H*sqrt(max(0,1-(z/W)**2))*.82;for(let y=TOP+3.4;y<h-1;y+=2.4)k.box(x+s*.04,x+s*.05,y,min(h,y+2),z-1.45,z+1.45)}}))}
  const done=k.done();done.start={at:[5.8,TOP,5.2],to:[-4,.9,4.6]};return done
}
