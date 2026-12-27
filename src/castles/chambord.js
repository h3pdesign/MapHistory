import {surveyed} from './survey.js'
import {drum,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {arc,ASHLAR,at,CLOTH,frame,LEAVES,PAVING,PLAIN,PLASTER,rect} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. P(u, v): u runs along the front to the canal from the chapel to
// the wing of the king, v from that front into the court. 0 is the level of the court less a metre.
const {P,F,ring,box,bear,turn}=turned(-30,-30,50.4)
const STONE='#f0e8d6',TRIM='#f3eddf',SLATES='#7e868f',LEAD='#8391a3',WORN='#a29c8f',INLAY='#7a7f86'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-94,14],[24,-88],[112,-14],[112,20],[-26,104],[-60,60]]]
// Moat, canal and the river Cosson, over which the garden is an island; the terraces round the towers stand in the water too.
const SAND='#d8cdb4',WATERS=[[-143,-166],[-112,-203],[-106,-204],[76,-208],[80,-236],[276,-236],[276,-62],[254,-52],[257,95],[262,105],[267,111],[231,153],[224,149],[218,147],[218,113],[76,117],[72,104],[72,60],[60,8],[-60,8],[-75.5,0],[-79,-137],[-82,-135],[-81,-121],[-91,-121],[-92,-134],[-94,-136],[-101,-136],[-102,-164],[-137,-164]]
const GARDEN=[[-76,-164.5],[210,-174.5],[216,108],[94,108],[90.5,-24.5],[-70,-20.5]]
const story=(name,text)=>({item:{name,text}})
// Levels: the windows of the three storeys, the double mouldings between them, the terrace on the roof.
const ROWS=[[2,4.3],[8.9,4.3],[15.6,3.9]],BELTS=[[1.05,.3,.22],[7,.24,.16],[8.1,.24,.2],[13.7,.24,.16],[14.8,.24,.2]],TERRACE=22
const KEEP=box(-19.5,0,26,45),TOWERS=[[-19.7,.2],[26,.2],[26,45],[-19.5,45]]
const inKeep=(x,z)=>{const [a,b]=[x+30,z+30],u=a*.7705-b*.6374,v=a*.6374+b*.7705;return u>-19&&u<25.5&&v>.4&&v<44.6}

function more(k,ground){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#5c6570'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:INLAY})
  Object.assign(o,extras(k,m,o),{ring});keep(k,m,o);roofs(k,m,o);crown(k,m,o);wings(k,m,o);court(k,m,o);garden(k,m,ground)
})}

function keep(k,m,o){
  const {cross,strips,lines,rail}=o,{loose,block}=m
  k.using(story(['Keep','Donjon'],['Francis I had the keep begun in 1519: a square with a round tower at each corner, four halls that meet in a cross, and in the middle the stair with two flights that never meet.','Franz I. ließ den Donjon 1519 beginnen: ein Quadrat mit einem runden Turm an jeder Ecke, vier Säle, die sich im Kreuz treffen, und in der Mitte die Treppe mit zwei Läufen, die sich nie begegnen.']),()=>{
    const open=[],big=[2.35,{}],half=[1.05,{n:1}],arched=(f,u,y,h,w=2.3)=>open.push(...cross(f,u,y,w,h,{n:2,cross:[.42,.7],kind:'rect',panes:4}))
    const put=(f,u,[w,own],rows=ROWS)=>{for(const [y,h] of rows)open.push(...cross(f,u,y,w,h,{cross:[.4,.74],panes:4,...own}))}
    const loggia=(f,u,y,h,w=2.7)=>{open.push([f.at(u),y,'round',w,h,2.6,'stone']);loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2,.26,.1,10))}
    // Arched windows of the top floor in the middle of the fronts.
    const topped=(f,u)=>{const [y,h]=ROWS[2];open.push([f.at(u),y,'round',2.3,h+.3,.35,'pane']);loose(TRIM,PLAIN,()=>{m.arch(f,u,y,y+h+.3-1.15,1.15,.24,.08);block(f,u-.09,u+.09,y,y+h+.2,-.06,-.3);block(f,u-1.1,u+1.1,y+1.3,y+1.48,-.06,-.3);block(f,u-1.1,u+1.1,y+2.75,y+2.93,-.06,-.3)})}
    // The front to the canal.
    {
      const f=F(16,0,-9.5,0),at=[1.7,5,9.6,12.75,15.9,20.4,23.8]
      put(f,at[0],big);put(f,at[1],half);put(f,at[5],half);put(f,at[6],big)
      for(const u of at.slice(2,5)){put(f,u,big,u===at[3]?[ROWS[1]]:ROWS.slice(0,2));topped(f,u)}
      open.push([f.at(at[3]),1.3,'rect',2,4.7,.6,'door'])
      strips(f,[3.3,6.5,8,11.2,14.3,17.5,18.9,22.1],1.4,7,{});strips(f,[3.3,6.5,8,11.2,14.3,17.5,18.9,22.1],8.4,13.7,{});strips(f,[3.3,6.5,8,11.2,14.3,17.5,18.9,22.1],15.1,20.6,{})
    }
    // The front to the entrance, with two storeys of open arches beside the south tower.
    {
      const f=F(-9.5,45,16,45)
      for(const u of [2.3,6]){loggia(f,u,15.3,4.7);loggia(f,u,8.6,4.8);for(const y of [2.2,5.3])open.push(...cross(f,u,y,.95,1.2,{n:1,cross:[],panes:2,rim:.12}))}
      for(const u of [9.7,12.9,16.1]){put(f,u,big,[ROWS[1]]);topped(f,u)}
      open.push(...cross(f,12.9,2.6,2.2,4.2,{cross:[.35,.7],panes:4}));for(const u of [9.7,16.1]){open.push([f.at(u),1.2,'round',2.1,2.7,.9,'dark']);open.push(...cross(f,u,4.5,2.2,2.1,{cross:[],panes:3}));loose(TRIM,PLAIN,()=>m.arch(f,u,1.2,2.85,1.05,.25,.1))}
      put(f,20.3,half);put(f,23.6,big)
      strips(f,[.5,4.15,7.85,11.3,14.5,17.7,19,21.8],1.4,7,{});strips(f,[.5,4.15,7.85,11.3,14.5,17.7,19,21.8],8.4,13.7,{});strips(f,[.5,4.15,7.85,11.3,14.5,17.7,19,21.8],15.1,20.6,{})
      loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++){const g=F(-1.6-i*.35,45,8.4+i*.35,45);block(g,0,g.long,-.5,1.2-i*.28,2.6+i*.38)}})
    }
    // The sides to the court; the arches lead to the galleries.
    for(const [f,near] of [[F(26,35,26,10),1],[F(-19.5,10,-19.5,35),0]]){
      const L=f.long,q=u=>near?L-u:u
      for(const u of [2.2,5.8]){loggia(f,q(u),15.3,4.7,2.6);loggia(f,q(u),8.6,4.8,2.6)}
      for(const u of [9.4,12.6,15.8]){put(f,q(u),big,ROWS.slice(0,2));topped(f,q(u))}
      put(f,q(19.6),half);put(f,q(22.9),big)
      for(const [a,b] of [[1.4,7],[8.4,13.7],[15.1,20.6]])strips(f,[4,7.7,11,14.2,17.4,18.6,21.2].map(q),a,b)
    }
    k.solid(KEEP,-4,TERRACE,{openings:open,top:['#b3aa9a',CLOTH]})
    const outside=(f,i)=>{const [x,z]=f.at(f.long/2,.4);return !inKeep(x,z)}
    for(const f of [F(16.5,0,-10,0),F(-10,45,16.5,45),F(26,35.5,26,9.5),F(-19.5,9.5,-19.5,35.5)]){
      lines(f,[...BELTS,[20.55,.2,.14],[21.55,.5,.75]]);brackets(f);m.balustrade(f,0,f.long,TERRACE,{h:1.05,out:.5,every:2.7,step:.36,ink:TRIM})
    }
    function brackets(f){loose(TRIM,PLAIN,()=>{const n=Math.max(2,Math.round(f.long/.85));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;block(f,u-.17,u+.17,20.75,21.6,.62,-.1,.12);k.beam(o.spot(f,u-.4,.2,21.5),o.spot(f,u+.4,.2,21.5),.12,.12)}})}
    // The four towers. Each window: bearing from the front, 0 half, 1 whole, 2 small ones of the stairs, 3 two small ones.
    const W={0:[[-32,1],[-15,0],[23,3],[47,2]],1:[[11,1],[29,0],[-25,3],[-45,2]],2:[[158,1],[175,0],[120,1],[103,0],[205,3],[227,2]],3:[[155,3],[135,2],[218,1],[235,0],[275,1],[258,0]]}
    TOWERS.forEach(([u,v],i)=>{
      const [x,z]=P(u,v),flats=[],wins=[]
      for(const [a,t] of W[i]){const w=[1.7,2.95,1.3,1.3][t],f=side(x,z,10,bear(a),w);flats.push([bear(a),w])
        if(t<2)for(const [y,h] of ROWS)wins.push(...cross(f,f.long/2,y,t?2.35:1.1,h,{n:t?2:1,cross:[.4,.74],panes:4}));else for(const y of t===3?[9.8,17.4]:[2.4,5.6,9.6,12.4,16,18.6])wins.push(...cross(f,f.long/2,y,.75,1.15,{n:1,cross:[],panes:0,rim:.12}))}
      const r=drum(x,z,10,flats,40);k.solid(r,1,TERRACE,{openings:wins,top:['#b3aa9a',CLOTH]});k.cone(x,z,10.75,10.25,-5,1.1,48)
      loose(TRIM,PLAIN,()=>{for(const [y,h,e] of BELTS)k.cone(x,z,10+e*.6,10+e,y,y+h,48);k.cone(x,z,10.1,10.75,21.55,TERRACE+.05,48)})
      const all=facesOf(round(x,z,10,16));for(const f of all)if(outside(f)){const c=f.long/2;if(!W[i].some(([a,t])=>{const q=side(x,z,10,bear(a),1),[p,e]=q.at(.5),[s,t2]=f.at(c);return Math.hypot(p-s,e-t2)<(t===1?1.75:1.1)}))for(const [a,b] of [[1.4,7],[8.4,13.7],[15.1,20.6]]){const g=side(x,z,9.98,Math.atan2(f.n[0],-f.n[1])*57.2958,.6);strips(g,[g.long/2],a,b,{w:.45})}}
      for(const f of facesOf(round(x,z,10,36)))if(outside(f))brackets(f)
      rail(round(x,z,10.5,28),TERRACE,{h:1.05,keep:outside})
    })
  })
}

