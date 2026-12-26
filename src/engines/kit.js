// Shared pieces of the drawings of running engines. A drawing is SVG as text: moving things carry data-at, parts data-part, streams data-flow.
export const TAU=2*Math.PI,degrees=a=>a*180/Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
/** A colour between two colours such as #ee8650. */
export const mix=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('')
export const brick='fill="url(#seBrick)" stroke="#a48d78" stroke-width="1"',cut='fill="url(#seCut)" stroke="#39454c" stroke-width="1.2"',brass='fill="#cfa650" stroke="#6d5320" stroke-width=".9"',iron='fill="url(#seIron)" stroke="#39454c" stroke-width="1"',wood='fill="url(#seWood)" stroke="#7a5630" stroke-width="1"'
export function gear(radius,teeth){
  const points=[]
  for(let i=0;i<teeth;i++)for(const [at,r] of [[-.27,-2.6],[-.13,2.4],[.13,2.4],[.27,-2.6]]){
    const a=(i+at)*TAU/teeth
    points.push(((radius+r)*Math.cos(a)).toFixed(2)+' '+((radius+r)*Math.sin(a)).toFixed(2))
  }
  return 'M'+points.join('L')+'Z'
}
export const part=(id,inside,more='')=>`<g class="part" data-part="${id}"${more}>${inside}</g>`
export const pipe=(d,wide,fill,name='')=>`<path d="${d}" fill="none" stroke="#39454c" stroke-width="${wide+3.4}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${wide}" stroke-linejoin="round"${name&&` data-at="${name}"`}/>`
export const flow=(name,d,kind,gap=9)=>`<path class="flow ${kind}" data-flow="${name}" data-gap="${gap}" d="${d}" stroke-dasharray="0 ${gap}"/>`
export const box=(x,y,w,h,style='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${style}/>`
export const rod=(name,wide,look='steel')=>`<line data-at="${name}" class="${look}" stroke-width="${wide}"/>`
export const pin=(name,r=3.4)=>`<circle data-at="${name}" class="pin" r="${r}"/>`
// Even points for the gas in a cylinder, with the same spread in both directions.
export const cloud=Array.from({length:44},(_,i)=>[(i*.7548776662+.5)%1,(i*.5698402910+.5)%1])
export const defs=`<defs>
<pattern id="seBrick" width="24" height="16" patternUnits="userSpaceOnUse"><path d="M0 0H24V16H0Z" fill="#e3d2bf"/><path d="M0 .5H24M0 8.5H24M6 0V8M18 8V16" stroke="#c8b19b" stroke-width="1"/></pattern>
<pattern id="seCut" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H4V4H0Z" fill="#8f9ca4"/><path d="M0 0V4" stroke="#66757e" stroke-width="1.6"/></pattern>
<linearGradient id="seIron" x2="0" y2="1"><stop stop-color="#7d8a92"/><stop offset="1" stop-color="#55626a"/></linearGradient>
<linearGradient id="seWood" x2="0" y2="1"><stop stop-color="#c49a66"/><stop offset=".5" stop-color="#b38755"/><stop offset="1" stop-color="#96693c"/></linearGradient>
<linearGradient id="seSteel"><stop stop-color="#8d999f"/><stop offset=".45" stop-color="#f1f4f5"/><stop offset="1" stop-color="#7d8a92"/></linearGradient>
<radialGradient id="seBall" cx=".35" cy=".3"><stop stop-color="#f3d58a"/><stop offset="1" stop-color="#9a7226"/></radialGradient>
<linearGradient id="seFire" x2="0" y2="1"><stop stop-color="#ffb347" stop-opacity=".25"/><stop offset=".6" stop-color="#ff8a2a"/><stop offset="1" stop-color="#e2401b"/></linearGradient>
</defs>`
/** The moving things of a drawing by name, and short ways to place them. */
export function handles(svg){
  const all={},flows=[...svg.querySelectorAll('[data-flow]')],n=v=>v.toFixed(2)
  for(const el of svg.querySelectorAll('[data-at]'))all[el.dataset.at]=el
  const set=(name,attributes)=>{for(const [k,v] of Object.entries(attributes))all[name].setAttribute(k,v)}
  return {all,set,n,
    move:(name,x,y,turn=0)=>set(name,{transform:`translate(${n(x)} ${n(y)})`+(turn?` rotate(${n(turn)})`:'')}),
    line:(name,[x1,y1],[x2,y2])=>set(name,{x1:n(x1),y1:n(y1),x2:n(x2),y2:n(y2)}),
    dot:(name,[x,y])=>set(name,{cx:n(x),cy:n(y)}),
    /** Moves the streams along by the lengths in run. seen hides those that stand still. */
    stream(run,seen={}){
      for(const el of flows){
        const gap=+el.dataset.gap
        el.setAttribute('stroke-dashoffset',n(-(run[el.dataset.flow]%gap)))
        el.setAttribute('opacity',n(clamp(seen[el.dataset.flow]??1)))
      }
    }}
}
/** Fills a room of the cylinder with its gas: dots at the places of cloud between two corners, as many as share says. */
export function fillRoom(dots,[x1,y1,x2,y2],share,time,n){
  dots.forEach((el,i)=>{
    const [u,w]=cloud[i]
    el.setAttribute('cx',n(x1+(x2-x1)*clamp(u+.03*Math.sin(time*3+i))))
    el.setAttribute('cy',n(y1+(y2-y1)*clamp(w+.03*Math.cos(time*2.6+i*2))))
    el.setAttribute('opacity',n(clamp(share*cloud.length-i,.12)*.8))
  })
}
/** Colour of the gas in a cylinder with a fire inside, by its heat in kelvins: air pale blue or as fresh says, pressed gas yellow, fire orange, burnt gas grey. */
export const gasColour=(heat,burnt,fresh='#cfe3ee')=>burnt?mix('#b5a99f','#ef6a2a',clamp((heat-650)/800)):mix(fresh,'#f2cf62',clamp((heat-320)/480))
