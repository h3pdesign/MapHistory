// Draws the famous submarines of src/famousCraft.js, from the Turtle of 1776 to today's boats. Loaded only where one is shown, see src/shipStage.js.
// Metres; +x points to the bow, starboard is +z, the water lies at y 0. Order of the numbers: see the comment at each part.
import {craft} from './steelShip.js'
import {craftFittings,smoothed,blackTone,darkTone,brass,rail} from './craftFittings.js'
import {start,startFunnel} from './partMarks.js'
const mix=(a,b,k)=>a+(b-a)*k,range=(n,make)=>Array.from({length:n},(_,i)=>make(i)),clamp=v=>Math.max(0,Math.min(1,v)),TURN=2*Math.PI
/** Column i of a list that is sorted by its first column. */
const read=(list,p,i=1)=>{const k=Math.max(1,list.findIndex(s=>s[0]>=p)),b=list.at(-1)[0]<p?list.length-1:k,a=list[b-1],z=list[b];return mix(a[i],z[i],clamp((p-a[0])/(z[0]-a[0]||1)))}
const noise=(x,s)=>{const f=k=>{const v=Math.sin(k*127.1+s*311.7)*43758.5;return v-Math.floor(v)},i=Math.floor(x),q=x-i;return mix(f(i),f(i+1),q*q*(3-2*q))}
const both=z=>z?[z,-z]:[0]