/** Chimneys, dormers and small stairs of Chambord: each stands where photographs from five sides place it. */
function extras(k,m,o){
  const {loose,block}=m,{cross,strips,lines,pinnacle,spot}=o
  const disc=(f,u,y,r,n=16,part=360)=>k.polygon(Array.from({length:n},(_,j)=>{const a=(180+j/(n-(part<360))*part)/57.2958;return spot(f,u+Math.cos(a)*r,.07,y+Math.sin(a)*r)}))
  const gem=(f,u,y,a,b,from=-1,to=1)=>k.polygon([[0,Math.max(-1,from)*b],[a,0],[0,Math.min(1,to)*b],[-a,0]].filter(([,q])=>q>=from*b-.01&&q<=to*b+.01).map(([i,j])=>spot(f,u+i,.07,y+j)))
  /**
   * A chimney at P(u, v) up to the height top. w, d: its shaft; foot: where the shaft leaves its broad base, 0 for none; base: width of that
   * base; style: 'ring' or 'lozenge'; head: 'crown' of points, 'hat' with two gables or a flat 'slab'; a: turn against the castle.
   */
  function chimney(u,v,top,{w=1.6,d=1.1,foot=0,base=3.7,style='lozenge',head='hat',a=0,y0=21.9}={}){
    const [x,z]=P(u,v),q=(e,[l,b]=[w,d])=>rect(frame(x,z,turn+a),l+e,b+e),deep=Math.min(base,base*d/w),cap=top-(head==='crown'?1.5:head==='hat'?.8:.45),from=foot||y0
    k.using({ink:STONE,kind:ASHLAR},()=>{if(foot)k.solid(q(0,[base,deep]),y0,foot);k.solid(q(0),from,cap-.35)})
    loose(TRIM,PLAIN,()=>{
      k.solid(q(.22),cap-1.25,cap-1.1);k.solid(q(.3),cap-.4,cap-.2);k.solid(q(.55),cap-.2,cap)
      if(head==='crown'){const g=frame(x,z,turn+a);for(const i of [-1,0,1])for(const j of [-1,1]){const [c,e]=at(g,i*(w/2-.02),j*(d/2-.02));pinnacle(c,cap,e,i?1.5:1.25,.2)}k.solid(q(-.35),cap,cap+.45)}
    })
    if(head!=='crown'){const g=frame(x,z,turn+a);const e=w/2+.25,c=q(.5),[r,s]=[at(g,-e,0),at(g,e,0)];o.hip(c,r,s,cap,top,{over:.02,gables:[1,1],ink:WORN,kind:PLAIN,ridge:WORN});k.using({ink:STONE,kind:PLAIN},()=>{for(const [i,j,b] of [[3,0,r],[0,3,r],[1,2,s],[2,1,s]])k.polygon([[c[i][0],cap,c[i][1]],[c[j][0],cap,c[j][1]],[b[0],top,b[1]]])})}
    for(const f of facesOf(q(0).reverse())){
      const c=f.long/2,r=f.long*.27,high=cap-1.35,low=from+.35
      if(style==='ring'||style==='twin'){
        const ys=[],twin=style==='twin',at2=twin?[f.long*.27,f.long*.73]:[c],s=twin?r*.55:r;for(let y=high-3.2;y>low+r;y-=3.1)ys.push(y)
        loose(INLAY,PLAIN,()=>{for(const q of at2){disc(f,q,high-.12,s,10,180);for(const y of ys)disc(f,q,y,s)}if(!twin)for(const y of ys)gem(f,c,y+1.55,r*.4,r*.5)})
        loose(TRIM,PLAIN,()=>{for(const q of at2)for(const y of ys)m.arch(f,q,y,y,s*1.02,.14,.11,14,0,360);for(const e of [.13,f.long-.13])block(f,e-.13,e+.13,low-.3,high,.07)})
      }else if(style==='lozenge')loose(INLAY,PLAIN,()=>{
        const n=Math.max(1,Math.round((high-low)/4.6)),e=(high-low)/n,b=Math.min(1.3,e*.27),t=f.long*.32
        for(let i=0;i<n;i++)gem(f,c,low+(i+.5)*e,t,b);gem(f,c,low,t,b*.8,0,1);gem(f,c,high,t,b*.8,-1,0)
      })
    }
    if(!foot)return
    loose(TRIM,PLAIN,()=>{for(const [y,h,e] of [[y0+.9,.2,.2],[(y0+foot)/2,.22,.22],[(y0+foot)/2+.75,.18,.18],[foot-.75,.2,.22],[foot-.2,.24,.42]])k.solid(q(e,[base,deep]),y,y+h)
      k.solid(q(.7),foot,foot+.5);k.solid(q(.35),foot+.5,foot+.9)})
    for(const f of facesOf(q(0,[base,deep]).reverse())){
      const L=f.long,half=(y0+foot)/2
      strips(f,L>2.6?[.25,L*.3,L*.7,L-.25]:[.25,L-.25],y0+1.1,half,{w:.34});strips(f,L>2.6?[.25,L*.3,L*.7,L-.25]:[.25,L-.25],half+.95,foot-.75,{w:.34})
      loose('#d5cbb6',PLAIN,()=>{disc(f,L/2,foot-1.75,L*.15,10,180);block(f,L*.36,L*.64,half+1.15,foot-1.75,.02)});loose(TRIM,PLAIN,()=>m.arch(f,L/2,half+1.1,foot-1.75,L*.16,.13,.1,10))
      loose(INLAY,PLAIN,()=>{for(const e of [.18,.5,.82])gem({...f},L*e,half+.48,.2,.2);disc(f,L/2,y0+(half-y0)*.62,L*.12);for(const e of [.18,.5,.82])gem(f,L*e,foot-.38,.17,.14)})
      pinnacle(...spot(f,.22,-.22,foot),2.1,.24)
    }
  }
  /** A dormer of two storeys: at P(u, v), looking to the side a, its cornice and its crest at measured heights. */
  function dormer(u,v,a,cornice,crest,{w=3.9,wide=2.1,deep=4.6,n=2,y=TERRACE}={}){
    // The cornice of the photographs is the upper one, on the gable; the windows end under a first one.
    const h=(cornice-y)*.8,[x,z]=P(u,v),f=side(x,z,.02,bear(a),w),mid=h*.5,high=h*.36,top=y+h+.32,rest=crest-top-.9,c=w/2
    o.lucarne(x,z,bear(a),y,{w,h,rows:[[.5,h*.24],[mid,high]],wide,crest:1.5,deep,n,cross:[.6],fancy:false})
    strips(f,[.28,w-.28],y+.1,y+h,{w:.36,out:.16});lines(f,[[y+mid-1.25,.18,.22],[y+mid-.22,.2,.26],[y+h-.75,.16,.18]])
    // The gable: hollow curves up to a narrow head with a shell, under a small pediment.
    const edge=[[.46,0],[.33,.1],[.25,.24],[.21,.42],[.2,.72]].map(([q,e])=>[q*w,e*rest]),plate=[...edge.map(([q,e])=>[-q,e]),...[...edge].reverse()]
    k.using({ink:STONE,kind:PLAIN,loose:true},()=>{for(let i=0;i<edge.length-1;i++){const [q,e]=edge[i],[r,g]=edge[i+1];k.polygon([[-q,e],[q,e],[r,g],[-r,g]].map(([i,j])=>spot(f,c+i,.1,top+j)));k.polygon([[q,e],[-q,e],[-r,g],[r,g]].map(([i,j])=>spot(f,c+i,-.3,top+j)))}})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<plate.length-1;i++)if(i!==edge.length-1)k.beam(spot(f,c+plate[i][0],-.1,top+plate[i][1]),spot(f,c+plate[i+1][0],-.1,top+plate[i+1][1]),.5,.17)
      block(f,c-w*.27,c+w*.27,top+rest*.7,top+rest*.78,.26,-.4);for(const s of [-1,1])k.beam(spot(f,c+s*w*.26,-.08,top+rest*.8),spot(f,c,-.08,top+rest*1.02),.5,.16);pinnacle(...spot(f,c,-.08,top+rest),1,.2);for(const s of [-1,1])pinnacle(...spot(f,c+s*w*.25,-.05,top+rest*.78),.9,.13)})
    loose(INLAY,PLAIN,()=>{const list=w>3?[.1,.3,.5,.7,.9]:[.14,.5,.86],g={...f,at:(q,out=0)=>f.at(q,out+.07)};for(const e of list){gem(f,w*e,y+mid-.65,.2,.2);disc(f,w*e,y+h-.32,.15,8)}disc(g,c,top+rest*.3,w*.13,10,180);gem(g,c,top+rest*.58,.17,.2)})
    for(const s of [0,1]){const e=s?w+.1:-.1;pinnacle(...spot(f,e,.12,y+h-.2),2.6,.22);loose(TRIM,PLAIN,()=>{block(f,e-.22,e+.22,y+mid-1.25,y+h-.2,.3,-.3);block(f,e-.3,e+.3,y+mid-1.6,y+mid-1.25,.36,-.36)})}
  }
  /** A dome of worn stone with ribs on a round or eight-sided wall, and a small open top. */
  function dome(x,z,r,y0,y1,{tip=.36,ribs=8,ink=WORN}={}){
    const h=Math.min(r*.82,(y1-y0)*(1-tip)),c=.15+r*.13,t=y1-y0-h
    k.using({ink,kind:PLAIN},()=>{for(let i=0;i<5;i++){const a=i/5*1.35,b=(i+1)/5*1.35;k.cone(x,z,r*Math.cos(a),r*Math.cos(b),y0+h*Math.sin(a),y0+h*Math.sin(b),20,{under:!i})}k.cone(x,z,r*.24,c,y0+h*.96,y0+h+.12,12)})
    loose('#8d877b',PLAIN,()=>{for(let i=0;i<ribs;i++){const s=turn/57.2958+(i+.5)*6.2832/ribs;let last;for(let j=0;j<=4;j++){const a=j/4*1.3,q=[x+Math.sin(s)*r*Math.cos(a)*1.01,z-Math.cos(s)*r*Math.cos(a)*1.01,y0+h*Math.sin(a)+.04];if(last)k.beam([last[0],last[2],last[1]],[q[0],q[2],q[1]],.14,.12);last=q}}})
    loose('#c9c1b0',PLAIN,()=>{for(let i=0;i<6;i++){const s=i*1.0472;k.box(frame(x+Math.sin(s)*c*.75,z-Math.cos(s)*c*.75,i*60),.13,.13,y0+h+.1,y0+h+t*.5)}k.cone(x,z,c*1.25,c*1.25,y0+h+t*.5,y0+h+t*.58,10);k.cone(x,z,c,.05,y0+h+t*.58,y1,10)})
  }
  /** A round stair tower at P(u, v): wall up to y1, dome and top up to y2, windows on the sides `out`. */
  function turret(u,v,r,y0,y1,y2,{out=[],from=y0,storeys=3,tip=.42}={}){
    const [x,z]=P(u,v),wide=Math.min(1.1,r*.6),open=out.flatMap(b=>Array.from({length:storeys},(_,i)=>i).flatMap(i=>{const f=side(x,z,r,bear(b),wide);return cross(f,f.long/2,from+(y1-from)*(i+.36)/storeys,.62,Math.min(1.7,(y1-from)/storeys*.42),{n:1,cross:[],rim:.12,panes:0,sill:false})}))
    k.solid(drum(x,z,r,out.map(b=>[bear(b),wide]),20),y0,y1,{openings:open})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<=storeys;i++){const y=from+(y1-from)*i/storeys;k.cone(x,z,r+.08,r+.24,y-.28,y,24);if(i&&i<storeys)k.cone(x,z,r+.12,r+.18,y-.85,y-.7,24)}k.cone(x,z,r+.24,r+.4,y1,y1+.28,24)
      for(let i=0;i<8;i++){const [a,b]=arc(x,z,r-.02,turn+22.5+i*45,turn+23.5+i*45,1)[0];k.box(frame(a,b,turn+22.5+i*45),.26,.26,from,y1);pinnacle(a+(a-x)*.08,y1+.28,b+(b-z)*.08,1.3,.16)}})
    loose(INLAY,PLAIN,()=>{for(let i=0;i<8;i++){const f=side(x,z,r+.03,turn+i*45,.6);gem(f,.3,y1-.6,.17,.17)}})
    dome(x,z,r*.96,y1+.28,y2,{tip})
  }
  /** The lantern of lead on a tower: a closed foot, eight arches and a ribbed dome. */
  function cage(x,z,r,y0,y1){
    const h=y1-y0,a=y0+h*.24,b=y0+h*.65,ring=round(x,z,r,8,turn+22.5)
    o.lantern(x,z,r,y0,y1)
    loose(LEAD,PLAIN,()=>{
      for(const [y,e] of [[y0+.1,.12],[a-.35,.2]])k.cone(x,z,r+e,r+e,y,y+.16,20)
      for(const f of facesOf(ring)){const w=f.long,q=w*.36,g={...f};m.arch(g,w/2,b-q-.15,b-q-.15,q,.24,.02,8);k.polygon([spot(f,0,.03,b-.02),spot(f,0,.03,b-q-.1),spot(f,w*.16,.03,b-q*.45),spot(f,w*.4,.03,b-.02)]);k.polygon([spot(f,w,.03,b-q-.1),spot(f,w,.03,b-.02),spot(f,w*.6,.03,b-.02),spot(f,w*.84,.03,b-q*.45)]);block(f,-.17,.17,a,b,.06,-.3)}
    })
  }
  return {chimney,dormer,dome,turret,cage,disc,gem}
}

