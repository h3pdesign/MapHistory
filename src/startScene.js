// The opening scene of the start page: each day another place, as a short film or, without one, as a picture that drifts slowly.
import {createElement,Pause,Play} from 'lucide'
import {language} from './i18n.js'
import {links} from './links.js'
import {startCities} from './startCities.js'
import {walks} from './walks/index.js'

const t=(en,de)=>language==='de'?de:en
const walk=(id,film,...eye)=>{
  const {name,when}=walks.find(w=>w.id===id)
  return {to:links.walks+'?place='+id,name,when,picture:`./start/scenes/${id}.webp`,film:film&&`./start/scenes/${id}.mp4`,eye}
}
const city=(id,...eye)=>{
  const [to,image,[from],name]=startCities.find(([,image])=>image==='city-'+id)
  return {to,name,when:[`${from} to today`,`${from} bis heute`],picture:`./start/${image}-large.avif`,eye}
}
// One for each day, in turn. The films are made by scripts/start-films.mjs. eye: which part across stays in view on wide and on narrow screens.
export const scenes=[walk('pharos',true,50,67),walk('hagiasophia',true,50,55),walk('neuschwanstein',true,50,50),walk('babylon',true,50,60),city('prague',50,50),walk('olympia',true,50,50)]
/** The scene of a day, by the calendar of the visitor. */
export const sceneOf=(date,all=scenes)=>all[Math.round(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/864e5)%all.length]

/** el is the start page, host the scene with the places .film, .place and .pause. Gives back a function to call when the language has changed. */
export function openingScene(el,host){
  const film=host.querySelector('.film'),place=host.querySelector('.place'),button=host.querySelector('.pause')
  const still=matchMedia('(prefers-reduced-motion: reduce)'),thrifty=navigator.connection?.saveData===true
  let scene,video,paused=false,seen=false
  const moves=()=>!paused&&!still.matches
  function change(){
    const next=sceneOf(new Date())
    if(next===scene)return
    scene=next;video=null
    const image=new Image()
    image.src=scene.picture;image.alt='';image.decoding='async'
    film.replaceChildren(image)
    film.style.setProperty('--wide',scene.eye[0]+'%');film.style.setProperty('--narrow',scene.eye[1]+'%')
  }
  // The film lies over its first picture and appears when it runs. Where it cannot run, as with a phone that saves power, the picture stays and drifts.
  function play(){
    const on=moves()&&seen&&el.open&&!document.hidden
    film.classList.toggle('drift',on&&!film.classList.contains('runs'))
    if(!on)return video?.pause()
    if(!video&&scene.film&&!thrifty){
      const own=video=document.createElement('video')
      Object.assign(own,{muted:true,loop:true,playsInline:true,src:scene.film})
      own.onplaying=()=>{if(own===video){film.classList.add('runs');film.classList.remove('drift')}}
      film.append(own)
    }
    video?.play().catch(()=>{})
  }
  function render(){
    change()
    place.href=scene.to
    place.innerHTML=`<strong>${t(...scene.name)}</strong><small>${t(...scene.when)}</small><span>${scene.film?t('Walk in','Hineingehen'):t('Fly over it','Darüber fliegen')}</span>`
    button.hidden=still.matches
    button.title=paused?t('Play the scene','Szene abspielen'):t('Pause the scene','Szene anhalten')
    button.setAttribute('aria-label',button.title)
    button.replaceChildren(createElement(paused?Play:Pause))
    play()
  }
  button.onclick=()=>{paused=!paused;render()}
  still.addEventListener('change',render)
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;play()}).observe(host)
  el.addEventListener('close',play)
  // A page left open over night shows the scene of the new day.
  document.addEventListener('visibilitychange',()=>document.hidden?play():render())
  return render
}
