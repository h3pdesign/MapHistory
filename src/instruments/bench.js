import {createElement,ChevronLeft,ChevronRight,Keyboard,Music2,Play,Square,Volume2} from 'lucide'
import {effects,onEffects,setEffects} from '../effects.js'
import {button,make,of,t} from '../biology/parts.js'
import {chromatic,nameOf,nearest,voiceOf,voices} from './voices.js'
import {read,shared,tunes} from './tunes.js'
import {perform} from './perform.js'

// What lies below a model of the museum of music: tunes, ways to play, the notes as buttons, and a picture of the sound. It also lets fingers play on the model.
const low=n=>![1,3,6,8,10].includes(n%12)
// The places on the keyboard of a computer, not the letters, as these differ from country to country
const whites=['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','Quote'],blacks=['KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','BracketLeft'],upper=['KeyQ',...blacks]
const letter=code=>({Semicolon:t(';','Ö'),Quote:t('’','Ä'),BracketLeft:t('[','Ü'),KeyY:t('Y','Z')})[code]||code.slice(3)
const beat={bass:'x......x..x.....',snare:'....x.......x...',closed:'x.x.x.x.x.x.x...',open:'..............x.',cowbell:'..x..x....x..x..',clap:'............x...',tom:'................',rim:'................'}
const drumName={bass:['Bass drum','Basstrommel'],snare:['Snare','Kleine Trommel'],clap:['Hand clap','Klatschen'],closed:['Closed hat','Becken zu'],open:['Open hat','Becken offen'],cowbell:['Cowbell','Kuhglocke'],tom:['Tom','Tom'],rim:['Rim shot','Randschlag']}

// The strings of the tanpura that hums below the sitar
const tanpura={kind:'string',pick:.19,tilt:1.05,decay:5,damp:.08,dull:6500,many:26,buzz:.09,most:4}