/** Roofs, dormers, chimneys and small stairs above the terrace. */
function roofs(k,m,o){
  const {hip,bell,cage,chimney,dormer,turret}=o,{loose}=m,slim={w:2.6,wide:1.2,deep:4},thin={w:1.6,d:1.1}
  k.using(story(['Roofs of the keep','Dächer des Donjons'],['A town of chimneys, dormers and small stairs, inlaid with slate instead of the coloured marble of Italy. The court watched the hunt from the terrace.','Eine Stadt aus Kaminen, Gauben und Treppentürmchen, mit Schiefer eingelegt statt mit dem farbigen Marmor Italiens. Von der Terrasse sah der Hof der Jagd zu.']),()=>{
    // Four pavilions between the arms of the cross.
    for(const [a,b,c,d,r,s,top] of [[-17.8,1.6,-1.2,18.6,[-9.7,9.7],[-9.6,9.7],40.3],[7.6,1.6,24.2,18.4,[16,9.4],[16.1,9.4],40],[-17.6,26.2,-1.2,43.2,[-12.2,36],[-5.6,36],38.6],[7.6,25.8,24.2,43.2,[12.4,35.6],[18.6,35.6],38.6]]){
      k.solid(box(a,b,c,d),21.9,24.6);hip(box(a,b,c,d),P(...r),P(...s),24.6,top,{over:.3})
    }
    // Two-storey dormers to the four sides, and lower ones to the arms of the cross.
    for(const q of [[-8,1.4,0,32.1,36.2],[13.5,1.4,0,31.9,36.8],[14.4,43.2,180,30.7,35.5],[-4.2,43.2,180,31.3,33.8,slim],[-9.7,43.2,180,30.8,32.9,slim],[24.4,31,90,31,35.6],[24.4,13.2,90,31,35.6],[-18,13.6,270,31,35.6],[-18,31.4,270,31,35.6]])dormer(...q)
    for(const [u,v,a] of [[-1,12.6,90],[-1,31.5,90],[7.4,12.8,270],[7.4,31.5,270],[-8.5,18.8,180],[15.5,18.6,180],[-9,26,0],[15.5,25.6,0]])dormer(u,v,a,28.4,31.6,{...slim,deep:3.4})
    // Chimneys round the lantern, with rings of slate, and the others of the pavilions.
    const ring={w:2.4,d:2.2,foot:31,base:3.4,style:'ring',head:'crown'}
    for(const [u,v,top,own] of [[8.4,5.7,42.1,ring],[-2.3,6,42.4,{...ring,head:'slab'}],[9.1,38.9,42.1,ring],[-11.8,26.4,41.4,ring],[19.5,16.2,41.5,ring],[12.6,27.4,39.5,{w:2.3,d:1.4}],[-6.1,16.5,40,{w:2.4,d:1.4}],[21.6,10.1,38.9,thin],[-15.5,11.2,39.2,thin],[-7.7,40.5,38.1,{w:2.1,d:1.3,head:'slab'}],[-1.2,32.6,39.6,{...thin,foot:32,base:2.4,head:'slab'}],[8.2,13.8,39,{...thin,foot:32,base:2.4,head:'slab'}],[-4,37,37.1,{w:1.3,d:.9}]])chimney(u,v,top,own)
    // The towers: a wall behind the walk, a roof that rises in a curve, and a lantern.
    TOWERS.forEach(([u,v])=>{
      const [x,z]=P(u,v)
      k.cone(x,z,8.35,8.35,21.9,24.2,40);loose(TRIM,PLAIN,()=>k.cone(x,z,8.4,8.75,24,24.35,40))
      bell(x,z,[[8.8,24.3],[7.5,27.3],[5.9,30.6],[4.4,33.4],[3.2,35.6]],{ink:SLATES});bell(x,z,[[3.22,35.6],[2.45,37.1],[2.1,37.9]],{ink:'#6f7782',kind:PLAIN,n:32});cage(x,z,1.95,37.8,46.5)
    })
    const away=(i,u,v)=>Math.atan2(u-TOWERS[i][0],TOWERS[i][1]-v)*57.2958,big={w:2.5,d:2.5,foot:31.8,base:3.8,style:'ring',head:'crown'},wide={w:2.35,d:1.3}
    for(const [i,u,v,top,own] of [[1,32.7,-1,39.1,wide],[1,21.8,-7.6,43,{...big,style:'twin'}],[1,17.9,-2.9,38.5,thin],[0,-17.1,-6.6,42,{...big,head:'slab'}],[0,-12.6,-2.5,38.9,thin],[0,-27.2,.3,38.4,wide],[2,33.5,43.8,37.8,wide],[2,23.6,50.1,42,big],[2,19.2,47,36.8,thin],[3,-24.7,42.5,40.1,{...big,foot:30.6,head:'hat'}],[3,-20.8,38.8,36.8,{...wide,head:'slab'}],[3,-20,51.6,36.2,{...wide,head:'slab'}]])chimney(u,v,top,{...own,a:away(i,u,v)})
    for(const [i,a,cornice,crest,own] of [[1,2,32.9,36.8],[0,-35,33,37.5],[2,142,31.9,35.3],[3,139,31.3,33.8,slim],[3,-110,31,35]])dormer(TOWERS[i][0]+Math.sin(a/57.2958)*8.6,TOWERS[i][1]-Math.cos(a/57.2958)*8.6,a,cornice,crest,own)
    for(const [i,u,v] of [[0,-19.8,5.2],[1,26.7,5.2],[2,28.3,38.2],[3,-12.6,46.2]]){const a=away(i,u,v);turret(u,v,2.15,21.9,33.8,38.4,{out:[a,a+90,a-90]})}
  })
}

