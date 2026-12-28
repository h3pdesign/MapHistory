// The paintings of src/depths one can step into, for the Apple TV app. TV/DepthTV.swift and TV/DepthView.swift do what src/depth.js and src/depthStage.js do.
import {readFile} from 'node:fs/promises'
import {depths} from '../src/depths/index.js'

// The numbers of a state of the stage, in this order.
export const keys=['open','stretch','glow','clay','map','haze','even','walk','giant','lines','cone','sun0','sun1','candle0','candle1','candle2']
// On the television nothing is dragged by hand, and there is no file to save the picture in.
const told=[
  [' Drag the picture to the left and walk past it.',' Walk past it with the slider.'],[' Ziehen Sie das Bild nach links, und gehen Sie daran vorbei.',' Gehen Sie mit dem Regler daran vorbei.'],
  [' and check, then save your picture.',' and check.'],[', und prüfen Sie es, dann speichern Sie Ihr Bild.',', und prüfen Sie es.'],
  [', let mist come up in the valley, and save your picture.',' and let mist come up in the valley.'],[', lassen Sie Dunst im Tal aufsteigen, und speichern Sie Ihr Bild.',', und lassen Sie Dunst im Tal aufsteigen.'],
  [', and then drag the picture to look round the corner.',', and then look round the corner.'],[', und ziehen Sie dann am Bild, um hineinzusehen.',', und sehen Sie sich dann darin um.'],
  [' The button below saves your picture.',''],[' Der Knopf unten speichert Ihr Bild.',''],
  [' Drag until the room',' Look round until the room'],[' Ziehen Sie, bis',' Sehen Sie sich um, bis'],
  [' Try it out and save your view.',' Try it out.'],[' Probieren Sie es aus, und speichern Sie Ihre Ansicht.',' Probieren Sie es aus.'],
  ['Take hold of the flame and move it.','Move the flame with the sliders.'],['Fassen Sie die Flamme, und bewegen Sie sie.','Bewegen Sie die Flamme mit den Reglern.'],
  [', and save your picture.','.'],[' and save your picture.','.'],[', und speichern Sie Ihr Bild.','.']]
export const say=text=>{
  for(const [from,to] of told)text=text.replace(from,to)
  if(/\b(drag|save your|saves your)\b|\bZiehen Sie\b|\bspeicher(n|t) (Sie )?Ihr/i.test(text))throw Error('Words for a mouse in a lesson on depth: '+text)
  return text
}
const constant=(source,name)=>{
  const found=source.match(new RegExp(`^const ${name}=(\\{.*\\}|\\{[\\s\\S]*?\\n\\})$`,'m'))
  if(!found)throw Error('src/depth.js has no '+name)
  return Function('return '+found[1])()
}
export async function packDepths({out,save,copy,mkdir}){
  const page=await readFile('src/depth.js','utf8'),plain=constant(page,'plain'),sliders=constant(page,'sliders'),switches=constant(page,'switches')
  const lessons=[],place=(key,at)=>key?keys.indexOf(at===undefined?key:key+at):-1
  for(const [id,read] of Object.entries(depths)){
    const {work,folder,title,artist,theme,scene,steps}=await read(),{flat,light,limits={}}=scene
    const about=flat?{size:flat.size,eye:flat.eye,far:flat.far,near:[1,1],layers:[{name:'work',whole:1}]}:JSON.parse(await readFile('public/'+folder+'about.json','utf8'))
    const layers=[]
    if(!flat)await mkdir(out+'/'+folder,{recursive:true})
    for(const l of about.layers){
      const file=flat?flat.src.replace(/^\.\//,''):folder+l.name+'.webp'
      if(!flat)for(const end of ['.webp','-q.png',...l.light?['-n.webp','-c.webp']:[]])await copy(folder+l.name+end)
      layers.push({name:l.name,file,whole:!!l.whole,soft:!!l.soft,light:!!l.light,flat:!!flat})
    }
    const known=[...Object.keys(sliders),...Object.keys(switches),'word']
    lessons.push({id,work,title,artist,theme,size:about.size,eye:about.eye,far:about.far,near:about.near,layers,flat:!!flat,
      light:light&&{sun:light.sun,candle:light.candle,strength:light.strength||1,fill:light.fill||.25,fall:light.fall||6,tint:light.tint||'#ffffff',reach:light.reach||1.3},
      pivot:scene.pivot??1.25,beyond:!!scene.beyond,horizon:!!scene.horizon,fog:scene.fog||'#c9cfda',tear:scene.tear||.03,wall:scene.wall,lines:scene.lines||[],walk:scene.walk,aside:scene.aside,
      yaw:limits.yaw||[-40,40],pitch:limits.pitch||[-10,30],zoom:limits.zoom||[.6,1.6],
      steps:steps.map(s=>{
        const state={...plain,sun:light?.sun||[0,0],candle:light?.candle||[0,0,0],...s.set}
        for(const tool of s.tools)if(!known.includes(tool))throw Error('Unknown tool '+tool+' in '+id)
        for(const key of Object.keys(s.set))if(!(key in state)||!keys.some(k=>k.replace(/\d$/,'')===key))throw Error('Unknown setting '+key+' in '+id)
        return {title:s.title,text:s.text.map(say),detail:s.detail?.map(say),done:s.done,state:keys.map(k=>/\d$/.test(k)?state[k.slice(0,-1)][k.at(-1)]:state[k]),
          yaw:s.view?.yaw||0,pitch:s.view?.pitch||0,zoom:s.view?.zoom||1,goal:s.goal&&[s.goal.yaw,s.goal.pitch,s.goal.near||1.6],aside:s.aside||0,word:s.word,tools:s.tools}
      })})
  }
  await save('art/depths',{lessons,
    sliders:Object.fromEntries(Object.entries(sliders).map(([id,[name,low,high,least,most,key,at]])=>[id,{name,low,high,least,most,at:place(key,at)}])),
    switches:Object.fromEntries(Object.entries(switches).map(([id,name])=>[id,{name,at:place(id)}]))})
}
