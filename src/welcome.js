import {language} from './i18n.js'
import {recent,label} from './visits.js'
import {tours} from './collectionData.js'
import {openLink} from './links.js'

export function welcome(el){
  const host=el.querySelector('.featured'),shelf=el.querySelector('.journeyShelf')
  let stage,turn=0
  function reset(){turn++;stage?.dispose();stage=null;host.querySelector('button')?.removeAttribute('hidden')}
  el.addEventListener('close',reset)
  return ()=>{
    const i=language==='de'?1:0,t=(en,de)=>i?de:en
    el.querySelector('.hero summary').textContent=t('Inside the archive','Das Archiv in Zahlen')
    if(!stage){
      host.innerHTML='<button><img src="./inventions/models/machine-pyreolophore.webp" alt=""><span>Pyréolophore · 1807　'+t('Explore in 3D','In 3D erkunden')+'</span></button>'
      const button=host.firstChild
      button.onclick=async()=>{
        const id=++turn
        button.disabled=true
        try{
          const [{planeStage},{buildInvention}]=await Promise.all([import('./planeStage.js'),import('./inventions/index.js')])
          const model=await buildInvention('machine-pyreolophore')
          if(id!==turn||!button.isConnected||!el.open)return model.dispose()
          stage=planeStage(host,model,{label:'Pyréolophore'})
          if(model.look)stage.view(...model.look)
          button.hidden=true
        }catch{openLink(tours[1].steps[1][0])}finally{button.disabled=false}
      }
    }
    shelf.innerHTML='<div class="resume"></div><div class="journeys"></div>'
    function add(row,name,action,image){
      const b=document.createElement('button')
      b.textContent=name;b.onclick=action
      if(image){const img=new Image();img.src='./'+image+'.webp';img.alt='';b.prepend(img)}
      shelf.children[row].append(b)
    }
    add(0,t('My collections','Meine Sammlungen'),()=>import('./library.js').then(m=>m.openLibrary()))
    const history=recent().slice(0,4)
    if(history.length)shelf.firstChild.append(t('Continue','Weiter'))
    for(const link of history)add(0,label(link),()=>openLink(link))
    for(const tour of tours)add(1,tour.name[i],()=>import('./library.js').then(m=>m.present(tour)),tour.steps[0][3])
    add(1,t('New · Compare French battleships','Neu · Schlachtschiffe vergleichen'),()=>openLink(tours[2].steps[2][0]),tours[2].steps[1][3])
  }
}
