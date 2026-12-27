import {surveyed} from './survey.js'
import {side} from './facade.js'
import {carpenter,F,front,rail,spot} from './timber.js'
import {ASHLAR,arc,CLOTH,frame,IRON,PLAIN,PLASTER,RUBBLE,TILES,within,WOOD} from './kit.js'

// Roofs and most walls from the survey; the front of the inner gate, the keep and Saint George's Gate by hand after photographs, and all windows, battlements and bridges.
const LIGHT='#ded5c2',TUFF='#dad0bd',GREY='#c6bfb0',WALL='#c6bcaa',TRIM='#c6bba6',TILE='#96634f',OLD='#72564b',DARK='#43372e',OAK='#6d5138',PLANK='#8d7a62'
const plain={windows:null,dormers:false,chimneys:false,finial:0},KEEP=[20.1,9.6]
// The gate of the main castle: two planes left of the bridge, the gate itself a little further back.
const ONE=F([39.9,-2.8],[34.5,-4.95]),TWO=F([34.5,-4.95],[29.9,-5.5]),GATE=F([29.9,-5.15],[22.4,-8.3])
const GEORG=F([105,-185.4],[80.2,-194.9]),YARD=F([81.9,-188.7],[97.6,-182.4])
const TERRACE=[[3.3,-21.2],[22.4,-8.4],[18.2,-2.2],[16.4,2],[6.7,-8.7],[6,-10.2],[2,-16.3]]
const DITCH=[[[-52,72],[-43,38],[-12,-8],[4,-46],[24,-38],[47,-26],[45,-6],[30,24],[-20,62]],[[82,-196],[112,-196],[118,-236],[90,-236]]]
const inGate=(x,z)=>x>22.5&&x<39.7&&z<-3.2&&z>-9,atGeorg=(x,z)=>{const u=(x-105)*GEORG.d[0]+(z+185.4)*GEORG.d[1],o=(x-105)*GEORG.n[0]+(z+185.4)*GEORG.n[1];return u>.4&&u<26.4&&Math.abs(o)<.4}

const tools=k=>{
  const m=carpenter(k,{stone:TUFF,trim:TRIM,roof:TILE,dark:DARK,bar:'#4a4b4a'}),{block,loose,pane,arch}=m
  /** A small window before a wall that has no opening. */
  const port=(f,u,y,w,h,{bars=[2,2],ink=TRIM}={})=>{loose(ink,PLAIN,()=>{for(const [a,b,c,d] of [[-w/2-.12,-w/2,0,h],[w/2,w/2+.12,0,h],[-w/2-.12,w/2+.12,h,h+.12],[-w/2-.18,w/2+.18,-.14,0]])block(f,u+a,u+b,y+c,y+d,.1)});loose('#363e45',PLAIN,()=>block(f,u-w/2,u+w/2,y,y+h,.03));if(bars)loose('#4a4b4a',PLAIN,()=>{for(let i=1;i<bars[0];i++)block(f,u-w/2+w*i/bars[0]-.03,u-w/2+w*i/bars[0]+.03,y,y+h,.06);for(let i=1;i<bars[1];i++)block(f,u-w/2,u+w/2,y+h*i/bars[1]-.03,y+h*i/bars[1]+.03,.06)})}
  /** A window under a flat arch, deep in the thick wall. */
  const w=(f,u,y,wd=1.1,h=1.5,o={})=>pane(f,u,y,wd,h,{frame:.08,ink:'#c5baa3',bars:[2,3],deep:.4,...o}),row=(f,y,us,wd,h,o)=>us.flatMap(u=>w(f,u,y,wd,h,o))
  /** Iron bars before a window. */
  const cage=(f,u,y,wd,h)=>{loose('#2f2d2b',IRON,()=>{const n=Math.round(wd/.24),q=Math.round(h/.3);for(let i=1;i<n;i++)block(f,u-wd/2+wd*i/n-.025,u-wd/2+wd*i/n+.025,y,y+h,.03,-.03);for(let i=1;i<q;i++)block(f,u-wd/2,u+wd/2,y+h*i/q-.025,y+h*i/q+.025,.04,-.02)});return pane(f,u,y,wd,h,{frame:.08,ink:'#c5baa3',bars:null})}
  /** Battlements along the top of a measured wall. */
  const teeth=(path,y,o={})=>k.using({ink:WALL,kind:PLAIN},()=>k.parapet(path,y-.05,{closed:false,thick:.5,breast:.08,high:.8,merlon:1.15,gap:.85,loops:false,...o}))
  /** A piece of a wall that stands free above a roof. */
  const lump=(f,u0,u1,y0,y1)=>k.box(f.frame((u0+u1)/2,-.3),u1-u0,.66,y0,y1)
  /** Steps of a gable that rise along its edge. */
  const steps=(f,u0,y0,u1,y1,n,ink=GREY)=>loose(ink,PLASTER,()=>{for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n,t=Math.max(y0+(y1-y0)*i/n,y0+(y1-y0)*(i+1)/n);lump(f,Math.min(a,b),Math.max(a,b),t-1.5,t+.5)}})
  /** A pent roof before a wall. */
  const pent=(f,a,b,y,out,rise,ink=TILE)=>loose(ink,TILES,()=>{k.quad(spot(f,a,out,y),spot(f,b,out,y),spot(f,b,-.05,y+rise),spot(f,a,-.05,y+rise));k.quad(spot(f,b,out,y-.12),spot(f,a,out,y-.12),spot(f,a,-.05,y+rise-.12),spot(f,b,-.05,y+rise-.12))})
  /** A bridge of planks from a to b, with railings and struts on piers of stone at the distances given. */
  const bridge=(a,b,wide,ya,yb,piers,ground,back=0)=>{
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[1]-a[1])/l*wide/2,-(b[0]-a[0])/l*wide/2],L=F([a[0]+e[0],a[1]+e[1]],[b[0]+e[0],b[1]+e[1]]),R=F([a[0]-e[0],a[1]-e[1]],[b[0]-e[0],b[1]-e[1]]),y=u=>ya+(yb-ya)*u/l
    loose(PLANK,WOOD,()=>{const p=(f,u,d)=>spot(f,u,0,y(u)+d);k.beam([a[0],ya-.1,a[1]],[b[0],yb-.1,b[1]],wide,.2)
      for(const f of [L,R])k.beam(p(f,0,-.2),p(f,l,-.2),.34,.4)
      for(let u=.4;u<l;u+=2.4)for(const [f,s] of [[L,1],[R,-1]]){k.beam(spot(f,u,-s*.1,y(u)-.4),spot(f,u,-s*.1,y(u)+1.15),.17,.17);k.beam(spot(f,u,s*.75,y(u)-.3),spot(f,u,0,y(u)+.7),.12,.12)}
      for(const f of [L,R]){k.beam(p(f,back,1.15),p(f,l,1.15),.2,.14);for(const d of [.45,.8])k.beam(p(f,back,d),p(f,l,d),.07,.16)}
      for(const u of piers)for(const s of [-1,1])for(const f of [L,R])if(u+s*4<l&&u+s*4>0)k.beam(p(f,u+s*.9,-2.4),p(f,u+s*3.6,-.35),.24,.24)})
    for(const u of piers){const c=[a[0]+(b[0]-a[0])*u/l,a[1]+(b[1]-a[1])*u/l];k.using({ink:WALL,kind:ASHLAR},()=>k.box(frame(...c,L.turn),2,wide*.86,ground(...c)-2,y(u)-.42))}
  }
  return {...m,port,w,row,cage,teeth,lump,steps,pent,bridge}
}

