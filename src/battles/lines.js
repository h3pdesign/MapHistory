// Fleets that fight in lines: many ships of one kind move together, each with a little way of its own.
// Used for the galley battles and the Armada, where a ship on the map stands for several. Coordinates are those of the plan, 1200 units wide.
const rad=Math.PI/180
const hash=(...n)=>{const v=Math.sin(n.reduce((s,q,i)=>s+q*(12.9898+i*65.17),1.7))*43758.5453;return v-Math.floor(v)-.5}
const code=(prefix,i)=>prefix+String.fromCharCode(65+Math.floor(i/26),65+i%26)
const round=v=>Math.round(v*10)/10

/** metres is the size of a unit of the plan, end the last phase, drift how far a wreck is carried in a phase: [x, y]. */
export function fleets({end,metres,drift=[0,0]}){
  const heads=[],sinking={},path={},struck={},grapples=[]
  const at=(id,t)=>{const p=path[id],i=p.findIndex(q=>q[0]>t);if(i<1)return p.at(i?-1:0).slice(1);const [a,b]=[p[i-1],p[i]],k=(t-a[0])/(b[0]-a[0]);return [1,2,3].map(n=>n<3?a[n]+(b[n]-a[n])*k:a[n]+(((b[n]-a[n])%360+540)%360-180)*k)}
  return {
    sinking,at,grapples,
    get table(){return heads.map(([id,head])=>head+'\n'+path[id].map(p=>p.map((v,q)=>q?round(v):Math.round(v*100)/100).join(' ')).join('; ')).join('\n')},
    /**
     * A squadron of n ships in rows. way holds [phase, x, y, bearing, gap, {face, curve, melee, deep}]: the middle of the first row, the way the line faces, the space between
     * ships; face is the heading of the ships where they do not face with the line, curve bends the wings back, melee strays them, deep parts the rows.
     * own gives single ships by number their name, leader, kind, look, count, loss, masts, struck, fate, `sunk` for the phase in which one goes under, `then` for a way of her own.
     */
    squadron(prefix,{n,army,kind,look,name,count='',loss='',fate='',rows=1,deep=9,way,own={}}){
      const per=Math.ceil(n/rows),half=Math.max(1,(per-1)/2)
      return Array.from({length:n},(_,i)=>{
        const id=code(prefix,i),row=Math.floor(i/per),k=i%per-((row===rows-1?n-per*row:per)-1)/2,mine={name:[name[0]+' '+(i+1),name[1]+' '+(i+1)],leader:'',kind,look,count,loss,fate,...own[i]}
        let frames=way.map(([t,x,y,bearing,gap,{face=bearing,curve=0,melee=0,deep:apart=deep}={}],f)=>{
          const s=Math.sin(bearing*rad),c=Math.cos(bearing*rad),right=k*gap+hash(i,f,prefix.charCodeAt(0))*(gap*.18+melee*2),ahead=-row*apart-curve*(k/half)**2+hash(f,i,7+prefix.charCodeAt(0))*(2+melee*2)
          return [t,x+c*right+s*ahead,y+s*right-c*ahead,face+hash(i,3,f)*(3+melee*7)]
        })
        if(mine.then){const more=mine.then.split(';').map(p=>p.trim().split(' ').map(Number));frames=[...frames.filter(p=>p[0]<more[0][0]),...more.map(([t,x,y,h])=>[t,x,y,h])]}
        path[id]=frames
        if(mine.sunk!==undefined){
          const [x,y]=at(id,mine.sunk),h=frames.findLast(p=>p[0]<=mine.sunk)[3]
          path[id]=frames=[...frames.filter(p=>p[0]<mine.sunk-.01),[mine.sunk,x,y,h],[end,x+drift[0]*(end-mine.sunk),y+drift[1]*(end-mine.sunk),h+hash(i,11)*60]]
          sinking[id]=[mine.sunk,mine.sunk+.5]
          mine.struck??=mine.sunk
        }
        const [killed='',wounded='',other='']=Array.isArray(mine.loss)?mine.loss:['','',mine.loss]
        heads.push([id,[id,army,mine.kind,mine.name.join('~'),mine.leader,mine.count,killed,wounded,other,mine.masts||'',mine.struck??'',mine.look,mine.fate].join('|')])
        struck[id]=mine.struck
        return id
      })
    },
    /**
     * Ship a drives her ram into the side of b, starboard 1 or port -1, and stays there: her way leads to the place and on from it.
     * out is the distance of the middles in metres, ahead where along b, turn the angle between the ships.
     * With `past` she does not touch: she sails by and is that far along b at the end.
     */
    ram(from,to,a,b,side=1,ahead=4,{out=20,turn=-side*(90-hash(from,ahead)*30),early=.55,past}={}){
      const spot=t=>{const [x,y,h]=at(b,t),s=Math.sin(h*rad),c=Math.cos(h*rad),r=side*out/metres,q=(past!==undefined&&t===to?past:ahead)/metres;return [x+c*r+s*q,y+s*r-c*q,h+turn]}
      const [first,last]=[spot(from),spot(to)]
      path[a]=[...path[a].filter(p=>p[0]<=from-early||p[0]<from&&p[0]===path[a][0][0]),[from,...first],[to,...last],...path[a].filter(p=>p[0]>=to+early)]
      if(past===undefined)grapples.push([from,to,a,b,side*out,ahead,turn])
    },
    /** Every ship of a shoots at the nearest of b and the other way round, as far as reach allows. */
    exchange(from,to,a,b,reach,both=true){
      const mid=(from+to)/2,near=(p,all)=>{const [x,y]=at(p,mid);return all.filter(q=>!(struck[q]<to)).map(q=>{const [u,v]=at(q,mid);return [Math.hypot(u-x,v-y),q]}).sort((m,o)=>m[0]-o[0])[0]}
      const one=(all,foes)=>all.filter(p=>!(struck[p]<to)).map((p,i)=>{const hit=near(p,foes);return hit&&hit[0]<reach&&`${round(from+i%4*.04)} ${to} ${p} ${hit[1]}`}).filter(Boolean)
      return [...one(a,b),...both?one(b,a):[]]
    }
  }
}
