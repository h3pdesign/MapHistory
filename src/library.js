import {fetch,locate} from './files.js'
import {language} from './i18n.js'
import {links,openLink,sectionOf} from './links.js'
import {current,facts,forget,inform,label,publicRoute,recent,sections} from './visits.js'
import {FAVOURITES,FINISHED,VISITED,favourite,nameOf,put,visitedCastles} from './keep.js'
import {readRoutes,shareAddress,exhibits,subject} from './collectionData.js'
import {canSpeak,say} from './voice.js'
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
    const link=node(body,'a',nameOf(row,language==='de'?1:0))
    link.href='https://orbiseum.com/'+row.link
    const picture=row.picture||exhibits.get(row.link)?.[3]&&exhibits.get(row.link)[3]+'.webp'
    if(picture)try{
      const response=await fetch(locate('./'+picture))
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
/** The pages opened last, without those that are gone from the site. */
const lately=most=>recent().filter(link=>link!==current).slice(0,most)
/** A saved or visited page as a tile with its picture. */
export function pageTile(link,open,row,fresh){
  const i=language==='de'?1:0,known=facts(link),image=row?.picture||known.picture||exhibits.get(link)?.[3]&&exhibits.get(link)[3]+'.webp'
  const tile=Object.assign(document.createElement('button'),{type:'button',className:'pageTile',onclick:open}),name=document.createElement('strong')
  if(image&&/^[\w./-]+$/.test(image)){
    const img=Object.assign(new Image(),{alt:'',decoding:'async',loading:'lazy',src:locate('./'+image)})
    img.onerror=()=>img.remove()
    tile.append(img)
  }
  name.textContent=row?nameOf(row,i):label(link)
  const step=new URLSearchParams(link.split('?')[1]||'').get('step'),section=sections[sectionOf(link)]?.[i],small=step?t('Guided story · step ','Geführte Geschichte · Schritt ')+step:section
  tile.append(name)
  // A page that was left too soon to be known.
  if(!row&&!image&&!fresh)inform(link).then(now=>{if(now.picture&&tile.isConnected)tile.replaceWith(pageTile(link,open,row,true))})
  if(small&&small!==name.textContent)tile.append(Object.assign(document.createElement('small'),{textContent:small}))
  return tile
}
/** shared: a collection from a link. link: the page to save, otherwise the one that is open. edit: show its note at once. */
export function openLibrary(shared,link=current,edit){
  if(document.querySelector('#studyLibrary'))return
  const dialog=node(document.body,'dialog')
  dialog.id='studyLibrary'
  const routes=readRoutes(shared,publicRoute)
  const name=folder=>folder===FAVOURITES?t('Favourites','Favoriten'):folder
  const go=to=>{dialog.close();openLink(to)}
  function render(edit){
    dialog.replaceChildren()
    dialog.setAttribute('aria-label',t('My collections','Meine Sammlungen'))
    const head=node(dialog,'header')
    node(head,'h2',t('My collections','Meine Sammlungen'))
    button(head,t('Close','Schließen'),()=>dialog.close())
    const message=node(dialog,'output')
    function commit(rows){
      try{save(rows);render()}catch{message.textContent=t('Could not save. Check available storage.','Speichern fehlgeschlagen. Speicherplatz prüfen.')}
    }
    const all=stored().filter(r=>!r.deleted),items=all.filter(r=>![VISITED,FINISHED].includes(r.folder)),been=all.filter(r=>r.folder===VISITED)
    const target=edit?.link||link&&subject(link)
    if(shared||target){
      const form=node(dialog,'section')
      node(form,'h3',shared?t('Shared collection','Geteilte Sammlung'):edit?nameOf(edit,language==='de'?1:0):label(target))
      for(const route of routes)button(form,label(route),()=>go(route))
      if(shared&&!routes.length)node(form,'p',t('Invalid or empty link','Ungültiger oder leerer Link'))
      else{
        const own=!shared&&!edit&&favourite(target)
        if(!shared&&!edit)button(form,own?t('Remove from favourites','Aus den Favoriten entfernen'):t('Add to favourites','Zu den Favoriten'),()=>{
          if(own)return own.note||own.paths.length?render(own):commit([{id:own.id,time:Math.max(Date.now(),own.time+1),deleted:true}])
          try{put(FAVOURITES,target);render()}catch{commit([])}
        }).className='primary'
        // A favourite takes one tap. A collection, a note and a sketch wait until they are asked for.
        const more=shared||edit?form:node(form,'details')
        if(more!==form)node(more,'summary',t('Collection, note and sketch','Sammlung, Notiz und Skizze'))
        const folder=node(more,'input')
        folder.placeholder=t('Collection name · blank for favourites','Sammlung · leer für Favoriten')
        folder.setAttribute('aria-label',folder.placeholder)
        folder.maxLength=60
        folder.value=edit&&edit.folder!==FAVOURITES?edit.folder:''
        folder.disabled=!!edit
        const options=node(more,'datalist')
        options.id='folders';folder.setAttribute('list',options.id)
        for(const f of new Set(items.map(r=>r.folder)))if(f!==FAVOURITES)node(options,'option',f)
        const paths=structuredClone(edit?.paths||[])
        let note
        if(!shared){
          note=node(more,'textarea');note.placeholder=t('Private notes','Private Notizen')
          note.setAttribute('aria-label',note.placeholder);note.maxLength=4000;note.value=edit?.note||''
          const pad=node(more,'details')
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
        button(more,t('Save','Speichern'),()=>{
          const f=folder.value.trim()||FAVOURITES
          const rows=(shared?routes:[target]).map((route,i)=>{
            const id=f+'\n'+route,old=items.find(r=>r.id===id),known=facts(route)
            if(old&&(!edit&&(shared||!note.value&&!paths.length)))return old
            return {id,folder:f,link:route,note:note?.value||'',paths,...known.name&&{name:known.name},...known.picture&&{picture:known.picture},...old?.name&&{name:old.name},...old?.picture&&{picture:old.picture},time:Math.max(Date.now()+i,(old?.time||0)+1)}
          })
          shared=null;commit(rows)
          for(const row of rows)if(!row.name||!row.picture)inform(row.link)
        })
        if(edit)button(more,t('Cancel','Abbrechen'),()=>render())
      }
    }else if(!items.length&&!been.length)node(dialog,'p',t('Tap the heart at the top of any page to keep it here. On the page of a castle, mark that you have been there.','Tippen Sie oben auf einer Seite auf das Herz, dann finden Sie sie hier wieder. Auf der Seite einer Burg können Sie markieren, dass Sie dort waren.'))
    const before=lately(6)
    if(before.length){
      const group=node(dialog,'section'),line=node(group,'div')
      line.className='shelfHead'
      node(line,'h3',t('Carry on','Weitermachen'))
      button(line,t('Clear list','Liste leeren'),()=>{forget();render()})
      const tiles=node(group,'div')
      tiles.className='pageTiles'
      tiles.append(...before.map(to=>pageTile(to,()=>go(to))))
    }
    for(const f of new Set([FAVOURITES,...items.map(r=>r.folder)])){
      const rows=items.filter(r=>r.folder===f)
      if(!rows.length)continue
      const group=node(dialog,'section')
      node(group,'h3',name(f))
      button(group,t('Present','Vorführen'),()=>{dialog.close();present({steps:rows.map(r=>[r.link,nameOf(r,0),nameOf(r,1)])})})
      button(group,t('Share links','Links teilen'),async()=>{
        const url=shareAddress(rows)
        if(readRoutes(new URL(url).hash.split('collection=').map(decodeURIComponent)[1],publicRoute).length!==rows.length){
          message.textContent=t('Too many links to share','Zu viele Links zum Teilen');return
        }
        try{if(navigator.share)return await navigator.share({url});await navigator.clipboard.writeText(url);message.textContent=t('Links copied','Links kopiert')}
        catch(e){if(e.name!=='AbortError'){const field=node(group,'textarea');field.value=url;field.select()}}
      })
      if(!app)button(group,t('Worksheet','Arbeitsblatt'),()=>{dialog.close();import('./lessons/read.js').then(m=>m.takeLinks(rows.map(r=>({link:r.link,name:nameOf(r,language==='de'?1:0)}))))})
      button(group,t('Offline notes','Notizen offline'),()=>offline(name(f),rows))
      const tiles=node(group,'div')
      tiles.className='pageTiles'
      for(const row of rows.toReversed()){
        const entry=node(tiles,'article')
        entry.append(pageTile(row.link,()=>go(row.link),row))
        if(row.note)node(entry,'p',row.note)
        if(row.paths.length)drawing(entry,row.paths)
        button(entry,t('Edit','Bearbeiten'),()=>{render(row);dialog.scrollTop=0})
        button(entry,t('Remove','Entfernen'),()=>commit([{id:row.id,time:Math.max(Date.now(),row.time+1),deleted:true}]))
      }
    }
    if(been.length)journal(node(dialog,'section'),go)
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
  }
  const refresh=()=>dialog.refreshStatus?.()
  addEventListener('collection-status',refresh)
  dialog.onclose=()=>{removeEventListener('collection-status',refresh);dialog.remove()}
  render(edit&&link&&favourite(link)||undefined);dialog.showModal()
}
/** The castles the person has been to, country by country. */
async function journal(group,go){
  const {castles3d}=await import('./castles/index.js'),been=visitedCastles(),i=language==='de'?1:0
  const mine=castles3d.filter(c=>been.has(c.id)),lands=Map.groupBy(castles3d,c=>c.place[0])
  node(group,'h3',t(`Visited · ${mine.length} of ${castles3d.length} castles and palaces`,`Besucht · ${mine.length} von ${castles3d.length} Burgen und Schlössern`))
  const list=node(group,'ul')
  list.className='landsBeen'
  for(const [,all] of [...lands].map(([land,all])=>[land,all,all.filter(c=>been.has(c.id)).length]).filter(l=>l[2]).sort((a,b)=>b[2]-a[2])){
    const count=all.filter(c=>been.has(c.id)).length,line=node(list,'li'),bar=document.createElement('progress')
    node(line,'span',all[0].place[i]);line.append(bar);node(line,'small',t(`${count} of ${all.length}`,`${count} von ${all.length}`))
    bar.max=all.length;bar.value=count;bar.setAttribute('aria-label',all[0].place[i])
  }
  const tiles=node(group,'div')
  tiles.className='pageTiles'
  tiles.append(...mine.slice(0,12).map(c=>pageTile(c.link,()=>go(c.link),{link:c.link,name:c.name,picture:c.picture.replace('./','')})))
  button(group,t('Show them in the museum','Im Museum zeigen'),()=>go('#castles?visited'))
  button(group,t('Open my passport','Meinen Pass öffnen'),()=>go(links.passport))
}

let endTour
export function present(tour){
  endTour?.()
  const bar=document.createElement('aside'),i=language==='de'?1:0
  bar.id='journeyGuide';bar.popover='manual'
  let position=0,timer,playing=false,narrate=false,hush
  function mount(){
    const host=[...document.querySelectorAll('dialog.view[open],dialog.inventionGallery[open]')].at(-1)||document.body
    if(bar.parentElement!==host)host.append(bar)
    if(!bar.matches(':popover-open'))bar.showPopover()
  }
  function changed(e){if(e.target.matches('dialog.view,dialog.inventionGallery'))mount()}
  document.addEventListener('toggle',changed,true)
  function stop(){
    clearTimeout(timer)
    hush?.()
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
      if(step[4]&&canSpeak)button(bar,narrate?t('Mute','Stumm'):t('Read aloud','Vorlesen'),()=>{narrate=!narrate;show(n,false)})
      button(bar,(n+1)+' / '+tour.steps.length+' →',()=>show(n+1))
      if(playing&&!narrate)timer=setTimeout(()=>show(n+1),16000)
    }else{
      const result=node(bar,'output')
      tour.answers.forEach((a,j)=>button(bar,a[i],()=>result.textContent=j===tour.correct?t('Correct','Richtig'):t('Try again','Noch einmal')))
    }
    button(bar,t('End tour','Rundgang beenden'),()=>endTour())
    mount()
    if(narrate)hush=say([text],{done:ok=>{if(playing&&step)timer=setTimeout(()=>show(n+1),ok?2500:16000)}})
  }
  show(0)
}
