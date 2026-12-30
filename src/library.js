import {fetch} from './files.js'
import {language} from './i18n.js'
import {openLink} from './links.js'
import {current,label,publicRoute} from './visits.js'
import {readRoutes,shareAddress,exhibits} from './collectionData.js'
import {channels} from './effects.js'
import './library.css'

const t=(en,de)=>language==='de'?de:en
import {app} from './app.js'
import {stored,save,status,sync} from './collectionSync.js'
function node(parent,tag,text,click){
  const el=document.createElement(tag)
  if(text)el.textContent=text
  if(click)el.onclick=click
  parent.append(el)
  return el
}
const button=(parent,text,click)=>node(parent,'button',text,click)
function drawing(parent,paths){
  const canvas=node(parent,'canvas')
  canvas.width=900;canvas.height=450
  const ctx=canvas.getContext('2d')
  ctx.strokeStyle='#213f60';ctx.lineWidth=3;ctx.lineCap='round'
  for(const path of paths){
    ctx.beginPath()
    for(const [x,y] of path)ctx.lineTo(x,y)
    ctx.stroke()
  }
  return canvas
}
async function offline(folder,rows){
  const body=document.createElement('main')
  node(body,'h1',folder)
  for(const row of rows){
    const link=node(body,'a',label(row.link))
    link.href='https://orbiseum.com/'+row.link
    const picture=exhibits.get(row.link)?.[3]
    if(picture)try{
      const response=await fetch('./'+picture+'.webp')
      if(response.ok){
        const reader=new FileReader(),img=node(body,'img')
        const ready=new Promise((resolve,reject)=>{reader.onload=resolve;reader.onerror=reject})
        reader.readAsDataURL(await response.blob());await ready;img.src=reader.result
      }
    }catch{}
    node(body,'p',row.note)
    if(row.paths?.length)node(body,'img').src=drawing(document.createElement('div'),row.paths).toDataURL()
  }
  const {download}=await import('./export.js')
  download('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Orbiseum</title><style>main{max-width:640px;margin:auto;font:18px/1.6 system-ui}p{white-space:pre-wrap}img{display:block;width:100%}</style>'+body.outerHTML,'Orbiseum.html','text/html')
}
export function openLibrary(shared){
  if(document.querySelector('#studyLibrary'))return
  const dialog=node(document.body,'dialog')
  dialog.id='studyLibrary'
  const routes=readRoutes(shared,publicRoute)
  const name=folder=>folder==='*'?t('Favourites','Favoriten'):folder
  function render(edit){
    dialog.replaceChildren()
    const head=node(dialog,'header')
    node(head,'h2',t('My collections','Meine Sammlungen'))
    button(head,t('Close','Schließen'),()=>dialog.close())
    const message=node(dialog,'output')
    if(app){
      const option=node(dialog,'label'),toggle=node(option,'input')
      toggle.type='checkbox'
      toggle.onchange=()=>sync(toggle.checked)
      option.append(t('Sync collections, notes and sketches with my iCloud','Sammlungen, Notizen und Skizzen über meine iCloud abgleichen'))
      dialog.refreshStatus=()=>{
        toggle.checked=['ready','waiting'].includes(status)
        if(status==='full')message.textContent=t('Storage full. Sync paused.','Speicher voll. Abgleich pausiert.')
        else if(['unavailable','account'].includes(status))message.textContent=t('Check your iCloud account. Sync paused.','iCloud-Konto prüfen. Abgleich pausiert.')
        else message.textContent=''
      }
      dialog.refreshStatus()
    }
    function commit(rows){
      try{save(rows);render()}catch{message.textContent=t('Could not save. Check available storage.','Speichern fehlgeschlagen. Speicherplatz prüfen.')}
    }
    const items=stored().filter(r=>!r.deleted)
    const link=edit?.link||current
    if(shared||link){
      const form=node(dialog,'section')
      node(form,'h3',shared?t('Shared collection','Geteilte Sammlung'):label(link))
      for(const route of routes)button(form,label(route),()=>{dialog.close();openLink(route)})
      if(shared&&!routes.length)node(form,'p',t('Invalid or empty link','Ungültiger oder leerer Link'))
      else{
        const folder=node(form,'input')
        folder.placeholder=t('Collection name · blank for favourites','Sammlung · leer für Favoriten')
        folder.setAttribute('aria-label',folder.placeholder)
        folder.maxLength=60
        folder.value=edit&&edit.folder!=='*'?edit.folder:''
        folder.disabled=!!edit
        const options=node(form,'datalist')
        options.id='folders';folder.setAttribute('list',options.id)
        for(const f of new Set(items.map(r=>r.folder)))if(f!=='*')node(options,'option',f)
        const paths=structuredClone(edit?.paths||[])
        let note
        if(!shared){
          note=node(form,'textarea');note.placeholder=t('Private notes','Private Notizen')
          note.setAttribute('aria-label',note.placeholder);note.maxLength=4000;note.value=edit?.note||''
          const pad=node(form,'details')
          node(pad,'summary',t('Sketch · Pencil or touch','Skizze · Stift oder Finger'))
          function redraw(){
            pad.querySelector('canvas')?.remove()
            const canvas=drawing(pad,paths)
            let stroke
            canvas.onpointerdown=e=>{
              if(paths.length>=40||!e.isPrimary)return
              stroke=[];paths.push(stroke);canvas.setPointerCapture(e.pointerId)
              canvas.onpointermove(e)
            }
            canvas.onpointermove=e=>{
              if(!stroke||!e.isPrimary||stroke.length>=500)return
              const box=canvas.getBoundingClientRect(),ctx=canvas.getContext('2d')
              const point=[Math.round((e.clientX-box.left)*900/box.width),Math.round((e.clientY-box.top)*450/box.height)]
              ctx.beginPath();ctx.moveTo(...(stroke.at(-1)||point));ctx.lineTo(...point);ctx.stroke();stroke.push(point)
            }
            canvas.onlostpointercapture=()=>stroke=null
          }
          button(pad,t('Undo','Zurück'),()=>{paths.pop();redraw()})
          redraw()
        }
        button(form,t('Save','Speichern'),()=>{
          const f=folder.value.trim()||'*'
          const rows=(shared?routes:[link]).map((route,i)=>{
            const id=f+'\n'+route,old=items.find(r=>r.id===id)
            if(old&&!edit)return old
            return {id,folder:f,link:route,note:note?.value||'',paths,time:Date.now()+i}
          })
          shared=null;commit(rows)
        })
        if(edit)button(form,t('Cancel','Abbrechen'),()=>render())
      }
    }else node(dialog,'p',t('Open an exhibit and choose My collections to save it.','Öffnen Sie ein Exponat und wählen Sie Meine Sammlungen, um es zu speichern.'))
    for(const f of new Set(items.map(r=>r.folder))){
      const group=node(dialog,'section'),rows=items.filter(r=>r.folder===f)
      node(group,'h3',name(f))
      button(group,t('Present','Vorführen'),()=>{dialog.close();present({steps:rows.map(r=>[r.link,label(r.link),label(r.link)])})})
      button(group,t('Share links','Links teilen'),async()=>{
        const url=shareAddress(rows)
        if(readRoutes(new URL(url).hash.split('collection=').map(decodeURIComponent)[1],publicRoute).length!==rows.length){
          message.textContent=t('Too many links to share','Zu viele Links zum Teilen');return
        }
        try{if(navigator.share)return await navigator.share({url});await navigator.clipboard.writeText(url);message.textContent=t('Links copied','Links kopiert')}
        catch(e){if(e.name!=='AbortError'){const field=node(group,'textarea');field.value=url;field.select()}}
      })
      button(group,t('Offline notes','Notizen offline'),()=>offline(name(f),rows))
      for(const row of rows){
        const entry=node(group,'article')
        button(entry,label(row.link),()=>{dialog.close();openLink(row.link)})
        button(entry,t('Edit','Bearbeiten'),()=>{render(row);dialog.scrollTop=0})
        button(entry,t('Remove','Entfernen'),()=>commit([{id:row.id,time:Math.max(Date.now(),row.time+1),deleted:true}]))
        if(row.note)node(entry,'p',row.note)
        if(row.paths.length)drawing(entry,row.paths)
      }
    }
  }
  const refresh=()=>dialog.refreshStatus?.()
  addEventListener('collection-status',refresh)
  dialog.onclose=()=>{removeEventListener('collection-status',refresh);dialog.remove()}
  render();dialog.showModal()
}

