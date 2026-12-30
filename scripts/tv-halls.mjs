// The halls of art, science, inventions, and ships and vehicles for the Apple TV app, with the walls, frames and pictures of the website:
// what stands on a plinth is free of its background, paintings hang in frames. TV/HallsTV.swift builds the halls from it.
import {existsSync} from 'node:fs'
import {mkdir,readFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {exhibits} from '../src/exhibits.js'
import {fairHalls,halls,machineWalls} from '../src/halls.js'
import {leads,halls as fields} from '../src/scienceData.js'
import {shipHalls} from '../src/shipHalls.js'
import {wonderGroups,wonderName} from '../src/wonderWeapons.js'
import {museums} from '../src/museums.js'
import {drawnPicture} from './tv-science.mjs'

const round=(n,by=1000)=>Math.round(n*by)/by

/** Reads something that a module of the website keeps to itself. */
const kept=async(file,pattern,name)=>{
  const found=(await readFile(file,'utf8')).match(pattern)?.map(text=>text.replace(/^export /,''))
  if(!found)throw Error(`${name} not found in ${file}`)
  return Function(found[0]+';return '+name)()
}

export async function packHalls({out,save,copy,known,rows:events,run,sips}){
  const load=async file=>JSON.parse(await readFile('public/'+file+'.json','utf8'))
  const hooks=registerHooks({load:(url,context,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)})
  const {pictureOf,frames,mix}=await import('../src/scienceHalls.js')
  hooks.deregister()

  // Art: the size on the wall follows the real one, as on the website.
  {
    const onTheWall=await kept('src/art.js',/^export function onTheWall[\s\S]*?^\}$/m,'onTheWall'),{works,halls}=await load('art/art'),byId=new Map(works.map(w=>[w.id,w])),looks={}
    for(const {f,w} of halls)for(const id of w){
      const x=byId.get(id),[wide,high]=x.cut||x.s,stands=x.k==='o'||x.k==='c'
      const frame=x.cut||['n','r','t'].includes(x.k)?undefined:x.k==='m'?'round':x.k==='f'?'plaster':x.k==='s'?'mat':['b','v'].includes(x.k)?'sheet':f
      looks[id]={picture:`art/${x.cut?'cut':'works'}/${id}.webp`,large:`art/${x.cut?'cut/large':'works'}/${id}.webp`,cut:x.cut?true:undefined,ratio:round(wide/high),frame:x.k==='p'?f:frame,high:Math.round(onTheWall(x)[1]),stands:stands||undefined}
      for(const file of [looks[id].picture,looks[id].large])if(!existsSync(out+'/'+file))throw Error('No picture '+file)
    }
    const periods=await kept('src/art.js',/^const periods=\[[\s\S]*?^\]$/m,'periods')
    await save('art/halls',{halls:halls.map(h=>({title:h.n,dates:h.d,text:h.t,wall:h.c,works:h.w})),walls:Object.fromEntries(periods.map(([id,,wall])=>[id,wall])),looks})
  }

  // Science: the entries in the order of science/index.
  {
    const {rows}=await load('science/science'),looks=[]
    for(const row of rows){
      const own=pictureOf(row)
      if(!own){looks.push(null);continue}
      const picture=await drawnPicture(own.src.replace(/^\.\//,''),{out,copy,run,sips})
      let large
      if(own.large){large=own.large.replace(/^\.\//,'');await mkdir(out+'/science/cut/large',{recursive:true});await copy(large)}
      looks.push({picture,large,cut:'cm'.includes(own.kind)||own.kind==='g'||undefined,ratio:round(own.ratio),frame:own.kind==='d'?'card':own.kind==='s'?'dark':own.kind==='f'?{' old':'panel',' dark':'walnut'}[frames(row[0])]||'gilt':undefined,stands:'cmd'.includes(own.kind)||undefined})
    }
    const wallsOf=Object.fromEntries(fields.map(({id,colour})=>[id,[.42,.52].map(share=>mix(colour.match(/#\w+/)[0],'#26312f',share))]))
    await save('science/halls',{walls:await kept('src/scienceHalls.js',/^const rooms=\[.*\]$/m,'rooms'),fields:wallsOf,leads,looks})
  }

  // Inventions: a photograph or an old drawing, or a model on a plinth.
  {
    const {pictures}=await load('inventions/museum'),{inventions}=await load('inventions/browse'),names=[...new Set(inventions.map(([,,,subject])=>subject))]
    if(names.some(id=>!halls[id]))throw Error('A subject of the inventions has no hall')
    await mkdir(out+'/inventions/stand',{recursive:true})
    const looks={},worth={}
    for(const [year,name] of inventions){
      const key=year+' '+name,event=known.get(year+name),photo=pictures[key],model=exhibits[key]
      if(!event)throw Error('No event for the invention '+key)
      // One that matters less stays in the drawer, see choose() in src/inventionGallery.js.
      if(events[event-1][4])worth[event]=events[event-1][4]
      if(!photo&&!model)continue
      const look=looks[event]={}
      if(model){
        const file=model.picture.replace(/^\.\//,'')
        look.model=existsSync(out+'/'+file)?file:'inventions/stand/'+file.replaceAll('/','-')
        if(look.model!==file)await copy(file,look.model)
      }
      if(photo){
        const [file,wide,high]=photo
        await mkdir(out+'/'+file.replace(/\/[^/]*$/,''),{recursive:true})
        if(!existsSync(out+'/'+file))await copy(file)
        Object.assign(look,{photo:file,ratio:round(wide/high),paper:/plates/.test(file)||undefined})
      }
    }
    const entrance=(await kept('src/inventionGallery.js',/^const entrance=\[.*\]$/m,'entrance')).map(key=>known.get(key.replace(' ','')))
    if(entrance.some(event=>!looks[event]?.model))throw Error('No model for the entrance hall of the inventions')
    // The colours of the groups of inventors, darkened as on the website.
    const {groups}=await load('inventors/map')
    await save('inventions/halls',{
      halls:Object.entries(halls).map(([id,[wall,...text]])=>({id,wall,text})),entrance,looks,
      fairs:fairHalls.map(([from,to,wall,en,de,...text])=>({from,to,wall,title:[en,de],text})),machines:machineWalls,
      inventors:groups.map(([colour])=>'#'+[1,3,5].map(i=>Math.round(parseInt(colour.slice(i,i+2),16)*.6+16).toString(16).padStart(2,'0')).join('')),worth
    })
  }

  // Ships and vehicles: the wings with their halls, and how well known each model is.
  {
    const wings=await kept('src/shipMuseum.js',/^const wings=\{[\s\S]*?^\}$/m,'wings'),index=await load('ships/index'),{ships}=await load('ships/details'),past=await load('ships/history'),looks={},alike=[]
    for(const s of index){
      const d=ships[s.id],look=String(d.as??s.p)
      if(!alike.includes(look))alike.push(look)
      looks[s.id]=[(s.s?100:0)+(d.battles?.length||0)*10+Math.min(9,past.ships[s.id]?.length||0)-(s.t?500:0),alike.indexOf(look)]
    }
    await save('ships/halls',{
      wings:Object.entries(wings).map(([id,[wall,...text]])=>({id,wall,text})),
      halls:Object.entries(shipHalls).flatMap(([part,list])=>list.map(h=>({part,kinds:h.k,from:h.from,to:h.to,title:h.title,wall:h.wall,text:h.text}))),
      wonderName,wonder:wonderGroups.map(([title,models],i)=>({title,models,wall:['#44464f','#4d4a44','#3f4b52','#4b4252'][i]})),looks
    })
  }

  // The museums with their pictures, for the start page.
  await mkdir(out+'/start',{recursive:true})
  const tile=({id,image,cover})=>cover?'start/museum-'+id+cover.slice(cover.lastIndexOf('.')):image
  for(const card of museums)await copy(card.cover??card.image,tile(card))
  await save('museums/list',museums.map(card=>({id:card.id,to:card.to,picture:tile(card),name:card.name,text:card.text,more:card.more.map(([name,to])=>({name,to}))})))
}