/** The great lantern over the double stair. */
function crown(k,m,o){
  const {loose}=m,{pinnacle,strips}=o,[x,z]=P(3.2,22.4),t=bear(0),ring8=r=>round(x,z,r,8,t)
  k.using(story(['Lantern','Laterne'],['The stair of the keep ends in this lantern, whose top with the lily of France stands 53 m above the ground. Flying buttresses carry the upper part.','Die Treppe des Donjons endet in dieser Laterne, deren Spitze mit der französischen Lilie 53 m über dem Boden steht. Strebebögen tragen den oberen Teil.']),()=>{
    const base=ring8(4.5),open=[]
    for(const f of facesOf(base)){open.push([f.at(f.long/2),22.5,'round',1.9,6.1,.4,'pane']);loose(TRIM,PLAIN,()=>{m.arch(f,f.long/2,22.5,27.65,.95,.24,.1);const c=f.long/2;m.block(f,c-.07,c+.07,22.5,28.4,-.1,-.35);for(const y of [24,25.5,27])m.block(f,c-.95,c+.95,y,y+.14,-.1,-.35)});strips(f,[.3,f.long-.3],22,29.3,{w:.42,out:.2})}
    k.solid(base,21.9,30,{openings:open});k.using({ink:TRIM,kind:PLAIN},()=>{k.solid(ring8(4.75),29.3,29.6);k.solid(ring8(5.1),29.9,30.35)});o.rail(ring8(4.95),30.35,{h:.95,step:.34})
    // An open ring of arches round the head of the stair.
    const at8=(i,r)=>{const a=(t+i*45)/57.2958;return [x+Math.sin(a)*r,z-Math.cos(a)*r]}
    k.solid(ring8(1.25),30,43)
    for(const f of facesOf(ring8(4.25))){
      const w=f.long,c=w/2,r=w*.33,y=33.4,top=35.6,n=8,q=(j,out)=>{const a=j/n*Math.PI;return [c-Math.cos(a)*r,out,y+Math.sin(a)*r]},p=(u,out,h)=>o.spot(f,u,out,h)
      k.using({ink:STONE,kind:PLAIN},()=>{for(let j=0;j<n;j++){const [a,,g]=q(j),[b,,h]=q(j+1);k.polygon([p(a,0,g),p(b,0,h),p(b,0,top),p(a,0,top)]);k.polygon([p(b,-.7,h),p(a,-.7,g),p(a,-.7,top),p(b,-.7,top)]);k.polygon([p(a,-.7,g),p(b,-.7,h),p(b,0,h),p(a,0,g)])}
        for(const [a,b] of [[0,c-r],[c+r,w]])k.solid([f.at(a),f.at(b),f.at(b,-.7),f.at(a,-.7)],30.2,top)})
      loose(TRIM,PLAIN,()=>{m.arch(f,c,30.4,y,r,.2,.1,10);for(const e of [.16,w-.16])m.block(f,e-.2,e+.2,30.4,top,.2)});loose(INLAY,PLAIN,()=>{for(const e of [.2,.8])o.disc(f,w*e,34.9,.2,8)})
    }
    k.using({ink:TRIM,kind:PLAIN},()=>{k.solid(ring8(4.7),35.6,35.9);k.solid(ring8(5),35.9,36.2)})
    // Eight great scrolls lean from its corners against the drum.
    const curve=[[4.4,36.2],[4.45,37.4],[4.1,38.8],[3.4,40.2],[2.6,41.4],[2,42.4],[1.75,43.2]]
    for(let i=0;i<8;i++){
      const p=(r,y,s)=>{const a=(t+i*45)/57.2958;return [x+Math.sin(a)*r+Math.cos(a)*s,y,z-Math.cos(a)*r+Math.sin(a)*s]},web=[[1,36.2],...curve,[1,43.2]]
      k.using({ink:STONE,kind:PLAIN},()=>{for(const s of [-1,1]){const q=web.map(([r,y])=>p(r,y,s*.2));k.polygon(s>0?q:q.reverse())}for(let j=0;j<curve.length-1;j++)k.beam(p(...curve[j],0),p(...curve[j+1],0),.62,.4)})
      loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(const [r,y,e] of [[3.1,37.7,.85],[2.35,39.9,.55]])for(let j=0;j<10;j++){const a=j*.6283,b=a+.6283;k.beam(p(r+Math.cos(a)*e,y+Math.sin(a)*e,s*.24),p(r+Math.cos(b)*e,y+Math.sin(b)*e,s*.24),.12,.14)}})
      const [c,d]=at8(i,4.85);pinnacle(c,36.2,d,2.7,.26);const [e,g]=at8(i,3.75);pinnacle(e,39.6,g,1.5,.2)
    }
    // Between the scrolls a dome with shells.
    k.using({ink:WORN,kind:PLAIN},()=>{for(const [r,y,q,h] of [[2.9,36.2,2.75,37.8],[2.75,37.8,2.2,39.6],[2.2,39.6,1.5,41.6],[1.5,41.6,1.35,43]])k.cone(x,z,r,q,y,h,16)})
    // The drum with its tall windows, a crown of stone, the small lantern and the lily.
    const drum_=[];for(const f of facesOf(ring8(1.6))){drum_.push([f.at(f.long/2),43.5,'round',.68,3,.3,'dark']);loose(TRIM,PLAIN,()=>m.arch(f,f.long/2,43.5,46.16,.34,.12,.06,6))}
    k.solid(ring8(1.6),43,47,{openings:drum_});k.using({ink:TRIM,kind:PLAIN},()=>{k.solid(ring8(1.85),43,43.3);k.solid(ring8(1.8),46.8,47);k.solid(ring8(2.05),47,47.25)})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<8;i++){const [a,b]=at8(i,1.66);k.column(a,b,.15,43.3,46.8,{n:7});const [c,d]=at8(i,1.95);pinnacle(c,47.25,d,1.5,.17);const [e,g]=at8(i,1.6),[u,v]=at8(i,.9);k.beam([e,47.3,g],[u,49.5,v],.26,.3)}})
    k.using({ink:WORN,kind:PLAIN},()=>{for(const [r,y,q,h] of [[1.6,47.25,1.55,48],[1.55,48,1.15,49],[1.15,49,.8,49.6]])k.cone(x,z,r,q,y,h,16)})
    loose(TRIM,PLAIN,()=>{k.cone(x,z,1.05,1.05,49.5,49.7,12);k.cone(x,z,.4,.4,49.7,51.7,10);for(let i=0;i<8;i++){const a=i*.7854;k.box(frame(x+Math.sin(a)*.66,z-Math.cos(a)*.66,a*57.2958),.17,.17,49.7,51.7)}k.cone(x,z,.95,.95,51.7,51.95,12);k.cone(x,z,.8,.25,51.95,52.7,12);k.cone(x,z,.16,.12,52.7,53.1,8)
      for(const a of [-1,1])k.beam([x+a*.05,53,z],[x+a*.42,53.55,z],.13,.16);k.cone(x,z,.2,.02,53,54.4,6)})
  })
}