function openings(k,ground,data){
  // No trees in the ditch, on the bridges and in the narrow courts, but the old one in the inner court.
  data.around.trees=data.around.trees.filter(([x,z])=>!DITCH.some(r=>within(r,x,z))||Math.hypot(x-3,z-7)<5)
  const {loose,block,arch,pane,slit,door,w,row,cage}=tools(k),list=[],put=(...o)=>o.forEach(q=>list.push(...q))
  // Palas: gable above the rivers, the long side to the town with its bay, the side to the lake.
  {
    const g=F([-50.7,71.1],[-45.2,74.7]),s=F([-42.4,74.5],[-27.1,63.8]),v=F([-25.7,64.2],[-23,62.3]),l=F([-24.6,64.3],[-23.3,63.4]),r=F([-23.1,62.2],[-19.6,59.8]),a=F([-37.5,42.3],[-42.8,49.4]),b=F([-42.8,49.4],[-51.4,68.3]),c=F([-28.4,51.1],[-32.8,46.5])
    put(w(g,3,24.5,.7,.9,{bars:[2,2]}),w(g,4.9,21.3,1.25,1.5),w(g,2.7,18.1,1.15,1.6),w(g,2.8,15,1.4,1.5,{bars:[3,3]}),w(g,2.8,9.4,1.1,1.4));for(const [u,y] of [[1.6,22.8],[4.5,25.6],[2.2,26.7]])put(slit(g,u,y,.35,.3))
    put(w(s,3.4,20.1,1,1.5),w(s,1.2,17,.9,1.5),w(s,3.6,13.9,.95,1.5),w(s,1.1,13.9,.95,1.5),row(s,18.9,[9.4,11.9,14.4,17.2],1.05,1.6),row(s,15.8,[9.3,13,16.8],1.05,1.5),row(s,12.8,[9.7,14],1,1.6),row(s,12.8,[16.4,17.5],.7,1.4,{bars:[2,2]}),row(s,9.6,[2.6,9.8,14.6],.9,1,{bars:[2,2]}))
    put(w(v,1.6,18,1.1,1.4),w(l,.8,14.2,.85,1.4,{bars:[2,2]}),w(l,.8,11,.7,1,{bars:[2,2]}),w(r,1.2,13.6,1,1.3),w(r,2.4,17.6,.9,1.3),[[r.at(1.6),9.2,'pointed',1.1,2.2,.6,'dark']])
    put(w(a,3.5,12.8,1,1.4),w(a,2.2,17.4,.9,1.5));for(const [y,h] of [[17.8,1.5],[12.8,1.5]])put(row(b,y,[1,7.1,13.9,18.6],1.1,h));put(row(b,8.9,[1,4.8,7.1,14,18.6],1.05,1.5),row(b,5.8,[3,8.4],1.2,1.9,{bars:[2,4]}))
    // The court side.
    put(row(c,20.6,[1.7,4.6],1,1.4),row(c,16.6,[1.7,4.6],1.1,1.6),row(c,12.6,[1.7,4.6],1.1,1.7),door(c,1.7,ground(...c.at(1.7,.6)),1.4,2.6,'pointed'),w(c,4.6,8.4,.9,1.2))
    loose('#c9beab',PLASTER,()=>{for(const f of [g,s])for(const y of [17.4,12.1])block(f,f===g?-1.6:0,f===g?f.long+1.6:9,y-(f===g?0:.4),y+.18-(f===g?0:.4),.08)})
  }
  // Chapel of Saint Elizabeth: one long wall, a choir with small arches under its eaves.
  {
    const s=F([-18.6,58],[-7.2,50.4]),n=F([-14.7,44.2],[-19.1,47]),e=F([-19.1,47],[-23.6,49.8]),lancet=(f,u,y,wd,h)=>{loose(TRIM,PLAIN,()=>block(f,u-wd/2-.16,u+wd/2+.16,y-.18,y,.14));loose('#8e8676',PLAIN,()=>{block(f,u-.04,u+.04,y,y+h-wd*.45,-.22,-.3);for(let v=.8;v<h-wd;v+=.8)block(f,u-wd/2,u+wd/2,y+v,y+v+.05,-.22,-.3)});return [[f.at(u),y,'pointed',wd,h,.42,'pane']]}
    put([[s.at(2.1),12.9,'round',.95,1.9,.4,'pane']],lancet(s,8.6,10.6,1.35,3.7),[[s.at(3.4),8.9,'pointed',1,1.9,.6,'dark']],lancet(n,2.6,10.6,1,3.4),door(e,2.4,ground(...e.at(2.4,.6)),1.3,2.6,'pointed'))
    for(const [a,b] of [[[-5.2,49.3],[-2.7,48.5]],[[-2.7,48.5],[-1.3,46]],[[-1.3,46],[-2.1,43.2]],[[-2.1,43.2],[-4.6,41.7]]]){const f=F(a,b);put(lancet(f,f.long/2,9.7,.8,3.3));loose(LIGHT,PLAIN,()=>{for(const u of [.14,f.long-.14])block(f,u-.14,u+.14,5,13.9,.1)});tools(k).frieze(f,.2,f.long-.2,13.75,{every:.66,drop:.42,out:.09,top:.24,ink:'#d2c7b2'})}
  }
  // Hall building on the side of the town.
  {
    const s=F([-3.1,40.5],[24.4,24.1]),n=F([14.9,11.9],[-2,22.1]),o=F([-2,22.1],[-8.9,26.2]),e=F([-16.4,32.1],[-12.2,38.7]),g=F([25.7,23.3],[27.1,22.4])
    put(row(s,16.9,[4.1,7.8,11.2,14.8,18,21.5,25.1,28.4],.95,1.7,{bars:[2,4]}),row(s,13.1,[11.7,15.6],.95,1.5),w(s,7.6,12.4,1,2.6,{kind:'round',bars:[2,4]}),cage(s,19.4,12.6,1.35,2.2),row(s,13,[23.2,28],1,1.8),row(s,10.2,[24.6,28.4],1,1.3),row(s,9.2,[9.4,16.4],.6,.8,{bars:null}))
    put(row(n,16.9,[2.2,5.6,9,12.4,15.8,18.6],.9,1.4),row(n,12.4,[3.8,7.4,11,14.4,17.6],.85,2.2,{bars:[2,4]}));for(const [u,wd] of [[4.6,2.2],[12.6,1.7]])put(door(n,u,ground(...n.at(u,.6)),wd,2.9));put(slit(n,9.4,8.4,.9,.45),slit(n,16.4,8.4,.9,.45),row(o,16.9,[2,5.6],.9,1.4),w(e,2.6,21.4,.8,1.2,{bars:[2,2]}),w(e,5.6,19.6,.8,1.2,{bars:[2,2]}),[[g.at(.85),7.6,'round',1.1,2.7,.8,'dark']])
  }
  // Bower above the lake: two long blocks.
  {
    const a=F([-18.1,-6.2],[-25.2,6.9]),b=F([-25.2,6.9],[-27.1,10]),c=F([-27.1,10],[-31.8,18.1]),d=F([-32.5,18.9],[-35.2,24.5]),e=F([-35.6,25.4],[-38.5,31.3]),f=F([-38.9,32.2],[-41.5,37.5]),top={bars:[2,4]}
    put(row(a,18.8,[3.5,9.1,12],1.1,1.8,top),w(b,1.7,18.8,1.1,1.8,top),row(c,18.8,[1.9,4.1,6.4],1.1,1.8,top),row(a,14.7,[3.5,9.1,12],1.25,1.6),w(b,1.7,14.7,1,1.7,{kind:'round'}),row(c,14.7,[1.9,4.1,6.4],1.25,1.7),slit(a,6.7,14.7,1.4,.35),row(a,10.2,[3.4,7.6,11.8],.95,1.3),w(b,1.8,10.2,.95,1.4),row(c,10.2,[4.4,7.7],.95,1.5),row(a,5.6,[3.4,7.6,11.8],1.05,1.7,{bars:[2,4]}),row(c,6.6,[2.4,4.2],.5,.8,{bars:null}),w(c,7.3,7,.9,1.4),door(b,1.8,ground(...b.at(1.8,.6)),1.3,1.9))
    put(row(d,15.6,[1.3,5.2],1.15,1.5),row(f,15.6,[.8,4.1],1.1,1.5),row(d,17.7,[1.3,5.2],.9,.55,{bars:null}),row(e,17.7,[1.2,5],.9,.55,{bars:null}),w(f,3.9,17.7,.9,.55,{bars:null}),w(d,3.6,11.4,1.2,1.5),w(e,.9,11.4,1,1.5),row(f,11.1,[1.7,4.3],1.05,2,{bars:[2,4]}),w(e,5.6,11.1,1.05,2,{bars:[2,4]}),w(d,4.6,8.3,.8,1.2),w(e,1.9,8.3,.9,1.3))
    const p=F([-30.8,43.3],[-22.5,26.6]),q=F([-20.5,22.7],[-17,16.2]),r=F([-17,16.2],[-13.1,9]),t=F([-11.9,6.8],[-9.2,1]);put(row(p,15.6,[2.4,6,9.6,13.2,16.6],1,1.5),row(p,11.4,[2.4,6,9.6,13.2,16.6],1.05,1.7))
    for(const u of [4.2,12])put(door(p,u,ground(...p.at(u,.6)),1.4,2.6));put(slit(p,8,8.2,.9,.45),row(q,17.2,[2,5.2],1,1.5),row(r,17.2,[2.2,6],1,1.5),row(q,12.6,[2,5.2],1,1.6),row(r,12.6,[2.2,6],1,1.6),row(t,16.8,[1.6,4.6],1,1.4),row(t,12.2,[1.6,4.6],1,1.5));for(const [f,u] of [[r,2.2],[t,1.7],[t,4.7]])put(door(f,u,ground(...f.at(u,.6)),1.4,2.4))
  }
  // Northern house and its corner tower.
  {
    const a=F([-7.1,-15.8],[-16.7,-5.4]),b=F([-4.8,-16.4],[-7.1,-15.8]),e=F([6,-10.2],[2,-16.3]),t=F([2,-16.3],[2.7,-18.9]),u=F([2.7,-18.9],[3.3,-20.9]),n=F([.9,-21.6],[-1.9,-21.1]),v=F([-1.9,-21.1],[-2.5,-18]),y=F([-6.9,-.6],[5.4,-5.5])
    put(w(a,4.4,14.7,1.05,1.4),row(a,16,[10.7,12.6],1.05,1.4),row(a,12.3,[4.4,10.7],1.05,1.4),w(a,12.8,12.3,.8,1.3,{bars:[2,2]}),row(a,8.6,[4.4,10.7],1.1,1.4),slit(a,8.7,7.6,1,.3),w(b,1.2,13.9,1.1,1.4),w(b,1.2,8,1,1.4))
    put(row(e,15.7,[2.2,6],1.1,1.4),row(e,11.7,[3.4,6],1.15,1.2,{kind:'round',bars:[2,2]}),slit(e,4,9.6,.4,.5),slit(e,6.2,9.6,.4,.5),w(t,1.5,14.8,1,1.6,{kind:'round',bars:[2,3]}),w(t,1.4,12.3,.7,.8,{bars:null}),[[t.at(1.3),8.6,'round',1.6,1.5,.35,'pane']],[[u.at(.7),8,'round',.8,1.9,.5,'dark']],w(n,1.4,14.6,1.1,1.4),slit(n,1,11.8,.5,.5),slit(n,1.1,8.6,.6,.5),w(v,1.5,14.6,1,1.4),slit(v,1.6,10.6,.6,.5))
    put(row(y,16,[3,7,11],1,1.4),row(y,11.6,[3,7,11],1,1.5));for(const q of [2.4,5.2,9])put(door(y,q,ground(...y.at(q,.6)),1.4,2.4))
    loose(TRIM,PLAIN,()=>{block(e,0,e.long,14.6,14.85,.12);block(a,3,a.long,11.4,11.6,.1)})
  }
  // The way into the inner court: a passage under a niche, beside the hall building.
  {
    const i=F([5.4,-5.5],[13.9,6.4]),o=F([18.1,6.9],[15.9,4]);put([[i.at(12.5),ground(...i.at(12.5,.6)),'round',2.6,3.2,3,'open']],[[i.at(12.2),10.4,'round',3.7,4.4,.9,'stone']],row(i,16.4,[11.2,13.2],.7,.9,{bars:[2,2]}),slit(i,3.4,8.6,.6,.7),slit(i,7.2,8.2,.6,.6),[[o.at(1.8),4.9,'round',2.4,3.1,2.2,'dark']])
    loose('#9a8f7b',RUBBLE,()=>arch(i,12.2,12.7,12.95,1.85,.2,.06,14))
  }
  // Inner gate: the side to the town, the wing to the terrace, the small court behind it.
  {
    const e=F([31.7,17.9],[41.1,2]),v=F([21.9,-7.5],[17.4,-.9]),c=F([21.5,-.7],[27.7,2.8]),s=F([30.6,20.4],[31.7,17.9]),q=F([30.2,7.2],[26,14.6])
    put(row(e,9.9,[4.1,7.4],1.1,1.2,{bars:[2,2]}),row(e,6.8,[5.4,8.6],1,1,{kind:'round',bars:[2,2]}),row(e,9.6,[13.6,16.4],1.15,1.7,{bars:[3,4]}),w(e,15.2,12.7,.7,.6,{bars:null}),w(e,12.2,12.7,.6,.55,{bars:null}),cage(e,13.4,5.6,.95,1.3),cage(e,8.4,3.9,.7,1),w(s,1.4,7,.8,1,{bars:[2,2]}));for(const [u,y] of [[2,3.6],[5.6,2.6],[10.4,3.2],[14.6,2],[7,-.6],[12,-1.2],[16,3.4],[3.6,-.8]])put(slit(e,u,y,.4,.4))
    put(w(v,1.3,11.3,.8,.8,{bars:[2,2]}),w(v,1.2,8.7,.6,.6,{bars:null}),w(v,3.1,8.7,.7,.7,{bars:[2,2]}),w(v,5.2,8.8,.6,.8,{bars:null}),[[c.at(2.9),4.8,'round',2.9,3.5,3.9,'open']],row(c,10.2,[1.4,3.9,6.2],1.05,1.4),w(c,5.8,6.2,.9,1.2),row(q,8.6,[2,5],.95,1.3),door(q,3.4,5,1.2,2.2))
  }
  // First outer court: brewery and bakery, the houses and the tower above the town.
  {
    const s=F([61.6,-132],[69.8,-152.9]),g=F([53.3,-135.5],[61.6,-132])
    put(row(s,6.6,[2.4,5.4,8.4,11.4,14.4,17.4,20.2],.95,1.3));for(const u of [6.9,16])put(door(s,u,ground(...s.at(u,.6)),1.3,2.3));put(row(g,9.8,[2.6,5],.8,1.1,{bars:[2,2]}),row(g,6.6,[2.2,5,7.4],.9,1.3))
    const h=F([72.4,-117.1],[65.4,-104.7]),i=F([65.4,-104.7],[56.7,-89.2]),o=F([68.6,-95],[72,-101.1]),t=F([72,-101.1],[74.8,-106]),p=F([59.1,-87.9],[62.5,-86]);put(row(h,6.2,[2,5,8,11,13],.95,1.2),row(i,6.2,[2,5.4,8.8,12.2,15.6],.95,1.2),row(o,5.8,[1.6,4.4],.9,1.1),row(o,2,[3],.8,1),row(t,5.8,[2.6],.9,1.1),w(p,1.9,8.4,.8,1,{bars:[2,2]}));for(const [f,u] of [[h,6.5],[i,7.1],[i,13.8]])put(door(f,u,ground(...f.at(u,.6)),1.3,2.3))
    const q=F([80,-113],[75.9,-112.7]),r=F([76.2,-108.6],[79.5,-108.9]);put(w(r,1.6,11.6,.8,1,{bars:[2,2]}),slit(r,1.7,7,.8,.3),slit(q,2,12.6,.7,.3))
  }
  // Saint George's Gate, seen from the court.
  {
    const s=F([81.9,-188.7],[93.3,-184.1]),r=F([93.7,-184],[97.6,-182.4]),q=F([97.1,-177.4],[105.9,-175.1]),e=F([105.3,-173.4],[107.5,-179.6])
    put([[s.at(10.2),ground(...s.at(10.2,.8))-.05,'round',3.4,4,2.6,'open']],door(s,4.6,ground(...s.at(4.6,.6)),1.1,2,'rect'),door(s,7.6,ground(...s.at(7.6,.6)),1.1,1.8,'rect'),row(s,12.2,[2.4,4.6,8.6],.8,.95,{bars:[2,2]}),door(s,6.4,11.5,1.1,2.1,'rect'),w(r,2.2,12.2,.8,.95,{bars:[2,2]}),w(q,2.6,9.2,1.3,1,{bars:[3,2]}),slit(q,6.8,12,.6,.5),w(e,3.2,10,1,1.3),w(e,5.2,11.4,.7,1,{bars:[2,2]}),slit(e,4.6,5.6,.9,.3))
  }
  return list
}

