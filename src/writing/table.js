import {createElement,Download,RotateCcw} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {download} from '../export.js'
import {fetch} from '../files.js'
import {language} from '../i18n.js'
import {sounds,words} from './sounds.js'
import {scripts} from './scripts.js'
import {layout,paint} from './surface.js'
import './writing.css'

// The writing table: a visitor's name in sixteen old scripts, each on the thing it was written on. The name stays in the page and is sent nowhere.
// kept: what was chosen stays while the page is open. Alexandra is a name that stands on a clay tablet from Mycenae.
const kept={name:'Alexandra',at:'hieroglyphs',ring:false}
let font
const svg=sign=>{
  const own=sign.own,[w,x0,y0,x1,y1,d]=own?[own.w,...own.box,own.d]:font[sign.font][sign.k],pad=60,line=own?.line
  const wide=Math.max(x1-x0,200),el=document.createElement('span')
  el.className='wrSign'
  el.innerHTML=`<svg viewBox="${Math.min(x0,x0+(x1-x0-wide)/2)-pad} ${Math.min(y0,-700)-pad} ${wide+2*pad} ${Math.max(y1,60)-Math.min(y0,-700)+2*pad}" aria-hidden="true"><path d="${d}"${line?` fill="none" stroke="currentColor" stroke-width="${line}" stroke-linecap="round" stroke-linejoin="round"`:''}/></svg>`
  return el
}
export function nameTable(){
  const el=make('div','wrTable'),form=make('form','wrName'),name=Object.assign(make('input'),{type:'text',maxLength:24,value:kept.name,autocomplete:'off',spellcheck:false}),hint=make('p','wrHint')
  name.setAttribute('autocapitalize','words')
  form.append(make('label','',make('span','',t('Your name','Ihr Name')),name),hint)
  hint.setAttribute('role','status')
  form.onsubmit=e=>{e.preventDefault();name.blur();show(true)}
  const canvas=make('canvas'),stage=make('div','wrStage',canvas),picks=make('div','wrPicks'),said=make('div','wrSaid')
  picks.setAttribute('role','group');picks.setAttribute('aria-label',t('The scripts','Die Schriften'))
  canvas.setAttribute('role','img')
  const thumbs=new Map(scripts.map(s=>{
    const small=make('canvas'),pick=button('wrPick',()=>{kept.at=s.id;mark();show(true);if(innerWidth<900)stage.scrollIntoView({block:'nearest'})},make('span','wrThumb',small),make('strong','',of(s.name)),make('small','',of(s.when)))
    small.setAttribute('aria-hidden','true');picks.append(pick)
    return [s.id,{pick,small,s}]
  }))
  el.append(form,make('div','wrDesk',stage,said),picks)
  const mark=()=>thumbs.forEach(({pick},id)=>pick.setAttribute('aria-pressed',id===kept.at))
  const spell=s=>{
    const left=[],german=language==='de'
    const list=words(kept.name).map(({word,raw})=>s.spell(sounds(word,german),{word,raw,german,left})).filter(word=>word.length)
    list.flat().forEach(one=>one.font=s.font||s.id)
    return {list,left,plan:layout(s.way,list,font[s.font||s.id],{ring:s.id==='hieroglyphs'&&kept.ring})}
  }
  let clock=0,shown
  function show(move){
    const {s}=thumbs.get(kept.at),{list,left,plan}=spell(s),box=stage.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1)
    if(!box.width)return
    const wide=Math.round(Math.min(box.width-20,1100)*dpr),high=Math.round(Math.min(460,Math.max(300,innerHeight*.55))*dpr)
    const calm=!move||matchMedia('(prefers-reduced-motion:reduce)').matches
    shown=paint(s.on,plan,wide,high,{blank:!calm})
    Object.assign(canvas,{width:shown.w,height:shown.h});canvas.style.width=shown.w/dpr+'px'
    const text=list.map(word=>word.map(one=>one.say).join('-')).join(' ')
    canvas.setAttribute('aria-label',t(`${kept.name} in ${of(s.name)}: ${text||'nothing'}`,`${kept.name} in der Schrift ${of(s.name)}: ${text||'nichts'}`))
    const g=canvas.getContext('2d')
    cancelAnimationFrame(clock)
    if(calm)g.drawImage(shown.canvas,0,0)
    else{
      // One sign after the other, each uncovered in the direction of writing.
      const {boxes,canvas:full,blank,w,h}=shown,each=Math.min(260,2600/boxes.length),back=s.way==='right'||s.way==='joined',down=s.way==='columns',start=performance.now()
      const step=now=>{
        if(!el.isConnected)return
        const at=(now-start)/each
        g.clearRect(0,0,w,h);g.drawImage(blank,0,0)
        g.save();g.beginPath()
        boxes.forEach(([x,y,bw,bh],i)=>{
          const f=Math.min(1,Math.max(0,at-i));if(!f)return
          const p=8*dpr;x-=p;y-=p;bw+=2*p;bh+=2*p
          if(down)g.rect(x,y,bw,bh*f);else if(s.way==='up')g.rect(x,y+bh*(1-f),bw,bh*f);else if(back)g.rect(x+bw*(1-f),y,bw*f,bh);else g.rect(x,y,bw*f,bh)
        })
        g.clip();g.drawImage(full,0,0);g.restore()
        if(at<boxes.length)clock=requestAnimationFrame(step);else{g.clearRect(0,0,w,h);g.drawImage(full,0,0)}
      }
      clock=requestAnimationFrame(step)
    }
    tell(s,list,left)
  }
  function tell(s,list,left){
    const signs=make('ol','wrSigns',list.flatMap((word,n)=>[n?make('li','wrGap'):'',...word.map(one=>make('li','',svg(one),make('strong','',one.say||'·'),one.from&&make('span','',one.from),one.is?.length&&make('small','',of(one.is))))]))
    signs.setAttribute('aria-label',t('The signs one by one','Die Zeichen einzeln'))
    const gone=left.filter(Boolean).join(', ')
    const ring=s.id==='hieroglyphs'&&make('label','wrRing',Object.assign(make('input'),{type:'checkbox',checked:kept.ring,onchange:e=>{kept.ring=e.target.checked;show(true);thumb('hieroglyphs')}}),make('span','',t('Put the ring of a king or queen around it','Den Ring eines Königs oder einer Königin darum')))
    said.replaceChildren(...[make('h3','',of(s.name)),make('p','wrWhen',of(s.when)),make('p','',of(s.text)),signs,
      gone&&make('p','wrGone',t(`Not written: ${gone}`,`Nicht geschrieben: ${gone}`)),ring,make('p','wrNote',of(s.note)),
      make('div','wrDo',button('cmLink',()=>show(true),createElement(RotateCcw),make('span','',t('Write it again','Noch einmal schreiben'))),button('cmLink',save,createElement(Download),make('span','',t('Save as picture','Als Bild sichern'))))].filter(Boolean))
  }
  const save=()=>shown?.canvas.toBlob(async blob=>download(await blob.arrayBuffer(),`${kept.name.replace(/[^\p{L}\p{N} -]/gu,'')}-${kept.at}.png`,'image/png'),'image/png')
  function thumb(id){
    const {small,s}=thumbs.get(id),{canvas:done,w,h}=paint(s.on,spell(s).plan,300,170)
    Object.assign(small,{width:w,height:h});small.getContext('2d').drawImage(done,0,0)
  }
  let turn=0
  function all(){
    // One small picture per frame, so that typing stays smooth.
    const mine=++turn,list=[...thumbs.keys()],next=()=>{if(mine!==turn||!el.isConnected)return;thumb(list.shift());if(list.length)requestAnimationFrame(next)}
    next()
  }
  let wait=0
  name.oninput=()=>{
    clearTimeout(wait)
    wait=setTimeout(()=>{
      const ok=words(name.value).length
      hint.textContent=ok||!name.value.trim()?'':t('Please use Latin letters, so that the sounds can be read.','Bitte lateinische Buchstaben verwenden, damit sich die Laute lesen lassen.')
      if(!ok)return
      kept.name=name.value.trim();show(false);all()
    },260)
  }
  mark()
  let width=0
  const sizes=new ResizeObserver(([entry])=>{
    const now=Math.round(entry.contentRect.width)
    if(!font||!now||now===width)return
    const first=!width;width=now;show(first)
  })
  ;(async()=>{
    try{font||=await (await fetch('./writing/signs.json')).json()}catch{hint.textContent=t('The signs could not be loaded.','Die Zeichen konnten nicht geladen werden.');return}
    sizes.observe(stage)
    // The small ones wait until the table comes into view.
    const near=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){near.disconnect();all()}},{rootMargin:'300px'})
    near.observe(picks)
  })()
  return el
}
