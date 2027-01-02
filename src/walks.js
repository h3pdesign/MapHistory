import {createElement,ArrowLeft,ArrowRight,Play,Pause,Footprints,Info,MapPin,Volume2,VolumeX,Waves} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {openLink} from './links.js'
import {closeButton} from './closeDetail.js'
import {growInto} from './grow.js'
import {photoStage} from './photoStage.js'
import {fullItem,wholeScreen} from './fullScreen.js'
import {stageDock} from './stageDock.js'
import {sureMark} from './certainty.js'
import {button,make,of,t} from './biology/parts.js'
import {pages,walks} from './walks/index.js'
import {effects,onEffects,setEffects} from './effects.js'
import {stepSound} from './stepSound.js'
import {mouseLook,walkControl} from './walk.js'
import {rolling,seaSwitch,seas} from './seaState.js'
import './walks.css'

// Places to walk through at eye level, freely or on a guided tour: the cards of all of them, and the one that is open. docs/walks.md
const small=()=>matchMedia('(pointer:coarse)').matches

export function createWalks(leave){
  const el=make('dialog');el.id='walks'
  const back=button('icon',()=>id?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const hall=make('div','walkHall'),page=make('div','walkPage'),view=make('div','walkView'),shade=make('div','walkShade'),wait=make('p','walkWait')
  const words=make('section','walkWords'),title=make('h2'),text=make('p'),count=make('small'),foot=make('div','walkFoot'),hint=make('p','walkHint'),mark=make('div','dockWords'),list=make('ol','dockList')
  const before=button('icon',()=>step(-1),createElement(ArrowLeft)),play=button('walkPlay',()=>walk?.state.playing?walk.pause():walk?.play()),after=button('icon',()=>step(1),createElement(ArrowRight))
  wait.setAttribute('role','status');words.setAttribute('aria-live','polite')
  foot.append(before,play,after,count);words.append(title,text,foot);view.append(shade)
  page.append(view,hint,words,wait)
  el.append(header,hall,page);document.body.append(el)
  musicButton(header);languageButton(header)
  const full=wholeScreen(page,()=>{size();controls()}),dock=stageDock(page)
  /** The bar at the foot of the picture. */
  function controls(){
    dock.set(live&&walk?[
      boats&&{id:'sea',icon:Waves,name:t('Sea','Seegang'),tray:choose.el},
      {id:'places',icon:MapPin,name:t('Places','Orte'),tray:list,once:true},
      {id:'info',icon:Info,name:t('Info','Info'),tray:mark},
      {id:'sound',icon:effects.on?Volume2:VolumeX,name:t('Sound','Ton'),state:effects.on?t('on','an'):t('off','aus'),run:()=>setEffects(!effects.on)},
      fullItem(full.on(),full.toggle)]:[])
  }

  let sea='moderate',swell=null,boats=false
  const choose=seaSwitch(now=>{sea=now;choose.show(sea);swell?.()})
  let id='',place=null,tour=[],walk=null,live=null,turn=0
  const tell=()=>el.dispatchEvent(new CustomEvent('walkchange',{detail:id?'place='+id:''}))
  const step=n=>{if(!walk)return;const now=walk.state.stop;walk.go(Math.max(0,Math.min(tour.length-1,now<0?0:now+n)),false)}
  function home(){leaving();enter('')}
  function enter(next,at){
    close();if(!next&&full.on())full.toggle();id=next;place=walks.find(w=>w.id===id)||null;if(!place)id=''
    hall.hidden=!!id;page.hidden=!id;draw();tell()
    if(place)load(place,at).catch(e=>{wait.textContent=t('This place could not be opened. ','Dieser Ort ließ sich nicht öffnen. ')+e.message;wait.hidden=false})
  }
  function close(){turn++;live?.();live=walk=swell=null;boats=false;controls();shade.style.opacity=0}
  function cards(){
    hall.replaceChildren(make('div','walkIntro',make('h2','',t('Walking tours in 3D','Rundgänge in 3D')),make('p','',t('Look around, go where you like, or follow the guided tour.','Sieh dich um, geh, wohin du willst, oder folge der Führung.'))),
      ...[[...walks.filter(w=>!w.home),...pages],walks.filter(w=>w.home)].flatMap((row,i)=>[i?make('div','walkIntro',make('h3','',t('At home in other times','Zu Hause in anderen Zeiten')),make('p','',t('Homes of farmers, craftsmen and workers from the museum of everyday life.','Häuser und Wohnungen von Bauern, Handwerkern und Arbeitern aus dem Museum des Alltags.'))):'',make('div','walkCards',...row.map(w=>{
        const open=button('walkCard',()=>{leaving();w.href?openLink(w.href):enter(w.id)},Object.assign(new Image(960,600),{src:w.picture||`walks/${w.id}.webp`,alt:'',decoding:'async',loading:'lazy'}),make('strong','',of(w.name)),make('small','',of(w.when)),make('span','',of(w.text)))
        return open
      }))]))
  }
  function label(){
    if(!place)return
    const s=walk?.state||{stop:-1},stop=tour[s.stop],on=s.playing
    title.textContent=of(stop?stop.title:place.name);text.textContent=of(stop?stop.text:place.text)
    words.classList.toggle('onWay',!!stop&&!s.arrived);words.classList.toggle('walkIdle',!stop);count.textContent=stop?`${s.stop+1} / ${tour.length}`:''
    play.replaceChildren(createElement(on?Pause:Play),make('span','',on?t('Pause','Pause'):stop?t('Go on','Weiter'):t('Guided tour','Führung')))
    for(const [b,name] of [[before,t('Previous stop','Vorige Station')],[after,t('Next stop','Nächste Station')]]){b.title=name;b.setAttribute('aria-label',name)}
    before.disabled=s.stop<1;after.disabled=s.stop===tour.length-1;play.disabled=!walk
    for(const [i,b] of [...list.querySelectorAll('button')].entries())b.toggleAttribute('aria-current',i===s.stop)
  }
  function draw(){
    heading.textContent=place?of(place.name):t('Walking tours in 3D','Rundgänge in 3D');back.title=t('Back','Zurück');back.setAttribute('aria-label',back.title)
    if(!place)return cards()
    const more=place.more&&Object.assign(make('a','',of(place.more)),{href:place.more[2]})
    mark.replaceChildren(sureMark('model',place.level,place.why),make('p','',of(place.text)),...more?[make('p','',more)]:[])
    hint.replaceChildren(createElement(Footprints),make('span','',small()?t('Drag to look around, tap the floor to go there, or use the stick.','Ziehen zum Umsehen, auf den Boden tippen zum Hingehen, oder den Stick benutzen.'):!mouseLook()?t('Drag to look around, click the floor to go there. W A S D or arrow keys walk, Shift runs, Space hops, C crouches.','Ziehen zum Umsehen, auf den Boden klicken zum Hingehen. W A S D oder Pfeiltasten gehen, Umschalt rennt, Leertaste springt, C duckt sich.'):t('Click to look around with the mouse, Escape frees it. W A S D or arrow keys walk, Shift runs, Space hops, C crouches. Click the floor to go there.','Klicken, um sich mit der Maus umzusehen, Escape gibt sie frei. W A S D oder Pfeiltasten gehen, Umschalt rennt, Leertaste springt, C duckt sich. Auf den Boden klicken geht dorthin.')))
    list.replaceChildren(...tour.map((s,i)=>make('li','',button('',()=>{walk?.go(i,false)},of(s.title)))))
    choose.show(sea);label();controls()
  }
  // Made here and not in load(), where it would keep the whole place in memory.
  const idle=()=>{}
  let size=idle
  async function load(w,at){
    const mine=turn,gone=()=>mine!==turn||!el.open
    tour=[];hint.hidden=false;draw();wait.hidden=false;wait.textContent=t('Building the rooms …','Die Räume werden gebaut …')
    wait.style.setProperty('--picture',`url("${new URL(w.picture||`walks/${w.id}.webp`,document.baseURI)}")`)
    const grown=growInto(wait)
    const fast=small(),crew=Array.from({length:Math.max(1,Math.min(fast?2:4,(navigator.hardwareConcurrency||2)-1))},()=>new Worker(new URL('./walks/worker.js',import.meta.url),{type:'module'})),free=()=>{for(const w of crew)w.terminate()}
    let outer=null,end=()=>{free();outer?.dispose()};live=()=>end()
    // A place may stand in a model that is there already, as the Forum in the city of Rome.
    if(w.around){outer=await (await w.around()).surround({view,fast,place:w});if(gone())return outer.dispose()}
    // Or it is built around a model that only the page can make, as a home of src/everyday.
    const given=w.given&&await (await w.given()).buildHome(w.id,true);if(gone())return
    let show,lit=false;const needed=new Promise(done=>{show=done})
    const made=Promise.all(crew.map((worker,share)=>new Promise((done,fail)=>{
      worker.onerror=e=>fail(new Error(e.message||''));worker.onmessage=({data})=>{if(data.error)fail(new Error(data.error));else if(data.place||data.lit)done(data);else if(data.surfaces)show(data.surfaces);if(data.surfaces&&!gone())wait.textContent=t('Lighting the lamps …','Die Lampen gehen an …')}
      worker.postMessage({id:w.id,rays:fast?10:16,around:outer?.around||given,share,of:crew.length})
    }))).then(([first,...rest])=>{for(const {lit} of rest)lit.forEach((l,i)=>{if(l)first.place.meshes[i].lit=l});return first})
    const stage=import('./walks/stage.js')
    // The surfaces are painted while the workers light the rooms, each in a moment of its own, so that the page still answers.
    needed.then(async list=>{const {surface,dropSurfaces}=await stage;for(const [name,bare] of list){if(gone())return void(live||dropSurfaces());if(lit)return;surface(name,{fast,bare});await new Promise(r=>setTimeout(r))}})
    const [T,{dress,surroundings,dropSurfaces,burning},{heavens},{walkable},route,{place:built,about,ground}]=await Promise.all([import('three'),stage,import('./walks/sky.js'),import('./walkGround.js'),w.tour(),made.then(m=>{lit=true;return m}),grown])
    free();if(gone())return
    tour=route.stops
    const renderer=outer?.renderer||new T.WebGLRenderer({antialias:!fast||devicePixelRatio<2,powerPreference:'high-performance'}),canvas=outer?make('canvas'):renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1,.04,9e4)
    const upright=new T.Euler(),headed=new T.Euler(),turned=new T.Quaternion(),upright_=new T.Quaternion()
    let sharp=Math.min(devicePixelRatio,fast?1.6:2),frame=0,was=0,still=0,slow=0,seen=null
    const inner=()=>{renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=about.exposure||1.15};inner()
    canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',of(w.name));outer?shade.before(canvas):view.prepend(canvas)
    const env=surroundings(renderer),dressed=dress(built,{fast}),sky=built.sky&&heavens(built.sky)
    scene.environment=env.texture;scene.background=new T.Color('#000');scene.add(dressed.group);if(sky)scene.add(sky.group)
    const street=outer&&dressed.rooms.get('street').group;if(street){outer.scene.add(street);street.traverse(o=>{if(o.material?.metalness===1){o.material.envMap=env.texture;o.material.envMapIntensity=.38}})}
    let out=null,land=null,time=0,calm=false
    // On a boat the sea can be chosen. Who walks there stays upright while she rolls; where less motion is asked for, only the sea moves.
    const boat=sky&&built.sky.sea?.hull,still_=matchMedia('(prefers-reduced-motion:reduce)').matches,lie={roll:0,pitch:0,heave:0},state={...seas[sea]}
    const fires=still_?[]:[...dressed.rooms.values()].filter(r=>r.group.children.some(m=>m.userData.surface==='flame'))
    if(boat){boats=true;swell=()=>wake()}
    // Measured land outside the windows comes a little later than the rooms.
    if(about.land)import('./walks/land.js').then(m=>m.beyond(about.land,{...built.sky,fast})).then(l=>{if(gone())return l.dispose();land=l;scene.add(l.group);wake()},()=>{})
    size=()=>{const wide=view.clientWidth,high=view.clientHeight;if(!wide||!high)return;renderer.setPixelRatio(sharp);renderer.setSize(wide,high);camera.aspect=wide/high;camera.fov=wide<high?82:68;camera.updateProjectionMatrix();wake()}
    const wake=()=>{still=0;calm=false;frame||=requestAnimationFrame(paint)}
    function paint(now){
      frame=0;if(gone()||document.hidden)return
      // While nothing but flames moves, about twenty pictures a second are enough.
      if(calm&&now-was<45){frame=requestAnimationFrame(paint);return}
      const dt=was?(now-was)/1000:.016;was=now
      time+=dt;if(!still_)burning.uTime.value=time;const busy=walk.update(dt);if(boat&&!still_){const to=seas[sea],k=1-Math.exp(-dt*.7);for(const n of ['roll','pitch','wave'])state[n]+=(to[n]-state[n])*k;Object.assign(lie,rolling(state,time));camera.quaternion.copy(upright_.setFromEuler(upright.set(-lie.roll*.8,0,-lie.pitch*.8))).multiply(turned.setFromEuler(headed.set(walk.tip,walk.yaw,walk.roll,'YXZ')));camera.updateMatrix()}
      seen=dressed.from(camera.position)
      // Sea and clouds move only where one can see them.
      const outside=sky&&(!seen||seen.open||built.zones.some(z=>z.open&&seen.sees?.includes(z.id)));if(land)land.group.visible=!!outside;if(sky){sky.group.visible=!!outside;if(boat)sky.water.visible=!!seen?.open;if(outside)sky.update(boat?time:now/1000,camera.position,boat&&seas[sea],lie)}
      if(outer&&outer.outside(camera.position)!==out){out=outer.outside(camera.position);camera.near=out?.1:.04;camera.far=out?2e4:9e4;camera.updateProjectionMatrix();if(out){renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1}else inner();outer.fresh()}
      if(out){street.visible=true;outer.draw(camera)}else{scene.environmentIntensity=seen?.shine??1;renderer.render(scene,camera)}
      // A slow device gets a coarser picture.
      if(busy&&dt>.045&&dt<.5)slow++;else if(slow>0)slow-=.5
      if(slow>24&&sharp>.9){sharp=Math.max(.85,sharp*.78);slow=0;size()}
      const burns=fires.some(r=>r.group.visible);calm=burns&&!busy&&!outside&&!boat
      if(busy||outside||boat&&!still_||burns||still++<3)frame||=requestAnimationFrame(paint);else was=0
    }
    const floor=walkable(ground,built.links),feet=stepSound(w.steps)
    walk=walkControl(canvas,camera,{ground:floor,start:built.start,eye:about.eye,pace:about.pace,stops:tour},{changed(s){if(s.stop>=0||s.walking)hint.hidden=true;label();wake()},step:fast=>{hint.hidden=true;feet.step(fast)},mouse:on=>{if(on)dock.close();label()},fade:k=>{shade.style.opacity=k},lean:way=>boat&&!still_?new T.Vector3(...way).applyQuaternion(upright_).toArray():way,wake})
    const go=walk.go,put=walk.play;walk.go=(...a)=>{go(...a);wake()};walk.play=()=>{put();wake()}
    const watch=new ResizeObserver(()=>{page.style.setProperty('--words',words.offsetHeight+'px');size()});watch.observe(view);watch.observe(words);document.addEventListener('visibilitychange',wake)
    renderer.domElement.addEventListener('webglcontextlost',e=>{if(gone())return;e.preventDefault();enter(id,walk?.state.stop)},{once:true})
    let noPhoto
    end=()=>{noPhoto?.();cancelAnimationFrame(frame);watch.disconnect();document.removeEventListener('visibilitychange',wake);walk?.dispose();feet.dispose();dressed.dispose();sky?.dispose();land?.dispose();env.dispose();dropSurfaces();if(outer)outer.dispose();else{renderer.dispose();renderer.forceContextLoss()}canvas.remove();el.walking=null;size=idle}
    size();renderer.compile(scene,camera);wait.hidden=true;draw();if(at>=0)walk.jump(at);canvas.focus({preventScroll:true});wake()
    // The eye of a photo: where one stands, and the turn and tip of the head.
    noPhoto=photoStage({canvas:renderer.domElement,renderer,draw(){cancelAnimationFrame(frame);slow=0;paint(performance.now())},
      link:()=>`#walks?place=${w.id}${boat?'&sea='+sea:''}`,name:()=>[of(w.name),of(w.when)],eye:()=>[...walk.feet,walk.yaw,walk.tip],stand([x,y,z,yaw,tip]){walk.face([x,y,z],yaw,tip);wake()}})
    el.walking={walk,ground:floor,built,renderer,camera,scene,dressed,outer}
  }
  el.addEventListener('close',()=>{if(id&&!el.open)close()})
  onLanguage(()=>{draw();controls()});onEffects(controls)
  closeButton({name:'walks',view:el,watch:[page],open:()=>id,close:()=>enter('')})
  return Object.assign(el,{
    async start(link){
      const asked=new URLSearchParams(link.split('?')[1]),next=asked.get('place')||'',at=Number(asked.get('stop')||0)-1;if(seas[asked.get('sea')])sea=asked.get('sea')
      if(!el.open)el.showModal()
      enter(next,at)
    },
    place(){const now=id,at=walk?.state.stop;return ()=>{if(now!==id||!live&&now)enter(now,at)}}
  })
}
