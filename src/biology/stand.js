import {modelSound} from '../modelSound.js'
import {createElement,ArrowUp} from 'lucide'
import {button,make,of,t} from './parts.js'

/** An exhibit to touch with its label below. own is one of the exhibits of touch.js or beginning.js, load() brings its file. see(id) shows its part in the model. */
export function stand(own,{load,rests,see}){
  const host=make('div','stage'),told=make('p','',of(own.hint)),el=make('figure','bioStand',host,make('figcaption','',make('strong','',of(own.title)),told,see&&own.organ&&button('bioLink',()=>see(own.organ),createElement(ArrowUp),t('Show in the model','Im Modell zeigen'))))
  let live,ended=false
  told.setAttribute('role','status')
  const near=new IntersectionObserver(async([entry])=>{
    if(!entry.isIntersecting)return
    near.disconnect()
    try{
      const [{stage},code]=await Promise.all([import('../exhibits/stage.js'),load()])
      if(ended)return
      live=stage(host,{label:of(own.title)+'. '+of(own.hint),rests,tell:text=>{if(live?.touched&&told.textContent!==text)told.textContent=text}})
      code[own.id](live)
      el.querySelector('figcaption').append(modelSound('body',own.id))
    }catch(error){
      console.error(error)
      if(!ended)told.textContent=t('This exhibit could not be opened.','Dieses Ausstellungsstück ließ sich nicht öffnen.')
    }
  },{rootMargin:'300px'})
  near.observe(host)
  return {el,dispose(){ended=true;near.disconnect();live?.dispose()}}
}
