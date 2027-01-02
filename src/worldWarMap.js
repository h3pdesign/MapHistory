import {language} from './i18n.js'
import {campaignMap} from './campaignMap.js'
import {heldLand} from './heldLand.js'
import {edges,softEdge} from './softEdge.js'
import {warPlaces} from './warPlaces.js'
import {CLOSE,fit,shore} from './shore.js'
import {begin,free,read,shape,strength,vector,write,veil} from './vectorMap.js'

// The world at the start of a world war with its fronts and campaigns. States take the colour of
// their side from the year in which they entered the war.
// scripts/worldwars.py builds the borders in public/<id>, scripts/campaigns.py the campaigns.
// With dated, public/<id>/stages.json tells who held which land on certain days, see heldLand.js.
// With shore in map.json, public/<id>/coast.json has the states for close views. They reach out to sea, and the coast of shore.js cuts them.
// With home it is a war at home: voyages wait for a closer view. There a state of side c is a county with a thin border
// and a small name that appears close up. A state of side n is only a name, as for the halves of a parted country. map.json can hold places too, see warPlaces.js. scripts/roses.py is an example of both.
// With alone in map.json only its campaigns show among several maps, because those of its countries have the same borders.
const tints={C:'#a5714a',E:'#5b8bd0',R:'#58a874',X:'#8f7466',J:'#dc9438',W:'#5b8bd0',S:'#d5605c',N:'#6fae58'}
const neutral='#efe6c6',ink={border:'#5d4034',text:'#4a2c20',halo:'#fbf5e4'}
export function worldWarMap(draw,id,start,dated,home){
  const campaigns=campaignMap(draw,id,undefined,undefined,undefined,home),land=dated&&heldLand(draw,id,campaigns),at=[0,0,0],spot=new Float32Array(3)
  let states,marks,detail,loading,wanted=false,close,asked=false,alone
  function load(){
    return loading??=Promise.all([read(id+'/map'),campaigns.load(),land?.load()]).then(([data])=>{
      states=data.states.map(([en,de,lon,lat,side,year,rings])=>{
        const lines=rings.map(r=>shape(r,1000))
        return {names:[en,de],at:[lon,lat],side,year,rings:lines,reach:Math.max(0,...lines.map(r=>r.reach))}
      })
      close=data.shore?[]:null
      alone=data.alone
      marks=data.places&&warPlaces(data.places)
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts and borders follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read(id+'/detail').then(data=>{detail=data.map(rings=>rings.map(r=>shape(r,10000)));draw()}).catch(()=>{})
  }
  function approach(){
    if(asked)return
    asked=true
    read(id+'/coast').then(data=>{close=data.map(rings=>rings.map(r=>shape(r,10000)));draw()}).catch(()=>{asked=false})
  }
  const joined=(s,years)=>s.year&&(!years||s.year<=years[1])
  function lands(screen,view){
    const {ctx,finish}=edges[id]?softEdge(screen,view,id):{ctx:screen,finish(){}}
    const {size,seen,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha)
    if(size>22)refine()
    if(close&&size>=CLOSE)approach()
    const coast=fade&&close?.length?shore(ctx,view,draw):null,fine=coast?close:size>22&&detail
    land?.current(view.years)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    const paint=chosen=>states.forEach((s,i)=>{
      if(s.side==='n')return
      const rings=chosen((fine?fine[i]:s.rings).filter(seen))
      if(!rings.length)return
      const outline=()=>rings.forEach(ring)
      if(!land?.fill(ctx,view,i,outline,alpha)){
        ctx.beginPath();outline()
        ctx.globalAlpha=alpha*.42;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
        ctx.globalAlpha=alpha*.6;ctx.fillStyle=!land&&joined(s,view.years)?tints[s.side]:neutral;ctx.fill('evenodd')
      }
      if(land){ctx.beginPath();outline()}
      const county=s.side==='c'
      ctx.globalAlpha=solid*(county?Math.min(.5,.12+size/400):.75)*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=county?.6:size>22?1.1:.7;ctx.stroke()
    })
    if(fade)coast?coast.on(paint):close?paint(rings=>rings):fit(ctx,view,draw,()=>paint(rings=>rings))
    ctx.restore()
    finish()
  }
  function base(screen,view){
    if(!states)return
    if(alone&&view.together)return campaigns.base(screen,view)
    lands(screen,view)
    if(close)view.floor?.push(ctx=>lands(ctx,view))
    land?.fronts(screen,view)
    campaigns.base(screen,land?{...view,noFronts:true}:view)
  }
  function places(ctx,view,boxes=[]){
    if(!states)return
    if(alone&&view.together)return campaigns.places(ctx,view,boxes)
    const taken=boxes
    // A campaign that plays by the hour shows its own time.
    if(!view.together&&!view.undated&&!campaigns.chosen()?.days)land?.caption(ctx,view,taken)
    campaigns.places(ctx,land?{...view,noFronts:true}:view,taken)
    const {size,place}=begin(ctx,view),{globe,w,h}=view,german=Number(language==='de'),solid=strength(view.alpha)
    marks?.(ctx,view,taken,[0,1])
    ctx.save()
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineJoin='round'
    const near=Math.max(0,Math.log2(size/6)),large=Math.min(20,9+near*2),small=Math.min(15,8+near)
    states.forEach((s,i)=>{
      const county=s.side==='c',letters=county?small:large
      if(county&&size<55)return
      const name=(land?.names()[i]||s.names)[german]
      if(!name||!county&&view.together&&taken.named?.has(name))return
      vector(...s.at,globe,spot,0);place(spot,0,at)
      const [x,y,z]=at,room=s.reach*size*1.3
      if(z<.1||x<0||x>w||y<0||y>h||room<30)return
      const text=county?name:name.toUpperCase()
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*(county?.03:.12)+'px'
      ctx.font=`${county?'italic 500':600} ${letters}px Georgia,"Times New Roman",serif`
      const words=ctx.measureText(text).width>room*.8?text.split(' '):[text],wide=Math.max(...words.map(word=>ctx.measureText(word).width))
      if(wide>room*1.2)return
      // States that stayed out at first show when they entered.
      const when=!land&&joined(s,view.years)&&s.year>start?(german?'ab ':'from ')+s.year:''
      const line=letters*1.15,tall=words.length*line+(when?line:0)
      for(const shift of [0,.1,-.1,.2,-.2]){
        const top=y-tall/2-shift*room,box=[x-wide/2-2,top,x+wide/2+2,top+tall]
        if(!free(taken,box))continue
        taken.push(box)
        if(!county&&view.together)(taken.named??=new Set()).add(name)
        ctx.globalAlpha=solid*.9
        words.forEach((word,i)=>write(ctx,word,x,top+(i+.5)*line,ink.text,ink.halo,2.6))
        if(when){ctx.font=`italic ${letters*.85}px Georgia,"Times New Roman",serif`;write(ctx,when,x,top+(words.length+.5)*line,ink.text,ink.halo,2.6)}
        break
      }
    })
    if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    ctx.restore()
    marks?.(ctx,view,taken,[2,3])
  }
  function controls(host,api){
    land?.controls(host,api)
    campaigns.controls(host,api)
  }
  return {load,base,places,controls}
}
