import {lineAt} from '../bismarck/plan.js'
export {lineAt}

/**
 * The hull of a steel ship in metres: x forward of the stern, z above the keel. ship.model is its class in the 3D models (see steelShip.js),
 * whose places count from the bow as a share of the length and whose heights count from the water. For the part under water, which the
 * models leave out, the ship brings water (draught), stem and stern as outlines [x, z] and full: [x, how full the section is].
 * 1 is a wedge, 2 an ellipse, 8 almost a box. cuts replaces full where sections were measured: [x, [[z, half breadth], ...]].
 * With base, the height of the plan's waterline, water may lie elsewhere, and the cuts then reach from keel to deck and give the whole form.
 */
export function hullOf(ship){
  const {model:c,water,base=water,stem,stern,full,cuts,bulb}=ship,{L}=c,X=f=>L*(1-f),F=x=>1-x/L
  const lines=[...c.lines].map(([f,d,w])=>[X(f),d,w]).reverse(),swap=list=>list.map(([x,z])=>[z,x]),upTo=(list,i)=>list.map(p=>[p[0],p[i]])
  const atDeck=upTo(lines,1),atWater=upTo(lines,2),bow=swap(stem),aft=swap(stern).sort((a,b)=>a[0]-b[0]),low=[...stern,...stem]
  const top=f=>{let h=c.deck[0][1];for(const [from,y] of c.deck)if(f>=from)h=y;return h}
  // The same sheer as in the model.
  const sheer=f=>c.sheer?lineAt(c.sheer,f):c.rise?c.rise[0]*Math.max(0,1-f/.35)**2+c.rise[1]*Math.max(0,(f-.7)/.3)**2:1.1*Math.max(0,1-f/.3)**2
  const deck=x=>{const f=Math.min(1,Math.max(0,F(x)));return base+top(f)+sheer(f)}
  const keel=x=>Math.max(0,lineAt(low,x)),deckHalf=x=>x<=0||x>=L?0:lineAt(atDeck,x),camber=x=>(ship.camber??.3)*(deckHalf(x)/(c.B/2))**2
  const from=lineAt(aft,water),to=lineAt(bow,water)
  const waterHalf=x=>x<=from||x>=to?0:ship.base?form(x,water):lineAt(atWater,x)*Math.min(1,Math.sqrt(Math.min((x-from)/3,(to-x)/3)))
  /** Half breadth from cuts of the whole side: below the plan's waterline by share of the depth, above it by share of the freeboard. */
  function form(x,z){
    const low=keel(x),end=deck(x),i=Math.min(cuts.length-1,Math.max(1,cuts.findIndex(q=>q[0]>=x)<0?cuts.length-1:cuts.findIndex(q=>q[0]>=x))),[a,p]=cuts[i-1],[b,q]=cuts[i],k=Math.max(0,Math.min(1,(x-a)/(b-a)))
    const at=list=>{const foot=list[0][0],head=list.at(-1)[0],mid=Math.max(base,foot);return lineAt(list,z<Math.max(base,low)?foot+(z-low)/Math.max(.1,base-low)*(mid-foot):mid+(z-Math.max(base,low))/Math.max(.1,end-Math.max(base,low))*(head-mid))}
    const up=Math.max(0,Math.min(1,(z-base)/(end-base)))**2,rim=p.at(-1)[1]*(1-k)+q.at(-1)[1]*k
    return Math.max(0,at(p)*(1-k)+at(q)*k+(deckHalf(x)-rim)*up)
  }
  /** Half breadth of the hull at a place and height. */
  function half(x,z){
    const low=keel(x),end=deck(x)
    if(z<low-.001||z>end+.01||x<0||x>L)return 0
    if(ship.base)return form(x,z)
    const w=waterHalf(x),d=deckHalf(x)
    if(z>=water||low>=water-.05){
      const foot=Math.max(low,water),k=Math.max(0,Math.min(1,(z-foot)/Math.max(.1,end-foot)))
      return low>=water-.05?d*k**.55:w+(d-w)*k*k*(3-2*k)
    }
    const t=(z-low)/(water-low),round=bulb&&x>bulb[0]&&x<bulb[1]?bulb[3]*Math.sqrt(Math.max(0,1-((z-bulb[2])/bulb[2])**2))*Math.sin(Math.PI*Math.min(1,(x-bulb[0])/(bulb[1]-bulb[0])*.5+.5))**.5:0
    if(cuts){
      const i=Math.min(cuts.length-1,Math.max(1,cuts.findIndex(q=>q[0]>=x)<0?cuts.length-1:cuts.findIndex(q=>q[0]>=x))),[a,p]=cuts[i-1],[b,q]=cuts[i],k=Math.max(0,Math.min(1,(x-a)/(b-a)))
      // Shapes are compared as shares of depth and breadth, so that the lines of the water and of the keel stay as given.
      const share=list=>{const foot=list[0][0],wide=lineAt(list,water);return lineAt(list,foot+t*(water-foot))/wide}
      return Math.max(round,w*(share(p)*(1-k)+share(q)*k))
    }
    const p=lineAt(full,x)
    return Math.max(round,w*(1-(1-t)**p)**(1/p))
  }
  const breaks=c.deck.slice(1).map(([f])=>X(f)),span=(a,b,step)=>{const list=[];for(let x=a;x<b;x+=step)list.push(x);return [...list,b]}
  /** The edge of the deck from the side, with the steps where it changes its height. */
  const deckLine=(a,b,step=2)=>[...span(a,b,step),...breaks.flatMap(x=>[x-.02,x+.02])].filter(x=>x>=a&&x<=b).sort((p,q)=>p-q).map(x=>[x,deck(x)])
  const outline=[...deckLine(Math.max(0,stern[0][0]),stem.at(-1)[0]),...[...stern,...stem].reverse()]
  const under=[[to,water],...[...stern,...stem].filter(p=>p[1]<water).reverse(),[from,water]]
  /** The figures of the finished drawing. */
  function check(){
    let plane=0,volume=0,mid=0,beam=0,afloat=0
    const step=1,h=water/32
    for(let x=step/2;x<L;x+=step){
      plane+=2*waterHalf(x)*step;afloat=Math.max(afloat,2*waterHalf(x))
      let a=0
      for(let z=h/2;z<water;z+=h){const w=2*half(x,z);a+=w*h;beam=Math.max(beam,w)}
      volume+=a*step;mid=Math.max(mid,a);beam=Math.max(beam,2*waterHalf(x),2*deckHalf(x))
    }
    return {length:Math.max(...outline.map(p=>p[0]))-Math.min(...outline.map(p=>p[0])),waterline:to-from,beam,afloat,plane,volume,mass:volume*1.025,block:volume/((to-from)*beam*water),midship:mid/(beam*water)}
  }
  return {L,X,F,water,deck,deckHalf,waterHalf,half,keel,camber,deckLine,outline,under,from,to,check,breaks}
}