/** The wings beside the keep and their corner towers. */
function wings(k,m,o){
  const {cross,strips,lines,hip,bell,cage,lucarne,chimney,turret,dome}=o,{loose}=m
  const LOW=[[9,4],[15.2,2.7]],five=[[16.2,2.6],[12.9,1.9],[9.7,1.9],[6.4,1.9],[3.2,1.9]],three=[[16,2.4],[8.9,4],[2.4,3.8]]
  // West tower with the chapel, north tower of the king. Windows: bearing, width, lights and [foot, height] of each.
  for(const [u,v,name,text,wins] of [[-66.9,.9,['Chapel tower','Kapellenturm'],['The chapel fills two storeys of this tower. It was finished under Louis XIV.','Die Kapelle füllt zwei Geschosse dieses Turms. Fertig wurde sie unter Ludwig XIV.'],[[-21,2.1,2,three],[-47,2.1,2,three],[51,.9,1,[[16.1,2.3],[9,3.6],[3.4,1.9]]],[-127,1.5,2,[[9.2,3.9],[3.6,1.5]]],[-160,1.5,2,[[3,3.6]]]]],
    [69.3,-.6,['Tower of Francis I','Turm Franz’ I.'],['The king moved his rooms from the keep to this wing in the 1540s.','In den 1540er Jahren verlegte der König seine Räume aus dem Donjon in diesen Flügel.'],[[27,.75,1,five],[-11,.65,1,[[11.4,1.1],[4.6,1.1]]],[-37,1.7,2,five],[72,2,2,three],[183,1.4,2,five],[150,.65,1,[[12.6,1],[5,1]]]]]])k.using(story(name,text),()=>{
    const [x,z]=P(u,v),flats=[],open=[]
    for(const [a,w,n,list] of wins){const f=side(x,z,10,bear(a),w+.6);flats.push([bear(a),w+.6]);for(const [y,h] of list)open.push(...cross(f,f.long/2,y,w,h,{n,cross:h>2.7?[.4,.74]:h>1.7?[.55]:[],panes:n>1?3:2,rim:n>1?.2:.12}))}
    if(u>0){const f=side(x,z,10,bear(12),1.9);flats.push([bear(12),1.9]);open.push([f.at(.95),1.1,'rect',1.2,2.2,.4,'door'])}
    k.solid(drum(x,z,10,flats,40),-.2,19.4,{openings:open});k.cone(x,z,10.5,10.05,-4,1.1,44)
    loose(TRIM,PLAIN,()=>{for(const [y,h,e] of [...BELTS,[18.75,.2,.16]])k.cone(x,z,10+e*.6,10+e,y,y+h,44);k.cone(x,z,10.08,10.5,19.05,19.45,44)
      const all=[...wins.map(([a,w])=>[a,w/2+.75]),[0,99]];for(let i=0;i<24;i++){const a=i*15+7;if(all.every(([b,w])=>w>9||Math.abs(((a-b+540)%360)-180)*.1745>w)){const g=side(x,z,9.98,bear(a),.6);strips(g,[.3],1.4,7,{w:.42});strips(g,[.3],8.4,13.7,{w:.42});strips(g,[.3],15.1,18.8,{w:.42})}}})
    bell(x,z,[[10.6,19.45],[8.6,22.6],[6.7,26],[5,29.4],[3.7,32],[2.85,34]],{ink:SLATES});bell(x,z,[[2.87,34],[2.25,35.6],[2,36.6]],{ink:'#6f7782',kind:PLAIN,n:32});cage(x,z,1.85,36.5,45)
  })
  const by=(u,v,a,r)=>[u+Math.sin(a/57.2958)*r,v-Math.cos(a/57.2958)*r],crowned={w:1.9,d:1.5,head:'crown',y0:18}
  // Dormers, chimneys and stairs of both towers.
  for(const a of [-21,-47])lucarne(...P(...by(-66.9,.9,a,10)),bear(a),19.2,{w:2.7,h:4.1,rows:[[.9,2.4]],wide:1.4,crest:1.5,deep:5.5,fancy:false})
  chimney(-64.6,-6.3,32.5,{w:1.4,d:1,y0:20,a:20,style:'none'});turret(-58.3,1.6,1.35,17,27.2,29.9,{out:[0,60],from:19,storeys:3,tip:.3})
  for(const [a,w,h] of [[26,1.9,3.6],[-37,2.8,5],[82,2.8,5],[183,1.9,3.8]])lucarne(...P(...by(69.3,-.6,a,9.9)),bear(a),19.2,{w,h,rows:[[.8,h-1.5]],wide:w*.5,crest:w*.8,deep:5.5,n:w>2?2:1})
  for(const [u,v,top] of [[77.1,2.4,32.3],[66.9,-6.9,32.2]])chimney(u,v,top,{...crowned,a:Math.atan2(u-69.3,-.6-v)*57.2958})
  turret(61.1,1.1,1.3,12.6,25.6,28.3,{out:[0,-60],from:14,storeys:3,tip:.3})
  // The oratory of Francis I between his tower and the gallery, with a terrace on top.
  k.using(story(['Oratory of Francis I','Oratorium Franz’ I.'],['A small vaulted room beside the rooms of the king, later used as a chapel.','Ein kleiner gewölbter Raum neben den Gemächern des Königs, später als Kapelle genutzt.']),()=>{
    const open=[],fs=[F(61.4,-7.1,57,-9.2),F(57,-9.2,54.9,-5),F(54.9,-5,54.9,-.5)]
    for(const f of fs){const c=f.long/2;open.push([f.at(c),.9,'round',1.9,3.6,1.4,'dark'],[f.at(c),8.9,'round',1.6,2.7,.35,'pane']);loose(TRIM,PLAIN,()=>{m.arch(f,c,.9,3.55,.95,.22,.1,10);m.arch(f,c,8.9,10.8,.8,.22,.1,10);m.block(f,c-.07,c+.07,8.9,11.5,-.06,-.3)});strips(f,[.3,f.long-.3],1.4,7);strips(f,[.3,f.long-.3],8.4,13.6);lines(f,[...BELTS.slice(0,4),[14.1,.35,.4]]);m.block(f,-.15,f.long+.15,14.3,15.15,.16,-.18);m.block(f,-.2,f.long+.2,15.1,15.3,.26,-.26)}
    k.solid(o.ring([[54.9,-5],[57,-9.2],[61.4,-7.1],[63,-3],[63,2],[54.9,2]]),-4,14.35,{openings:open,top:['#b3aa9a',CLOTH]})
  })
  // The two galleries to the canal over blind arches, with a covered walk behind.
  for(const [a,b,n,king] of [[-57.6,-29,7,0],[35.4,60,6,1]]){
    const f=F(b,-.6,a,-.6),L=f.long,open=[],us=Array.from({length:n},(_,i)=>(i+.5)*L/n),back=F(a,4.6,b,4.6),open2=[],dorm=(king?[2.5,4.5]:[1.5,3.5,5.5]).map(i=>i*L/n)
    us.forEach((u,i)=>{if(!king||i)for(const [y,h] of LOW)open.push(...cross(f,u,y,king||!(i%2)?2.1:1.35,h,{cross:h>3?[.4,.74]:[.55]}))})
    // Blind arches between broad piers that stand in the water.
    const arches=king?[[8.4,5.6],[15.3,4.8],[21.8,5.4]]:[[3.4,5.2],[10.6,5.2],[17.8,5.2],[25,5.2]]
    for(const [u,w] of arches){open.push([f.at(u),-2.6,'round',w,9.3,1.2,'stone']);loose(TRIM,PLAIN,()=>m.arch(f,u,-2.4,6.7-w/2,w/2,.3,.08,12))}
    k.using({ink:STONE,kind:ASHLAR,loose:true},()=>{for(let i=1;i<arches.length;i++)m.block(f,(arches[i-1][0]+arches[i][0])/2-.65,(arches[i-1][0]+arches[i][0])/2+.65,-4,6.1,.55)})
    strips(f,us.slice(1).map(u=>u-L/n/2),8.5,13.7);strips(f,us.slice(1).map(u=>u-L/n/2),14.9,18.5)
    for(let i=0;i<5;i++)for(const [y,h] of LOW)open2.push(...cross(back,(i+.5)*back.long/5,y,2,h,{cross:h>3?[.4,.74]:[.55]}))
    k.solid(box(a,-.6,b,4.6),-4,18.9,{openings:[...open,...open2]});hip(box(a,-.6,b,4.6),P(a+(king?0:1.6),2),P(b-(king?1.6:0),2),19.1,22.9,{gables:[king,1-king]})
    for(const g of [f,back])lines(g,[...BELTS.slice(g===f?1:0),[18.5,.5,.4]])
    for(const u of dorm)for(const [e,q] of [[f,u],[back,L-u]])lucarne(...e.at(q,-.4),e.turn+90,18.9,{w:1.9,h:2.3,rows:[[.75,1.2]],wide:.8,crest:1.25,deep:2.4,n:1})
    const g=F(a,8.2,b,8.2),arcade=[],c=Math.round(L/4.4);for(let i=0;i<c;i++){const u=(i+.5)*L/c,w=L/c-1;arcade.push([g.at(u),1.05,'round',w,5.6,2.4,'stone']);loose(TRIM,PLAIN,()=>m.arch(g,u,1.05,6.65-w/2,w/2,.26,.1,10))}
    k.solid(box(a,4.4,b,8.2),-1,8,{openings:arcade,top:['#b3aa9a',CLOTH]});strips(g,Array.from({length:c+1},(_,i)=>Math.min(L-.3,Math.max(.3,i*L/c))),1.05,7.2);lines(g,[[7.2,.2,.14],[7.75,.35,.4]]);m.balustrade(g,0,L,8,{h:1,every:L/c,step:.36,ink:TRIM})
  }
  // The chapel wing in the west with its open arches, the king's wing in the east.
  k.using(story(['Chapel wing','Kapellenflügel'],['Built under Henry II, finished late in the 17th century.','Unter Heinrich II. gebaut, spät im 17. Jahrhundert vollendet.']),()=>{
    const f=F(-51.2,37,-51.2,11),b=F(-64,11,-64,37),e=F(-64,37,-51.2,37),open=[],us=[4.4,8.9,13.4,17.9,22.4]
    for(const u of us){for(const [y,h] of [[8.7,4.8],[15.2,3.6]]){open.push([f.at(u),y,'round',2.9,h,2.4,'stone']);loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-1.45,1.45,.3,.1,10))}open.push(...cross(f,u,2,2,4.2,{cross:[.38,.72],ink:'#c9b9a0'}));for(const [y,h] of ROWS)open.push(...cross(b,u,y,2.1,h-.4,{cross:[.4,.74]}))}
    k.solid(box(-64,11,-51.2,37),-2,20.9,{openings:open});for(const g of [f,b])for(const [y0,y1] of [[1.4,7],[8.4,13.7],[15,20]])strips(g,[2.1,6.65,11.15,15.65,20.15,24.6],y0,y1,{w:.6});for(const g of [f,b,e])lines(g,[...BELTS,[20.2,.7,.4]])
    hip([P(-64,8),P(-64,37),P(-51.2,37),P(-51.2,8)],P(-57.6,12),P(-57.6,30.8),20.9,31.2);for(const u of [9,18])lucarne(...f.at(u,-.3),f.turn+90,20.9,{w:3,h:3.2,rows:[[.7,2.1]],wide:1.6,crest:1.8,deep:4,fancy:false});for(const u of [6,13,20])lucarne(...b.at(u,-.3),b.turn+90,20.9,{w:2.6,h:3.2,rows:[[.7,2.1]],wide:1.4,crest:1.8,deep:4,fancy:false})
    chimney(-60.1,28.7,31.7,{w:3.2,d:1.2,style:'none',head:'slab',y0:22});chimney(-57.6,16.9,32.9,{w:1.5,d:1,style:'none',head:'slab',y0:28});chimney(-57.4,35.4,28.4,{w:2,d:1.2,style:'none',head:'slab',y0:20});turret(-62.4,38.2,1.95,0,24,27.2,{out:[200],storeys:4,tip:.25})
  })
  k.using(story(['King’s wing','Königsflügel'],['Francis I had his rooms here, with the open stair in the corner of the court.','Hier hatte Franz I. seine Räume, mit der offenen Treppe in der Ecke des Hofes.']),()=>{
    const f=F(55.6,9,55.6,32.6),b=F(67.4,32.6,67.4,9),e=F(55.6,32.6,67.4,32.6),open=[],us=[3.4,8,12.6,17.2,21.2]
    for(const u of us)for(const [y,h] of ROWS){open.push(...cross(f,u,y,2,h-.3,{cross:[.4,.74]}),...cross(b,u,y,2,h-.3,{cross:[.4,.74]}))}
    k.solid(box(55.6,8,67.4,32.6),-4,20.9,{openings:open});for(const g of [f,b])for(const [y0,y1] of [[1.4,7],[8.4,13.7],[15,20]])strips(g,[1.3,5.7,10.3,14.9,19.2,23],y0,y1);for(const g of [f,b,e])lines(g,[...BELTS,[20.2,.7,.4]])
    hip([P(55.6,6),P(55.6,32.6),P(67.4,32.6),P(67.4,6)],P(61.4,12),P(61.4,26.6),20.9,31,{})
    for(const u of [3.6,10.4,17.4])lucarne(...f.at(u,-.2),f.turn+90,20.9,{w:3,h:5,rows:[[.8,2.9]],wide:1.6,crest:3,deep:4});for(const u of [6,14])lucarne(...b.at(u,-.2),b.turn+90,20.9,{w:3,h:5,rows:[[.8,2.9]],wide:1.6,crest:3,deep:4})
    chimney(63.6,30.5,31.6,{w:2.5,d:1.4,head:'crown',y0:20});chimney(60.3,21,32.4,{w:2.9,d:1.2,style:'none',head:'slab',y0:24});chimney(58.2,31.6,29.5,{w:2,d:1.1,style:'none',head:'slab',y0:20});chimney(60.3,7.6,30.8,{w:1.9,d:1.2,y0:20});turret(66.9,31.6,1.8,0,24.6,27.3,{out:[180],storeys:4,tip:.35})
  })
  // The open stairs in the corners of the court.
  for(const [u,v] of [[-48.8,8.4],[52.6,7.6]])k.using(story(['Open stair','Offene Treppe'],['An eight-sided tower with open arches; the stair winds behind them.','Ein achteckiger Turm mit offenen Bögen, hinter denen sich die Treppe windet.']),()=>{
    const [x,z]=P(u,v),r8=round(x,z,2.65,8,turn+22.5),open=[]
    for(const f of facesOf(r8)){for(const [y,h] of [[8.9,3.3],[13.1,3.3],[17.5,3.3],[21.7,2.9]]){open.push([f.at(f.long/2),y,'round',1.2,h,1.2,'dark']);loose(TRIM,PLAIN,()=>m.arch(f,f.long/2,y,y+h-.6,.6,.16,.1));m.balustrade(f,f.long/2-.6,f.long/2+.6,y,{h:.85,every:9,step:.3,out:-.25,pier:.12,ink:TRIM})}strips(f,[.18,f.long-.18],8.2,25,{w:.28,out:.18});lines(f,[[7.4,.35,.35],[12.5,.25,.25],[16.8,.25,.25],[21.1,.25,.25],[25,.4,.4]])}
    k.solid(r8,-1,25.2,{openings:open});dome(x,z,2.7,25.4,u>0?29.2:27.9,{tip:u>0?.36:.12,ink:u>0?'#b0a999':'#77736c'});if(u>0)for(const [a,c] of arc(x,z,2.7,turn+22.5,turn+382.5,8))o.pinnacle(a,25.4,c,1.4,.18)
    // The porch round its foot, with arches to the court and a walk on top.
    const porch=round(x,z,4.8,12,turn),arches=[],seen=f=>{const [a,b]=f.at(f.long/2,.2),p=a+30,q=b+30;return p*.6374+q*.7705>7.9}
    for(const f of facesOf(porch))if(seen(f)){arches.push([f.at(f.long/2),1.05,'round',1.75,5.4,1.6,'dark']);loose(TRIM,PLAIN,()=>m.arch(f,f.long/2,1.05,5.58,.87,.2,.1,8));strips(f,[.2,f.long-.2],1.05,7,{w:.32});lines(f,[[7.2,.2,.14],[7.7,.35,.36]]);m.balustrade(f,0,f.long,8.02,{h:.95,every:99,step:.4,ink:TRIM,pier:.24})}
    k.solid(porch,-1,8.02,{openings:arches,top:['#b3aa9a',CLOTH]})
  })
}