let endTour
export function present(tour){
  endTour?.()
  const bar=document.createElement('aside'),i=language==='de'?1:0
  bar.id='journeyGuide';bar.popover='manual'
  let position=0,timer,playing=false,narrate=false,voice
  function mount(){
    const host=[...document.querySelectorAll('dialog.view[open],dialog.inventionGallery[open]')].at(-1)||document.body
    if(bar.parentElement!==host)host.append(bar)
    if(!bar.matches(':popover-open'))bar.showPopover()
  }
  function changed(e){if(e.target.matches('dialog.view,dialog.inventionGallery'))mount()}
  document.addEventListener('toggle',changed,true)
  function stop(){
    clearTimeout(timer)
    if(voice)speechSynthesis.cancel()
  }
  endTour=()=>{stop();document.removeEventListener('toggle',changed,true);bar.remove();endTour=null}
  function show(n,navigate=true){
    stop();position=n
    const step=tour.steps[n]
    if(!step&&!tour.question)return endTour()
    if(step&&navigate)openLink(step[0])
    bar.replaceChildren()
    const text=step?[step[1+i],step[4+i]].filter(Boolean).join(' · '):tour.question[i]
    node(bar,'p',text)
    if(n)button(bar,'←',()=>show(n-1))
    if(step){
      button(bar,playing?t('Pause','Pause'):t('Auto','Auto'),()=>{playing=!playing;show(n,false)})
      if(step[4]&&globalThis.speechSynthesis)button(bar,narrate?t('Mute','Stumm'):t('Read aloud','Vorlesen'),()=>{narrate=!narrate;show(n,false)})
      button(bar,(n+1)+' / '+tour.steps.length+' →',()=>show(n+1))
      if(playing)timer=setTimeout(()=>show(n+1),16000)
    }else{
      const result=node(bar,'output')
      tour.answers.forEach((a,j)=>button(bar,a[i],()=>result.textContent=j===tour.correct?t('Correct','Richtig'):t('Try again','Noch einmal')))
    }
    button(bar,t('End tour','Rundgang beenden'),()=>endTour())
    mount()
    if(narrate){
      voice=new SpeechSynthesisUtterance(text);voice.lang=i?'de-DE':'en-US';voice.volume=channels.narration.volume
      speechSynthesis.speak(voice)
    }
  }
  show(0)
}