function more(k,ground){
  const {loose,block,arch,pane,slit,door,port,w,cage,teeth,lump,steps,pent,bridge}=tools(k),wall=(ink,kind,f,ring,list,o)=>k.using({ink,kind},()=>front(k,f,ring,list,o)),item=(name,text,draw)=>k.using({item:{name,text}},draw)
  const stack=(x,z,y,h,wd=.9,turn=60)=>{loose('#c9c0ae',PLASTER,()=>{k.box(frame(x,z,turn),wd,wd*.8,y,y+h);k.box(frame(x,z,turn),wd+.16,wd*.8+.16,y+h-.12,y+h)});loose(TILE,PLAIN,()=>k.roof(frame(x,z,turn),wd+.1,wd*.8+.1,y+h,.35,{over:.06}))}
  // Front of the inner gate.
  item(['Inner gate','Inneres Tor'],['The only way into the main castle: a bridge over the ditch, a large gate and a small one for people on foot.','Der einzige Weg in die Hauptburg: eine Brücke über den Graben, ein großes Tor und ein kleines für Fußgänger.'],()=>{
    const small=(f,u,y)=>w(f,u,y,.6,.5,{bars:null}),light='#d3c9b6'
    wall(light,PLASTER,ONE,[[0,-9],[ONE.long,-9],[ONE.long,14.7],[0,14.2]],[...w(ONE,3.1,10.3,1.3,1.6,{bars:[3,4]}),...small(ONE,1.7,13.2),...small(ONE,4.6,13.2),...cage(ONE,3.6,5.9,.8,1.3),...slit(ONE,2,2.6,.4,.4),...slit(ONE,4.8,3,.4,.4)])
    wall(light,PLASTER,TWO,[[0,-9],[TWO.long,-9],[TWO.long,15.4],[0,14.7]],[...w(TWO,2.9,10.3,1.2,1.6,{bars:[3,4]}),[TWO.at(2.2),13.2,Array.from({length:14},(_,i)=>[Math.cos(i*Math.PI/7)*.36,.36+Math.sin(i*Math.PI/7)*.36]),.72,.72,.16,'stone'],...cage(TWO,3.3,5.3,.8,1.1),...slit(TWO,1,3,.4,.4)]);loose('#aa9f8c',PLAIN,()=>arch(TWO,2.2,13.56,13.56,.36,.12,.06,14,0,360))
    wall(light,PLASTER,F([29.9,-5.5],[29.9,-5.15]),[[0,-9],[.35,-9],[.35,15.4],[0,15.4]],[]);const g=GATE,L=g.long;wall(light,PLASTER,g,[[0,-9],[L,-9],[L,15.2],[0,15.4]],[[g.at(3.5),4.75,'rect',3.1,4.05,.7,'stone'],[g.at(.95),4.75,'rect',1.1,4.2,.7,'stone'],...w(g,2.2,10.3,1.2,1.5,{bars:[3,4]}),...w(g,5.8,10.3,1.2,1.5,{bars:[3,4]}),...small(g,.7,13.2),...small(g,3.3,13.2),...small(g,6.4,13.2),...slit(g,3.2,12.4,.25,.25),...slit(g,6.3,12.4,.25,.25)])
    // Behind the frame for the drawbridge: the arch and the small door.
    loose('#8f8573',PLAIN,()=>arch(g,3.5,4.8,7,1.25,.24,-.62,12));loose('#201d1b',PLAIN,()=>{const r=[[-1.25,4.8],[1.25,4.8],...Array.from({length:11},(_,i)=>[Math.cos(i*Math.PI/10)*1.25,7+Math.sin(i*Math.PI/10)*1.25])];k.polygon(r.map(([u,y])=>spot(g,3.5+u,-.62,y)))});loose(DARK,WOOD,()=>{block(g,.5,1.4,4.8,7,-.6,-.75)})
    loose('#c2b7a2',PLAIN,()=>{for(let i=0;i<8;i++)block(TWO,2.6+i*.25,2.85+i*.25,14.7+i*.02,15.1+i*.04,.05+i*.05)});for(const [f,a,b] of [[ONE,14.1,14.6],[TWO,14.6,15.3],[g,15.3,15.1]]){loose(OLD,TILES,()=>{const s=f===g?-.4:0,e=f.long+(f===ONE?0:.35);k.quad(spot(f,s,.5,a),spot(f,e,.5,b),spot(f,e,-1.6,b+1.75),spot(f,s,-1.6,a+1.75))});loose('#4b423b',PLAIN,()=>k.beam(spot(f,0,.5,a-.05),spot(f,f.long,.5,b-.05),.16,.14))}loose('#b0a58f',PLAIN,()=>k.polygon([[1.96,4.76],[5.04,4.76],[5.04,8.78],[1.96,8.78]].map(([u,y])=>spot(g,u,-.67,y))))
    // Turret at the corner.
    const [x,z]=[41.6,-2];for(const b of [350,40,90])for(const [y,wd,h,n] of [[13.7,.8,.9,2],[9.9,1,1.6,3]]){const f=side(x,z,1.86,b,1.2);port(f,.6,y,wd,h,{bars:[2,n]})}loose('#bfb49f',PLAIN,()=>{for(const y of [12.4,9.1])k.cone(x,z,2,2,y,y+.2,14);k.cone(x,z,2,2.1,16,16.4,14)});{const f=side(x,z,1.88,30,1.1);loose('#1f1e1d',PLAIN,()=>block(f,0,1.1,5.4,6.8,.03));loose('#2f2d2b',IRON,()=>{for(let u=.1;u<1.1;u+=.2)block(f,u-.025,u+.025,5.3,6.9,.1,.05);for(let y=5.5;y<6.9;y+=.3)block(f,-.05,1.15,y,y+.05,.11,.05)})}
    stack(30.6,3.4,16,3.2,1,30);stack(32.2,10,12.6,2,.7,30)
  })
  item(['Bridge over the ditch','Brücke über den Graben'],['Drawbridges once closed each of the courts.','Einst verschloss Zugbrücken jeden der Höfe.'],()=>bridge([27.2,-6.4],[37.4,-34.2],5.4,4.75,4.6,[8.5,18.5],ground))
  // Round tower below the bridge.
  for(const [b,y] of [[60,-4.6],[60,-7.4],[115,-4.6],[115,-7.4],[165,-4.6],[165,-7.4],[10,-4.6]])port(side(53.6,-15.55,3.86,b,1.2),.6,y,.75,1.15,{bars:[2,3]})
  // The terrace on its mighty wall, with two supports.
  k.using({ink:WALL,kind:RUBBLE},()=>k.solid(TERRACE,-6,7.9,{top:['#6d7d45',PLAIN]}));{const f=F([22.4,-8.4],[3.3,-21.2]);k.using({ink:'#a0967f',kind:RUBBLE},()=>{block(f,0,f.long,7.2,8.8,.05,-.6);for(const u of [11.4,19.4]){block(f,u-.9,u+.9,-6,5.4,1.6,-.1,2.6);k.quad(spot(f,u-.9,1.6,5.4),spot(f,u+.9,1.6,5.4),spot(f,u+.9,0,8),spot(f,u-.9,0,8))}})}
  // Keep: a round tower with a wooden ring under its roof.
  item(['Keep','Bergfried'],['The round tower beside the hall building stands between the inner gate and the inner court.','Der runde Turm neben dem Dürnitzstock steht zwischen dem inneren Tor und dem inneren Hof.'],()=>{
    const [x,z]=KEEP,r=3.25;k.using({ink:'#c8bca9',kind:ASHLAR},()=>k.cone(x,z,r+.05,r,2,26.6,36));loose(DARK,WOOD,()=>k.cone(x,z,r+.12,r+.3,26.2,26.9,36));k.using({ink:TILE,kind:TILES},()=>{k.cone(x,z,r+.62,r-.1,26.6,27.9,36);k.cone(x,z,r-.1,0,27.9,32,36)});loose('#4c4a45',IRON,()=>k.cone(x,z,.1,.03,31.8,33,6));loose('#b8ac98',PLAIN,()=>k.cone(x,z,r+.1,r+.1,22.3,22.5,36))
    for(const [b,y,wd,h] of [[20,24,1,1.3],[345,24,1,1.3],[75,24,1.05,1.3],[110,24,.9,1.2],[300,24,.9,1.2],[60,20.4,.8,1.1],[95,20.2,.6,.7],[10,19.6,.6,.9],[355,16.4,.8,1.1],[40,16.2,.7,1],[80,16.6,.7,1]])port(side(x,z,r+.02,b,1.4),.7,y,wd,h,{ink:'#b5a48e'})
  })
  // Hoarding along the shield wall between the keep and the northern house.
  {
    const f=F([15.6,3.5],[6.7,-8.7]),i=F([5.4,-5.5],[13.9,6.4]);loose('#54402f',WOOD,()=>{block(f,-3.7,13.4,19.6,21.3,.62,-.05);block(i,2.2,14.6,19.9,21,.25,-.05)});loose(DARK,PLAIN,()=>{for(let u=-3.5;u<13.4;u+=.75)block(f,u-.09,u+.09,19,19.6,.5,-.05,.05);for(let u=-2.6;u<13;u+=2.1)block(f,u-.25,u+.25,20.3,20.6,.64,.55)});loose('#d9d1c2',PLASTER,()=>{const c=f.at(6,-2.2);k.box(frame(...c,f.turn),2.9,2.9,21.4,23.8)});for(const b of [f.turn-90,f.turn+90,f.turn]){const c=f.at(6,-2.2);port(side(...c,1.46,b,1),.5,22.3,.45,.6,{bars:null})}
    loose('#cbbfaa',PLASTER,()=>{for(const [u,y,s] of [[3,12,1.1],[6.4,16,1.4],[9.6,11,1.2],[12.4,14.6,1]])block(f,u-s,u+s,y,y+s*1.1,.03)})
  }
  // Gables with steps, the platform on the Palas with its railing and the box of the stairs.
  {
    const a=F([-31.7,17.9],[-20.9,24.8]),b=F([-32.7,46.4],[-36.5,43.2]),c=F([-37.5,42.3],[-41.3,39.2]);steps(a,0,20.9,6.1,26.5,6);steps(a,6.1,26.5,12.7,20.4,6)
    loose(GREY,PLASTER,()=>{for(const [f,u0,u1,y] of [[b,0,1.6,30.4],[b,1.6,3.3,29.2],[b,3.3,4.9,28],[c,-.9,.5,26.6],[c,.5,2,24.9],[c,2,3.4,23.2],[c,3.4,4.9,21.5]])lump(f,u0,u1,y-2.4,y);const e=F([-28.4,51.1],[-32.8,46.5]);lump(e,0,6.3,28.6,29.6);lump(e,.6,2.4,29.6,30.5);lump(e,4,6.3,29.6,30.9)})
    const r=F([-30.9,49.4],[-46,71.4]);loose('#6b665d',PLAIN,()=>{const [x,z]=r.at(6.4);k.box(frame(x,z,r.turn),3.4,2.2,28.4,31.3);k.box(frame(x,z,r.turn),3.6,2.4,31.3,31.45)});loose('#77736a',PLAIN,()=>k.box(frame(...r.at(8),r.turn),14,2.6,29,29.25));loose('#4a4b4a',IRON,()=>{for(const o of [-1.2,1.2]){for(let u=1.2;u<15;u+=1.2)k.beam(spot(r,u,o,29.2),spot(r,u,o,30.3),.06);for(const y of [29.6,29.95,30.3])k.beam(spot(r,1,o,y),spot(r,15,o,y),.05)}});loose('#5a5852',IRON,()=>k.beam(spot(r,25.6,0,28.8),spot(r,25.6,0,34),.08))
  }
  // Supports at the corners of the Palas, bays of the bower.
  {
    const g=F([-52.2,70.2],[-43.9,75.6]),b=F([-42.8,49.4],[-51.4,68.3]),s=F([-43.9,75.6],[-27.1,63.8]);k.using({ink:GREY,kind:ASHLAR},()=>{block(g,-.1,1.7,3,14.8,.15,-.2,2.6);block(b,b.long-1,b.long+1.6,3,14.6,.15,-.2,2.4);block(g,g.long-1.5,g.long+.1,3,13.8,.15,-.2,1.9);block(s,-.1,1.4,3,13.8,.12,-.2,1.6)})
    const bay=(f,u,y0,y1,wd,out=.95)=>{loose('#c9bea8',PLASTER,()=>block(f,u-wd/2,u+wd/2,y0,y1,out,-.1));loose('#9d927e',PLAIN,()=>{for(const e of [-wd/2+.25,0,wd/2-.25])for(const [h,o] of [[.3,out-.05],[.6,out*.66],[.9,out*.36]])block(f,u+e-.14,u+e+.14,y0-h,y0-h+.3,o)});pent(f,u-wd/2-.15,u+wd/2+.15,y1-.05,out+.2,.75);port(f.part(0,f.long,out),u,y0+(y1-y0-1.2)*.55,.9,1.2)}
    bay(F([-35.6,25.4],[-38.5,31.3]),3.1,14.2,17.2,2.1);bay(F([-32.5,18.9],[-35.2,24.5]),1.6,7.9,10.4,2.6,.8);bay(F([-37.5,42.3],[-42.8,49.4]),6.6,17.2,19.9,1.3,.7);bay(b,10.2,12.4,15,1.3,.8);pent(F([-25.7,64.2],[-23,62.3]),-.1,3.3,20,.35,.7);pent(F([-24.6,64.3],[-23.3,63.4]),-.1,1.7,16.8,.3,.5)
    loose('#514d48',PLAIN,()=>{for(const [f,us,y0,y1] of [[F([-3.1,40.5],[24.4,24.1]),[13.2,23.6,31],8,19.3],[F([-42.4,74.5],[-27.1,63.8]),[8.3],8,21],[F([-18.1,-6.2],[-25.2,6.9]),[10.6],2,21.3],[F([-31.8,18.1],[-32.5,18.9]),[.4],2,20.8],[F([-35.2,24.5],[-35.6,25.4]),[.4],2,18.9],[F([-18.6,58],[-7.2,50.4]),[.4],6,15.6],[F([31.7,17.9],[41.1,2]),[.5],-8,12.2],[b,[11.4],4,20.8]])for(const u of us){const [x,z]=f.at(u,.12);k.cone(x,z,.09,.09,y0,y1,6)}})
  }
  // Stone turret of the chapel: four gables and a spire with a cross.
  item(['Spire of the chapel','Dachreiter der Burgkapelle'],['A small bell turret of stone.','Ein kleiner Glockenturm aus Stein.'],()=>{
    const c=[-10.6,43.3],g=frame(...c,58),W=2.7;k.using({ink:'#cabda6',kind:ASHLAR},()=>k.box(g,W,W,14,20.3));for(const b of [58,148,238,328]){const f=side(...c,W/2,b,W);k.using({ink:'#cabda6',kind:ASHLAR},()=>front(k,f,[[0,20.2],[W,20.2],[W/2,23]],[[f.at(W/2),20.4,'round',.42,1.5,.3,'dark']],.01));for(const u of [.85,1.85]){loose('#2a2623',PLAIN,()=>block(f,u-.24,u+.24,17.6,19.2,.02));loose('#b9ad98',PLAIN,()=>arch(f,u,17.6,19.2,.24,.12,.06,6))}loose('#b9ad98',PLAIN,()=>{block(f,0,W,20.1,20.3,.07);for(const u of [.12,W-.12])block(f,u-.12,u+.12,14,20.2,.08)});loose(TILE,PLAIN,()=>{k.beam(spot(f,-.1,-.1,20.2),spot(f,W/2,-.1,23.1),.42,.1);k.beam(spot(f,W+.1,-.1,20.2),spot(f,W/2,-.1,23.1),.42,.1)})}
    loose('#9b917f',ASHLAR,()=>k.cone(...c,1.1,.15,20.6,27.6,8));loose('#8f8573',PLAIN,()=>{k.cone(...c,.16,.42,27.5,27.8,8);k.cone(...c,.42,.2,27.8,28.3,8);k.beam([c[0],28.2,c[1]],[c[0],29.3,c[1]],.2);const u=[g.ux*.45,g.uz*.45];k.beam([c[0]-u[0],28.85,c[1]-u[1]],[c[0]+u[0],28.85,c[1]+u[1]],.2)})
  })
  // Battlements of the outer walls.
  teeth([[-49.2,78],[-41.6,79.9],[-41,78.9],[-27.6,69.2],[-20.7,65.5],[-6.2,56.2],[-4,57.6],[-1.3,57.4],[1,55.9],[2.1,53.8],[2.1,51.7],[.3,48.8],[6.5,42.2],[19,31.2],[20.4,32.4],[22.4,33],[24.4,32.6],[26.1,31.3],[26.4,29.1],[28,26.6],[27.6,22]],8.2)
  teeth([[-20.7,-34.8],[-15.8,-31],[-14.9,-24.5],[-14.8,-18],[-24.4,-7.7],[-26.8,-8.8],[-28.9,-4.6],[-26.7,-3.3],[-39.1,21.7],[-41,21],[-42.8,24.6],[-41.2,25.6],[-51.4,45],[-59.2,41.4]],3.5)
  teeth([[-70.4,74.4],[-68.7,83.9],[-68.1,87.2],[-70.9,89.9],[-65.2,96.1],[-62,93.4],[-59.7,93.5],[-48.3,94.6]],-1.9);teeth([[-59.2,41.5],[-66,57.4],[-64.5,58.1],[-68.4,68.5]],-1.2);teeth([[-42.6,94.2],[-35.7,91.4]],-4.9)
  k.using({ink:WALL,kind:ASHLAR},()=>{
    const curtain=(p,ys,low,thick=.7)=>p.slice(1).forEach((q,i)=>{const f=F(p[i],q),o=thick/2,a=ys[i],b=ys[i+1],s=(u,v,y)=>spot(f,u,v,y),l=f.long;k.quad(s(0,o,low),s(l,o,low),s(l,o,b),s(0,o,a));k.quad(s(l,-o,low),s(0,-o,low),s(0,-o,a),s(l,-o,b));k.quad(s(0,o,a),s(l,o,b),s(l,-o,b),s(0,-o,a));k.quad(s(l,o,low),s(l,-o,low),s(l,-o,b),s(l,o,b));k.quad(s(0,-o,low),s(0,o,low),s(0,o,a),s(0,-o,a));const n=Math.max(1,Math.round(l/2));for(let j=0;j<n;j++){const u=l*(j+.5)/n,y=a+(b-a)*(j+.5)/n;block(f,u-.6,u+.6,y-.2,y+.75,o,-o)}})
    curtain([[1,-21.6],[1.1,-27.6],[-3.4,-28],[-9,-32],[-13.6,-33.6]],[10,9.2,8.6,7.4,6.8],-6);curtain([[1.4,-28],[2.6,-32.6],[1.5,-36],[2.6,-44]],[5.3,5.2,4.6,4.4],-5)
  })
  // Wooden stairs and porch in the inner court.
  {
    const f=F([-2,22.1],[-8.9,26.2]),y=ground(...f.at(3,1.5)),L=f.long;k.using({ink:'#b7ab95',kind:ASHLAR},()=>{block(f,3.6,L,y-.5,y+2.5,2.3,-.1)});loose('#3a332d',PLAIN,()=>block(f,4.4,5.8,y,y+1.7,2.33,2.2));loose('#a89d88',PLAIN,()=>k.stairs([...f.at(.1,1.2),y],[...f.at(3.7,1.2),y+2.5],2,{solidTo:y-.4}));loose(OAK,WOOD,()=>{for(const u of [.3,2.1,3.9,5.7,7.6])k.beam(spot(f,u,2.2,u<3.6?y+Math.max(0,(u-.1)*.7):y+2.5),spot(f,u,2.2,y+5),.18,.18);k.beam(spot(f,0,2.2,y+5),spot(f,L,2.2,y+5),.22,.22);k.beam(spot(f,3.8,2.2,y+3.5),spot(f,L,2.2,y+3.5),.12,.12);k.beam(spot(f,.2,2.2,y+1),spot(f,3.8,2.2,y+3.5),.12,.12);for(let u=4;u<L;u+=.3)k.beam(spot(f,u,2.2,y+2.5),spot(f,u,2.2,y+3.5),.05,.05)});pent(f,-.2,L+.1,y+5,2.6,1.5,OLD)
    const g=F([-30.8,43.3],[-22.5,26.6]),h=ground(...g.at(15,1.2));k.using({ink:'#b7ab95',kind:ASHLAR},()=>block(g,13.6,16.6,h-.5,h+3.1,1.9,-.1));loose('#4f3c2d',WOOD,()=>{block(g,13.6,16.6,h+3.1,h+4,1.9,1.8);for(const u of [13.7,15.1,16.5])k.beam(spot(g,u,1.8,h+4),spot(g,u,1.8,h+5.4),.14,.14);block(g,13.6,13.7,h+3.1,h+5.4,1.9,0);block(g,16.5,16.6,h+3.1,h+5.4,1.9,0)});pent(g,13.3,16.9,h+5.4,2.2,1.1,OLD)
  }
  // Arch between bower and hall building, with the arms of Bavaria and Baden and the year 1523.
  item(['Arch of 1523','Bogen von 1523'],['A passage from the bower to the hall building, with painted arms.','Ein Übergang vom Kemenatenbau zum Dürnitzstock, mit gemalten Wappen.'],()=>{
    for(const [a,b] of [[[-21.9,25.9],[-17.1,30.3]],[[-14.9,27.9],[-19.7,23.3]]]){const f=F(a,b),L=f.long,c=L/2,y=ground(...f.at(c,1));wall(TUFF,ASHLAR,f,[[0,2],[L,2],[L,18.5],[0,18.5]],[[f.at(c),y-.2,'round',4.9,7.2,1.6,'open'],...pane(f,c-1.5,15.2,1.35,1.4,{ink:DARK,frame:.1,bars:[3,2]}),...pane(f,c+1.5,15.2,1.35,1.4,{ink:DARK,frame:.1,bars:[3,2]})]);loose(TRIM,PLAIN,()=>block(f,0,L,14.6,14.8,.1));loose('#e6e0d2',CLOTH,()=>block(f,c-1.2,c+1.2,13.95,14.35,.03));for(const [u,p,q] of [[c-2.3,'#5f8fae','#e6e3da'],[c+2.3,'#b98a45','#8c3a35']]){loose(p,PLAIN,()=>k.polygon([[-.5,14.4],[-.5,13.6],[0,13],[.5,13.6],[.5,14.4]].map(([d,v])=>spot(f,u+d,.04,v))));loose(q,PLAIN,()=>k.beam(spot(f,u-.4,.06,14.2),spot(f,u+.35,.06,13.4),.22,.03))}}
  })
  // Saint George's Gate: one long front between two round towers with pointed roofs.
  item(['Saint George’s Gate','Georgstor'],['Georg the Rich closed the inner castle with this gate in 1494. Above it the arms of Bavaria and Poland: his wife Hedwig was a daughter of the Polish king.','Georg der Reiche schloss 1494 mit diesem Tor die innere Burg. Darüber die Wappen von Bayern und Polen: Seine Frau Hedwig war eine Tochter des polnischen Königs.'],()=>{
    const f=GEORG,L=f.long,ink='#d2c9b8',open=[...w(f,6.7,13.2,1.6,1.25,{bars:[4,2]}),...w(f,11.3,13.2,.85,1.1,{bars:[2,2]}),...w(f,20.2,13.2,1.5,1.2,{bars:[4,2]}),...w(f,1.4,8.6,1.4,.9,{bars:[2,1]}),...w(f,1.7,4.6,1.1,1.1,{bars:[2,2]}),[f.at(9.2),4.4,'round',3,3.7,2.7,'open'],[f.at(5.6),4.4,'rect',1.1,3.6,.8,'dark'],...slit(f,25,11,.6,.35),[f.at(16.8),4.2,'round',2.1,1.05,.7,'dark'],...slit(f,23.4,8.2,.6,.6)]
    wall(ink,PLASTER,f,[[0,-8],[L,-8],[L,14.9],[0,14.9]],open);loose('#a99f8c',PLAIN,()=>{arch(f,9.2,7.95,8,1.75,.26,.1,12,20,160);block(f,7.4,11,8,8.2,.05);});loose(TILE,TILES,()=>k.quad(spot(f,-.2,.5,14.7),spot(f,L+.2,.5,14.7),spot(f,L+.2,-1.4,16.75),spot(f,-.2,-1.4,16.75)));loose('#4b423b',PLAIN,()=>k.beam(spot(f,-.2,.5,14.65),spot(f,L+.2,.5,14.65),.16,.14))
    // The two arms in a frame of stone.
    loose('#d6cfbf',PLAIN,()=>{block(f,13.8,19,7.6,7.95,.4);block(f,13.9,18.9,11.5,11.75,.34);for(const u of [14.05,16.4,18.75])block(f,u-.14,u+.14,7.9,11.6,.28)});for(const [u,bird] of [[15.2,'#c98f4a'],[17.6,'#d9cdbb']]){loose('#7e2f31',PLAIN,()=>block(f,u-1,u+1,7.95,11.5,.06));loose(bird,PLAIN,()=>{k.polygon([[-.14,9.4],[.14,9.4],[.2,10.5],[0,10.9],[-.2,10.5]].map(([a,y])=>spot(f,u+a,.1,y)));for(const s of [-1,1])for(let i=0;i<4;i++)k.beam(spot(f,u+s*.12,.1,10.3-i*.2),spot(f,u+s*.8,.1,10.9-i*.35),.13,.04)});for(const s of [-1,1])loose(u<16===s<0?'#5f8fae':'#b9433c',PLAIN,()=>k.polygon([[-.32,9.4],[-.32,8.7],[0,8.25],[.32,8.7],[.32,9.4]].map(([a,y])=>spot(f,u+s*.45+a,.1,y))))}
    k.using({ink:WALL,kind:RUBBLE},()=>block(f,23.6,25.2,-6,7.2,.2,-.1,3.2))
    for(const [x,z,r,list] of [[102.9,-180.6,5,[[70,13.2],[70,9.8],[20,13.2],[110,13.2]]],[78,-191,4.4,[[330,13.2],[330,9.8],[285,13.2],[285,9.8],[250,12.8]]]])for(const [b,y] of list)port(side(x,z,r,b,1.6),.8,y,1.2,1,{bars:[4,2]})
    // Gallery of wood towards the court, under a roof drawn down over it.
    const y=YARD,G=y.long,floor=11.3;pent(y,-.2,G+.2,14.75,2,2.05);loose(OAK,WOOD,()=>{block(y,0,G,floor-.2,floor,1.75,-.05);block(y,0,G,floor,floor+1.15,1.75,1.67);for(let u=.4;u<G;u+=2.7)k.beam(spot(y,u,1.6,floor),spot(y,u,1.6,14.8),.18,.18);for(let u=.6;u<G;u+=1.45){k.beam(spot(y,u,0,floor-1.3),spot(y,u,.6,floor-.9),.14,.2);k.beam(spot(y,u,.6,floor-.9),spot(y,u,1.6,floor-.2),.14,.2)}});loose('#4d3a2a',PLAIN,()=>{for(let u=.15;u<G;u+=.24)block(y,u,u+.04,floor+.05,floor+1.1,1.77,1.72)})
    const v=F([71.4,-176],[78.4,-185]),V=v.long;pent(v,0,V+1.6,13.3,1.9,1.5);loose(OAK,WOOD,()=>{block(v,0,V+1.2,10.5,10.7,1.6,-.05);block(v,0,V+1.2,10.7,11.8,1.6,1.52);for(let u=.2;u<V+1;u+=2.6)k.beam(spot(v,u,1.5,10.7),spot(v,u,1.5,13.5),.16,.16);for(let u=.6;u<V;u+=1.5)k.beam(spot(v,u,0,9.4),spot(v,u,1.5,10.5),.14,.2)})
    // Covered stairs from the lawn to the gallery.
    {const a=v.at(3.6,2.7),b=y.at(1,2.5),g0=ground(...a);loose('#6b5a48',WOOD,()=>k.stairs([...a,g0],[...b,floor],1.5,{}));const s=F(a,b),l=s.long,h=u=>g0+(floor-g0)*u/l;loose(OAK,WOOD,()=>{for(const o of [-.8,.8]){k.beam(spot(s,0,o,g0+.55),spot(s,l,o,floor+.55),.08,1.15);for(let u=0;u<=l;u+=l/3)k.beam(spot(s,u,o,h(u)),spot(s,u,o,h(u)+2.5),.14,.14)}});loose('#978b79',WOOD,()=>{k.beam(spot(s,-.4,0,h(-.4)+2.55),spot(s,l+.3,0,h(l+.3)+2.55),2.1,.1);for(let u=0;u<l;u+=.55)k.beam(spot(s,u,-1.06,h(u)+2.63),spot(s,u,1.06,h(u)+2.63),.1,.08)})}
    const q=F([97.1,-177.4],[105.9,-175.1]);loose('#cfc6b5',PLASTER,()=>block(q,4.4,5.7,7,21,.75,-.6));loose(TILE,PLAIN,()=>block(q,4.3,5.8,21,21.2,.85,-.7));stack(84.6,-188.6,17,4.4,1.1,111);stack(92.4,-186.9,19,1.8,.7,111);stack(98.6,-184.2,18.6,2.4,.9,111)
  })
  item(['Bridge of Saint George’s Gate','Brücke am Georgstor'],['The bridge over the ditch leads on to the second outer court, beyond the edge of the model.','Die Brücke über den Graben führt weiter in den zweiten Vorhof, jenseits des Modellrandes.'],()=>bridge([97.2,-190.6],[104.5,-222],4.6,4.4,-.2,[7,15.5,24],ground))
}

