import * as T from 'three'
import {place} from '../../inventions/tools.js'
// What the models of the museum of music share: bodies of wood, keyboards, strings that swing and keys that move. They are drawn about two metres large with landKit
// (src/land/kit.js), x to the right, y up, z towards the visitor.
export const spruce=['#a8702f','wood'],maple=['#8a431a','lacquer'],walnut=['#6b4227','wood'],ebony=['#1b1918','enamel'],bone=['#e6dcc4','enamel'],gold=['#d3a640','bright'],bronze=['#a7793d','bright'],silver=['#cfd3d4','metal'],gutString=['#eadfbe','enamel'],wireString=['#dcdcd6','chrome'],hole=['#120d09','shade']
/** A row of places between two numbers. */
export const spread=(n,from,to)=>Array.from({length:n},(_,i)=>n===1?(from+to)/2:from+(to-from)*i/(n-1))
/** A closed outline [[x,z],…] from one half, given as [x, half width] along x, rounded. */
export function outline(half,steps=5){
  const line=new T.SplineCurve(half.map(([x,w])=>new T.Vector2(x,w))).getPoints((half.length-1)*steps).map(p=>[p.x,Math.max(.0005,p.y)])
  return [...line,...line.slice().reverse().map(([x,w])=>[x,-w])]
}
/** A flat board with an outline, from height y to Y. */
export const slab=(k,shape,y,Y,look)=>k.loft([shape.map(([x,z])=>[x,y,z]),shape.map(([x,z])=>[x,Y,z])],look)
/** The arched front or back of a violin: rises by arch towards the middle. */
export function arched(k,shape,y,arch,look){
  const cx=shape.reduce((s,p)=>s+p[0],0)/shape.length,rings=[1,.97,.9,.75,.55,.3,.04].map(s=>shape.map(([x,z])=>[cx+(x-cx)*s,y+arch*(1-s**2.6),z*s]))
  k.loft(rings,look,{smooth:true})
}
/** The round back of a lute below its front at height 0: half widths along x, deep: depth as a part of the half width. */
export function bowl(k,half,deep,look,n=18){
  const line=new T.SplineCurve(half.map(([x,w])=>new T.Vector2(x,w))).getPoints(26)
  k.loft(line.map(p=>Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI,w=Math.max(.002,p.y);return [p.x,-w*deep*Math.sin(a),w*Math.cos(a)]})),look,{smooth:true})
}
/** A carved rose over a sound hole: rings and a star of thin bars. */
export function rose(k,[x,y,z],r,look){
  k.turned([[-.002,0],[-.002,r],[.002,r],[.002,0]],hole,{centre:[x,y,z],turn:[0,0,Math.PI/2],n:32})
  for(const s of [1,.66,.33])k.ring([x,y+.004,z],r*s,r*.035,look,[Math.PI/2,0,0],32)
  for(let i=0;i<8;i++){const a=i*Math.PI/8;k.bar([x-Math.cos(a)*r,y+.004,z-Math.sin(a)*r],[x+Math.cos(a)*r,y+.004,z+Math.sin(a)*r],r*.025,look,r*.025,6)}
}
/** A tuning peg from one place towards another. */
export const peg=(k,a,b,look=ebony,r=.012)=>{k.bar(a,b,r*.8,look,r,10);k.ball(b,[r*2.2,r*2.2,r*1.1],look,{n:12})}
/** Two dark feet that carry an instrument lying along x. */
export function cradle(k,xs,y,wide=.3){for(const x of xs){k.pad([x,.03,0],[.1,.06,wide],walnut,[],.02);k.box([x,(y+.06)/2,0],[.05,y-.06,wide*.45],walnut)}}