craft.sub=(kit,c,detail)=>{
  const {using,box,tube,face,spar,line,prism}=kit,fit=craftFittings(kit),{turned,ball,pipe,hoop}=fit,{L,paint,below}=c,X=p=>(p-.5)*L,fine=detail>2,n=[30,60,90,200][Math.ceil(detail)]
  const steel=(draw,colour=paint)=>using({kind:0,colour},draw),shade=(k,colour=paint)=>colour.map(v=>v*k),seam=shade(c.round?.55:.4)
  const own={turtle,brandtaucher,hunley,holland,novgorod}[c.extra],base=c.lift?c.lift-Math.min(...(c.hull||[[0,0,0,0]]).map(s=>s[3])):0,WET=c.lift?-9:.16
  start('hull')
  if(c.hull){hull();casing()}
  start('tower')
  for(const s of c.sails||[])sail(s)
  start('hull')
  own?.()
  start('hull')
  if(c.hull)gear()
  start('mast')
  if(c.banner){const [x,y,z=0]=c.points.ensign;fit.banner(c.banner,[x,y,z],c.points.flag)}
  if(c.staff){const [x,y,z=0]=c.points.ensign,p=x/L+.5,foot=c.hull?top(p):0,mast=c.sails?.some(s=>s.roof&&Math.abs(X(s.at)-s.low.at(-1)[0]/2-x)<s.low.at(-1)[0]/2+.5);if(!c.lift)steel(()=>spar([x,mast?y-3:Math.max(foot,y-4),z],[x,y+.12,z],.035,.022,6),rail)}

  function top(p){return Math.max(read(c.hull,p,2)+base,c.casing&&p>=c.casing[0][0]&&p<=c.casing.at(-1)[0]?read(c.casing,p,2):-9)}
  /** Height of the hull's skin off the middle. */
  function skinAt(p,z){const w=read(c.hull,p),t=read(c.hull,p,2)+base,l=read(c.hull,p,3)+base,e=c.form||2;return (t+l)/2+(t-l)/2*(1-Math.min(1,Math.abs(z)/w)**e)**(1/e)}
  function worn(colour,[x,y,z],t){
    if(c.lift)return colour.map(v=>v*(.85+.3*noise(x*2.3+z,4)))
    const s=z<0?3:7,down=Math.max(0,t-y),streak=Math.max(0,noise(x*2.3,s+2)-.64)*2.2*Math.min(1,down*2)*Math.max(0,1-down/2.2)*(c.round?.35:1),wet=Math.max(0,1-Math.max(0,y-.1)/.35),q=(.92+.12*noise(x*.21,s)+.05*noise(x*1.6,s+1))*(1-.4*wet)
    return colour.map((v,i)=>mix(v*q,[.17,.1,.06][i],streak*.36))
  }
  // The skin, station by station: a rounded section between top and keel, in two colours that meet above the water
  function hull(){
    const e=2/(c.form||2),at=(p,a,s,grow)=>{
      const w=grow?mix(read(c.hull,p),c.tanks[2],bulge(p)):read(c.hull,p),t=grow?mix(-1,c.tanks[3],bulge(p)):read(c.hull,p,2)+base,l=grow?mix(-1.4,c.tanks[4],bulge(p)):read(c.hull,p,3)+base,q=Math.cos(a)
      return [X(p),(t+l)/2+(t-l)/2*Math.sign(q)*Math.abs(q)**e,s*w*Math.max(.0001,Math.sin(a))**e]
    }
    const bulge=p=>{const [a,b]=c.tanks,k=clamp((p-a)/(b-a));return Math.min(1,Math.sin(k*Math.PI)*1.35)**.55}
    const cut=(p,grow)=>{const t=at(p,0,1,grow)[1],l=at(p,Math.PI,1,grow)[1];if(t<=WET)return .0001;if(l>=WET)return Math.PI;const q=(WET-(t+l)/2)/((t-l)/2);return Math.acos(Math.sign(q)*Math.abs(q)**(1/e))}
    const spread=u=>u<.5?2*u*u*.7+u*.3:1-(2*(1-u)*(1-u)*.7+(1-u)*.3)
    for(const grow of c.tanks?[false,true]:[false])for(const s of [1,-1]){
      const p=u=>grow?mix(c.tanks[0],c.tanks[1],s>0?u:1-u):spread(s>0?u:1-u),m=grow?Math.round(n*.6):n
      steel(()=>fit.sheet(m,fine?16:8,(u,v)=>at(p(u),cut(p(u),grow)*v,s,grow),fine&&(o=>worn(paint,o,grow?c.tanks[3]:top(o[0]/L+.5)))))
      if(!c.lift)steel(()=>fit.sheet(m,fine?12:7,(u,v)=>at(p(u),mix(cut(p(u),grow),Math.PI,v),s,grow)),below)
    }
    if(fine)for(const p of c.seams||[])for(const s of [1,-1]){let was;for(let i=0;i<=24;i++){const o=at(p,i/24*Math.PI,s);o[1]+=(i<12?1:-1)*.004;o[2]+=s*.008;if(o[1]>(c.lift?-9:.05))was&&line(was,o,seam);was=o}}
    // The welds of the plating above the water
    if(fine&&!c.seams)for(let x=X(.04);x<X(.985);x+=c.round?5.4:3.6)for(const s of [1,-1])for(const grow of c.tanks&&x>X(c.tanks[0])&&x<X(c.tanks[1])?[true]:[false]){let was;const p=x/L+.5,a=cut(p,grow);for(let i=0;i<=8;i++){const o=at(p,a*i/8,s,grow);o[2]+=s*.012;o[1]+=.012;was&&o[1]>.2&&line(was,o,seam);was=o}}
  }
  function casing(){
    if(!c.casing)return
    const from=c.casing[0][0],to=c.casing.at(-1)[0],m=Math.round(n*.8),w=p=>read(c.casing,p),h=p=>read(c.casing,p,2)
    // Its side runs from the edge of the deck down to the hull
    const side=p=>{const a=w(p),t=h(p),foot=Math.min(t-.02,Math.max(-.3,skinAt(p,a*1.08)-.12)),r=c.round?.34:.07;return [[a-r,t],[a-r*.3,t-r*.22],[a,t-r],[a*1.03+.02,mix(t-r,foot,.5)],[a*1.07+.04,foot]].map(([z,y])=>[Math.max(.01,z),Math.max(Math.min(foot,t),y)])}
    const at=(p,v,s)=>{const l=side(p),q=v*4,i=Math.min(3,Math.floor(q));return [X(p),mix(l[i][1],l[i+1][1],q-i),s*mix(l[i][0],l[i+1][0],q-i)]}
    for(const s of [1,-1])steel(()=>fit.sheet(m,fine?12:4,(u,v)=>at(mix(from,to,s>0?u:1-u),v,s),fine&&(o=>worn(paint,o,h(o[0]/L+.5)))))
    const edge=(p,k)=>[X(p),h(p),side(p)[0][0]*k]
    for(let i=0;i<m;i++){
      const p=mix(from,to,i/m),q=mix(from,to,(i+1)/m),plain=c.round||w(p)<.32
      const strip=(a,b)=>face([edge(p,a),edge(q,a),edge(q,b),edge(p,b)],null,[0,1,0])
      if(plain)steel(()=>strip(1,-1),shade(.92));else{using({kind:2,colour:c.wood||shade(.78)},()=>strip(.84,-.84));steel(()=>{strip(1,.84);strip(-.84,-1)},shade(.85))}
    }
    if(fine&&!c.round)for(let x=X(from)+2;x<X(to)-1.5;x+=2.1){const p=x/L+.5,a=edge(p,.84);line([x,a[1]+.012,a[2]],[x,a[1]+.012,-a[2]],[.045,.043,.04])}
    if(detail)using({colour:blackTone},()=>{for(const [a,b,step,long,down,high=.16] of c.slots||[])for(const s of [1,-1])for(let x=X(a);x<X(b);x+=step){
      const p=x/L+.5,q=(x+long)/L+.5,y=k=>{const l=side(k);return mix(l[2][1],l[4][1],down)},on=(k,u)=>{const l=side(k),t=clamp((l[2][1]-u)/(l[2][1]-l[4][1]||1));return [X(k),u,s*(mix(l[2][0],l[4][0],t)+.02)]}
      const room=side(p)[2][1]-side(p)[4][1];if(room<high*1.5||y(p)<.25)continue
      face([on(p,y(p)+high/2),on(q,y(q)+high/2),on(q,y(q)-high/2),on(p,y(p)-high/2)],null,[0,0,s])
    }})
  }
  /** A tower: at, where its front stands; low, its outline as [metres behind the front, half breadth]; h over y; open, rail or roof tells how it ends above. */
  function sail({at,low,h,y=top(at),z=0,open,rail:fenced,roof,shrink=1,glass}){
    const front=X(at),l=low.at(-1)[0],list=smoothed(low,fine?6:2).map(([a,b])=>[a,Math.max(.02,b)]),loop=[...list,...list.toReversed().map(([a,b])=>[a,-b])],up=y+h,m=loop.length
    const on=(i,k,u)=>{const [a,b]=loop[(i+m)%m],s=1-(1-k)*.35;return [front-(l*.42+(a-l*.42)*s),u,z+b*k]}
    const wall=(rows,colour)=>steel(()=>fit.sheet(m,rows.length-1,(u,v)=>{const i=u*m,a=Math.floor(i),q=v*(rows.length-1),j=Math.min(rows.length-2,Math.floor(q)),k=mix(rows[j][0],rows[j+1][0],q-j),t=mix(rows[j][1],rows[j+1][1],q-j),p=on(a,k,t),o=on(a+1,k,t);return p.map((w,e)=>mix(w,o[e],i-a))},fine&&(o=>worn(colour||paint,[o[0],o[1]-y+.5,o[2]],h+.5))),colour)
    const flat=(k,u,colour,kind=0)=>using({kind,colour},()=>{for(let i=0;i<m/2-1;i++)face([on(i,k,u),on(i+1,k,u),on(m-2-i,k,u),on(m-1-i,k,u)],null,[0,1,0])})
    // u runs aft along starboard and back along port, so v must climb for the outside to face outward
    const foot=Math.min(y-.25,c.hull?top(clamp((front-l*.6)/L+.5))-.3:y)
    if(roof){
      const rows=range(6,i=>[mix(1,shrink,i/5),mix(foot,up-.3,i/5)])
      wall(rows);wall([[shrink,up-.3],[shrink*.97,up-.14],[shrink*.88,up-.04],[shrink*.72,up]]);flat(shrink*.72,up,shade(.95))
      if(detail){
        // The bridge is a small well in the roof, its shutters laid open
        const a=front-l*.13,r=Math.min(.75,low[Math.floor(low.length/2)][1]*.55);using({colour:blackTone},()=>face(range(16,i=>[a+r*1.25*Math.cos(i/16*TURN),up+.012,z+r*Math.sin(i/16*TURN)]),null,[0,1,0]));steel(()=>hoop([a,up+.02,z],[r*1.25,0,0],[0,0,r],.03,20,5),shade(1.4))
        using({kind:4,colour:[.2,.23,.24]},()=>{for(let i=-3;i<3;i++){const p=(w,u)=>[a+r*1.3*Math.cos(w*.33),up+u,z+r*Math.sin(w*.33)];face([p(i,.02),p(i+1,.02),p(i+1,.36),p(i,.36)],null,[1,0,0])}})
      }
    }else{
      wall([[1,foot],[1,mix(foot,up,.4)],[1,up]])
      if(open){
        wall([[1,up],[1.06,up+.02],[1.04,up+.07],[.94,up+.05]],shade(1.05));flat(.94,up-open,c.wood||shade(.7),2)
        // The inner side of the bulwark
        steel(()=>{for(let i=0;i<m;i++){const a=on(i,.94,up+.05),b=on(i+1,.94,up+.05);face([a,b,[b[0],up-open,b[2]],[a[0],up-open,a[2]]],null,[0,0,-Math.sign(a[2]-z)||1])}},shade(.8))
        if(fine)deck2(up-open)
      }else{flat(1,up,fenced&&c.wood||shade(.8),fenced?2:0);if(fine)wall([[1,up-.1],[1.03,up-.07],[1.03,up],[1,up+.01]],shade(1.05))}
      if(fenced&&detail){const points=range(m,i=>on(i,.97,up)).filter(p=>!(c.sails||[]).some(s=>s.low!==low&&(s.y||0)>=y+h-.6&&p[0]<X(s.at)+.1&&p[0]>X(s.at)-s.low.at(-1)[0]-.1&&Math.abs(p[2])<1.2)),keep=points.filter((_,i)=>i%Math.max(1,Math.round(m/26))===0);fit.railing([...keep,keep[0]],{heights:[.36,.7,1.02],step:1.5})}
    }
    if(glass&&detail)using({kind:4,colour:[.03,.05,.06]},()=>{const [a,b]=glass;for(const s of [1,-1])for(let q=a;q<a+b;q+=.62){const w=e=>{const half=read(list,e)*mix(1,shrink,.86);return [front-(l*.42+(e-l*.42)*(1-(1-shrink)*.3)),0,z+s*(half+.035)]},p=w(q),o=w(q+.46);face([[p[0],up-.95,p[2]],[o[0],up-.95,o[2]],[o[0],up-.5,o[2]],[p[0],up-.5,p[2]]],null,[.2,0,s])}})
    if(!fine||h<1.5)return
    // Welds, rungs, a hand rail and the side lights
    for(const s of [1,-1]){
      const o=(a,k)=>[front-(l*.42+(a-l*.42)*(1-(1-mix(1,shrink,k))*.35)),y+h*k,z+s*(read(list,a)*mix(1,shrink,k)+.015)]
      for(let a=l*.14;a<l*.9;a+=Math.max(.9,l*.13)){let was;for(let k=0;k<=5;k++){const p=o(a,k/5*.9);was&&line(was,p,seam);was=p}}
      const a=l*.6;steel(()=>{for(let k=.35;k<h-.1;k+=.31){const p=o(a-.17,k/h),q=o(a+.17,k/h);p[2]+=s*.09;q[2]+=s*.09;spar(p,q,.015,.015,4);for(const e of [p,q])spar(e,[e[0],e[1],e[2]-s*.1],.012,.012,3)}},rail)
      const g=o(l*.24,.8);using({colour:blackTone},()=>box(g[0],g[1]-.13,g[2],.34,.27,.07,.03));using({kind:5,colour:s>0?[.02,.22,.07]:[.45,.02,.015]},()=>ball([g[0],g[1],g[2]+s*.05],.065,8))
      if(!roof)steel(()=>{const run=range(9,i=>{const p=o(l*(.18+i*.08),.46);p[2]+=s*.08;return p});pipe(run,.018,5);for(let i=0;i<9;i+=2)spar(run[i],[run[i][0],run[i][1],run[i][2]-s*.09],.012,.012,4)},rail)
    }
    function deck2(floor){
      const a=front-l*.22;steel(()=>{turned([a,floor,z],[a,floor+1.25,z],[[0,.16],[.06,.1],[.85,.075],[.86,.12],[1,.12]],12);turned([front-l*.12,floor,z],[front-l*.12,floor+1,z],[[0,.1],[.7,.08],[.75,.15],[1,.13]],10)},shade(1.1));using({colour:darkTone},()=>{for(const q of [.05,-.05])turned([a-.2,floor+1.33,z+q],[a+.2,floor+1.33,z+q],[[0,.03],[.5,.035],[1,.055]],8)});fit.hatch([front-l*.42,floor,z],.62,.6,.12,false)
    }
  }
  function blade(x,y,z0,z1,chord,s,colour=below,thick=.07){ // a foil that stands out sideways, thinner to its tip
    steel(()=>{const h=chord/2,out=[[x+h,s*z0],[x+h*.55,s*z1],[x-h*.75,s*z1],[x-h,s*z0]];prism(out,out,y-thick,y+thick)},colour)
  }
  function gear(){
    start('rudder')
    // Under the water: fins with their rudders, hydroplanes, screws
    for(const [a,b,y0,y1,w] of c.fins||[])steel(()=>{const up=y1>1,x0=X(a),x1=X(b),lean=(x1-x0)*.3;for(const s of [1,-1])face([[x0,y0,s*w*.3],[x1,y0,s*w],[x1-(up?lean:0),y1,s*w*.7],[x0,y1,s*w*.3]],null,[0,0,s]);face([[x1,y0,w],[x1-(up?lean:0),y1,w*.7],[x1-(up?lean:0),y1,-w*.7],[x1,y0,-w]],null,[1,0,0]);face([[x0,y1,w*.3],[x1-(up?lean:0),y1,w*.7],[x1-(up?lean:0),y1,-w*.7],[x0,y1,-w*.3]],null,[0,1,0]);face([[x0,y0,w*.3],[x0,y1,w*.3],[x0,y1,-w*.3],[x0,y0,-w*.3]],null,[-1,0,0])},y1>1?paint:below)
    // Pod of a towed sonar on the tail fin: place, height, length, radius
    if(c.pod){const [p,y,l,r]=c.pod;steel(()=>turned([X(p)-l*.55,y,0],[X(p)+l*.45,y,0],[[0,.02],[.18,r*.5],[.45,r*.95],[.75,r],[.93,r*.6],[1,.02]],fine?20:10))}
    start('planes')
    for(const [p,y,z0,z1,chord] of c.planes||[])for(const s of [1,-1])blade(X(p),y,z0,z1,chord,s,y>.2?paint:below)
    for(const [p,y,z0,z1,chord] of c.wings||[])for(const s of [1,-1])blade(X(p),y,z0,z1,chord,s,paint,.11)
    start('rudder')
    if(c.xfins){const [p,y,span,chord]=c.xfins,x=X(p);for(const a of [.25,.75,1.25,1.75].map(k=>k*Math.PI)){const u=[Math.cos(a),Math.sin(a)],q=(e,r,w)=>[x+e,y+u[1]*r-u[0]*w,u[0]*r+u[1]*w];steel(()=>{for(const s of [1,-1])face([q(chord/2,.2,s*.1),q(chord*.25,span,s*.05),q(-chord/2,span,s*.02),q(-chord/2,.2,s*.04)],null,[0,-u[0]*s,u[1]*s])},Math.sin(a)>0?paint:below)}}
    start('propeller')
    for(const [p,y,z,r,blades] of c.screws||[])for(const s of z?[1,-1]:[1]){
      const x=X(p),q=[x,y,s*z];steel(()=>{turned([x-r*.35,y,s*z],[x+r*.3,y,s*z],[[0,.02],[.3,r*.13],[1,r*.16]],10);if(z)spar(q,[x+L*.09,y,s*z*.8],r*.08)},below)
      using({kind:0,colour:brass},()=>{for(let k=0;k<blades;k++){const a=k/blades*TURN+.3,at=(e,w,d)=>[x+d,y+Math.cos(a+w)*e*r,s*z+Math.sin(a+w)*e*r];for(const d of [1,-1])face([at(.12,0,.1*r),at(.6,-.24,.16*r),at(1,-.06,.05*r),at(.95,.2,-.05*r),at(.55,.3,-.14*r)],null,[d,0,0])}})
    }
    if(!detail)return
    start('periscope')
    // Periscopes and masts: [metres behind the tower's front, off the middle, foot, head, radius, kind]
    const tower=(c.sails||[]).find(s=>s.open||s.roof)||c.sails?.[0]
    for(const [back,z,y0,y1,r,kind] of c.poles||[]){
      const x=X(tower.at)-back,h=y1-y0,on=y=>[x,y,z]
      steel(()=>{
        if(kind==='shears'){turned(on(y0-1.5),on(y0+h*.62),[[0,r*2.6],[.95,r*1.9],[1,r*1.3]],14);turned(on(y0+h*.6),on(y1),[[0,r*.8],[.85,r*.62],[.86,r*.5],[1,r*.32]],12);for(const q of [1,-1])spar([x-.5,y0-.8,q*.75],on(y0+h*.5),.05,.05,6)}
        else if(kind==='snort'){turned(on(y0-.5),on(y1-.9),[[0,r],[1,r*.9]],14);turned(on(y1-.95),on(y1),[[0,r],[.12,r*1.7],[.7,r*1.75],[1,r*.8]],16);turned(on(y1-.01),on(y1+.01),[[0,r*.8],[1,.005]],16)}
        else if(kind==='whip'){spar(on(y0-.4),on(y0+.5),r*1.4,r,7);spar(on(y0+.5),on(y1),r*.45,.012,5)}
        else if(kind==='radar'){spar(on(y0-.4),on(y1-.5),r,r*.8,9);box(x,y1-.5,z,.16,.34,1.7,.05);spar(on(y1-.16),on(y1),r*.7,.02,5)}
        else if(kind==='sj'){spar(on(y0-.4),on(y1-.7),r*1.3,r,9);turned([x+.05,y1-.45,z],[x+.32,y1-.45,z],[[0,.05],[.4,.36],[1,.48]],18)}
        else turned(on(y0-.4),on(y1),[[0,r*1.6],[.42,r*1.5],[.43,r],[.8,r*.92],[.81,r*.66],[.95,r*.6],[.96,r*.75],[1,r*.4]],14)
      },shade(c.round?1.35:.95))
      if(kind==='peri'&&fine)using({kind:4,colour:[.1,.16,.2]},()=>box(x+r*.55,y1-.34,z,.03,.16,r*.7))
    }
    // Platforms of the lookouts round the periscope supports: place, off the middle, height, radius
    for(const [p,z,y,r] of c.nests||[]){steel(()=>{turned([X(p),y-.05,z],[X(p),y,z],[[0,r],[1,r]],20);for(const s of [1,-1])spar([X(p),y-.9,z],[X(p),y,z+s*r*.8],.035,.035,5)},shade(.9));if(fine)steel(()=>{for(const h of [.5,.95])hoop([X(p),y+h,z],[r,0,0],[0,0,r],.022,24,5);for(let i=0;i<8;i++){const a=i/8*TURN;spar([X(p)+r*Math.cos(a),y,z+r*Math.sin(a)],[X(p)+r*Math.cos(a),y+.95,z+r*Math.sin(a)],.02,.02,4)}},rail)}
    start('tower')
    // The bridge screen of canvas round its rails: place of its front, foot, height, length, half breadth
    if(c.screen){const [p,y,h,l,w]=c.screen,edge=smoothed([[0,.05],[l*.03,w*.45],[l*.12,w*.85],[l*.3,w],[l*.75,w],[l,w*.85]],3),loop=[...edge.toReversed().map(([a,b])=>[X(p)-a,y,-b]),...edge.map(([a,b])=>[X(p)-a,y,b])]
      steel(()=>{const list=[...edge.map(([a,b])=>[X(p)-a,b]),...edge.toReversed().map(([a,b])=>[X(p)-a,-b])];for(let i=0;i<edge.length-1;i++)face([[list[i][0],y+.02,list[i][1]],[list[i+1][0],y+.02,list[i+1][1]],[list[i+1][0],y+.02,-list[i+1][1]],[list[i][0],y+.02,-list[i][1]]],null,[0,1,0])},shade(.8))
      for(let i=1;i<loop.length;i++){const a=loop[i-1],b=loop[i];using({kind:5,colour:[.2,.2,.18]},()=>face([a,b,[b[0],y+h,b[2]],[a[0],y+h,a[2]]],null,[a[0]+b[0]-2*X(p)+l,0,a[2]+b[2]]))}
      fit.railing(loop.filter((_,i)=>i%3===0),{heights:[h*.5,h+.03],step:1.2})}
    start('funnel')
    for(const [p,r,y0,y1] of [c.funnel,c.second].filter(Boolean)){const x=X(p);startFunnel(x,y1,0,r);steel(()=>{turned([x,y0-.2,0],[x,y1,0],[[0,r*1.25],[.06,r*1.2],[.08,r],[.985,r*.92],[1,r]],18);ball([x,y0+.05,0],r*1.4,12);for(const s of [1,-1])line([x,y1-.6,0],[x-1.6,y0,s*1])},shade(.8));using({colour:blackTone},()=>turned([x,y1-.01,0],[x,y1+.005,0],[[0,r*.85],[1,.01]],16))}
    start('mast')
    if(c.mastsDown)steel(()=>{for(const [a,b] of [[.16,.42],[.72,.93]])turned([X(a),top(a)+.2,-.55],[X(b),top(b)+.2,-.3],[[0,.09],[1,.05]],8)},rail)
    for(const [p,h] of c.tallMasts||[])steel(()=>{const x=X(p),f=top(p);turned([x,f-.1,0],[x,h,0],[[0,.13],[.5,.1],[.51,.075],[1,.035]],10);box(x,f,0,.5,.12,.4,.06)},rail)
    // Aerials and jumping wires with their insulators: ends as [place, height, off the middle]; without masts they start at the tower
    for(const [a,b] of c.wires||[]){const q=[X(b[0]),b[1],b[2]],l=tower.low.at(-1)[0],p=c.tallMasts?[X(a[0]),a[1],a[2]]:[X(tower.at)-(q[0]>X(tower.at)?.2:l-.2),(tower.y??top(tower.at))+tower.h+(c.stay&&q[0]>X(tower.at)?c.stay:.05),a[2]];if(c.stay&&q[0]>X(tower.at))steel(()=>spar([p[0]-.2,p[1]-c.stay,0],p,.09,.05,7));line(p,q);if(fine){const l=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);using({colour:[.05,.06,.05]},()=>{for(const d of [1.4,l-1.2])turned(p.map((v,j)=>mix(v,q[j],d/l)),p.map((v,j)=>mix(v,q[j],(d+.24)/l)),[[0,.012],[.25,.05],[.75,.05],[1,.012]],7)})}}
    start('gun')
    // Guns: [place, reach of the barrel, 1 if it points aft, floor]
    for(const [p,reach,back,y] of c.guns||[]){const x=X(p);using({mount:[x,0,back?Math.PI:0,2.4]},()=>fit.deckGun([x,y,0],reach,draw=>using({kick:reach>3?45:20},draw),{big:reach>4.4}));if(fine)steel(()=>hoop([x,y+.02,0],[1.25,0,0],[0,0,Math.min(1.25,read(c.casing,p)*.95)],.02,24,4),shade(.7))}
    // Light guns; 40 barrels stand for one gun of 40 mm
    for(const [p,y,way,barrels,z=0] of c.aa||[])if(barrels===40)fit.gun37([X(p),y,z],way,false);else fit.gun20([X(p),y,z],way,{barrels,lift:.25})
    for(const [t,d] of [[c.turret,1],[c.after,-1]])if(t)twin(t,d)
    if(c.big){const [p,y,l,r]=c.big,x=X(p);using({kick:70},()=>steel(()=>turned([x,y,0],[x+l,y+l*.03,0],[[0,r*1.5],[.02,r*1.6],[.3,r*1.5],[.32,r*1.15],[.62,r],[.94,r*.72],[.96,r*.86],[1,r*.84]],22)))} // the one great gun of the M class
    start('hangar')
    for(const h of c.hangar||[])hangar(h)
    start('catapult')
    // Catapult: two rails on sleepers, and the crane laid down beside it
    for(const [a,b,g] of c.rails||[]){const at=(p,s,u=0)=>[X(p),mix(top(a),top(b),(p-a)/(b-a))+.32+u,s*g/2];steel(()=>{for(const s of [1,-1]){const list=range(14,i=>{const p=mix(a,b,i/13);return [X(p),Math.max(top(p)+.16,at(p,s)[1]),s*g/2]});pipe(list,.075,5);for(const p of list)spar([p[0],p[1]-.6,p[2]],p,.05,.05,4)}for(let i=0;i<14;i++){const p=mix(a,b,i/13),y=Math.max(top(p)+.1,at(p,1)[1]-.08);spar([X(p),y,-g/2],[X(p),y,g/2],.045,.045,4)}},shade(1.5))}
    start('crane')
    if(c.crane){const [p,z,y,l]=c.crane,a=[X(p),y+.5,z],b=[X(p)+l,Math.max(y+.5,top(p+l/L)+.4),z*.8];steel(()=>{turned([a[0],y-.1,z],[a[0],y+1,z],[[0,.32],[.5,.26],[1,.2]],12);for(const [u,v] of [[.18,.2],[.18,-.2],[-.18,.2],[-.18,-.2]])spar([a[0],a[1]+u,a[2]+v],[b[0],b[1]+u*.4,b[2]+v*.4],.035,.03,5);for(let i=0;i<10;i++){const q=k=>a.map((v,j)=>mix(v,b[j],k)),s=i%2?1:-1,e=q(i/10),f=q((i+1)/10),w=1-.06*i;for(const v of [.2,-.2])spar([e[0],e[1]-s*.18*w,e[2]+v*w],[f[0],f[1]+s*.18*w,f[2]+v*w],.018,.018,3)}},shade(1.2))}
    start('hangar')
    for(const [p,z] of c.cylinders||[]){const x=X(p),y=top(p)+.72,r=.72,l=3.7;steel(()=>{turned([x-l,y,z],[x+l,y,z],[[0,.01],[.012,r*.5],[.035,r*.85],[.06,r],[.94,r],[.965,r*.85],[.988,r*.5],[1,.01]],24);for(const q of [-.88,-.45,0,.45,.88])hoop([x+q*l,y,z],[0,r+.03,0],[0,0,r+.03],.04,26,5);for(const q of [-.7,-.25,.25,.7])box(x+q*l,y-r-.2,z,.24,.5,1.1,.03)},shade(1.02));using({colour:darkTone},()=>{hoop([x+l+.02,y,z],[0,.2,0],[0,0,.2],.02,12,4);for(const q of [0,1])spar([x+l,y+(q?.2:0),z+(q?0:.2)],[x+l,y-(q?.2:0),z-(q?0:.2)],.015,.015,3)})}
    start('tubes')
    // Torpedoes in Drzewiecki's drop collars along the casing: [place, off the middle, height, length]. The two doors of the mine tunnels in the stern: off the middle, half width, height
    for(const [p,z,y,l] of c.collars||[])for(const s of [1,-1]){const x=X(p);using({kind:4,colour:[.2,.17,.1]},()=>turned([x-l/2,y,s*z],[x+l/2,y,s*z],[[0,.03],[.1,.17],[.2,.22],[.88,.22],[.96,.15],[1,.02]],16));steel(()=>{for(const d of [.28,-.22]){hoop([x+d*l,y,s*z],[0,.27,0],[0,0,.27],.035,16,4);spar([x+d*l,y,s*(z-.2)],[x+d*l,y-.05,s*(z-.75)],.05,.05,5)}},shade(.8))}
    if(c.stern2){const [z,r,y]=c.stern2,x=X(0)-.03;for(const s of [1,-1]){steel(()=>hoop([x,y,s*z],[0,r*.62,0],[0,0,r],.05,24,5));using({colour:blackTone},()=>face(range(20,i=>[x-.01,y+Math.cos(i/20*TURN)*r*.6,s*z+Math.sin(i/20*TURN)*r*.96]),null,[-1,0,0]))}}
    start('missiles')
    // Lids over the missiles: two rows on deck, three on the sail, or big doors in the flanks
    if(c.hatches){const [a,b,m,z,r]=c.hatches;for(let i=0;i<m;i++)for(const s of [1,-1]){const x=X(mix(a,b,i/(m-1))),y=top(x/L+.5);steel(()=>{turned([x,y-.02,s*z],[x,y+.07,s*z],[[0,r],[.6,r],[1,r*.93]],26);turned([x,y+.065,s*z],[x,y+.07,s*z],[[0,r*.93],[1,.01]],26)},shade(1.5));if(fine){line([x-r*.8,y+.08,s*z],[x+r*.8,y+.08,s*z],seam);steel(()=>box(x-r,y,s*z,.24,.1,.5,.03),shade(1.7))}}}
    if(c.round3){const [p,step,r,y]=c.round3;for(let i=0;i<3;i++){const x=X(p)+i*step;steel(()=>{turned([x,y-.12,0],[x,y+.1,0],[[0,r],[.7,r],[1,r*.8]],28);turned([x,y+.095,0],[x,y+.12,0],[[0,r*.8],[1,.01]],28)},shade(1.35));if(fine)for(const s of [1,-1])steel(()=>box(x-r*.9,y,s*.35,.3,.12,.16,.02),shade(1.6))}}
    if(c.doors&&fine){const [a,b,m,z,w]=c.doors,step=(b-a)/m,on=(p,q,s)=>[X(p),skinAt(p,q)+.02,s*(q+.015)];for(const s of [1,-1])for(let i=0;i<m;i++){const p=a+step*(i+.06),o=p+step*.88,inner=z-w*.75,outer=Math.min(z+w*.75,read(c.hull,p)*.97),edge=[...range(9,k=>on(mix(p,o,k/8),inner,s)),...range(7,k=>on(o,mix(inner,outer,k/6),s)),...range(9,k=>on(mix(o,p,k/8),outer,s)),...range(7,k=>on(p,mix(outer,inner,k/6),s))];for(let k=1;k<edge.length;k++)line(edge[k-1],edge[k],shade(2.6))
      steel(()=>{for(const q of [.25,.75]){const h=on(mix(p,o,q),inner,s);box(h[0],h[1]-.02,h[2],.5,.07,.2,.03)}},shade(1.6))}}
    start('deck')
    // Small things on deck
    for(const [p,z,l,w] of c.lids||[])fit.lid([X(p),top(p),z],l,w,c.round?shade(1.25):c.wood||shade(.75))
    for(const [p,z,y,way,pose='stand',cap] of c.men||[])if(fine)fit.man([X(p),y,z],way,{pose,cap:cap?[.5,.49,.45]:undefined})
    for(const [a,b] of c.railings||[])for(const s of [1,-1])fit.railing(range(12,i=>{const p=mix(a,b,i/11);return [X(p),top(p),s*(read(c.casing,p)-.12)]}),{heights:[.45,.9],step:2.3})
    if(!fine||!c.casing||c.extra)return
    const clear=p=>p>c.casing[0][0]+.02&&p<c.casing.at(-1)[0]-.02&&read(c.casing,p)>.4&&![...c.guns||[],...c.lids||[]].some(([g])=>Math.abs(X(p)-X(g))<1.8)
    if(L>20)for(const p of [.1,.22,.8,.88])if(clear(p))for(const s of [1,-1])fit.bollards([X(p),top(p),s*read(c.casing,p)*.62],Math.min(1,read(c.casing,p)*.7))
    for(const p of [.08,.16,.93,.96])if(clear(p))for(const s of [1,-1])fit.chock([X(p),top(p),s*(read(c.casing,p)-.1)],.8)
    if(!c.round){
      const p=.9,x=X(p),y=top(p);using({kind:0,colour:darkTone},()=>turned([x,y,0],[x,y+.45,0],[[0,.25],[.1,.21],[.3,.13],[.65,.12],[.85,.21],[1,.18]],14))
      const q=.945,w=read(c.hull,q)*.9;if(top(q)>1.6&&!c.bare)for(const s of [1,-1]){const y=top(q)*.55,z=s*Math.max(w*.8,read(c.casing,q)+.1);using({colour:blackTone},()=>box(X(q),y-.4,z-s*.12,1.1,.7,.12,.12));fit.anchor([X(q)+.1,y,z+s*.04],.6)}
      // Buoy with the telephone for a boat that cannot rise
      using({kind:5,colour:[.5,.46,.38]},()=>{const p=.3;if(clear(p))turned([X(p),top(p),0],[X(p),top(p)+.22,0],[[0,.38],[.6,.4],[1,.12]],16)})
    }else using({kind:5,colour:[.5,.5,.46]},()=>{for(let i=0;i<4;i++){const y=1.1+i*.5,p=c.fins?.[0];if(p?.[3]>y+.4)for(const s of [1,-1])box(X(mix(p[0],p[1],.72)),y,s*p[4]*.85,.34,.09,.03)}})
  }
  // A turret with two guns, its watertight muzzle lids and the range finder on top: place, floor, length, breadth, height, reach. d is -1 for one that points aft.
  function twin([p,y,l,w,h,reach],d){
    const x=X(p),u=v=>x+d*v;using({mount:[x,0,d>0?0:Math.PI,2.3]},()=>{
      steel(()=>{turned([x,y-1,0],[x,y+.1,0],[[0,w*.46],[1,w*.46]],30);const o=[[l*.5,w*.28],[l*.42,w*.46],[-l*.1,w*.5],[-l*.42,w*.42],[-l*.5,w*.2]],loop=k=>[...o.map(([a,b])=>[u(a*k),b*k]),...o.toReversed().map(([a,b])=>[u(a*k),-b*k])];prism(loop(1),loop(.96),y,y+h*.72);prism(loop(.96),loop(.82),y+h*.72,y+h)})
      for(const z of [w*.2,-w*.2])using({kick:70},()=>steel(()=>{turned([u(l*.36),y+h*.5,z],[u(reach),y+h*.56,z],[[0,.36],[.12,.34],[.14,.24],[.55,.2],[.9,.15],[.93,.2],[1,.2]],16);turned([u(reach),y+h*.56,z],[u(reach+.12),y+h*.56,z],[[0,.21],[.7,.19],[1,.01]],14)}))
      if(fine)steel(()=>{turned([u(-l*.12),y+h,0],[u(-l*.12),y+h+.45,0],[[0,.55],[.7,.5],[1,.3]],18);spar([u(-l*.12),y+h+.35,-2.1],[u(-l*.12),y+h+.35,2.1],.17,.17,10);for(const s of [1,-1])for(let k=.3;k<h;k+=.32)spar([u(-l*.3),y+k,s*w*.5],[u(-l*.36),y+k,s*w*.49],.015,.015,3)})
    })
  }
  /** A hangar for aircraft: from, to, off the middle, height of its axis, radius */
  function hangar([a,b,z,y,r]){
    const x0=X(a),x1=X(b),l=x1-x0;steel(()=>{turned([x0,y,z],[x1,y,z],[[0,.01],[.004,r*.45],[.018,r*.8],[.04,r],[1-1.1/l,r],[1-1/l,r*1.06],[1-.75/l,r*1.06],[1-.72/l,r],[1-.45/l,r*.82],[1-.15/l,r*.45],[1,.01]],30)
      for(let x=x0+2;x<x1-1.6;x+=2.2)hoop([x,y,z],[0,r+.02,0],[0,0,r+.02],.05,28,5)
      for(let x=x0+1.5;x<x1;x+=3)for(const s of [1,-1])box(x,y-r-.2,z+s*r*.6,.3,.7,.3,.03)})
    if(fine){steel(()=>{for(const s of [1,-1])for(const u of [.5,-.5])spar([x1-.95,y+r*u,z+s*r*.92],[x1-.3,y+r*u,z+s*r*.8],.06,.05,6);hoop([x1-.1,y,z],[0,.3,0],[0,0,.3],.025,14,4)},shade(1.4))}
  }

  start('hull')
  // The first boats stand ashore on trestles of oak.
  function trestle(x,w,h,r){using({kind:2,colour:[.16,.1,.055]},()=>{box(x,0,0,.26,.2,w);for(const s of [1,-1]){prism([[x-.11,s*w*.34],[x+.11,s*w*.34],[x+.11,s*w*.48],[x-.11,s*w*.48]],[[x-.11,s*r*.62],[x+.11,s*r*.62],[x+.11,s*r*.82],[x-.11,s*r*.82]],.2,h+r*.35)}box(x,Math.max(.2,h-.16),0,.24,.16,w*.62)})}
  /** Bushnell's Turtle: two shells of oak like a tortoise's, tarred and hooped with iron, one man inside. Sizes estimated, no source gives them. */
  function turtle(){
    const y=1.32,rx=.72,ry=1.1,rz=.6,oak=[.17,.105,.055],iron=[.06,.058,.056],at=(a,h,k=1)=>{const v=Math.sqrt(Math.max(0,1-h*h));return [rx*v*Math.cos(a)*k,y+ry*h*(h<0?.95:1),rz*v*Math.sin(a)*k]}
    trestle(.32,1.3,.36,.42);trestle(-.32,1.3,.36,.42)
    using({kind:0,colour:oak},()=>fit.sheet(fine?96:30,fine?40:14,(u,v)=>at(u*TURN,-1+2*v*.985),o=>oak.map(k=>k*(.75+.45*noise(Math.atan2(o[2]/rz,o[0]/rx)*3.82+20,2)+.15*noise(o[1]*4+o[0]*9,6)))))
    if(!detail)return
    for(let i=0;i<24;i++){let was;for(let j=0;j<=16;j++){const p=at(i/24*TURN,-.94+j/16*1.7,1.004);was&&line(was,p,[.03,.02,.012]);was=p}}
    steel(()=>{for(const h of [-.72,-.38,0,.38,.7]){const v=Math.sqrt(1-h*h);hoop([0,y+ry*h*(h<0?.95:1),0],[rx*v+.008,0,0],[0,0,rz*v+.008],.022,40,4)}
      // The brass-bound crown with its windows, the lid and two air pipes that close under water
      turned([0,y+ry*.86,0],[0,y+ry*1.16,0],[[0,.36],[.1,.34],[.85,.33],[1,.35]],26)},iron)
    using({kind:0,colour:[.4,.27,.1]},()=>{turned([0,y+ry*1.15,0],[0,y+ry*1.33,0],[[0,.36],[.2,.35],[.6,.25],[.95,.06],[1,.01]],26);for(const z of [.16,-.16]){pipe([[-.16,y+ry*1.2,z],[-.16,y+ry*1.62,z],[-.24,y+ry*1.68,z]],.026,7)}})
    using({kind:4,colour:[.05,.08,.09]},()=>{for(let i=0;i<8;i++){const a=(i+.5)/8*TURN,p=[.342*Math.cos(a),y+ry*1.01,.342*Math.sin(a)];turned([p[0]*.98,p[1],p[2]*.98],[p[0]*1.05,p[1],p[2]*1.05],[[0,.062],[.7,.062],[1,.004]],12)}})
    start('propeller')
    // The screw ahead and the one above, the rudder behind, the screw for the mine
    const screw=(o,axis,r)=>using({kind:0,colour:[.12,.08,.045]},()=>{const up=axis==='y';spar(o,up?[o[0],o[1]-.34,o[2]]:[o[0]-.3,o[1],o[2]],.028,.028,7);for(let k=0;k<2;k++)for(let i=0;i<14;i++){const a=(i/14*.8+k*.5)*TURN,b=((i+1)/14*.8+k*.5)*TURN,d=i/14*.13-.06,e=(i+1)/14*.13-.06,p=(w,q,s)=>up?[o[0]+Math.cos(w)*s,o[1]+q,o[2]+Math.sin(w)*s]:[o[0]+q,o[1]+Math.cos(w)*s,o[2]+Math.sin(w)*s];for(const s of [1,-1])face([p(a,d,.03),p(b,e,.03),p(b,e,r),p(a,d,r)],null,up?[0,s,0]:[s,0,0])}})
    screw([rx+.24,y-.05,0],'x',.3);screw([.4,y+ry*1.12,0],'y',.2)
    using({kind:2,colour:oak},()=>prism([[-rx-.62,-.03],[-rx+.02,-.03],[-rx+.02,.03],[-rx-.62,.03]],[[-rx-.56,-.03],[-rx+.06,-.03],[-rx+.06,.03],[-rx-.56,.03]],y-.5,y+.18));steel(()=>{for(const u of [-.38,.06])box(-rx-.12,y+u,0,.5,.045,.075,.01);spar([-rx-.05,y+.2,0],[-rx+.18,y+.24,0],.02,.02,5)},iron)
    start('charges')
    // The mine: 150 pounds of powder in oak behind the crown, tied to the screw that was to hold in a ship's bottom
    using({kind:2,colour:[.12,.075,.04]},()=>turned([-.86,y+.36,0],[-.86,y+.98,0],[[0,.01],[.02,.17],[.5,.22],[.98,.17],[1,.01]],18));steel(()=>{for(const u of [.44,.6,.74,.9])hoop([-.86,y+u,0],[.215,0,0],[0,0,.215],.012,20,4);spar([.06,y+ry*1.3,.05],[.06,y+ry*1.3+.42,.05],.016,.006,6);box(-.62,y+.6,0,.3,.05,.1,.01)},iron)
    line([-.86,y+.98,0],[.06,y+ry*1.3+.3,.05],[.3,.24,.14]);line([-.86,y+.98,0],[-.5,y+1.1,0],[.3,.24,.14])
    start('mast')
    // A staff on the stand
    using({kind:0,colour:[.2,.13,.07]},()=>{const [x,h]=c.points.ensign;spar([x,0,0],[x,h+.1,0],.028,.018,7)})
  }
  /** Popov's round armoured ship: a disc with a domed deck, an open barbette in the middle, two funnels side by side. */
  function novgorod(){
    const R=c.L/2,rim=.55,deck=r=>rim+1.05*(1-(r/R)**2),wall=[.055,.058,.056],plank=[.24,.185,.11],m=fine?96:40
    steel(()=>turned([0,-c.deep,0],[0,rim,0],[[0,.02],[.001,R*.87],[.12,R*.955],[.3,R*.985],[.34,R*1.012],[1,R*1.012]],m),wall)
    using({kind:2,colour:plank},()=>turned([0,rim-.02,0],[0,rim+1.05,0],range(9,i=>{const r=R*1.012*(1-i/8*.72);return [clamp((deck(Math.min(r,R))-rim+.02)/1.07),r]}),m))
    if(fine)for(let i=0;i<72;i++){const a=i/72*TURN,on=r=>[r*Math.cos(a),deck(r)+.012,r*Math.sin(a)];line(on(5),on(10),[.07,.05,.03]);line(on(10),on(R),[.07,.05,.03])}
    start('turret')
    // Barbette with the turning platform and its two guns
    steel(()=>{turned([0,rim+.5,0],[0,rim+3.35,0],[[0,4.95],[.93,4.85],[.97,4.72],[1,4.55]],m);turned([0,rim+3.35,0],[0,rim+2.1,0],[[0,4.55],[1,4.5]],m);if(fine)for(const y of [1.7,2.6])hoop([0,rim+y,0],[4.92,0,0],[0,0,4.92],.03,m,4)},wall)
    using({kind:2,colour:shade(.75,plank)},()=>turned([0,rim+2.02,0],[0,rim+2.1,0],[[0,4.5],[.99,4.5],[1,.01]],m))
    using({mount:[0,0,0,2.6]},()=>{for(const z of [1.35,-1.35]){
      steel(()=>{for(const s of [.52,-.52])prism([[1.9,z+s-.09],[-2.1,z+s-.09],[-2.1,z+s+.09],[1.9,z+s+.09]],[[1.2,z+s-.09],[-1.3,z+s-.09],[-1.3,z+s+.09],[1.2,z+s+.09]],rim+2.1,rim+3.2);box(-1.7,rim+2.15,z,.8,.35,.9,.05)},[.13,.15,.13])
      using({kind:4,colour:[.05,.052,.055],kick:70},()=>turned([-2.2,rim+3.45,z],[4.1,rim+3.75,z],[[0,.12],[.015,.42],[.1,.56],[.42,.55],[.44,.46],[.7,.37],[.97,.27],[1,.29]],22));using({kind:4,colour:blackTone,kick:70},()=>turned([4.09,rim+3.75,z],[4.12,rim+3.75,z],[[0,.15],[1,.005]],16))
    }})
    start('house')
    // The light house with cabins ahead of it, open bridge above
    const cabin=(k,y0,y1)=>{const q=[[12.4,-.5],[12.4,.5],[10.6,3.1],[5.2,3.9],[5.2,-3.9],[10.6,-3.1]].map(([x,z])=>[(x-8.8)*k+8.8,z*k]);prism(q,q,y0,y1)},pale2=[.52,.5,.42]
    steel(()=>cabin(1,rim+.2,rim+3),pale2);using({kind:2,colour:plank},()=>cabin(1.05,rim+3,rim+3.12))
    if(detail)using({kind:4,colour:[.05,.07,.08]},()=>{for(const s of [1,-1])for(let i=0;i<4;i++){const x=6.1+i*1.15,z=mix(3.9,3.1,(x-5.2)/5.4);turned([x,rim+2.1,s*z],[x,rim+2.1,s*(z+.03)],[[0,.17],[.8,.17],[1,.004]],14)}})
    // Funnels and ventilators on each side behind the barbette
    for(const s of [1,-1]){
      startFunnel(-7.1,rim+8.4,s*4.3,.9)
      using({kind:0,colour:[.5,.33,.09]},()=>turned([-7.1,rim+.6,s*4.3],[-7.1,rim+8.4,s*4.3],[[0,1.05],[.1,1.02],[.11,.86],[.96,.86],[.97,.95],[1,.95]],26));using({kind:4,colour:blackTone},()=>turned([-7.1,rim+8.2,s*4.3],[-7.1,rim+8.42,s*4.3],[[0,.8],[1,.01]],22))
      steel(()=>{for(const [x,z] of [[-5.4,6.3],[-9.2,2.4],[3.6,6.2]]){turned([x,rim+.6,s*z],[x,rim+3.1,s*z],[[0,.28],[1,.26]],14);turned([x-.1,rim+3.2,s*z],[x+.62,rim+3.3,s*z],[[0,.24],[.5,.34],[1,.5]],16)}},pale2)
      if(fine)for(const d of [[-1.6,1.4],[1.6,1.4],[0,-1.8]])line([-7.1,rim+7,s*4.3],[-7.1+d[0]*1.7,rim+.8,s*(4.3+d[1])],[.05,.05,.05])
      boat(-2.6,s*11.2);boat(-9.4,s*7.8)
    }
    start('deck')
    // Wheel and compass aft, anchors, rails round the edge
    steel(()=>{box(-11.6,rim+.4,0,2.6,1.9,3,.35)},pale2);if(!detail)return
    using({kind:0,colour:[.16,.09,.04]},()=>{hoop([-10.1,rim+1.75,0],[0,.62,0],[0,0,.62],.035,22,5);for(let i=0;i<4;i++){const a=i/4*Math.PI;spar([-10.1,rim+1.75+Math.cos(a)*.75,Math.sin(a)*.75],[-10.1,rim+1.75-Math.cos(a)*.75,-Math.sin(a)*.75],.02,.02,5)}})
    fit.railing(range(61,i=>{const a=i/60*TURN;return [R*.985*Math.cos(a),rim+.03,R*.985*Math.sin(a)]}),{heights:[.45,.95],step:2})
    fit.railing([[5.2,rim+3.1,4],[10.7,rim+3.1,3.2],[12.6,rim+3.1,0],[10.7,rim+3.1,-3.2],[5.2,rim+3.1,-4]],{heights:[.45,.95],step:1.4})
    steel(()=>{turned([12.9,rim+.2,0],[12.9,rim+1.2,0],[[0,.5],[.3,.3],[.7,.3],[1,.5]],16);spar([13.8,rim+.3,2.4],[14.6,rim+.2,5],.11,.08,7);spar([13.8,rim+.3,-2.4],[14.6,rim+.2,-5],.11,.08,7);spar([5.6,rim+3,0],[5.5,rim+13,0],.13,.05,8);spar([5.55,rim+10,-1.8],[5.55,rim+10,1.8],.05,.05,5)},[.3,.2,.09])
    if(fine){for(const s of [1,-1]){line([5.5,rim+12.4,0],[2.4,rim+.9,s*8],[.08,.07,.05]);fit.gun20([-3.8,rim+.9,s*8.6],s*Math.PI/2);fit.man([-1.5,rim+1.05,s*7.2],s);fit.man([8.4,rim+3.12,s*1.4],s*.3,{pose:s>0?'glasses':'stand'})}line([5.5,rim+12.4,0],[14.8,rim+.3,0],[.08,.07,.05]);line([5.5,rim+12.4,0],[-13.8,rim+1,0],[.08,.07,.05]);fit.man([-9.4,rim+1,0],0,{pose:'hands'})}
    function boat(x,z){const l=6.2,w=.85,y=rim+1.9,o=k=>[[x+l*.5*k,z],[x+l*.22,z+w*k],[x-l*.4*k,z+w*.8*k],[x-l*.4*k,z-w*.8*k],[x+l*.22,z-w*k]];using({kind:0,colour:[.5,.47,.4]},()=>prism(o(.72),o(1),y,y+.75));steel(()=>{for(const d of [.3,-.3]){const e=z+Math.sign(z)*-1.1;pipe([[x+d*l,rim+.5,e],[x+d*l,y+1.7,e],[x+d*l,y+1.9,z]],.05,6)}},[.05,.05,.05])}
  }
  /** Bauer's Brandtaucher: a flat-sided iron hull with a raised head, driven by a tread wheel. */
  function brandtaucher(){
    const iron=[.05,.047,.046],lift=.42,half=[[0,.03],[.06,.2],[.2,.6],[.4,.93],[.6,1.01],[.78,.86],[.9,.5],[.97,.2],[1,.03]],up=[[0,1.75],[.15,1.95],[.4,2.12],[.7,2.2],[.9,2.2],[1,2.05]],low=[[0,.62],[.1,.25],[.25,.05],[.6,0],[.85,.12],[1,.55]]
    const at=(p,v,s)=>{const w=read(half,p),t=read(up,p),b=read(low,p),q=[[0,1],[.62,1],[.96,.93],[1,.7],[.93,.38],[.62,.1],[.14,0],[0,0]],k=v*7,i=Math.min(6,Math.floor(k));return [X(p),lift+mix(b,t,mix(q[i][1],q[i+1][1],k-i)),s*w*mix(q[i][0],q[i+1][0],k-i)]}
    trestle(X(.27),2,.38,.72);trestle(X(.7),2,.38,.85)
    for(const s of [1,-1])steel(()=>fit.sheet(fine?110:40,fine?35:14,(u,v)=>at(s>0?u:1-u,v,s),o=>{const r=Math.max(0,noise(o[0]*1.9+o[1]*1.3,3)-.45)*.9;return iron.map((k,i)=>mix(k*(.8+.4*noise(o[0]*1.2,8)),[.17,.085,.045][i],r))}))
    // The head over the bow with its thick windows, and the hatch
    steel(()=>{const list=[[-.95,.42],[-.7,.62],[.2,.66],[.72,.5],[.92,.2]],loop=k=>[...list.map(([a,b])=>[X(.8)+a*k,b*k]),...list.toReversed().map(([a,b])=>[X(.8)+a*k,-b*k])];prism(loop(1.04),loop(1),lift+2.1,lift+2.95);prism(loop(1),loop(.86),lift+2.95,lift+3.08);turned([X(.785),lift+3.06,0],[X(.785),lift+3.2,0],[[0,.34],[.7,.34],[1,.3]],22);turned([X(.785),lift+3.19,0],[X(.785),lift+3.21,0],[[0,.3],[1,.01]],22)},iron)
    if(!detail)return
    using({kind:4,colour:[.06,.1,.11]},()=>{for(const s of [1,-1])for(const [x,z] of [[-.35,.652],[.12,.668]])turned([X(.8)+x,lift+2.62,s*z],[X(.8)+x,lift+2.62,s*(z+.035)],[[0,.15],[.8,.15],[1,.004]],16);for(const s of [.13,-.13])turned([X(.8)+.9,lift+2.62,s],[X(.8)+.955,lift+2.62,s],[[0,.09],[.8,.09],[1,.004]],14)})
    steel(()=>{for(const s of [1,-1])for(const [x,z] of [[-.35,.665],[.12,.68]])hoop([X(.8)+x,lift+2.62,s*z],[.17,0,0],[0,.17,0],.022,18,5)
      // Ribs and rivets
      if(fine)for(let p=.08;p<.96;p+=.075)for(const s of [1,-1])for(let k=1;k<15;k++){const o=at(p,k/15,s);ball([o[0],o[1],o[2]+s*.004],.02,5)}
      start('propeller')
      // Screw with three broad blades, rudder and its yoke
      spar([X(0)+.1,lift+.95,0],[X(0)-.55,lift+.95,0],.06,.05,8);for(let k=0;k<3;k++){const a=k/3*TURN+.2,q=(e,w,d)=>[X(0)-.36+d,lift+.95+Math.cos(a+w)*e,Math.sin(a+w)*e];for(const d of [1,-1])face([q(.08,0,.06),q(.35,-.4,.1),q(.62,-.25,.05),q(.64,.2,-.05),q(.35,.42,-.1)],null,[d,0,0])}
      prism([[X(0)-1.1,-.025],[X(0)-.66,-.025],[X(0)-.66,.025],[X(0)-1.1,.025]],[[X(0)-1.02,-.025],[X(0)-.66,-.025],[X(0)-.66,.025],[X(0)-1.02,.025]],lift+.3,lift+1.75);pipe([[X(0)+.2,lift+.3,0],[X(0)-.68,lift+.22,0],[X(0)-.68,lift+1.95,0],[X(0)+.25,lift+1.8,0]],.045,7)
      // Arms with gauntlets of leather to fix a mine from inside
      for(const s of [1,-1])turned([X(.93),lift+1.75,s*.3],[X(.93)+.2,lift+1.7,s*.42],[[0,.15],[.4,.13],[1,.05]],12)},shade(1.4,iron))
    for(const p of [.3,.5,.68])steel(()=>{turned([X(p),lift+read(up,p)-.02,0],[X(p),lift+read(up,p)+.1,0],[[0,.12],[.7,.12],[1,.02]],12)},shade(1.4,iron))
    const [x,h]=c.points.ensign;using({kind:0,colour:[.2,.13,.07]},()=>spar([x-.6,0,.9],[x,h+.15,0],.035,.022,7))
  }
  /** Fittings of the H. L. Hunley: two small towers, diving planes, the ringed screw and the spar with its charge. */
  function hunley(){
    const y=p=>read(c.hull,p,2)+base,mid=base;for(const p of [.2,.5,.8])trestle(X(p),1.6,.5,.58)
    steel(()=>{for(const p of [.3,.7]){const x=X(p),t=y(p)-.05;turned([x,t,0],[x,t+.42,0],[[0,.34],[.08,.3],[.8,.28],[.85,.31],[1,.3]],22);turned([x,t+.42,0],[x,t+.54,0],[[0,.3],[.6,.2],[1,.01]],22);prism([[x+.28,-.02],[x+1.1,-.01],[x+1.1,.01],[x+.28,.02]],[[x+.28,-.02],[x+.3,-.01],[x+.3,.01],[x+.28,.02]],t,t+.38)}
      start('tower')
      // Snorkel box with its two pipes
      box(X(.6),y(.6)-.03,0,.34,.16,.4,.03);for(const s of [.13,-.13])pipe([[X(.6),y(.6)+.1,s],[X(.6)-.5,y(.6)+.26,s],[X(.6)-1.1,y(.6)+.2,s]],.03,7)
      for(const s of [1,-1])blade(X(.72),mid-.05,.5,.92,2.05,s,shade(1.15),.02)
      start('propeller')
      // Rudder, screw and its ring
      const x=X(0)-.12;spar([X(.03),mid-.02,0],[x-.2,mid-.02,0],.05,.05,8);hoop([x-.05,mid-.02,0],[0,.46,0],[0,0,.46],.035,28,6);turned([x-.12,mid-.02,0],[x+.02,mid-.02,0],[[0,.47],[1,.47]],28)
      for(let k=0;k<3;k++){const a=k/3*TURN,q=(e,w,d)=>[x-.05+d,mid-.02+Math.cos(a+w)*e,Math.sin(a+w)*e];for(const d of [1,-1])face([q(.06,0,.04),q(.28,-.35,.07),q(.42,0,0),q(.28,.4,-.07)],null,[d,0,0])}
      prism([[x-.72,-.015],[x-.3,-.015],[x-.3,.015],[x-.72,.015]],[[x-.66,-.015],[x-.3,-.015],[x-.3,.015],[x-.66,.015]],mid-.55,mid+.3);pipe([[X(.02),mid-.45,0],[x-.32,mid-.62,0],[x-.32,mid+.36,0]],.03,6)
      start('charges')
      // The spar turns down from the bow and carries 135 pounds of powder
      const n0=[X(1)-.1,mid-.5,0],n1=[X(1)+4.9,mid-.72,0];spar(n0,n1,.055,.04,9);turned(n1,[n1[0]+.62,n1[1],0],[[0,.03],[.12,.13],[.75,.13],[1,.03]],16);for(const a of [.3,1.5,2.7])spar([n1[0]+.6,n1[1],0],[n1[0]+.7,n1[1]+.1*Math.sin(a),.1*Math.cos(a)],.012,.012,4);spar([X(.985),mid+.35,0],[n1[0]-2.6,n1[1]+.1,0],.018,.018,5)
      if(fine)for(let p=.16;p<.86;p+=.028)for(const s of [1,-1])for(const k of [.25,.8]){const w=read(c.hull,p)*Math.sin(k*Math.PI*.5+.35);ball([X(p),skinAt(p,w),s*w],.013,4)}
    })
    if(detail)using({kind:4,colour:[.06,.09,.1]},()=>{for(const p of [.3,.7])for(const s of [1,-1])turned([X(p),y(p)+.2,s*.27],[X(p),y(p)+.2,s*.31],[[0,.055],[.8,.055],[1,.004]],10);for(let i=0;i<10;i++)for(const s of [.12,-.12]){const p=.34+i*.035;turned([X(p),y(p)-.01,s],[X(p),y(p)+.03,s],[[0,.04],[.7,.04],[1,.004]],8)}})
    using({kind:2,colour:[.16,.1,.055]},()=>{box(X(1)+4.2,0,0,.16,mid-.79,.16);box(X(1)+4.2,0,0,.5,.1,.5)})
    const [x,h]=c.points.ensign;using({kind:0,colour:[.2,.13,.07]},()=>spar([x,y(c.staff[0])-.1,0],[x,h+.12,0],.03,.02,7))
  }
  /** Fittings of the USS Holland: ventilators, the lid of the dynamite gun and of the bow tube, a rail. */
  function holland(){
    steel(()=>{for(const [p,h] of [[.45,1],[.7,.95]]){const x=X(p),y=top(p);turned([x,y-.05,0],[x,y+h,0],[[0,.12],[.9,.1],[1,.11]],12);turned([x-.04,y+h,0],[x+.2,y+h+.1,0],[[0,.1],[.5,.15],[1,.2]],12)}
      turned([X(.83),top(.83)-.2,0],[X(.88),top(.88)+.28,0],[[0,.2],[.9,.18],[1,.21]],16);hoop([X(.995),-.98,0],[0,.36,0],[0,0,.36],.05,20,5)},shade(.8))
    if(fine)fit.railing([[X(.28),top(.28),.3],[X(.42),top(.42),.35],[X(.53),top(.53),.35]],{heights:[.45,.85],step:1})
  }
}
