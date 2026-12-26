// A colour of its own for each order. The order with the most houses has the colour of its family, the others a shade near
// it, as far from each other as the family allows. The sign of the family stands with every colour, so nothing depends on it alone.
const linear=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4
const gamma=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))
// Lightness and two axes of colour in OKLab, where equal steps look equally far apart.
const labs=new Map()
function lab(hex){
  if(!labs.has(hex))labs.set(hex,measure(hex))
  return labs.get(hex)
}
function measure(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(v=>linear(parseInt(v,16)))
  const [l,m,s]=[.4122214708*r+.5363325363*g+.0514459929*b,.2119034982*r+.6806995451*g+.1073969566*b,.0883024619*r+.2817188376*g+.6299787005*b].map(Math.cbrt)
  return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]
}
function rgb([L,a,b]){
  const [l,m,s]=[L+.3963377774*a+.2158037573*b,L-.1055613458*a-.0638541728*b,L-.0894841775*a-1.291485548*b].map(v=>v**3)
  return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]
}
function hex(L,chroma,hue){
  for(let c=chroma;;c-=.005){
    const parts=rgb([L,c*Math.cos(hue),c*Math.sin(hue)])
    if(c<=0||parts.every(v=>v>=0&&v<=1))return '#'+parts.map(v=>gamma(Math.min(1,Math.max(0,v))).toString(16).padStart(2,'0')).join('')
  }
}
export const distance=(a,b)=>{const other=lab(b);return Math.hypot(...lab(a).map((v,i)=>v-other[i]))}
/** orders as in public/orders/map.json: [family, …, number of houses at 7]. groups gives the colour of each family. */
export function orderColours(orders,groups){
  const found=[],families=Object.keys(groups)
  for(const family of families){
    const base=groups[family][0],own=[],[L,a,b]=lab(base),chroma=Math.hypot(a,b),hue=Math.atan2(b,a),shades=[]
    // White signs must stay clear on every shade, so none is very light.
    for(const light of [.33,.39,.45,.51,.57,.61])for(const turn of [-24,-16,-8,0,8,16,24])for(const c of [1,.6])
      shades.push(hex(light,Math.max(.02,chroma*c),hue+turn*Math.PI/180))
    const others=families.filter(id=>id!==family).map(id=>groups[id][0])
    orders.map((order,k)=>[order,k]).filter(([order])=>order[0]===family).sort(([a,i],[b,j])=>b[7]-a[7]||i-j).forEach(([,k],n)=>{
      let best=base,most=-1
      if(n)for(const shade of shades){
        const far=Math.min(...own.map(c=>distance(c,shade)),...others.map(c=>distance(c,shade)*.8),...found.filter(Boolean).map(c=>distance(c,shade)))
        if(far>most+1e-9){most=far;best=shade}
      }
      own.push(found[k]=best)
    })
  }
  return found
}
