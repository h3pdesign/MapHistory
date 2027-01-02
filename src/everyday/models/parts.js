import {dice,landKit} from '../../land/kit.js'
import {figure} from '../../land/soldiers.js'

// What the twelve homes of src/everyday are built of. A home lies with its length along x and is open towards +z, where the visitor stands:
// the wall at -z and the one at -x are whole, the others are cut off low. All in metres.
export const wood=['#7a5535','wood'],dark=['#4a3020','wood'],pale=['#a98355','wood'],clay=['#a5623f','paint'],iron=['#35373a','iron'],brass=['#c39a46','metal'],straw=['#c2a562','fur'],reed=['#a9925a','cloth'],linen=['#e4dccb','cloth'],wicker=['#a37c48','cloth'],stone=['#8f8a80','paint'],bread=['#a86f35','leather'],ember=['#f0702a','shade'],leaf=['#5d7a3a','cloth'],steam=['#dfe3e4','pane']
export const PI=Math.PI,front=-PI/2,turnTo={front:-PI/2,back:PI/2,right:0,left:PI}

/** A kit with larger things for homes. build(k) draws one. bare gives its triangles only, for the walk of src/walks/homes.js. */
export function home(look,build,bare){
  const k=landKit(),{at,box,bar,ball,turned,pad,loft,tube,ring}=k,h={...k}
  h.roll=dice(41)
  /** A person: where the feet stand, where they look (an angle around y), dress as in src/land/unitForms.js. more: long hair (bun, loose, braid, veil, scarf, bonnet, bob), what the hands hold, size. */
  let many=0
  h.person=(place,turn,{size=1,bun,loose,braid,veil,scarf,bonnet,capOf,fringe,extra,...dress},seed=++many)=>at(place,[0,turn,0],()=>{
    const o={head:'bare',hold:'rest',legs:'bare',barefoot:true,...dress},low={sit:.44,ground:.74,kneel:.4}[o.pose]||0
    // Who sits has the skirt of the dress over the thighs, down to length metres below the knee.
    const robe=low>.4&&(o.skirt??.72)<.8,length=robe&&o.pose==='sit'?Math.max(.06,.56-o.skirt*.9):0,fold=(u,w)=>.006*Math.sin(w*6+u*5)
    if(robe)o.skirt=.9
    figure(k,o,o.pose||'stand',seed)
    if(robe){const look=[].concat(o.skirtColour||o.coat,'cloth').slice(0,2)
      if(o.pose==='sit'){for(const s of [-1,1])tube([[-.08,.5,.07*s],[.12,.515,.09*s],[.36,.52,.1*s],[.455,.47,.105*s],[.46,.49-length,.11*s]],[[.1,.1],[.115,.1],[.105,.085],[.095,.075],[.1,.07]],look,{n:18,steps:6,relief:fold});tube([[-.05,.49,0],[.2,.5,0],[.4,.47,0],[.44,.48-length,0]],[[.12,.09],[.12,.07],[.1,.06],[.1,.045]],look,{n:16,steps:5})}
      else tube([[-.2,.1,0],[-.08,.15,0],[.12,.17,0],[.34,.13,0],[.47,.07,0]],[[.13,.08],[.21,.13],[.225,.125],[.2,.1],[.1,.05]],look,{n:30,steps:6,relief:(u,w)=>.007*Math.sin(w*9+u*6)})}
    const hair=[o.hair||'#33211a','fur'],cloth=c=>[].concat(c,'cloth').slice(0,2)
    at([.012,1.62-low,0],[],()=>{
      const wave=(u,w)=>.003*Math.sin(w*9+u*14)
      if(bun)ball([-.1,.03+(bun==='high'?.1:0),0],[.05,.045,.05],hair,{n:16}),bun==='high'&&bar([-.1,.14,-.09],[-.1,.12,.09],.004,brass,.004,6)
      if(loose)tube([[-.05,.1,0],[-.1,.02,0],[-.115,-.12,0],[-.12,-loose,0]],[[.05,.03],[.095,.045],[.1,.035],[.07,.012]],hair,{n:20,steps:5,relief:wave})
      if(braid)for(const z of braid===2?[-.055,.055]:[0])tube([[-.09,.02,z],[-.115,-.1,z*1.2],[-.125,-.25,z*1.3],[-.12,-.38,z*1.3]],[[.03,.03],[.024,.024],[.02,.02],[.008,.008]],hair,{n:10,steps:8,relief:(u,w)=>.004*Math.sin(u*60)})
      if(fringe)for(const s of [-1,1])tube([[.06,.085,.03*s],[.045,.06,.085*s],[.0,-.03,.095*s],[.0,-.13,.09*s]],[[.02,.012],[.032,.014],[.036,.016],[.03,.01]],hair,{n:10,steps:4,relief:wave})
      if(veil||scarf||bonnet){
        // Cloth over the head, open at the face: a veil falls to the shoulders, a scarf is tied behind, a bonnet stands off the cheeks
        const c=cloth(veil||scarf||bonnet),drop=veil?-.2:-.06,rows=[[.125,.03],[.11,.08],[.07,.108],[.02,.116],[-.06,.112],...veil?[[-.13,.12],[drop,.15]]:[]],n=22
        loft(rows.map(([y,r],i)=>{const open=i<2?0:bonnet?.95:veil?.95:1.05,p=(j,d)=>{const a=open+(2*PI-open*2)*j/n;return [(r+d)*Math.cos(a)*1.05-.012-(y<-.1?.02:0),y+(i===2?.012*Math.cos(a):0),(r+d)*Math.sin(a)*.92]};return [...Array.from({length:n+1},(_,j)=>p(j,.006+.004*Math.sin(j*1.9)*(i/5))),...Array.from({length:n+1},(_,j)=>p(n-j,-.002))]}),c,{smooth:true})
        if(!veil)tube([[-.11,-.02,0],[-.15,-.06,.01],[-.16,-.14,.02]],[[.03,.02],[.035,.018],[.012,.006]],c,{n:9})
      }
      if(capOf)tube([[-.02,.085,0],[-.02,.125,0],[-.02,.15,0]],[[.1,.1],[.1,.1],[.04,.04]],cloth(capOf),{n:22,steps:4}),ball([.07,.085,0],[.06,.008,.07],cloth(capOf),{n:16})
    })
    at([0,-low,0],[],()=>extra?.())
  },size)
  /** A wall between two places on the ground, with holes [from, to, low, high] along it. caps colours the cut at the top and the ends. */
  h.wall=(a,b,high,thick,look,holes=[],low=0)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],long=Math.hypot(dx,dz),turn=-Math.atan2(dz,dx),part=(from,to,y0,y1)=>to-from>.001&&y1-y0>.001&&at([a[0],0,a[1]],[0,turn,0],()=>k.wedge([from,to,thick/2],y0,[from,to,thick/2],y1,look))
    const cuts=[0,...holes.flatMap(q=>[q[0],q[1]]),long].sort((p,q)=>p-q)
    for(let i=1;i<cuts.length;i++){const mid=(cuts[i]+cuts[i-1])/2,hole=holes.find(q=>q[0]<mid&&q[1]>mid);if(!hole)part(cuts[i-1],cuts[i],low,high);else part(cuts[i-1],cuts[i],low,hole[2]),part(cuts[i-1],cuts[i],hole[3],high)}
  }
  /** Rows of bricks or stones on the surface of a wall: at is the lower left corner, along x or z. */
  h.bricks=([x,y,z],along,long,high,[w,t],looks,out=.012)=>{
    const rows=Math.round(high/t),n=Math.round(long/w)
    for(let r=0;r<rows;r++)for(let i=0;i<=n;i++){
      const from=Math.max(0,(i-(r%2?.5:0))*w),to=Math.min(long,(i+1-(r%2?.5:0))*w);if(to-from<w*.2)continue
      const m=(from+to)/2,s=to-from-w*.07,c=looks[Math.floor(h.roll()*looks.length)],yy=y+(r+.5)*t
      along==='x'?box([x+m,yy,z],[s,t*.86,out],c):box([x,yy,z+m],[out,t*.86,s],c)
    }
  }
  h.planks=(x0,x1,z0,z1,y,w,looks,thick=.03,along='x')=>{const long=along==='x',n=Math.round((long?z1-z0:x1-x0)/w);for(let i=0;i<n;i++){const c=(long?z0:x0)+(i+.5)*((long?z1-z0:x1-x0)/n),look=looks[i%looks.length];long?box([(x0+x1)/2,y-thick/2,c],[x1-x0,thick,w*.965],look):box([c,y-thick/2,(z0+z1)/2],[w*.965,thick,z1-z0],look)}}
  h.table=([x,y,z],[l,hh,w],c=wood,leg=.035)=>{box([x,y+hh-.02,z],[l,.04,w],c);for(const i of [-1,1])for(const j of [-1,1])box([x+i*(l/2-.06),y+(hh-.04)/2,z+j*(w/2-.06)],[leg*1.6,hh-.04,leg*1.6],c)}
  h.stool=([x,y,z],hh=.42,c=wood,r=.17)=>{turned([[0,r*.96],[.012,r],[.03,r],[.035,r*.96]],c,{centre:[x,y+hh-.035,z],turn:[0,0,PI/2],n:20});for(let i=0;i<3;i++){const a=i*2.1+.4;bar([x+r*.95*Math.cos(a),y,z+r*.95*Math.sin(a)],[x+r*.55*Math.cos(a),y+hh-.03,z+r*.55*Math.sin(a)],.016,c,.018,8)}}
  h.chair=(p,turn,c=wood,seat)=>at(p,[0,turn,0],()=>{for(const i of [-1,1])for(const j of [-1,1])bar([i*.19,0,j*.19],[i*.18,i<0?.92:.44,j*.18],.018,c,.016,8);pad([0,.45,0],[.42,.04,.42],seat||c,[],.015);for(const y of [.6,.74,.88])box([-.183,y,0],[.02,.07,.34],c);for(const j of [-1,1])bar([-.19,.2,j*.19],[.19,.2,j*.19],.01,c,.01,6)})
  /** Turned upright: rows of [height, radius]. */
  h.pot=(p,rows,c=clay,n=24,tilt=[])=>at(p,tilt,()=>turned(rows,c,{turn:[0,0,PI/2],n}))
  h.jar=(p,s=1,c=clay,tilt)=>h.pot(p,[[0,.05],[.02,.09],[.14,.155],[.27,.16],[.36,.1],[.4,.07],[.45,.085],[.455,.07],[.4,.05]].map(r=>r.map(q=>q*s)),c,24,tilt)
  h.amphora=(p,s=1,c=clay,tilt)=>at(p,tilt||[],()=>{h.pot([0,0,0],[[0,.02],[.08,.06],[.3,.15],[.5,.165],[.64,.09],[.68,.055],[.86,.05],[.9,.068],[.92,.06],[.86,.03]].map(r=>r.map(q=>q*s)),c);for(const j of [-1,1])tube([[0,.58*s,j*.13*s],[0,.74*s,j*.14*s],[0,.84*s,j*.055*s]],.014*s,c,{n:7})})
  h.bowl=([x,y,z],r=.11,c=clay,fill)=>{h.pot([x,y,z],[[0,r*.4],[r*.12,r*.5],[r*.45,r*.95],[r*.55,r],[r*.5,r*.9],[r*.2,r*.45],[r*.18,.001]],c,22);if(fill)turned([[0,r*.86],[.004,r*.86],[.012,r*.5],[.014,0]],fill,{centre:[x,y+r*.36,z],turn:[0,0,PI/2],n:18})}
  h.cup=(p,c=clay,s=1)=>h.pot(p,[[0,.025],[.07,.034],[.075,.034],[.07,.029],[.01,.02],[.01,0]].map(r=>r.map(q=>q*s)),c,14)
  h.plate=([x,y,z],r=.12,c=linen)=>turned([[0,r*.6],[.005,r*.65],[.014,r],[.019,r],[.01,r*.62],[.009,0]],c,{centre:[x,y,z],turn:[0,0,PI/2],n:24})
  h.basket=([x,y,z],r=.18,hh=.24,c=wicker,fill)=>{const n=Math.round(hh/.026);h.pot([x,y,z],[[0,r*.8],[hh,r],[hh,r*.93],[.02,r*.74],[.02,0]],c,24);for(let i=0;i<n;i++)ring([x,y+.013+i*hh/n,z],r*(.81+.19*i/n),.012,c,[PI/2,0,0],22);if(fill)for(let i=0;i<16;i++){const a=i*2.4,q=r*.75*Math.sqrt(i/16);ball([x+q*Math.cos(a),y+hh*(.93+.08*(1-i/16)),z+q*Math.sin(a)],r*.2,fill,{n:9})}}
  h.sack=([x,y,z],s=1,c=['#b39c70','cloth'])=>tube([[x,y,z],[x,y+.08*s,z],[x+.01,y+.32*s,z],[x+.02,y+.46*s,z],[x+.02,y+.52*s,z],[x+.03,y+.6*s,z]],[[.14,.12],[.19,.17],[.175,.15],[.06,.055],[.035,.035],[.07,.06]].map(r=>r.map(q=>q*s)),c,{n:18,steps:4,relief:(u,w)=>.005*Math.sin(w*7+u*9)})
  h.loaf=(p,s=1,c=bread)=>{ball(p,[.085*s,.045*s,.085*s],c,{n:16});for(const a of [-.35,.35])box([p[0]+a*.1*s,p[1]+.041*s,p[2]],[.006,.008,.1*s],['#d7b27a','leather'])}
  h.fish=([x,y,z],turn=0,c=['#8d989d','metal'],s=1)=>at([x,y,z],[0,turn,0],()=>{tube([[-.12,0,0],[-.05,0,0],[.06,0,0],[.13,0,0]],[[.008,.02],[.017,.03],[.02,.036],[.008,.01]],c,{n:12,steps:4});loft([[[-.11,0,-.003],[-.11,0,.003],[-.11,.004,0]],[[-.18,.0,-.045],[-.18,0,.045],[-.18,.006,0]]],c)},s)
  /** A fire of logs with flames. */
  h.fire=([x,y,z],s=1,flames=true)=>{for(let i=0;i<5;i++){const a=i*1.25;bar([x+.17*s*Math.cos(a),y+.02,z+.17*s*Math.sin(a)],[x,y+.07*s,z],.022*s,['#3a2a20','wood'],.018*s,8)}ball([x,y+.02,z],[.13*s,.03*s,.13*s],ember,{n:12});if(flames)for(let i=0;i<7;i++){const a=i*.9,r=.05*s*(i%3)/1.4;tube([[x+r*Math.cos(a),y+.03,z+r*Math.sin(a)],[x+r*.8*Math.cos(a),y+.12*s,z+r*.8*Math.sin(a)],[x+r*.3+.01,y+(.2+.05*(i%3))*s,z]],[.03*s,.024*s,.002],[i%2?'#ffb02e':'#f2701d','shade'],{n:8,steps:3})}}
  /** A mattress with cushion and cover on the ground or on a bed. */
  h.bed=([x,y,z],[l,w],{frame,high=.3,cover=['#8a4a3a','cloth'],sheet=linen,pillow=1}={})=>{if(frame){for(const i of [-1,1])for(const j of [-1,1])box([x+i*(l/2-.03),y+high*.62,z+j*(w/2-.03)],[.06,high*1.25,.06],frame);for(const j of [-1,1])box([x,y+high*.8,z+j*(w/2-.03)],[l,.09,.04],frame);for(const i of [-1,1])box([x+i*(l/2-.02),y+high*1.15,z],[.035,high*.8,w-.06],frame)}const top=y+(frame?high:0);pad([x,top+.05,z],[l-.06,.1,w-.08],sheet,[],.04);pad([x+l*.12,top+.09,z],[l*.7,.06,w-.03],cover,[],.03);if(pillow)pad([x-l/2+.2,top+.13,z],[.3,.1,w*.62],sheet,[],.045)}
  h.chest=([x,y,z],[l,hh,w],c=wood,turn=0,lid=true)=>at([x,y,z],[0,turn,0],()=>{box([0,hh/2,0],[l,hh,w],c);if(lid)box([0,hh+.015,0],[l+.03,.03,w+.03],c);for(const i of [-1,1])box([i*l*.3,hh/2,w/2+.003],[.04,hh,.008],iron);box([0,hh*.8,w/2+.008],[.06,.08,.012],iron)})
  /** An upright loom with weights that leans on a wall at -z. */
  h.loom=([x,y,z],w=1.1,hh=1.75,cloth=['#9b6a3c','cloth'],lean=.16)=>at([x,y,z],[-lean,0,0],()=>{for(const i of [-1,1])bar([i*w/2,0,0],[i*w/2,hh,0],.03,wood,.027,9);bar([-w/2-.08,hh-.05,0],[w/2+.08,hh-.05,0],.032,wood,.032,10);bar([-w/2,hh*.45,.06],[w/2,hh*.45,.06],.016,pale,.016,8);box([0,hh-.05-hh*.16,.012],[w*.78,hh*.3,.012],cloth);for(let i=0;i<24;i++){const q=(i/23-.5)*w*.76;bar([q,hh-.05-hh*.3,.01],[q,.24,.04],.003,linen,.003,4)}for(let i=0;i<9;i++){const q=(i/8-.5)*w*.74;ring([q,.2,.045],.034,.016,clay,[],12)}})
  h.lamp=([x,y,z],c=clay)=>{ball([x,y+.02,z],[.05,.022,.035],c,{n:12});ball([x+.05,y+.02,z],[.022,.014,.016],c,{n:8});tube([[x+.065,y+.028,z],[x+.066,y+.045,z],[x+.066,y+.07,z]],[.006,.008,.001],['#ffc046','shade'],{n:6})}
  h.hanging=([x,y,z],c=leaf,n=5)=>{for(let i=0;i<n;i++){const a=i*2.4;tube([[x,y,z],[x+.02*Math.cos(a),y-.1,z+.02*Math.sin(a)],[x+.05*Math.cos(a),y-.27,z+.05*Math.sin(a)]],[.004,.012,.02],c,{n:6})}}
  h.rug=([x,y,z],[l,w],c,lines)=>{box([x,y+.006,z],[l,.012,w],c);if(lines)for(const i of [-.42,-.3,.3,.42])box([x+i*l,y+.0135,z],[.04,.003,w],lines)}
  /** Courses of straw or reed that hang over each other on a slope: from the eaves [x0..x1, y, z] to the ridge. */
  h.thatch=(x0,x1,[y0,z0],[y1,z1],c=straw,thick=.22,rows=7)=>{for(let i=0;i<rows;i++){const a=i/rows,b=(i+1.25)/rows,p=t=>[y0+(y1-y0)*t,z0+(z1-z0)*t],[ya,za]=p(a),[yb,zb]=p(Math.min(1,b)),n=Math.round((x1-x0)/.16),l=Math.hypot(yb-ya,zb-za),s=Math.sign(z1-z0);at([(x0+x1)/2,(ya+yb)/2,(za+zb)/2],[-s*Math.atan2(yb-ya,Math.abs(zb-za)),0,0],()=>{for(let j=0;j<n;j++)pad([(j+.5-n/2)*(x1-x0)/n,(h.roll()-.5)*.025,0],[(x1-x0)/n*1.04,thick*(.8+h.roll()*.25),l*(1+h.roll()*.05)],c,[.05*s,0,0],.05)})}}
  /** Tiles on a slope: flat ones with a rounded one over each joint. */
  h.tiles=(x0,x1,[y0,z0],[y1,z1],c=['#a8573a','paint'],w=.26,rows=5,round=.05)=>{const s=Math.sign(z1-z0),slope=-s*Math.atan2(y1-y0,Math.abs(z1-z0)),l=Math.hypot(y1-y0,z1-z0)/rows,n=Math.round((x1-x0)/w);for(let i=0;i<rows;i++){const t=(i+.5)/rows;at([(x0+x1)/2,y0+(y1-y0)*t,z0+(z1-z0)*t],[slope,0,0],()=>{box([0,0,0],[x1-x0,.025,l*1.08],c,[.06*s,0,0]);if(round)for(let j=0;j<=n;j++){const x=(j-n/2)*(x1-x0)/n;tube([[x,.03,-l*.54],[x,.045,l*.54]],[round,round*.92],c,{n:10,steps:1})}else for(let j=0;j<=n;j++)box([(j-n/2+(i%2)/2)*(x1-x0)/n,.014,0],[.008,.006,l],['#4a2a20','paint'])})}}
  build(h);if(bare)return k.plain()
  const made=k.made(2)
  return {...made,look}
}