/** The keys of a keyboard from note to note. x: left edge, y: top of the lower keys, z: front edge, w: width of a lower key, long: length of a key. white and black are the looks of the lower and upper keys. */
export function keyboard(k,m,{from,to,x,y,z,w,long,white=bone,black=ebony,sharp=.62,thick=w*.9,turn=.06}){
  const low=n=>![1,3,6,8,10].includes(n%12),count=n=>{let c=0;for(let i=from;i<n;i++)c+=low(i);return c},at=n=>x+(count(n)+(low(n)?.5:0))*w
  for(let n=from;n<=to;n++)m.key(n,{pivot:[at(n),y,z-long],turn:[turn*(low(n)?1:1.2),0,0]},()=>low(n)?k.pad([0,-thick/2,long/2],[w*.93,thick,long],white,[],w*.06):k.pad([0,thick*.18,long*sharp/2],[w*.54,thick*.95,long*sharp],black,[],w*.1))
  return {at,wide:count(to+1)*w}
}

/**
 * The case of a harpsichord or piano, seen from the keys: straight on the left, curved on the right, strings running away from the player.
 * from, to: its notes. w: width of a lower key. L: length behind the keys. y: height of the bottom. high: of the case. looks: case, board (soundboard), frame. legs(k,places). bass: how many low strings cross above the others.
 */
export function wing(k,m,{from,to,w,long,L,y,high,looks:{body,board=spruce,inside=body,white,black,lid=body,string=wireString},side=.05,bass=0,cheek=.1,tail=.3,slope=42,thick=.03,frame}){
  const wide=Array.from({length:to-from+1},(_,i)=>from+i).filter(n=>![1,3,6,8,10].includes(n%12)).length*w,W=wide+cheek*2,l=-W/2,r=W/2,top=y+high,keyTop=y+high*.52
  const curve=new T.CatmullRomCurve3([[r,0,-L*.3],[r-W*.05,0,-L*.44],[r-W*.24,0,-L*.6],[r-W*(1-tail)*.72,0,-L*.78],[l+W*tail*1.25,0,-L*.93],[l+W*tail*.8,0,-L]].map(p=>new T.Vector3(...p))).getPoints(26).map(p=>[p.x,p.z])
  const line=[[l,long],[l,-L],...curve.slice().reverse(),[r,-L*.3],[r,long]]
  slab(k,line,y,y+.03,inside)
  for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<.001)continue
    // The cheeks beside the keys are lower in front.
    k.box([(a[0]+b[0])/2,(y+top)/2,(a[1]+b[1])/2],[d+side*.55,high,side],body,[0,-Math.atan2(b[1]-a[1],b[0]-a[0]),0])
  }
  const bed=[[l,-.02],...line.slice(1,-1),[r,-.02]].map(([x,z])=>[x*.985,z>-.1?-.02:z*.995])
  slab(k,bed,y+high*.56,y+high*.6,board)
  // Key bed, the board with the name and the rail over the tuning pins
  k.box([0,y+high*.14,long/2],[W,high*.28,long+side],body);k.box([0,y+high*.72,-.02],[W,high*.56,.03],body)
  for(const s of [-1,1])k.box([s*(W/2-cheek*.45),y+high*.36,long/2],[cheek*.75,high*.5,long],body)
  const keys=keyboard(k,m,{from,to,x:-wide/2,y:keyTop,z:long-.005,w,long:long-.01,white,black,thick})
  const sy=y+high*.74,z0=-.14
  k.box([0,y+high*.64,z0+.045],[W-side*2,high*.14,.1],frame||walnut)
  for(let n=from;n<=to;n++){
    const x=keys.at(n)+((![1,3,6,8,10].includes(n%12))?0:0),q=(n-from)/(to-from),room=-curve.reduce((a,p)=>Math.abs(p[0]-x)<Math.abs(a[0]-x)?p:a)[1]-.1,len=Math.min(x<l+W*tail?L-.3:room-.14,L*.86*2**(-(n-from)/(12*1.05))+.07)
    k.bar([x,sy-.02,z0+.05],[x,sy+.012,z0+.05],w*.12,silver,w*.12,6)
    const over=n-from<bass,a=[x,sy+(over?.02:0),z0],b=over?[x+W*.2*(1-q*2),sy+.02,-L+.24+q*.3]:[x,sy,z0-len]
    m.string(n,a,b,{r:w*(.05+.07*(1-q)),look:over?['#b87a45','metal']:string,wide:w*.42})
    k.box([b[0],y+high*.66,b[2]-.012],[w*1.05,high*.14,.025],walnut)
  }
  // The lid turns on the long straight side and is held by a stick.
  const a=slope*Math.PI/180
  k.at([l-.012,top+.012,0],[0,0,a],()=>slab(k,[[l,-.02],...line.slice(1,-1),[r,-.02]].map(([x,z])=>[x-l,z]),0,.022,lid))
  const foot=[r-.05,top-.02,-L*.33],reach=(r-l)*.72;k.bar(foot,[l+reach*Math.cos(a),top+reach*Math.sin(a),-L*.33],.011,body,.011,10)
  return {W,l,r,top,line,keyTop,wide}
}

