import {make,t} from '../../biology/parts.js'
import {drawing,pick,slider} from './steps.js'

// Star patterns made the way E. H. Hankin described in 1925 after looking at buildings in India: cover the ground with simple polygons, let two lines start from the middle of
// every side, each leaning by the same angle, and end them where they meet. Then the polygons are rubbed out. All sides here are 1 long.
const TAU=Math.PI*2,rad=Math.PI/180
/** A regular polygon with n sides, one of which looks in the direction face (degrees). */
const regular=(n,[x,y],face=0)=>{const r=.5/Math.sin(Math.PI/n);return Array.from({length:n},(_,i)=>{const a=face*rad-Math.PI/n+i*TAU/n;return [x+r*Math.cos(a),y+r*Math.sin(a)]})}
const polar=(r,deg)=>[r*Math.cos(deg*rad),r*Math.sin(deg*rad)]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],reach=n=>.5/Math.tan(Math.PI/n)
const T=2*reach(12),G=T+1,D=2*reach(10),R10=.5/Math.sin(Math.PI/10)
const bow=()=>{const a=polar(D,0),b=polar(D,72),c=add(a,b),v=(o,deg)=>add(o,polar(R10,deg));return [v([0,0],18),v([0,0],54),v(b,-54),v(b,-18),v(c,234),v(a,126)]}
// name, the two steps with which the group repeats, its polygons, the angle to begin with and how many sides fill the height of the picture.
export const grounds={
  eight:{name:['Eight points','Acht Zacken'],steps:[[1+Math.SQRT2,0],[0,1+Math.SQRT2]],tiles:[regular(8,[0,0]),regular(4,[(1+Math.SQRT2)/2,(1+Math.SQRT2)/2],45)],angle:67,high:8.4},
  six:{name:['Six points','Sechs Zacken'],steps:[polar(2*reach(6),0),polar(2*reach(6),60)],tiles:[regular(6,[0,0])],angle:60,high:6.6},
  ten:{name:['Ten points','Zehn Zacken'],steps:[polar(D,0),polar(D,72)],tiles:[regular(10,[0,0]),bow()],angle:54,high:10.5},
  twelve:{name:['Twelve points','Zwölf Zacken'],steps:[polar(G,0),polar(G,60)],tiles:[regular(12,[0,0]),regular(4,polar(G/2,0)),regular(4,polar(G/2,60)),regular(4,polar(G/2,120)),regular(6,polar(G/Math.sqrt(3),30),30),regular(6,polar(G/Math.sqrt(3),90),30)],angle:60,high:10.5},
  triangle:{name:['Twelve and three','Zwölf und drei'],steps:[polar(T,0),polar(T,60)],tiles:[regular(12,[0,0]),regular(3,polar(T/Math.sqrt(3),30),210),regular(3,polar(T/Math.sqrt(3),90),30)],angle:60,high:9.2}
}
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
/** The lines inside a polygon: closed loops through the middles of its sides. */
export function motif(tile,angle){
  const c=Math.cos(angle*rad),s=Math.sin(angle*rad),rays=[]
  const area=tile.reduce((sum,[x,y],i)=>{const [u,v]=tile[(i+1)%tile.length];return sum+x*v-u*y},0)>0?1:-1
  tile.forEach((p,i)=>{
    const q=tile[(i+1)%tile.length],e=[q[0]-p[0],q[1]-p[1]],n=[-e[1]*area,e[0]*area],m=mid(p,q)
    for(const side of [1,-1])rays.push({i,m,d:[side*e[0]*c+n[0]*s,side*e[1]*c+n[1]*s]})
  })
  const pairs=[]
  rays.forEach((a,i)=>rays.forEach((b,j)=>{
    if(j<=i||a.i===b.i)return
    const dx=b.m[0]-a.m[0],dy=b.m[1]-a.m[1],det=a.d[1]*b.d[0]-a.d[0]*b.d[1]
    if(Math.abs(det)<1e-6){
      // Two lines that run straight into each other.
      if(Math.abs(dx*a.d[1]-dy*a.d[0])<1e-6&&dx*a.d[0]+dy*a.d[1]>0&&a.d[0]*b.d[0]+a.d[1]*b.d[1]<0)pairs.push([Math.hypot(dx,dy),i,j,mid(a.m,b.m)])
      return
    }
    const u=(dy*b.d[0]-dx*b.d[1])/det,v=(dy*a.d[0]-dx*a.d[1])/det
    if(u>1e-6&&v>1e-6)pairs.push([u+v,i,j,[a.m[0]+a.d[0]*u,a.m[1]+a.d[1]*u]])
  }))
  // The shortest ways come first.
  const met=new Map
  for(const [,i,j,p] of pairs.sort((a,b)=>a[0]-b[0]-(Math.abs(a[0]-b[0])<1e-6?a[0]-b[0]:0)))if(!met.has(i)&&!met.has(j)){met.set(i,[j,p]);met.set(j,[i,p])}
  const loops=[],done=new Set
  for(let start=0;start<rays.length;start++){
    if(done.has(start)||!met.has(start))continue
    const loop=[];let ray=start
    while(met.has(ray)&&!done.has(ray)){
      const [other,p]=met.get(ray)
      done.add(ray);done.add(other)
      loop.push(rays[ray].m,p);ray=other^1
    }
    loops.push(loop)
  }
  return loops
}
const looks={
  isfahan:{name:['Blue tiles','Blaue Fliesen'],ground:'#1d4f8c',stars:['#f4ead0','#2aa7a7','#e0a63a'],line:'#f7f1e0',edge:'#0e2a50'},
  cairo:{name:['Wood and ivory','Holz und Elfenbein'],ground:'#6b3a1e',stars:['#3a1d10','#a8652f','#efe2c4'],line:'#e8d5ac',edge:'#2a140a'},
  delhi:{name:['Red stone','Roter Stein'],ground:'#b5532f',stars:['#33231d','#33231d','#33231d'],line:'#d98058',edge:'#6b2b16'},
  fes:{name:['Green and white','Grün und Weiß'],ground:'#f3eee0',stars:['#1f6b4a','#2b2b2b','#c98b24'],line:'#fffdf6',edge:'#8f8a78'}
}
const path=points=>'M'+points.map(([x,y])=>x.toFixed(3)+' '+y.toFixed(3)).join('L')+'Z'
export function starMaker(){
  const WIDE=1.5,svg=drawing('bnDrawing isPattern','0 0 3 2')
  const state={ground:'eight',look:'isfahan',angle:67,band:.11,bare:false}
  function draw(){
    const {steps:[a,b],tiles,high}=grounds[state.ground],look=looks[state.look],wide=high*WIDE,places=[]
    const n=Math.ceil(wide/Math.min(Math.hypot(...a),Math.hypot(...b)))+2
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const p=[a[0]*i+b[0]*j,a[1]*i+b[1]*j];if(Math.abs(p[0])<wide/2+4&&Math.abs(p[1])<high/2+4)places.push(p)}
    const sizes=[...new Set(tiles.map(tile=>tile.length))].sort((x,y)=>y-x)
    const motifs=tiles.map(tile=>motif(tile,state.angle).map(path))
    const all=inside=>places.map(([x,y])=>`<use href="#${inside}" x="${x.toFixed(3)}" y="${y.toFixed(3)}"/>`).join('')
    const lines=motifs.flat().join('')
    svg.setAttribute('viewBox',`${-wide/2} ${-high/2} ${wide} ${high}`)
    svg.innerHTML=`<defs><g id="isFill">${motifs.map((loops,i)=>`<path d="${loops.join('')}" fill="${look.stars[sizes.indexOf(tiles[i].length)%3]}"/>`).join('')}</g><path id="isLine" d="${lines}"/>
      <g id="isTile"><path d="${tiles.map(path).join('')}"/>${tiles.flatMap(tile=>tile.map((p,i)=>mid(p,tile[(i+1)%tile.length]))).map(([x,y])=>`<circle cx="${x.toFixed(3)}" cy="${y.toFixed(3)}" r=".07"/>`).join('')}</g></defs>
      <rect x="${-wide/2}" y="${-high/2}" width="${wide}" height="${high}" fill="${look.ground}"/>${all('isFill')}
      <g fill="none" stroke-linejoin="miter"><g stroke="${look.edge}" stroke-width="${state.band*1.6}">${all('isLine')}</g><g stroke="${look.line}" stroke-width="${state.band}">${all('isLine')}</g></g>
      ${state.bare?`<g class="isGround">${all('isTile')}</g>`:''}`
    svg.setAttribute('aria-label',t('Star pattern, ','Sternmuster, ')+t(...grounds[state.ground].name))
  }
  const change=part=>{Object.assign(state,part);draw()}
  const lean=slider(t('Lean of the lines','Neigung der Linien'),{min:36,max:80,value:state.angle},v=>v+'°',angle=>change({angle}))
  const band=slider(t('Width of the bands','Breite der Bänder'),{min:3,max:26,value:11},v=>v+' %',v=>change({band:v/100}))
  const ground=pick(t('Ground','Grund'),Object.entries(grounds).map(([id,g])=>[id,g.name]),state.ground,id=>{lean.set(grounds[id].angle);change({ground:id,angle:grounds[id].angle})})
  const colours=pick(t('Colours','Farben'),Object.entries(looks).map(([id,l])=>[id,l.name]),state.look,look=>change({look}))
  const show=Object.assign(make('input'),{type:'checkbox',onchange:()=>change({bare:show.checked})})
  draw()
  return make('div','bench isBench',make('div','bnStage',svg),make('div','gdStep',make('span','gdNo',t('Try it yourself','Probieren Sie es aus')),make('h3','isHead',t('How do the stars get in?','Wie kommen die Sterne hinein?')),
    make('p','isText',t('Nobody has to draw a star. Cover the wall with simple polygons. From the middle of every side send out two lines, all leaning by the same angle, and stop them where they meet. Rub out the polygons, and the stars are there.','Niemand muss einen Stern zeichnen. Bedecken Sie die Wand mit einfachen Vielecken. Aus der Mitte jeder Seite laufen zwei Linien, alle gleich geneigt, bis sie auf andere treffen. Radieren Sie die Vielecke weg, und die Sterne sind da.')),
    ground.el,lean.el,band.el,colours.el,make('label','isCheck',show,t('Show the hidden polygons','Die verborgenen Vielecke zeigen')),
    make('p','bnNote',t('Method after E. H. Hankin, “The Drawing of Geometric Patterns in Saracenic Art” (1925). He found such lines scratched into the plaster of two baths at Fatehpur Sikri. Whether all masters worked like this is not known.','Verfahren nach E. H. Hankin, „The Drawing of Geometric Patterns in Saracenic Art“ (1925). Er fand solche Linien in den Putz zweier Bäder in Fatehpur Sikri geritzt. Ob alle Meister so arbeiteten, ist nicht bekannt.'))))
}
