// A QR code for any address, so that a sheet leads back to its page. Bytes at level L, versions 1 to 10 (ISO/IEC 18004).
const check=[7,10,15,20,26,18,20,24,30,18],parts=[1,1,1,1,1,2,2,2,2,4],total=[26,44,70,100,134,172,196,242,292,346]
const marks=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]]
const exp=[],log=[]
for(let i=0,x=1;i<255;i++){exp[i]=x;log[x]=i;x=x<<1^(x>127?285:0)}
const times=(a,b)=>a&&b?exp[(log[a]+log[b])%255]:0
function rest(data,many){
  let poly=[1]
  for(let i=0;i<many;i++)poly=[...poly,0].map((c,k)=>c^(k?times(poly[k-1],exp[i]):0))
  const own=[...data,...Array(many).fill(0)]
  for(let i=0;i<data.length;i++){const lead=own[i];if(lead)poly.forEach((c,k)=>{own[i+k]^=times(c,lead)})}
  return own.slice(data.length)
}
const masks=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>((y>>1)+Math.floor(x/3))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2]
// Long runs and squares of one colour are hard to read.
function burden(g){
  let sum=0
  const n=g.length
  for(let a=0;a<n;a++)for(const at of [b=>g[a][b],b=>g[b][a]]){
    let run=1,line=''
    for(let b=0;b<n;b++){
      line+=at(b)
      if(b&&at(b)===at(b-1)){run++;if(run===5)sum+=3;else if(run>5)sum++}else run=1
    }
    sum+=40*(line.match(/(?=10111010000|00001011101)/g)||[]).length
  }
  for(let y=1;y<n;y++)for(let x=1;x<n;x++)if(g[y][x]===g[y-1][x]&&g[y][x]===g[y][x-1]&&g[y][x]===g[y-1][x-1])sum+=3
  return sum+10*Math.floor(Math.abs(g.flat().filter(Boolean).length/n/n-.5)*20)
}
/** [side, string of 0 and 1], or null when the address is too long. */
export function qr(text){
  const bytes=[...new TextEncoder().encode(text)],v=total.findIndex((all,i)=>bytes.length+(i>8?3:2)<=all-check[i]*parts[i])
  if(v<0)return null
  const room=total[v]-check[v]*parts[v],side=21+4*v
  const bits='0100'+bytes.length.toString(2).padStart(v>8?16:8,'0')+bytes.map(b=>b.toString(2).padStart(8,'0')).join('')
  const data=(bits+'0000').slice(0,room*8).padEnd(Math.ceil((Math.min(bits.length+4,room*8))/8)*8,'0').match(/.{8}/g).map(b=>parseInt(b,2))
  for(let i=0;data.length<room;i++)data.push(i%2?17:236)
  const short=Math.floor(room/parts[v]),long=room%parts[v],blocks=[]
  for(let i=0,at=0;i<parts[v];i++){const many=short+(i>=parts[v]-long);blocks.push(data.slice(at,at+=many))}
  const ends=blocks.map(b=>rest(b,check[v])),stream=[]
  for(let i=0;i<=short;i++)for(const b of blocks)if(i<b.length)stream.push(b[i])
  for(let i=0;i<check[v];i++)for(const e of ends)stream.push(e[i])
  const grid=Array.from({length:side},()=>Array(side).fill(null)),set=(x,y,on)=>{if(x>=0&&y>=0&&x<side&&y<side)grid[y][x]=+on}
  for(const [cx,cy] of [[3,3],[side-4,3],[3,side-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,d<2||d===3)}
  for(const cy of marks[v])for(const cx of marks[v])if(grid[cy][cx]===null)for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(cx+x,cy+y,Math.max(Math.abs(x),Math.abs(y))!==1)
  for(let i=8;i<side-8;i++){set(i,6,i%2===0);set(6,i,i%2===0)}
  const ecc=(value,poly,many)=>{let r=value<<many;const top=31-Math.clz32(poly);for(let i=31-Math.clz32(r||1);i>=top;i--)if(r>>i&1)r^=poly<<i-top;return value<<many|r}
  const form=mask=>{
    const code=ecc(8|mask,1335,10)^21522,bit=i=>code>>i&1
    for(let i=0;i<15;i++){
      set(8,i<6?i:i<8?i+1:side-15+i,bit(i))
      set(i<8?side-1-i:i<9?7:14-i,8,bit(i))
    }
    set(8,side-8,1)
  }
  form(0)
  if(v>5){const code=ecc(v+1,7973,12);for(let i=0;i<18;i++){const a=side-11+i%3,b=Math.floor(i/3);set(a,b,code>>i&1);set(b,a,code>>i&1)}}
  const free=grid.map(row=>row.map(c=>c===null)),flow=stream.map(b=>b.toString(2).padStart(8,'0')).join('')
  let at=0
  for(let right=side-1;right>0;right-=2){
    if(right===6)right--
    const up=(right+1&2)===0
    for(let i=0;i<side;i++)for(const x of [right,right-1]){const y=up?side-1-i:i;if(free[y][x])grid[y][x]=+(flow[at++]||0)}
  }
  let best,least=Infinity
  masks.forEach((mask,i)=>{
    form(i)
    const own=grid.map((row,y)=>row.map((c,x)=>free[y][x]&&!mask(x,y)?1-c:c)),sum=burden(own)
    if(sum<least){best=own;least=sum}
  })
  return [side,best.flat().join('')]
}