/** The low buildings around the court, with a terrace, and the way over the moat. */
function court(k,m,o){
  const {cross,strips,lines,rail}=o,{loose}=m,top=['#6b6d70',CLOTH],H=8.4
  k.using(story(['Entrance court','Ehrenhof'],['Low buildings close the court towards the village. Their planned upper storeys were never built.','Niedrige Bauten schließen den Hof zum Dorf hin ab. Ihre geplanten Obergeschosse wurden nie gebaut.']),()=>{
    const bays=(f,us,own)=>us.flatMap(u=>cross(f,u,2.5,1.45,3.7,{cross:[.62],panes:4,ink:TRIM,...own})),even=(n,L)=>Array.from({length:n},(_,i)=>(i+.5)*L/n)
    const wall=(f,n,skip=()=>false)=>{const L=f.long,us=even(n,L).filter(u=>!skip(u));strips(f,Array.from({length:n+1},(_,i)=>i*L/n).filter(u=>u>.3&&u<L-.3&&!skip(u)),1.4,7.2,{w:.55});lines(f,[[.9,.25,.18],[7.2,.2,.14],[7.9,.5,.42]]);m.balustrade(f,0,L,H,{h:.95,every:3,step:.4,ink:TRIM});return bays(f,us)}
    const S=F(-53.5,92.1,60.4,88.7),N=F(56.6,75.4,-49,77.5),mid=S.long*.505,w1=F(-64.1,38.5,-63.4,83),w2=F(-49.2,77.5,-51,38.5),e1=F(68.8,80,68,34),e2=F(56.8,34,56.8,75.4)
    const gate=[[S.at(mid),.9,'round',2.9,5.2,3,'dark']],gate2=[[N.at(N.long-51.6),.9,'round',2.9,5.2,3,'dark']]
    k.solid([S.at(0),S.at(S.long),N.at(0),N.at(N.long)],-2,H,{openings:[...wall(S,19,u=>Math.abs(u-mid)<2.6),...gate,...wall(N,18,u=>Math.abs(u-N.long+51.6)<2.6),...gate2],top})
    k.solid([w1.at(0),P(-63.4,91),P(-49.2,91),w2.at(0),w2.at(w2.long)],-2,H-.01,{openings:[...wall(w1,8),...wall(w2,8)],top});k.solid([e2.at(0),e2.at(e2.long),P(56.8,88),P(69,88),e1.at(0),e1.at(e1.long)],-4,H-.01,{openings:[...wall(e1,8),...wall(e2,8)],top})
    // Sand and paving of the court.
    k.using({ink:'#d3c5a4',kind:CLOTH,loose:true},()=>k.lid(box(-51,8,57,78),1.06));k.using({ink:'#c2bcae',kind:PAVING,loose:true},()=>k.lid(box(.2,45,6.6,78),1.1))
    // The gate under a gable.
    loose(TRIM,PLAIN,()=>{for(const f of [[S,mid],[N,N.long-51.6]]){const [q,u]=f;m.arch(q,u,.9,4.65,1.45,.4,.22);for(const a of [-3.3,-2.3,2.3,3.3])m.block(q,u+a-.32,u+a+.32,.9,7.4,.3);m.block(q,u-3.9,u+3.9,7.4,8.5,.5)}});m.gable(S.part(mid-3.9,mid+3.9,.45),8.5,10.6,{thick:1})
    for(const [u,v,r,from] of [[-64,93,10.8,0],[71,89.7,10.6,1]]){
      const [x,z]=P(u,v),list=from?[40,75,110,150,185,220]:[320,285,250,205,170,135],flats=list.map(a=>[bear(a),2]),out=(f)=>{const [a,b]=f.at(f.long/2,.3),p=a+30,q=b+30,uu=p*.7705-q*.6374,vv=p*.6374+q*.7705;return from?uu>68.6||vv>89.3:uu<-63.6||vv>92.1}
      k.solid(drum(x,z,r,flats,40),-4,H+.1,{top,openings:list.flatMap(a=>{const f=side(x,z,r,bear(a),2);return cross(f,1,2.5,1.45,3.7,{cross:[.62],panes:4})})});loose(TRIM,PLAIN,()=>{for(const [y,h,e] of [[.9,.25,.18],[7.2,.2,.14],[7.9,.5,.42]])k.cone(x,z,r+e*.6,r+e,y,y+h,48)});rail(round(x,z,r+.15,30),H,{h:.95,step:.4,keep:out})
      loose('#6b6862',PLAIN,()=>{for(let i=0;i<14;i++){const a=i/14*6.2832;k.beam([x,H+.13,z],[x+Math.sin(a)*r,H+.13,z-Math.cos(a)*r],.1,.06)}})
    }
    // The bridge from the garden to the keep: a landing at the door, a stair to each side and thick parapets.
    k.using({ink:'#ddd3bf',kind:PAVING},()=>{k.solid(box(-1,-12.4,6.5,.2),-5,1.05);k.solid(box(-2.7,-4.4,8.3,.2),-5,1.04);for(let i=0;i<4;i++)k.solid(box(-1.4,-12.4-(i+1)*.55,6.9,-12.3),-5,.85-i*.2);for(const s of [0,1])for(let i=0;i<9;i++){const a=8.3+i*.55;k.solid(s?box(a,-3.1,a+.56,0):box(5.6-a-.56,-3.1,5.6-a,0),-5,.8-i*.25)}})
    k.using({ink:TRIM,kind:ASHLAR},()=>{
      for(const [a,b,c,d,y] of [[-1.05,-12.4,-.25,-3.3,2],[5.75,-12.4,6.55,-3.3,2],[-2.8,-5,-.9,-3.2,2.15],[6.4,-5,8.4,-3.2,2.15],[-3,-14.7,-.9,-11.8,1.75],[6.4,-14.7,8.5,-11.8,1.75],[13.2,-4,15,.2,-.2],[-9.4,-4,-7.6,.2,-.2],[-9.6,-23.6,-7.6,-21.2,1.5],[11.2,-23.6,13.2,-21.2,1.5]])k.solid(box(a,b,c,d),-5,y)
    })
    k.using({ink:TRIM,kind:PLAIN},()=>{for(const [a,b] of [[8.3,13.3],[-2.7,-7.7]]){const [p,q]=[P(a,-3.4),P(b,-3.4)];k.beam([p[0],1.6,p[1]],[q[0],-.2,q[1]],.45,.35);k.beam([p[0],.2,p[1]],[q[0],-1.8,q[1]],.5,1.9)}})
    const half=(rx,rz)=>Array.from({length:17},(_,i)=>{const a=i/16*Math.PI;return [1.8+Math.cos(a)*rx,-22.6+Math.sin(a)*rz]})
    k.solid(ring([...half(10.4,8.4),[-8.6,-24.5],[12.2,-24.5]]),-4,.304,{top:[SAND,CLOTH]});k.using({ink:TRIM,kind:PLAIN},()=>{const [a,b]=[half(10.4,8.4),half(9.6,7.6)];for(let i=0;i<16;i++)if(Math.abs(a[i][0]-1.8)>4||a[i][1]<-15)if(Math.max(a[i][1],a[i+1][1])<-14.6)k.solid(ring([a[i],a[i+1],b[i+1],b[i]]),0,1.2)})
  })
}

