import {modelSound} from '../modelSound.js'
import {button,make,of,t} from './parts.js'
import {models,organs,weeks} from './lifeTexts.js'

// Models on one stage: a row of names, numbers on the model, and a slider for days and weeks. It opens with those of the wing on the beginning of life.
const grown=weeks.slice(1)
const size=([,cm,gram])=>t('about ','etwa ')+(cm<1?Math.round(cm*10)+' mm':cm+' cm')+(gram?', '+(gram<1000?gram+' g':(gram/1000).toLocaleString(t('en','de'))+' kg'):'')

/** set: other models, their parts and the file that makes them, as lifeTexts.js and lifeModels.js give them. */
export function lifeModels({rests,set={models,organs,load:()=>import('./lifeModels.js')}}){
  const {models,organs}=set
  const host=make('div','bioStage'),wait=make('p','bioWait',t('The model is being made …','Das Modell wird gebaut …')),dots=make('div','lifeDots'),card=make('div','bioCard'),list=make('div','lifeNames'),slide=make('label','lifeSlide'),range=Object.assign(make('input'),{type:'range',min:0,step:1}),shown=make('output')
  slide.append(make('span'),range,shown);card.setAttribute('role','status');card.style.setProperty('--own','#c98078')
  const tabs=models.map(m=>button('',()=>open(m.id),of(m.name))),keys=make('div','lifeTabs',modelSound('life',()=>own?.id),tabs)
  const el=make('div','lifeModels',models.length>1&&keys,make('div','bioShow',host,dots,slide),make('div','lifeSide',card,list))
  let own,step=0,part='',room,T,makers,ended=false,asked=0,marks=[];const made=new Map
  const steps=()=>own.weeks?grown:own.steps
  function tell(){
    const s=steps(),now=s&&s[step],text=make('p','')
    for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.part===part))
    for(const {id,dot} of marks)dot.setAttribute('aria-pressed',String(id===part))
    if(part){const [en,de,...words]=organs[part];text.append(of(words));return card.replaceChildren(make('h3','',of([en,de])),text)}
    if(own.weeks){text.append(of(now.slice(3)));return card.replaceChildren(make('h3','',`${of(own.word)} ${now[0]}`),make('small','',size(now)),text,make('p','lifeHint',of(own.text)))}
    text.append(of(now?now.text:own.text));card.replaceChildren(make('h3','',of(now?now.name:own.name)),text,now?make('p','lifeHint',of(own.text)):'')
  }
  const pick=id=>{part=part===id?'':id;tell()}
  /** Puts the numbers where the parts are now; those behind the model step back. */
  function place(){
    if(!room||!marks.length)return
    const {clientWidth:w,clientHeight:h}=host,p=new T.Vector3,c=room.controls.target,eye=room.camera.position.clone().sub(c),far=made.get(own.id).radius;eye.normalize();room.camera.updateMatrixWorld()
    for(const {id,dot} of marks){
      const at=made.get(own.id).marks[id];dot.hidden=!at;if(!at)continue
      p.set(...at);dot.classList.toggle('behind',p.clone().sub(c).dot(eye)<-far*.16);p.project(room.camera);dot.style.transform=`translate(${((p.x+1)/2*w).toFixed(1)}px,${((1-p.y)/2*h).toFixed(1)}px)`
    }
  }
  function to(i,jump){
    step=i;const s=steps();if(!s)return
    range.value=i;range.setAttribute('aria-valuetext',shown.textContent=own.weeks?String(s[i][0]):i+1+' / '+s.length)
    const model=made.get(own.id);if(!model)return
    model[jump||room.calm?'jump':'set'](i)
    for(const b of list.children){const none=!(b.dataset.part in model.marks);b.hidden=none;if(none&&part===b.dataset.part)part=''}
    room.request();place()
  }
  range.oninput=()=>{part='';to(+range.value);tell()}
  async function open(id){
    const mine=++asked
    own=models.find(m=>m.id===id);part='';step=own.id==='child'?6:0
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(models[i]===own)))
    list.replaceChildren(...own.parts.map((id,i)=>{const b=button('',()=>pick(id),make('i','',i+1),of(organs[id]));b.dataset.part=id;return b}))
    marks=[];dots.replaceChildren()
    const s=steps();slide.hidden=!s;if(s){range.max=s.length-1;slide.firstChild.textContent=of(own.word)}
    to(step);tell()
    if(!room)return
    for(const m of made.values())m.group.visible=false
    if(!made.has(id)){
      room.request();host.append(wait);await new Promise(go=>setTimeout(go,40))
      if(ended||mine!==asked)return
      const model=id==='child'?makers.child(grown)():makers[id]();model.jump?.(step)
      model.box=new T.Box3().setFromObject(model.group);model.radius=model.box.getSize(new T.Vector3).length()/2;made.set(id,model);room.scene.add(model.group)
    }
    wait.remove()
    const model=made.get(id);model.group.visible=true;room.fit(model.box);room.look(model.box,own.view,false)
    marks=own.parts.map((id,i)=>{const dot=button('',()=>pick(id),i+1);dot.title=of(organs[id]);dot.setAttribute('aria-label',dot.title);return {id,dot}});dots.append(...marks.map(m=>m.dot))
    to(step,true);tell()
    room.each(past=>{const moves=!room.calm&&model.turn?.(past);if(moves)place();return moves});place()
  }
  open(models[0].id)
  // Built only when the reader comes near.
  const near=new IntersectionObserver(async([entry])=>{
    if(!entry.isIntersecting)return
    near.disconnect();host.append(wait)
    try{
      const [three,{space},code]=await Promise.all([import('three'),import('./space.js'),set.load()])
      if(ended)return
      T=three;makers=code.makers;room=space(host,{label:t('Model of organs and cells','Modell von Organen und Zellen'),rests,floor:false})
      room.canvas.addEventListener('pointerdown',()=>room.free(true),{once:true});room.controls.addEventListener('change',place);fits.observe(host)
      await open(own.id)
    }catch(error){
      console.error(error)
      if(!ended)wait.textContent=t('The model could not be opened. Please try again later.','Das Modell ließ sich nicht öffnen. Bitte versuchen Sie es später noch einmal.')
    }
  },{rootMargin:'300px'}),fits=new ResizeObserver(()=>requestAnimationFrame(place))
  near.observe(host)
  return {el,dispose(){ended=true;near.disconnect();fits.disconnect();for(const m of made.values())room.scene.add(m.group);room?.dispose()}}
}
