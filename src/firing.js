import {seaSmoke,puff} from './seaSmoke.js'

// The guns of a model fire: flash, smoke, sparks and the light they throw. src/shipStage.js and src/planeStage.js let the guns
// run back; src/gunSound.js makes the noise. All places and measures are in metres of the scene.
const between=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v))

/** When a gun of a broadside fires after the first one: from the bow aft, not quite evenly. In the shader and in the script. */
export const shotDelay='uniform vec4 uShot;float shotDelay(vec3 g,vec4 shot){return max(0.,(shot.z-g.x)*shot.w)+fract(sin(g.x*3.7+g.y*5.3)*43.7)*.25;}'
export const delayOf=([x,y],{z,w})=>{const f=Math.sin(x*3.7+y*5.3)*43.7;return Math.max(0,(z-x)*w)+(f-Math.floor(f))*.25}
/** How far a gun has run back, 0 to 1, s seconds after its shot: out at once, held, then slowly forward again. */
export function runBack(s,out,held,home){
  const ease=k=>k*k*(3-2*k)
  return s<=0?0:s<out?1-(1-s/out)**2:s<out+held?1:s<out+held+home?1-ease((s-out-held)/home):0
}

/**
 * light holds the uniforms of src/seaLight.js, limit is the largest cloud that still leaves the model to be seen, water is how far
 * the sea reaches to each side of a ship that lies at height 0. shot() gives one round to the smoke; glow() is how bright the flashes shine now, and where.
 */
export function firing(scene,light,{limit,water=0,most=900}){
  const smoke=seaSmoke(scene,light,most,true),flashes=[]
  smoke.clear()
  let until=0
  /** at: the mouth, way: direction of length 1, cal: calibre, black: powder that burns to thick white smoke, small: one round of a machine gun. rich: 1 for a gun that fires alone, less where many fire. */
  function shot({at,way,cal,black=false,small=false},when,rich=1){
    const along=(d,off=0)=>at.map((v,i)=>v+way[i]*d+(off?between(-off,off):0)),go=(v,off=0)=>way.map(w=>w*v+(off?between(-off,off):0))
    const flash=Math.min(limit*.8,small?cal*26:black?.7+cal*22:cal*44),cloud=Math.min(limit,small?cal*30:black?2+cal*50:cal*75),life=black?between(8,13):between(3.5,6)*clamp(cloud/4,.7,1.8)
    // The jet of fire: bright at the mouth, longer and redder ahead of it
    for(let i=0;i<(small?1:4);i++)smoke.puff(puff.flash,along(flash*(.12+i*.24)),go(flash*(1.5+i)),when+i*.012,small?.07:.16+.05*i+Math.min(.16,cal*.4),flash*.16,flash*(small?.5:.62-.1*i))
    if(small){if(Math.random()<.5)smoke.puff(puff.smoke,along(0),go(cloud*1.5),when,between(.7,1.3),cloud*.15,cloud*.7);return note(when,cal*4,at)}
    for(let i=0;i<(black?2:1);i++)smoke.puff(puff.fire,along(flash*(.15+i*.3)),go(flash*2),when+.03,.3+i*.12,flash*.12,flash*.34)
    // Glowing grains of powder
    for(let i=0;i<(black?7:3);i++)smoke.puff(puff.ember,along(flash*.2),go(between(3,10)*Math.sqrt(flash),flash*.8),when,between(.3,.9),flash*.018,flash*.012)
    // A jet of smoke that swells to a cloud: the first puffs are thrown far, the last hang at the mouth.
    for(let i=0,n=Math.ceil((black?15:9)*rich);i<n;i++){
      const f=n>1?i/(n-1):.5
      smoke.puff(puff.smoke,along(cloud*.12*f,cloud*.03),go(cloud*(.12+1.75*f),cloud*(.1+.22*f)),when+.03+(1-f)*.12,life*between(.7,1.1),cloud*(.07+.05*f),cloud*between(.2,.34)*(1.15-.3*f)*(rich<1?1.9:1))
    }
    if(water&&cal>.18){
      // The blast of a big gun whips up the sea below its mouth.
      for(let i=0;i<9;i++){const p=along(between(.3,2.4)*cal*26,cal*7);p[1]=.2;p[2]=clamp(p[2],-water+cal*14,water-cal*14);smoke.puff(puff.splash,p,[way[0]*cal*8+between(-1,1),between(1.2,3.4)*Math.sqrt(cal*4),between(-1,1)],when+between(.05,.3),between(.8,1.5),cal*2,cal*9)}
    }
    note(when,clamp(cal*6,.5,2.4),at,life)
  }
  /** A rocket: fire behind it as it leaves, and the trail that it draws. flies is the way in metres after s seconds. */
  function rocket({at,way,cal},when,flies){
    const size=clamp(cal*9,.12,limit*.25)
    for(let i=0;i<16;i++){
      const s=i*i*.0045,p=at.map((v,k)=>v+way[k]*(flies(s)-cal*8)),back=way.map(v=>-v*size*(i<4?7:2.5)+between(-size,size)*.4)
      smoke.puff(i<9?puff.fire:puff.flash,p,back,when+s,.22,size*.3,size*.8)
      smoke.puff(puff.smoke,p,back,when+s+.03,between(2.4,5),size*.5,size*between(1.8,3))
    }
    note(when,1.2,at,5)
  }
  function note(when,strength,at,life=1.5){flashes.push({when,strength,at});until=Math.max(until,when+life+.6)}
  return {
    shot,rocket,flush:smoke.flush,dispose:smoke.dispose,
    /** Brightness of the flashes at a time, and the place of the brightest. */
    glow(now){
      let sum=0,best=0,at=null
      for(let i=flashes.length-1;i>=0;i--){
        const f=flashes[i],s=now-f.when
        if(s>.7){flashes.splice(i,1);continue}
        if(s<0)continue
        const k=f.strength*Math.exp(-s*11);sum+=k;if(k>best){best=k;at=f.at}
      }
      return {level:Math.min(3.2,sum),at}
    },
    busy:now=>now<until
  }
}
