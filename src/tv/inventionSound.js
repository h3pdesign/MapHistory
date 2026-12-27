// Takes the place of src/inventions/sound.js in the Apple TV app: it writes down what is to be heard, and TV/ToneSound.swift makes the sounds.
let list=[],count=0
/** What has sounded since the last time. */
export const heard=()=>{const all=list;list=[];return all}
export const wake=()=>{}
export const knock=({f=1600,long=.05,loud=.6,q=1.6,delay=0}={})=>{list.push({kind:'knock',f,long,loud,q,delay})}
export const ring=({f=2000,long=.8,loud=.25,delay=0,type='sine'}={})=>{list.push({kind:'ring',type,from:f,to:f,long,loud,delay})}
export function steady({f=900,q=.8,tone=0}={}){
  const id=++count
  let last=''
  return {
    set(loud,rate=1){
      if(!last&&!loud)return
      // A little more or less is not worth an order to the app.
      const now=loud.toFixed(3)+' '+rate.toFixed(2)
      if(now!==last){last=now;list.push({kind:'steady',id,f,q,tone,loud,rate:Math.max(.05,rate)})}
    },
    stop(){if(last)list.push({kind:'end',id});last=''}
  }
}
export async function record(name){
  const id=++count
  let last=-1
  list.push({kind:'record',id,name})
  return {
    speed(v){v=Math.round(v*100)/100;if(v!==last){last=v;list.push({kind:'speed',id,rate:Math.max(.05,v),loud:v>.06?Math.min(1.5,v*1.5):0})}},
    stop(){list.push({kind:'end',id})}
  }
}
