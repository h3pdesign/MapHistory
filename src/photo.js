import {createElement,Camera,Check,Download,Link,RotateCcw,Share2,X} from 'lucide'
import {language} from './i18n.js'
import {download} from './export.js'
import {photoNow,withEye} from './photoStage.js'
import {name as siteName} from './name.js'

// The photo mode: the place alone, without buttons and names, in a frame to choose, and then the photo with its link. docs/photo-mode.md
const t=(en,de)=>language==='de'?de:en
const make=(tag,name='',...parts)=>{const el=document.createElement(tag);if(name)el.className=name;el.append(...parts.flat().filter(Boolean));return el}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const labelled=(b,text)=>{b.title=text;b.setAttribute('aria-label',text);return b}
// Width to height. The first is the whole picture.
const shapes=[[0,'Full','Ganz'],[1,'1:1','1:1'],[4/5,'4:5','4:5'],[9/16,'9:16','9:16'],[16/9,'16:9','16:9']]
let shape=0,signed=true,leave=null

/** The part of a picture of w by h that a shape takes: [x, y, width, height]. */
export function cropOf(w,h,ratio){
  const wide=ratio?Math.min(w,h*ratio):w,high=ratio?wide/ratio:h
  return [(w-wide)/2,(h-high)/2,wide,high]
}
/** Draws the place once more, larger than the screen shows it, and copies it while the graphics card still holds it. */
function shoot(stage,ratio){
  const {canvas,renderer}=stage,w=canvas.clientWidth,h=canvas.clientHeight,[x,y,wide,high]=cropOf(w,h,ratio),was=renderer.getPixelRatio()
  const most=matchMedia('(pointer:coarse)').matches?4e6:9e6,k=Math.min(Math.max(was,2400/Math.max(wide,high)),Math.sqrt(most/(w*h)),renderer.capabilities.maxTextureSize/Math.max(w,h))
  const photo=document.createElement('canvas'),ctx=photo.getContext('2d')
  photo.width=Math.round(wide*k);photo.height=Math.round(high*k)
  // Some places let the colour of the page through.
  for(let e=canvas;e;e=e.parentElement){const ink=getComputedStyle(e).backgroundColor;if(!/^transparent$|, 0\)$/.test(ink)){ctx.fillStyle=ink;break}}
  ctx.fillRect(0,0,photo.width,photo.height)
  try{
    renderer.setPixelRatio(k);stage.draw()
    const sx=canvas.width/w,sy=canvas.height/h
    ctx.drawImage(canvas,x*sx,y*sy,wide*sx,high*sy,0,0,photo.width,photo.height)
  }finally{renderer.setPixelRatio(was);stage.draw()}
  return photo
}
/** The name of the place and the address of the website at the foot of the photo. */
function sign(photo,[name,more]){
  const out=document.createElement('canvas'),ctx=out.getContext('2d'),w=out.width=photo.width,h=out.height=photo.height,u=Math.min(w,h*1.4)/100,edge=u*3.4,foot=h-edge
  const font=(size,weight)=>{ctx.font=`${weight} ${size*u}px "Inter Variable",system-ui,sans-serif`}
  ctx.drawImage(photo,0,0)
  const shade=ctx.createLinearGradient(0,h-u*19,0,h);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#000a')
  ctx.fillStyle=shade;ctx.fillRect(0,h-u*19,w,u*19)
  ctx.fillStyle='#fff';ctx.textBaseline='alphabetic'
  font(2.5,560);ctx.textAlign='right';ctx.fillText('orbiseum.com',w-edge,foot)
  const room=w-edge*3-ctx.measureText('orbiseum.com').width,fit=(text,size,weight,y)=>{font(size,weight);const own=ctx.measureText(text).width;if(own>room)font(size*room/own,weight);ctx.fillText(text,edge,y)}
  ctx.textAlign='left'
  if(more)fit(more,2.5,450,foot)
  fit(name,4.3,650,foot-(more?u*3.9:0))
  return out
}
/** Hides what lies over the picture, on each level between it and its view. */
function clear(canvas,box){
  const away=[],own=canvas.getBoundingClientRect()
  const over=e=>{const {position,zIndex}=getComputedStyle(e),r=e.getBoundingClientRect();return /absolute|fixed/.test(position)||zIndex!=='auto'&&r.left<own.right-1&&r.right>own.left+1&&r.top<own.bottom-1&&r.bottom>own.top+1}
  for(let e=canvas;e.parentElement&&!e.matches('dialog,body');e=e.parentElement)for(const other of e.parentElement.children)
    if(other!==e&&other!==box&&over(other)){other.classList.add('photoAway');away.push(other)}
  return ()=>{for(const e of away)e.classList.remove('photoAway')}
}