/** Everything that an instrument needs to be played, see index.js. notes: what it can sound. */
export function playing(k,notes){
  const down=new Map(),aim=new Map(),hits=[],strings=[],movers=[],stack=[new T.Matrix4()],clock={time:0,turn:0,going:0}
  const world=p=>new T.Vector3(...p).applyMatrix4(stack.at(-1)).toArray(),value=note=>down.get(note)||0
  const m={
    notes,hits,strings,movers,down,aim,clock,value,lights:null,
    /** As k.at, for parts that hold keys or strings. */
    at(position,turn,draw){stack.push(stack.at(-1).clone().multiply(place(...position,turn)));k.at(position,turn,draw);stack.pop()},
    world,
    /** A key that moves while its note sounds: drawn around pivot, turned and shifted at most by turn and shift. side(point) may give another note for where it was struck. */
    key(note,{pivot=[0,0,0],turn=[0,0,0],shift=[0,0,0],rest=[0,0,0],side},draw){
      const back=stack.at(-1).clone().multiply(place(...pivot,rest)).invert()
      movers.push({note,side:side&&(p=>side(p.clone().applyMatrix4(back))),now:()=>value(note)})
      k.at(pivot,rest,()=>k.moves(()=>{const v=value(note);return place(...shift.map(s=>s*v),turn.map(a=>a*v))},draw))
    },
    /** A part that goes on moving while anything sounds: pose(turn) gets the turns made so far. */
    runs(pose,draw){movers.push({now:()=>clock.turn});k.moves(()=>pose(clock.turn),draw)},
    /** A place to press for a note: from a to b, r around it. */
    spot(note,a,b,r){hits.push({note,a:world(a),b:world(b),r})},
    /** A string from a to b that is seen to swing when it sounds. hit: how near a finger must come. */
    string(note,a,b,{r=.004,look=gutString,wide=.02,hit,draw=true}={}){if(draw)k.bar(a,b,r,look,r,6);strings.push({note,a:world(a),b:world(b),wide,colour:look[0]});if(hit)hits.push({note,a:world(a),b:world(b),r:hit})},
    /** The strings of a neck, from the nut to the bridge, in the order of voices.js. */
    neck(list,{r=.004,look=gutString,wide=.014,hit=.03,pairs=0}={}){
      m.stops=list.map(([a,b],i)=>{
        const side=[0,0,pairs/2];for(const s of pairs?[-1,1]:[0])k.bar(a.map((v,j)=>v+side[j]*s),b.map((v,j)=>v+side[j]*s),[r].flat()[i]??[r].flat()[0],look[i]?.length===2?look[i]:look,undefined,6)
        return {a:world(a),b:world(b),wide,hit,colour:(look[i]?.length===2?look[i]:look)[0]}
      })
    }
  }
  return m
}