/** Water, terraces and the French garden, restored in 2017 after plans of the 18th century; drawn after the aerial picture. */
function garden(k,m,ground){
  const {loose}=m,LAWN='#6f7849',HEDGE='#48602f',flat=(ink,list,y,holes=[])=>k.using({ink,kind:CLOTH,loose:true},()=>k.lid(ring(list),y,holes.map(ring)))
  k.water(ring([[-146,-165],[-113,-207],[250,-216],[262,95],[272,111],[231,158],[214,150],[214,116],[72,121],[70,60],[60,4],[-60,4],[-77.2,0],[-80.2,-134],[-79.9,-119.5],[-93,-119.5],[-95,-138],[-104,-138],[-104,-161]]),-1.95)
  // The far bank in the north and east, where the land is only known in coarse steps.
  k.using({ink:'#627340',kind:CLOTH,loose:true},()=>{
    // Rows from the water up to the land behind: how far away, and which part of the rise.
    const rows=[[-1],[0,0],[16,.3],[32,.72],[52,1]],spot=(i,d)=>P(...i<11?[78+i*16,-211-d]:[251+d+(i-11)*.4,i===11?-211-d:-211+(i-11)*15])
    const at_=(i,[d,part])=>{const [x,z]=spot(i,d);return [x,d<0?-2.6:.2+(ground(...spot(i,52))-.1)*part,z]}
    for(let i=0;i<22;i++)for(let j=0;j<4;j++){const [a,b,c,d]=[at_(i,rows[j]),at_(i+1,rows[j]),at_(i+1,rows[j+1]),at_(i,rows[j+1])];k.polygon([a,b,c]);k.polygon([a,c,d]);k.polygon([c,b,a]);k.polygon([d,c,a])}
  })
  // Terraces of stone round the tower of the king and that of the chapel.
  for(const list of [[[54,-1],[56,-6],[58,-9.5],[60.5,-12.4],[64,-15],[68,-16.2],[72,-16.4],[75.5,-15.7],[79,-14],[82,-11.3],[84,-8],[85,-4],[85,0],[83.8,4.5],[81,9],[78,12],[75.3,13.5],[76,76],[80,77],[83,80],[86,85],[87,90],[86,96],[83,101],[76,104],[70,96],[66,60],[66,2]],[[-51,3],[-52,-3],[-54,-6.5],[-56.5,-9.5],[-60,-12],[-64,-13],[-68,-12.8],[-72,-11.4],[-77,-8.6],[-77,4],[-60,8]]]){
    k.using({ink:'#c9c0ad',kind:ASHLAR},()=>k.solid(ring(list),-4,.35,{top:['#b9ad93',CLOTH]}))
  }
  k.using({ink:'#d5ccb9',kind:ASHLAR},()=>{k.solid(ring(GARDEN),-4,.3,{top:[SAND,CLOTH]});k.solid(ring([[-79.9,-137],[-78.9,-137],[-76.4,-9],[-77.4,-9]]),-4,.95)})
  loose(TRIM,PLAIN,()=>GARDEN.forEach((a,i)=>{const b=GARDEN[(i+1)%6],l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=.38,n=[-(b[1]-a[1])/l*s,(b[0]-a[0])/l*s],q=[0,1].map(j=>i===4?(j?-8.4:12):null);for(const [c,d] of i===4?[[a,[q[1]+20.6,-23]],[[-8.4,-22.2],b]]:[[a,b]])k.solid(ring([[c[0]-n[0],c[1]-n[1]],[d[0]-n[0],d[1]-n[1]],[d[0]+n[0],d[1]+n[1]],[c[0]+n[0],c[1]+n[1]]]),.1,.52)}))
  // The garden stands a little askew to the castle.
  const g=(a,b)=>[a+.03*(b+96),b-.03*a],line=(a,b,c,d,w)=>{const l=Math.hypot(c-a,d-b),x=(b-d)/l*w/2,y=(c-a)/l*w/2;return [[a+x,b+y],[c+x,d+y],[c-x,d-y],[a-x,b-y]]}
  const hedge=(list,h=.75)=>k.using({ink:HEDGE,kind:LEAVES,loose:true},()=>k.solid(ring(list),.2,.3+h,{under:false})),disc=(a,b,r,n=20)=>Array.from({length:n},(_,i)=>[a+Math.cos(i/n*6.2832)*r,b+Math.sin(i/n*6.2832)*r])
  const yew=(a,b,h=1.7)=>{const [x,z]=P(a,b);k.using({ink:'#3d5429',kind:LEAVES,loose:true},()=>k.cone(x,z,.6,.05,.3,.3+h,6))}
  // A bed with hollow corners: half its width, half its length, radius of the corners.
  const bed=(a,b,w,l,r)=>[[1,-1,180,90],[1,1,270,180],[-1,1,360,270],[-1,-1,90,0]].flatMap(([i,j,from,to])=>Array.from({length:6},(_,n)=>{const t=(from+(to-from)*n/5)/57.2958;return [a+i*w+Math.cos(t)*r,b+j*l+Math.sin(t)*r]}))
  const band=(outer,inner,y,ink)=>flat(ink,outer,y,[[...inner].reverse()])
  const border=(outer,inner,h=.75)=>{for(let i=0;i<outer.length;i++){const j=(i+1)%outer.length;hedge([outer[i],outer[j],inner[j],inner[i]],h)}}
  // The ornament at the ends of the beds, as [across, up], half of each: scrolls and a flame of sand with leaves of lawn.
  const SCROLL=[[0,0],[11.6,0],[11.6,3],[11,5.2],[9.8,6.9],[7.5,8.3],[5,8.2],[3,7.2],[0,2.5]],CURL=[[1.2,3.5],[3,5.8],[5.5,6.7],[8,6.4],[9.7,5],[10.2,3.2],[9.4,1.3],[7.8,.7],[6.4,1.6],[6.5,3],[7.7,3.6],[7.5,2.4],[8.3,2],[9,3],[8.6,4.4],[7,5.3],[5.3,5.2],[3.5,4.5],[1.8,2.6]],
    FLAME=[[0,1.5],[2.5,6],[5,8.3],[6.4,10],[7.7,11.7],[8.4,14.2],[8,15.3],[6.7,15.1],[7,16.6],[6.7,18.4],[5.4,19.8],[3.9,20.1],[2.3,19.6],[1.9,21],[2.2,23],[1.5,25.2],[0,27.4]],LEAF=[[1.2,5],[3,9],[4.5,13],[4.9,16],[4.3,18],[3,18.9],[4.7,18.6],[5.8,16.7],[5.2,14.6],[5,13.6],[6.6,14],[7.2,13.6],[6.2,11.3],[5.2,10.2],[3.8,9.2],[2,6.3]]
  for(const [a,b] of [[35,-96],[-37,-95.6]]){
    const at_=list=>list.map(([x,y])=>g(a+x,b+y)),outer=at_(bed(0,0,19,58.5,5)),inner=at_(bed(0,0,17.1,56.6,5)),lawn=at_(bed(0,0,16,55.5,5))
    border(outer,inner);flat(LAWN,lawn,.38);for(let i=-9;i<10;i++)for(const s of [-1,1])if(Math.abs(i)>0)yew(...g(a+s*18,b+i*5.7));for(const s of [-1,1])for(const x of [-9,-3.5,3.5,9])yew(...g(a+x,b+s*57.6))
    const big=at_(disc(0,0,12.5,36)),small=at_(disc(0,0,10.4,36));band(big,small,.46,SAND)
    for(const s of [-1,1]){flat(SAND,at_([[-2,s*12.2],[2,s*12.2],[2,s*14.4],[.7,s*14.6],[0,s*16],[-.7,s*14.6],[-2,s*14.4]]),.46);flat(SAND,at_(disc(s*16,0,3.4)),1.1);hedge(at_(disc(s*16,0,2.4,14)),1)}
    for(const s of [-1,1]){
      const put=(ink,list,y)=>{for(const i of [-1,1])flat(ink,at_(list.map(([x,e])=>[i*x,s*(56-e)])),y)}
      put(SAND,SCROLL,.46);put(SAND,FLAME,.47);put(LAWN,CURL,.54);put(LAWN,LEAF,.55)
      for(const [y,r,h=r] of [[22.7,.75,1.7],[19.3,.95],[17.3,.7],[15.7,.55],[14.2,.35],[10.6,.85,2.4]])flat(LAWN,at_(Array.from({length:12},(_,i)=>[Math.cos(i/12*6.2832)*r,s*(56-y-Math.sin(i/12*6.2832)*h)])),.56)
      flat(SAND,at_(disc(0,s*57.4,2,14)),1.1);hedge(at_(disc(0,s*57.4,.95,10)),1)
    }
  }
  // Strips of flowers beside the middle walk.
  for(const a of [-11.2,9.2])for(const [b,c] of [[-149,-98],[-94,-43]]){hedge(line(...g(a,b),...g(a,c),2.3),.5);flat('#b59c6e',line(...g(a,b+.6),...g(a,c-.6),1.1),.84);for(let i=b+2;i<c;i+=5)yew(...g(a,i),1.3)}
  // Lime trees in rows and in four groves.
  const lime=(a,b,h,r)=>{const [x,z]=P(a,b),e=r*(.9+k.roll()*.2),t=h*(.93+k.roll()*.14);k.using({ink:'#5d4c38',kind:LEAVES,loose:true},()=>k.cone(x,z,.14,.12,.2,h*.34,4,{under:false,over:false}));k.using({ink:['#5c6b35','#66763c','#54632f'][Math.floor(k.roll()*3)],kind:LEAVES,loose:true},()=>{k.cone(x,z,e*.6,e,t*.2,t*.46,6,{over:false});k.cone(x,z,e,e*.7,t*.46,t*.8,6,{under:false,over:false});k.cone(x,z,e*.7,.1,t*.8,t,6,{under:false,over:false})})}
  for(const [a,from,to] of [[-70.5,-151,-39],[-61,-153,-40],[55.5,-156,-45],[65.5,-156,-42],[86,-156,-42]])for(let i=0;i<=22;i++)lime(...g(a,from+(to-from)*i/22),6.3,2.1)
  for(const b of [-25,-4,4.5,98,107.5])for(let i=0;i<18;i++)lime(...g(b>90?103+i*5.2:104+i*5.1,b),b>90?5.6:6,2)
  for(const [a,b] of [[102.5,-155],[153,-155],[102.5,-95.5],[153,-95.5]])for(let i=0;i<10;i++)for(let j=0;j<12;j++)lime(...g(a+i*4.9,b+j*4.95),7.4,2.7)
  // Two long lawns in the east.
  for(const b of [34,73]){const at_=list=>list.map(([x,y])=>g(149.5+x,b+y));border(at_(bed(0,0,47,14.5,4)),at_(bed(0,0,45.3,12.8,4)),.8);flat(LAWN,at_(bed(0,0,44,11.6,4)),.38)}
}