export function openPhoto(stage){
  leave?.()
  const {canvas}=stage,frame=make('div','photoFrame'),note=make('p','photoNote',t('Turn and move the view until you like it.','Drehen und bewegen Sie die Ansicht, bis sie Ihnen gefällt.')),before=document.activeElement
  const choice=make('div','photoShapes',shapes.map(([,en,de],i)=>button('',()=>{shape=i;draw()},t(en,de)))),shutter=labelled(button('photoShutter',take,createElement(Camera)),t('Take the photo','Foto aufnehmen'))
  choice.setAttribute('role','group');choice.setAttribute('aria-label',t('Shape of the photo','Form des Fotos'));note.setAttribute('role','status')
  const box=make('div','photoMode',frame,note,labelled(button('photoShut',()=>leave(),createElement(X)),t('Leave the photo mode','Fotomodus verlassen')),make('div','photoBar',choice,shutter))
  box.setAttribute('role','group');box.setAttribute('aria-label',t('Photo mode','Fotomodus'))
  canvas.parentElement.append(box)
  const show=clear(canvas,box),gone=new AbortController(),on={signal:gone.signal,capture:true}
  let sheet=null
  function draw(){
    const [x,y,w,h]=cropOf(canvas.clientWidth,canvas.clientHeight,shapes[shape][0])
    frame.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`
    for(const [i,b] of [...choice.children].entries())b.setAttribute('aria-pressed',String(i===shape))
  }
  function take(){
    try{sheet=result(shoot(stage,shapes[shape][0]),stage,()=>{sheet=null;if(leave)shutter.focus()})}
    catch(e){console.warn(e);note.textContent=t('The photo could not be taken.','Das Foto konnte nicht aufgenommen werden.')}
  }
  const size=new ResizeObserver(draw);size.observe(canvas)
  leave=()=>{leave=null;gone.abort();size.disconnect();show();box.remove();sheet?.close();if(before?.isConnected)before.focus({preventScroll:true})}
  // Escape ends the photo mode before anything else that it would close. While a walk has the mouse, it gives that back first.
  const escape=e=>{if(!sheet&&!document.pointerLockElement&&(e.type==='cancel'||e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();leave?.()}}
  addEventListener('keydown',escape,on);addEventListener('cancel',escape,on)
  addEventListener('photostage',()=>{if(photoNow()!==stage)leave?.()},on)
  draw();shutter.focus({preventScroll:true})
}

/** The photo that was taken: with or without its caption, to share, to save, and the link that leads back to the same view. */
function result(photo,stage,closed){
  const name=stage.name(),url='https://orbiseum.com/'+withEye(stage.link(),stage.eye()),title=name.filter(Boolean).join(' · ')
  const file=title.normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')+'.jpg'
  const picture=Object.assign(new Image(),{alt:title}),told=make('p','photoTold'),address=Object.assign(make('input'),{type:'text',readOnly:true,value:url,onfocus:()=>address.select()}),caption=Object.assign(make('input'),{type:'checkbox',checked:signed})
  let blob=null,turn=0
  const el=make('dialog','photoResult'),shut=()=>el.close()
  async function send(){
    try{await navigator.share({files:[new File([blob],file,{type:blob.type})],title,text:`${title} · ${siteName}\n${url}`})}
    catch(e){if(e.name!=='AbortError'){console.warn(e);told.textContent=t('Sharing did not work here. Save the photo and copy the link instead.','Teilen war hier nicht möglich. Sichern Sie das Foto und kopieren Sie den Link.')}}
  }
  async function copy(){
    let done=true
    try{await navigator.clipboard.writeText(url)}catch{address.focus();address.select();done=document.execCommand('copy')}
    told.textContent=done?t('Link copied.','Link kopiert.'):t('Copy the marked link.','Kopieren Sie den markierten Link.')
    if(done)link.firstChild.replaceWith(createElement(Check))
  }
  const share=button('photoMain',send,createElement(Share2),t('Share','Teilen')),save=button('',()=>download(blob,file,'image/jpeg'),createElement(Download),t('Save photo','Foto sichern')),link=button('',copy,createElement(Link),t('Copy link','Link kopieren'))
  async function develop(){
    const mine=++turn
    for(const b of [share,save])b.disabled=true
    await document.fonts?.load('600 20px "Inter Variable"').catch(()=>{})
    const made=await new Promise(done=>(signed?sign(photo,name):photo).toBlob(done,'image/jpeg',.92))
    if(mine!==turn)return
    if(!made){told.textContent=t('The photo could not be made.','Das Foto konnte nicht erstellt werden.');return}
    blob=made;URL.revokeObjectURL(picture.src);picture.src=URL.createObjectURL(blob)
    let can=false
    try{can=!!navigator.canShare?.({files:[new File([blob],file,{type:blob.type})]})}catch{}
    share.hidden=!can;share.disabled=save.disabled=false
    save.classList.toggle('photoMain',!can)
  }
  caption.onchange=()=>{signed=caption.checked;develop()}
  told.setAttribute('role','status');share.hidden=true;address.setAttribute('aria-label',t('Link to this view','Link zu dieser Ansicht'));el.setAttribute('aria-label',t('Your photo','Ihr Foto'))
  el.append(make('div','photoHead',make('h2','',t('Your photo','Ihr Foto')),labelled(button('photoShut',shut,createElement(X)),t('Close','Schließen'))),picture,
    make('label','photoCaption',caption,t('Name and address on the photo','Name und Adresse auf dem Foto')),
    make('div','photoActions',share,save,link,button('',shut,createElement(RotateCcw),t('Another photo','Neues Foto'))),
    make('label','photoLink',t('This link opens the same view:','Dieser Link öffnet dieselbe Ansicht:'),address),told)
  el.addEventListener('close',()=>{turn++;URL.revokeObjectURL(picture.src);el.remove();closed()})
  document.body.append(el);el.showModal();save.focus();develop()
  return el
}