const pale={...plain,wall:[LIGHT,PLASTER],trim:'#b9ad97',roof:[TILE]},stoneWall={wall:[WALL,ASHLAR],roof:['#8f8674',PLAIN],windows:null,eaves:0,chimneys:false,finial:0},near=(x,z,[a,b],r)=>Math.hypot(x-a,z-b)<r
export const castle=surveyed({
  id:'burghausen',name:['Burghausen Castle','Burg Burghausen'],place:['Germany','Deutschland'],spot:[12.82923,48.15641],zero:413,survey:215,reach:200,more,
  look:{wall:['#d6cbb6',PLASTER],trim:'#bda680',windows:{wide:1,high:1.5,every:3.8,story:3.8},openings,parts:[
    [-38,64,{...pale,eaves:(x,y,z)=>x>22&&x<40&&z<0?0:.3,wall:[TUFF,ASHLAR],roof:null,paintRoof:(x,y,z)=>near(x,z,KEEP,3.4)&&y>26.5?false:x>4&&x<42&&z<22?[OLD]:[TILE],
      bands:(x,y,z)=>near(x,z,KEEP,3.75)||inGate(x,z)?[]:z>70?[[Infinity,GREY,PLASTER]]:x+z*.62>19&&z>22||z>60||x>30?[[Infinity,LIGHT,PLASTER]]:null,name:['Main castle','Hauptburg'],text:['Palas of the dukes at the southern end, bower above the lake, hall building with kitchen and cellars above the town. Begun under Heinrich XIII from 1255.','Palas der Herzöge am südlichen Ende, Kemenatenbau über dem See, Dürnitzstock mit Speisesaal und Kellern über der Stadt. Ab 1255 unter Heinrich XIII. begonnen.']}],
    [-13,49,{...pale,paintRoof:(x,y,z)=>near(x,z,[-10.6,43.3],2.1)&&y>20.3?false:null,bands:(x,y,z)=>z-x*-.62<35?[[Infinity,TUFF,ASHLAR]]:null,name:['Chapel of Saint Elizabeth','Burgkapelle St. Elisabeth'],text:['The inner chapel of the 13th century, given by Heinrich XIII.','Die innere Kapelle aus dem 13. Jahrhundert, eine Stiftung Heinrichs XIII.']}],
    [-19,26,{...pale,bands:()=>[]}],[-13,41,{...pale,wall:[TUFF,ASHLAR]}],
    [-17,-36,{...stoneWall,roof:[TILE],name:['Tower above the lake','Turm über dem Wöhrsee'],text:['A wall tower with a pointed roof.','Ein Mauerturm mit spitzem Dach.']}],
    [33,-20,{skip:true}],
    [54,-16,{...pale,roof:['#565f63',PLAIN]}],
    [60,-147,{...pale,roof:null,name:['Brewery and bakery','Brauhaus und Pfisterei'],text:['They supplied the main castle. Today a café.','Sie versorgten die Hauptburg. Heute ein Café.']}],
    [65,-95,pale],[74,-110,{...pale,name:['Houses above the town','Häuser über der Stadt'],text:['On this side old stairs lead down into the town.','Auf dieser Seite führen alte Stiegen hinab in die Stadt.']}],[70,-90,pale],[78,-111,pale],[60,-76,pale],
    [90,-187,{...pale,eaves:0,wall:['#d2c9b8',PLASTER],bands:(x,y,z)=>atGeorg(x,z)?[]:x<98&&z>-190&&x>81?[[Infinity,'#ddd5c5',PLASTER]]:null}],
    ...[[-16.9,-39.6],[52.45,-135.6],[-41.3,79.5],[52.95,-55],[-66,57.4],[87.2,-154]].map(([x,z])=>[x,z,stoneWall])
  ]},
  about:['Roofs, most walls and the ground come from the official 3D survey of today. The inner gate, the keep and Saint George’s Gate are drawn by hand after about 100 photographs, and so are the windows, battlements and bridges. The sides towards the courts are only partly shown on photographs and otherwise estimated. The inside is not shown.','Dächer, die meisten Mauern und das Gelände stammen aus der amtlichen 3D-Vermessung von heute. Das innere Tor, der Bergfried und das Georgstor sind von Hand nach etwa 100 Fotografien gezeichnet, ebenso Fenster, Zinnen und Brücken. Die Seiten zu den Höfen sind nur teilweise auf Fotografien zu sehen und sonst geschätzt. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The southern end of the castle ridge, with the first outer court up to Saint George’s Gate. Four more courts go on to the north beyond the edge of the model.','Das südliche Ende des Burgbergs mit dem ersten Vorhof bis zum Georgstor. Vier weitere Höfe setzen sich nach Norden über den Rand des Modells hinaus fort.']]],
  home:[[0,2,20],130,18,230],
  sights:[[['Inner gate','Inneres Tor'],[24,6,-4],15,14,75],[['Over the Salzach','Über der Salzach'],[0,0,20],115,9,250],[['Above the lake','Über dem Wöhrsee'],[-25,4,25],290,10,170],[['Inner court','Innerer Burghof'],[-6,8,16],185,50,85],[['Saint George’s Gate','Georgstor'],[91,5,-187],25,14,85],[['From above','Von oben'],[20,0,-50],180,60,420]],
  story:[['On a rock between the Salzach and the Wöhrsee six courts follow one another, each closed by its own gate, ditch and drawbridge. With 1,051 metres it is called the longest castle of the world.','Auf einem Felsrücken zwischen Salzach und Wöhrsee folgen sechs Höfe aufeinander, jeder mit eigenem Tor, Graben und Zugbrücke. Mit 1.051 Metern gilt sie als längste Burg der Welt.'],
    ['Duke Heinrich XIII built the main castle in the second half of the 13th century. The dukes of Lower Bavaria kept their treasure, their wives and their prisoners here. Georg the Rich, afraid of the Turks and the emperor, made it stronger until his death in 1503.','Herzog Heinrich XIII. baute die Hauptburg in der zweiten Hälfte des 13. Jahrhunderts. Die Herzöge von Niederbayern bewahrten hier ihren Schatz, ihre Frauen und ihre Gefangenen. Georg der Reiche verstärkte sie bis zu seinem Tod 1503.']],
  sources:[['Bavarian Palace Administration: the main castle','https://www.burg-burghausen.de/englisch/main/index.htm'],['Bavarian Palace Administration: the first courtyard','https://www.burg-burghausen.de/englisch/c_yard/erster.htm'],['Visit Burghausen: the courts of the castle','https://visit-burghausen.com/weltlaengste-burg/burghoefe']]
})