export const castle=surveyed({
  id:'chambord',name:['Château de Chambord','Schloss Chambord'],place:['France','Frankreich'],spot:[1.51718,47.6161],zero:77,survey:170,office:'fr',park:110,reach:150,themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,ring(WATERS)]),
  level:[[box(-50.5,8.3,56,77),1],[ring([[-62,-152],[198,-162],[203,96],[106,96],[102,-37],[-60,-33]]),0],[ring(WATERS),-3.4]],
  look:{loose:true,wall:['#d9ceb6',PLASTER],trim:'#e6dfcf',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its roofs. Fronts, dormers, chimneys and the lantern are drawn by hand after photographs, to about half a metre. The places and heights of the large chimneys, dormers and small stairs are measured in five aerial photographs. The fronts to the side courts and some dormers behind others are estimated, ornament is simplified. The garden follows an aerial picture. The lantern is missing in the survey; its height follows the 53 m that the castle gives. The inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen seiner Dächer. Fronten, Gauben, Kamine und die Laterne sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Orte und Höhen der großen Kamine, Gauben und Treppentürmchen sind in fünf Luftaufnahmen gemessen. Die Fronten zu den Seitenhöfen und einige verdeckte Gauben sind geschätzt, der Schmuck ist vereinfacht. Der Garten folgt einem Luftbild. Die Laterne fehlt in der Vermessung, ihre Höhe folgt den 53 m, die das Schloss angibt. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle with its moat and the French gardens, first laid out in 1734 and restored in 2017.','Das Schloss mit seinem Wassergraben und den französischen Gärten, die zuerst 1734 angelegt und 2017 wiederhergestellt wurden.']]],
  table:[-6,-6,96,322],
  home:[[-18,14,-14],322,16,190],
  sights:[[['Front to the canal','Front zum Kanal'],[-30,12,-30],320,7,165],[['Entrance','Eingang'],[0,12,0],140,17,175],[['Roofs','Dächer'],[-14,32,-12],300,24,62],[['Great lantern','Große Laterne'],[-13,38,-15],20,8,44],[['Open stair','Offene Treppe'],[-62,13,8],112,6,27],[['From above','Von oben'],[-10,0,0],320,60,300],[['French garden','Französischer Garten'],[-75,0,-85],140,34,210]],
  story:[['Francis I was 25 and fresh from his victory in Italy when he had this house begun in the woods of the Sologne in 1519. It was meant for hunting and for show: only 73 days of his long reign are known on which he was here. Who drew the plan is not known; Leonardo da Vinci, who died nearby that same year, may have given ideas for the double stair.','Franz I. war 25 und kam von seinem Sieg in Italien, als er 1519 in den Wäldern der Sologne dieses Haus beginnen ließ. Es diente der Jagd und dem Staunen: Aus seiner langen Regierung sind nur 73 Tage bekannt, an denen er hier war. Wer den Plan zeichnete, ist nicht bekannt; Leonardo da Vinci, der im selben Jahr ganz in der Nähe starb, gab vielleicht Ideen für die doppelte Treppe.'],
    ['The king died in 1547 with the chapel unfinished. Louis XIV completed the wings and saw The Bourgeois Gentleman by Molière and Lully here in 1670. In the Second World War the castle sheltered treasures of the Louvre.','Als der König 1547 starb, war die Kapelle unvollendet. Ludwig XIV. ließ die Flügel fertigbauen und sah hier 1670 Der Bürger als Edelmann von Molière und Lully. Im Zweiten Weltkrieg barg das Schloss Schätze des Louvre.']],
  sources:[['Domaine national de Chambord','https://www.chambord.org/en/le-domaine/histoire-et-patrimoine/histoire-de-chambord'],['Domaine national de Chambord: the lanterns','https://cdn1.chambord.org/fr/wp-content/uploads/sites/2/2024/01/DP-lanternons-Chambord-2024.pdf'],['Domaine national de Chambord: the French gardens','https://www.chambord.org/fr/wp-content/uploads/sites/2/2016/12/DOSSIER-DE-PRESSE-Les-jardins-%C3%A0-la-fran%C3%A7aise..pdf'],['French Ministry of Culture','https://pop.culture.gouv.fr/notice/merimee/PA00098405']]
})
