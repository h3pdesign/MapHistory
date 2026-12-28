// Liquid in a watch glass as particles that pull and push one another (double density relaxation after Clavet, Beaudoin and Poulin,
// 2005). Drops hold together, run into one another and burst. A second force makes each drop round, see round(). The glass has the radius 1.
const REACH=.082,STEP=1/120,CELLS=Math.ceil(2/REACH)+2
export const LIMIT=620
/** How the two liquids behave: rest the density they seek, pull and push their strength, slip the loss of speed in a second, thick how much neighbours share their speed, round how strongly a drop seeks its round shape. */
const kinds={mercury:{rest:3.4,pull:.85,push:1.5,slip:1,thick:.05,round:35},water:{rest:2.5,pull:.16,push:1.1,slip:5,thick:.2}}
export function drops(){
  const x=new Float32Array(LIMIT),y=new Float32Array(LIMIT),u=new Float32Array(LIMIT),v=new Float32Array(LIMIT),ox=new Float32Array(LIMIT),oy=new Float32Array(LIMIT)
  const head=new Int16Array(CELLS*CELLS),next=new Int16Array(LIMIT),near=new Int16Array(LIMIT),mark=new Int16Array(LIMIT),part=new Float32Array(LIMIT)
  let n=0,rest=0,kind=kinds.mercury
  const cell=q=>Math.max(0,Math.min(CELLS-1,(q+1)/REACH+1|0))
  const own={
    x,y,get count(){return n},set kind(id){kind=kinds[id]},clear(){n=0},
    /** A drop of many particles around a spot, with a speed. */
    pour(px,py,many,vx=0,vy=0){
      for(let i=0;i<many&&n<LIMIT;i++){const r=.034*Math.sqrt(i),a=i*2.39996;x[n]=px+r*Math.cos(a);y[n]=py+r*Math.sin(a);u[n]=vx;v[n]=vy;n++}
    },
    /** Hits the liquid at a spot, so that it flies apart: lumps around chance points each go their own way. */
    hit(px,py,reach,speed){
      const lumps=Array.from({length:16},(_,k)=>{const a=k*2.39996+Math.random(),r=reach*.62*Math.sqrt((k+.3)/16),way=a+(Math.random()-.5)*.8,s=speed*(.12+.88*Math.random());return {x:px+r*Math.cos(a),y:py+r*Math.sin(a),u:Math.cos(way)*s,v:Math.sin(way)*s}})
      for(let i=0;i<n;i++){
        if(Math.hypot(x[i]-px,y[i]-py)>reach)continue
        let best=lumps[0],least=9
        for(const l of lumps){const d=Math.hypot(x[i]-l.x,y[i]-l.y);if(d<least){least=d;best=l}}
        u[i]+=best.u+(best.x-x[i])*7;v[i]+=best.v+(best.y-y[i])*7
      }
    },
    /** Moves on by some seconds. lean is the pull to the side when the glass is tilted; rod is {x,y,u,v} of a rod held into it. */
    move(seconds,lean,rod){
      round(Math.min(seconds,.05))
      rest=Math.min(rest+seconds,.05)
      while(rest>=STEP){rest-=STEP;step(lean,rod)}
    },
    /** Number of drops: particles that touch belong together. */
    pieces:label,
    /** Writes the liquid into the field that the mirror draws. */
    paint(field,N,edge){
      field.fill(0)
      const wide=.08,reach=wide/edge*N/2
      for(let i=0;i<n;i++){
        const cx=(x[i]/edge*.5+.5)*N-.5,cy=(y[i]/edge*.5+.5)*N-.5
        for(let r=Math.max(0,Math.ceil(cy-reach));r<=Math.min(N-1,cy+reach);r++)for(let q=Math.max(0,Math.ceil(cx-reach));q<=Math.min(N-1,cx+reach);q++){
          const s=1-((q-cx)**2+(r-cy)**2)/(reach*reach);if(s>0)field[r*N+q]+=s*s*s
        }
      }
    }
  }
  function sort(){
    head.fill(-1)
    for(let i=0;i<n;i++){const c=cell(y[i])*CELLS+cell(x[i]);next[i]=head[c];head[c]=i}
  }
  function around(i,tell){
    const cx=cell(x[i]),cy=cell(y[i])
    for(let r=Math.max(0,cy-1);r<=Math.min(CELLS-1,cy+1);r++)for(let q=Math.max(0,cx-1);q<=Math.min(CELLS-1,cx+1);q++)
      for(let j=head[r*CELLS+q];j>=0;j=next[j])if(j!==i){const d=Math.hypot(x[j]-x[i],y[j]-y[i]);if(d<REACH)tell(j,d)}
  }
  /** Numbers the drops: particles that touch belong together. Gives back how many there are. */
  function label(){
    const stack=[];let count=0
    mark.fill(-1);sort()
    for(let i=0;i<n;i++)if(mark[i]<0){
      mark[i]=count;stack.push(i)
      while(stack.length)around(stack.pop(),(k,d)=>{if(mark[k]<0&&d<REACH*.92){mark[k]=count;stack.push(k)}})
      count++
    }
    return count
  }
  /** Surface tension of a whole drop: what is long is pulled in and what is narrow pushed out, as in the slowest swing of a round drop, which is quicker the smaller the drop. */
  function round(dt){
    if(!kind.round)return
    const all=Array.from({length:label()},()=>[0,0,0,0,0,0])
    for(let i=0;i<n;i++){const d=all[mark[i]];d[0]++;d[1]+=x[i];d[2]+=y[i]}
    for(const d of all){d[1]/=d[0];d[2]/=d[0]}
    for(let i=0;i<n;i++){const d=all[mark[i]],a=x[i]-d[1],b=y[i]-d[2];d[3]+=a*a;d[4]+=a*b;d[5]+=b*b}
    for(const d of all){const m=Math.sqrt(Math.max(d[3]*d[5]-d[4]*d[4],1e-4*(d[3]+d[5])**2))||1,s=kind.round*dt/Math.max(.25,(d[0]/40)**1.5),hold=v=>Math.max(-1,Math.min(2.5,v));d[3]=s*hold(d[3]/m-1);d[4]=s*hold(d[4]/m);d[5]=s*hold(d[5]/m-1);if(d[0]<4)d[3]=d[4]=d[5]=0}
    for(let i=0;i<n;i++){const d=all[mark[i]],a=x[i]-d[1],b=y[i]-d[2];u[i]-=a*d[3]+b*d[4];v[i]-=a*d[4]+b*d[5]}
  }
  function step(lean,rod){
    const keep=Math.exp(-kind.slip*STEP),rise=1.8
    // Flat in the middle, steeper towards the rim
    for(let i=0;i<n;i++){
      const back=rise*(x[i]*x[i]+y[i]*y[i])
      u[i]=(u[i]+(lean[0]-x[i]*back)*STEP)*keep;v[i]=(v[i]+(lean[1]-y[i]*back)*STEP)*keep
      if(rod){const dx=x[i]-rod.x,dy=y[i]-rod.y,r=Math.hypot(dx,dy)||1e-4,wide=.085;if(r<wide){const s=(wide-r)/STEP*.22;u[i]+=dx/r*s+(rod.u-u[i])*.12;v[i]+=dy/r*s+(rod.v-v[i])*.12}}
      const fast=Math.hypot(u[i],v[i]);if(fast>6){u[i]*=6/fast;v[i]*=6/fast}
    }
    sort()
    if(kind.thick)for(let i=0;i<n;i++)around(i,(j,d)=>{if(j>i){const s=kind.thick*(1-d/REACH)/2,a=(u[j]-u[i])*s,b=(v[j]-v[i])*s;u[i]+=a;v[i]+=b;u[j]-=a;v[j]-=b}})
    for(let i=0;i<n;i++){ox[i]=x[i];oy[i]=y[i];x[i]+=u[i]*STEP;y[i]+=v[i]*STEP}
    sort()
    const most=REACH*.12
    for(let i=0;i<n;i++){
      let many=0,sum=0,close=0
      around(i,(j,d)=>{const q=1-d/REACH;near[many]=j;part[many++]=d;sum+=q*q;close+=q*q*q})
      const press=kind.pull*(sum-kind.rest),apart=kind.push*close;let mx=0,my=0
      for(let k=0;k<many;k++){
        const j=near[k],d=part[k]||1e-4,q=1-d/REACH,s=Math.max(-most,Math.min(most,(press*q+apart*q*q)*STEP*STEP*6))/2,dx=(x[j]-x[i])/d*s,dy=(y[j]-y[i])/d*s
        x[j]+=dx;y[j]+=dy;mx-=dx;my-=dy
      }
      x[i]+=mx;y[i]+=my
    }
    for(let i=0;i<n;i++){
      const r=Math.hypot(x[i],y[i]);if(r>.955){x[i]*=.955/r;y[i]*=.955/r}
      u[i]=(x[i]-ox[i])/STEP;v[i]=(y[i]-oy[i])/STEP
    }
  }
  return own
}