/** player: see player.js. Gives back {el, attach(model, stage, host), dispose()}. */
export function createBench(id,player){
  const voice=voices[id],own=tunes[id],drums=id==='tr808',free=voice.free||voice.glide
  let model,stage,choice=0,stop=null,playing='',drone=null,scope=0,ended=false
  const keys=new Map(),held=new Map(),lit=new Map(),undo=[]
  const way=()=>{const c=voice.choices?.[choice];return c?{...c,set:c.set&&{...c.set,...knobs}}:{}},knobs={}

  // One voice for each finger, key or button
  function press(key,note,{string,loud=.8}={}){
    if(held.has(key))release(key)
    const sound=player.play(voiceOf(id,note,choice),note,{loud,way:way()})
    held.set(key,{note,sound,string});model?.press(key,note,{string,loud});light(key,note);hum(true);look()
  }
  function release(key){const h=held.get(key);if(!h)return;held.delete(key);h.sound?.stop();model?.release(key);unlight(key);if(!held.size)hum(false)}
  function light(key,note){const b=keys.get(typeof note==='number'?nearest(id,note):note);if(b){b.classList.add('on');lit.set(key,b)}}
  function unlight(key){const b=lit.get(key);lit.delete(key);if(b&&![...lit.values()].includes(b))b.classList.remove('on')}
  /** Strings that hum below the melody, as long as somebody plays and a moment longer. */
  function hum(on,now){
    const d=voice.choices?.[choice]?.drone
    if(drone){clearTimeout(drone.last);clearInterval(drone.timer)}
    if(!on||!d){
      const own=drone,end=()=>{for(const s of own.sounds)s?.stop();if(drone===own)drone=null}
      if(own)now||on?end():own.last=setTimeout(end,own.plucks?900:260)
      return
    }
    if(!d.every){drone||={sounds:d.notes.map(n=>player.play(voiceOf(id,n,choice),n,{loud:.34}))};return}
    const pluck=()=>player.play(tanpura,d.notes[drone.i++%d.notes.length],{loud:.3})
    if(!drone){drone={sounds:[],plucks:true,i:0};pluck()}
    drone.timer=setInterval(pluck,d.every*1000)
  }

  // Tunes
  const tuneButtons=new Map()
  function halt(){stop?.();stop=null;playing='';hum(false);for(const [name,b] of tuneButtons)face(name,b)}
  function face(name,b){const on=playing===name;b.replaceChildren(createElement(on?Square:name==='shared'?Music2:Play),make('span','',on?t('Stop','Anhalten'):name==='shared'?t('The same tune as the others','Dieselbe Melodie wie die anderen'):drums?t('Play the beat','Rhythmus abspielen'):t('Hear: ','Hören: ')+of(own.name)));b.setAttribute('aria-pressed',on)}
  function tune(name){
    if(playing===name)return halt()
    halt();for(const key of [...held.keys()])release(key)
    playing=name;for(const [n,b] of tuneButtons)face(n,b)
    if(drums)return beats()
    const list=name==='shared'?read({...shared,up:voice.shared-60},voice.notes):read(own,voice.notes)
    hum(true);look()
    stop=perform(player,id,()=>list,{way:()=>choice,on:(note,key)=>{model?.press(key,note);light(key,note)},off:key=>{model?.release(key);unlight(key)},end:()=>{stop=null;halt()}})
  }
  const tuneButton=name=>{const b=button('muTune'+(name==='own'?' first':''),()=>tune(name));tuneButtons.set(name,b);face(name,b);return b}

  // The rhythm machine: eight sounds, sixteen steps
  const pattern=Object.fromEntries(Object.entries(beat).map(([k,row])=>[k,[...row].map(c=>c==='x')])),cells={};let tempo=112,chosen='bass',now=-1
  const lamps=()=>drums&&model?.extra?.show(pattern[chosen],now)
  const choose=sound=>{chosen=sound;for(const row of grid.querySelectorAll('.muRow'))row.classList.toggle('chosen',row.dataset.sound===sound);lamps()}
  function toggle(sound,i){const on=pattern[sound][i]=!pattern[sound][i],b=cells[sound][i];b.setAttribute('aria-pressed',on);lamps()}
  function beats(){
    const step=()=>60/tempo/4,length=step()*16
    look()
    stop=perform(player,id,()=>{const s=length/16,list=[];for(let i=0;i<16;i++){list.push({at:i*s,length:s,note:'tick'+i,silent:true});for(const [n,row] of Object.entries(pattern))if(row[i])list.push({at:i*s,length:.1,note:n})}return list},{loop:length,
      on:(note,key)=>{if(note.startsWith('tick')){now=+note.slice(4);for(const b of grid.querySelectorAll('.now'))b.classList.remove('now');for(const row of Object.values(cells))row[now].classList.add('now');lamps()}else model?.press(key,note)},off:key=>model?.release(key)})
  }
  const grid=make('div','muGrid')
  if(drums)for(const sound of voice.notes){
    const hit=button('muHit',()=>{choose(sound)},of(drumName[sound]))
    sounding(hit,sound);keys.set(sound,hit)
    cells[sound]=pattern[sound].map((on,i)=>{const b=button('muStep s'+Math.floor(i/4),()=>{choose(sound);toggle(sound,i)});b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',of(drumName[sound])+', '+t(`step ${i+1}`,`Schritt ${i+1}`));return b})
    const row=make('div','muRow',hit,make('div','muSteps',...cells[sound]));row.dataset.sound=sound;grid.append(row)
  }
  /** A button that sounds as long as it is held, and for a moment when it is only clicked by a screen reader. */
  function sounding(b,note){
    b.dataset.note=note
    b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){press(b,note);if(!drums)e.preventDefault()}})
    b.addEventListener('keyup',()=>release(b));b.addEventListener('blur',()=>release(b))
    b.addEventListener('click',e=>{if(!e.detail&&!held.has(b)&&!e.pointerType){press(b,note);setTimeout(()=>release(b),450)}})
  }

  // The notes as buttons, as the keys of a piano where all semitones are there
  const strip=make('div','muKeys'),shelf=make('div','muShelf'),codes=new Map();let window0=null,many=25
  function notesShown(){
    if(!chromatic(id))return voice.notes
    const {notes}=voice,first=notes[0],last=notes.at(-1),length=Math.min(many,notes.length)
    if(window0===null)window0=own?Math.floor((read(own,notes).reduce((s,n)=>s+n.note,0)/read(own,notes).length-length*.55)/12)*12+12:first
    window0=Math.max(first,Math.min(last-length+1,window0))
    if(!low(window0))window0-=1
    return notes.filter(n=>n>=window0&&n<window0+length)
  }
  function drawKeys(){
    if(drums)return
    const shown=notesShown(),piano=chromatic(id);keys.clear();codes.clear();lit.clear()
    let w=0,b=0
    strip.classList.toggle('piano',piano);strip.style.setProperty('--many',piano?shown.filter(low).length:shown.length)
    strip.replaceChildren(...shown.map((note,i)=>{
      const white=!piano||low(note),code=white?(piano||i<whites.length?whites[w]:upper[i-whites.length]):blacks[w-1]
      const key=make('button','muKey'+(white?'':' black'),make('span','',of(nameOf(id,note))),code&&make('kbd','',letter(code)));key.type='button'
      if(piano)key.style.setProperty('--at',white?w:w);if(white)w++;else b++
      key.setAttribute('aria-label',of(nameOf(id,note))+(piano?' '+(Math.floor(note/12)-1):''))
      if(code)codes.set(code,note)
      sounding(key,note);keys.set(note,key);return key
    }))
    const more=piano&&voice.notes.length>shown.length,shift=(by,icon,name)=>{const x=Object.assign(button('icon muShift',()=>{window0+=by;drawKeys()},createElement(icon)),{title:name,ariaLabel:name});x.disabled=by<0?shown[0]<=voice.notes[0]+1:shown.at(-1)>=voice.notes.at(-1);return x}
    shelf.replaceChildren(...more?[shift(-12,ChevronLeft,t('Lower notes','Tiefere Töne'))]:[],strip,...more?[shift(12,ChevronRight,t('Higher notes','Höhere Töne'))]:[])
  }
  /** A note played on the model moves the buttons to where it is. */
  const reveal=note=>{if(drums||!chromatic(id)||keys.has(nearest(id,note)))return;window0=Math.floor(note/12)*12;drawKeys()}
  // A finger that glides over the buttons plays each of them.
  const under=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-note]');return b&&el.contains(b)?b:null}
  const noteOf=b=>drums?b.dataset.note:+b.dataset.note
  const onDown=e=>{const b=e.target.closest('[data-note]');if(!b||e.button)return;b.releasePointerCapture?.(e.pointerId);if(!drums)e.preventDefault();b.focus({preventScroll:true});press('p'+e.pointerId,noteOf(b))}
  const onMove=e=>{const h=held.get('p'+e.pointerId);if(!h||drums)return;const b=under(e);if(b&&noteOf(b)!==h.note)press('p'+e.pointerId,noteOf(b))}
  const onUp=e=>release('p'+e.pointerId)

  // The picture of the sound: the wave as it is now, and below it how strong each overtone is
  const screen=make('canvas','muScope'),c=screen.getContext('2d'),wave=new Float32Array(4096),tones=new Float32Array(2048);screen.setAttribute('role','img');let still=0
  function look(){still=0;if(!scope)scope=requestAnimationFrame(paint)}
  function paint(){
    scope=0;if(ended)return
    const ratio=Math.min(2,devicePixelRatio||1),w=screen.clientWidth,h=screen.clientHeight;if(!w)return
    if(screen.width!==Math.round(w*ratio)){screen.width=Math.round(w*ratio);screen.height=Math.round(h*ratio)}
    c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h)
    const half=Math.round(w*.5),hz=player.tones(tones);let loud=0
    c.strokeStyle='#ffffff26';c.lineWidth=1;c.beginPath();c.moveTo(0,h/2);c.lineTo(half-8,h/2);c.stroke()
    if(player.wave(wave)){
      for(const x of wave)loud=Math.max(loud,Math.abs(x))
      // The picture begins where the wave rises through the middle, so that it stands still.
      let from=0;for(let i=1,best=-1;i<1400;i++)if(wave[i-1]<0&&wave[i]>=0){const rise=Math.max(...wave.subarray(i,i+40));if(rise>best){best=rise;from=i}}
      c.strokeStyle='#8fe3c0';c.lineWidth=1.6;c.beginPath();const scale=h*.42/Math.max(.12,loud),n=900
      for(let i=0;i<n;i+=3){const x=i/n*(half-8),y=h/2-wave[from+i]*scale;i?c.lineTo(x,y):c.moveTo(x,y)}
      c.stroke()
    }
    c.fillStyle='#ffc46b';const bars=Math.floor((w-half)/4)
    if(hz)for(let i=0;i<bars;i++){const f0=60*(90**(i/bars)),f1=60*(90**((i+1)/bars));let top=-120;for(let q=Math.max(1,Math.floor(f0/hz));q<=Math.ceil(f1/hz)&&q<2048;q++)top=Math.max(top,tones[q]);const v=Math.max(0,Math.min(1,(top+92)/66));c.fillRect(half+4+i*4,h-4-v*(h-10),3,v*(h-10)+1)}
    if(held.size||playing||loud>.0015)still=0
    if(still++<20)scope=requestAnimationFrame(paint)
  }

  // Words, switches
  const mute=make('p','muMute'),ways=make('div','muWays'),top=make('div','muTop'),tip=make('p','muTip')
  const el=make('section','muBench',mute,top,ways,drums?grid:shelf,tip)
  const sheet=()=>make('div','muScopeBox',screen,make('div','muScopeNames',make('span','',t('wave','Welle')),make('span','',t('overtones, low to high','Obertöne, tief bis hoch'))))
  function draw(){
    el.setAttribute('aria-label',t('Play this instrument','Dieses Instrument spielen'));screen.setAttribute('aria-label',t('Picture of the sound','Bild des Klangs'))
    top.replaceChildren(make('div','muTunes',tuneButton('own'),...voice.shared?[tuneButton('shared')]:[],make('small','',drums?t('Press the coloured squares to set or clear a stroke.','Drücken Sie die farbigen Felder, um einen Schlag zu setzen oder zu löschen.'):own.ours?t('A new phrase for this museum, no old melody.','Eine neue Melodie für dieses Museum, keine alte.'):of(own.of))),sheet())
    const parts=[]
    if(voice.choices){const group=make('div','muChoice',...voice.choices.map((x,i)=>{const b=button('',()=>{const was=playing;choice=i;if(x.set)for(const k in knobs)delete knobs[k];hum(false,true);draw();if(was)hum(true)},of(x.name));b.setAttribute('aria-pressed',i===choice);return b}));group.setAttribute('role','group');group.setAttribute('aria-label',t('Way to play','Spielweise'));parts.push(group)}
    const slide=(name,min,max,value,set)=>{const i=Object.assign(make('input'),{type:'range',min,max,step:'any',value});i.oninput=()=>set(+i.value);return make('label','muSlide',make('span','',name),i)}
    if(voice.knobs){const now={...voice.choices[choice].set,...knobs};parts.push(slide(t('Filter','Filter'),0,1,Math.log(now.cut/200)/Math.log(35),v=>{knobs.cut=200*35**v}),slide(t('Resonance','Resonanz'),0,22,now.peak,v=>{knobs.peak=v}),slide(t('Fall of the filter','Abfall des Filters'),.05,1.5,now.fall,v=>{knobs.fall=v}))}
    if(drums)parts.push(slide(t('Speed','Tempo'),70,170,tempo,v=>{tempo=v;if(playing){clearTimeout(slide.wait);slide.wait=setTimeout(()=>{stop?.();if(playing)beats()},160)}}),button('muClear',()=>{for(const s in pattern)pattern[s].forEach((on,i)=>on&&toggle(s,i))},t('Clear all','Alles löschen')))
    ways.replaceChildren(...parts);ways.hidden=!parts.length
    tip.replaceChildren(...drums?[]:[createElement(Keyboard),t('Computer keys play too: the letters on the buttons.','Auch die Computertastatur spielt: die Buchstaben auf den Tasten.')])
    tip.hidden=drums
    sound();drawKeys()
  }
  function sound(){
    mute.hidden=effects.on
    if(!effects.on)mute.replaceChildren(t('The sound is switched off.','Der Ton ist ausgeschaltet.'),' ',button('muOn',()=>{setEffects(true);player.wake()},createElement(Volume2),t('Switch it on','Einschalten')))
  }
  undo.push(onEffects(sound))
  const size=new ResizeObserver(()=>{const n=el.clientWidth<520?13:el.clientWidth<820?18:25;if(n!==many){many=n;if(chromatic(id))drawKeys()}});size.observe(el)
  el.addEventListener('pointerdown',onDown);el.addEventListener('pointermove',onMove)
  for(const kind of ['pointerup','pointercancel'])document.addEventListener(kind,onUp)
  const typed=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,select,textarea'))return
    const note=codes.get(e.code);if(note===undefined)return
    if(e.type==='keyup')return release(e.code)
    e.preventDefault();e.stopPropagation();if(!e.repeat&&!e.shiftKey)press(e.code,note)
  }
  const away=()=>{for(const key of [...held.keys()])release(key)}
  document.addEventListener('keydown',typed,true);document.addEventListener('keyup',typed,true);window.addEventListener('blur',away)
  draw()

  /** Lets fingers play on the model, each finger for itself. Elsewhere they turn it. */
  function attach(own,shown,host){
    model=own;stage=shown;const canvas=stage.canvas,box=()=>canvas.getBoundingClientRect()
    lamps()
    const at=(x,y,touch)=>{const r=box();return model.find(stage.ray(x-r.left,y-r.top,r),touch?1.45:1)}
    const step=note=>typeof note==='string'&&note.startsWith('step')?+note.slice(4):-1
    host.addEventListener('pointerdown',e=>{
      if(e.target!==canvas||e.button)return
      const f=at(e.clientX,e.clientY,e.pointerType==='touch');if(!f)return
      e.stopPropagation();e.preventDefault();stage.settle();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId)
      const s=step(f.note);if(s>=0){model.press('s',f.note);setTimeout(()=>model?.release('s'),130);return toggle(chosen,s)}
      if(drums)choose(f.note)
      if(f.y)model.extra.hand(f.y)
      reveal(f.note);press('p'+e.pointerId,f.note,{string:f.string,loud:f.loud??.85})
    },true)
    // A page that scrolls must not take the finger away from a string.
    host.addEventListener('touchstart',e=>{if(e.target===canvas&&[...e.changedTouches].some(q=>at(q.clientX,q.clientY,true)))e.preventDefault()},{passive:false,capture:true})
    canvas.addEventListener('pointermove',e=>{
      const key='p'+e.pointerId,h=held.get(key)
      if(!h){if(e.pointerType==='mouse'&&!e.buttons)canvas.style.cursor=at(e.clientX,e.clientY)?'pointer':'';return}
      const f=at(e.clientX,e.clientY,e.pointerType==='touch');if(!f||step(f.note)>=0)return
      if(f.y)model.extra.hand(f.y)
      if(free&&f.string===h.string){if(f.loud)h.sound?.set(f.loud);if(Math.abs(f.note-h.note)>.02){h.sound?.bend(f.note);h.note=f.note;model.bend(key,f.note);const b=keys.get(nearest(id,f.note));if(b!==lit.get(key)){unlight(key);light(key,f.note)}}}
      else if(f.note!==h.note||f.string!==h.string)press(key,f.note,{string:f.string,loud:f.loud??.85})
    })
  }
  return {el,attach,halt,dispose(){
    ended=true;halt();away();hum(false,true)
    cancelAnimationFrame(scope);size.disconnect();for(const f of undo)f();for(const kind of ['pointerup','pointercancel'])document.removeEventListener(kind,onUp)
    document.removeEventListener('keydown',typed,true);document.removeEventListener('keyup',typed,true);window.removeEventListener('blur',away);model=stage=null
  }}
}
