import {begin,read,shape,strength} from './vectorMap.js'
import {iceShelves,tones} from './iceShelves.js'
import {shore} from './shore.js'
import {language} from './i18n.js'

// The ice of both poles, one layer for every map and for the expeditions, only shown while view.ice holds the years to
// show: the ice shelves and the sea ice of the decade in which these years end. One switch serves both sections.
// scripts/seaice.py builds public/ice, iceShelves.js draws the shelves.
export const first=1870,last=2020
// Earlier years have no measurements. Maps from these years on borrow the ice of the first decade, older ones have no switch.
export const borrowed=1550
// Until these years the source repeats one estimate in the north and in the south.
const guessed={north:1901,south:1940}
const t=(en,de)=>language==='de'?de:en
export const decadeOf=years=>Math.min(last,Math.max(first,Math.floor(years[1]/10)*10))
// Whether a theme shows enough of the far north or south for the switch.
export const polar=map=>Boolean(map?.box&&(map.box[3]>=72||map.box[1]<=-57))
const state={on:false},panels=new Set()
export const iceOn=()=>state.on

export function unpack({unit,land,decades}){
  const lines=list=>list.map(row=>shape(row,unit))
  return {land:lines(land),decades:Object.fromEntries(Object.entries(decades).map(([year,months])=>[year,Object.fromEntries(Object.entries(months).map(([month,[fill,edge]])=>[month,{fill:lines(fill),edge:lines(edge)}]))]))}
}
export function ice(draw){
  const seas={},shelves={north:iceShelves(draw,'arctic'),south:iceShelves(draw,'antarctica')}
  // The poles that a view can show.
  const poles=view=>['north','south'].filter(pole=>!view.globe||Math.abs(view.lat-(pole==='north'?90:-90))<145)
  function sea(ctx,view,pole,decade){
    if(!seas[pole]){
      seas[pole]={}
      read('ice/'+pole).then(data=>{seas[pole]=unpack(data);draw()}).catch(()=>{delete seas[pole]})
    }
    const {land,decades}=seas[pole]
    if(!land)return
    const {seen,line,ring}=begin(ctx,view),coast=pole==='north'&&shore(ctx,view,draw),[winter,summer]=pole==='north'?[3,9]:[9,3]
    const fill=()=>{
      for(const [month,tone] of [[winter,.42],[summer,.5]]){
        ctx.beginPath()
        for(const item of decades[decade][month].fill)if(seen(item))ring(item)
        ctx.globalAlpha=view.alpha*tone;ctx.fillStyle='#eef7fb';ctx.fill('evenodd')
      }
    }
    // The ice goes on below the land, which is cut out: close up at the fine coast, else at that of the file.
    if(coast)coast.off(fill)
    else{
      ctx.save()
      ctx.beginPath()
      ctx.rect(-9,-9,view.w+18,view.h+18)
      for(const item of land)if(seen(item))ring(item)
      ctx.clip('evenodd')
      fill()
      ctx.restore()
    }
    for(const month of [winter,summer]){
      ctx.beginPath()
      for(const item of decades[decade][month].edge)if(seen(item))line(item)
      ctx.globalAlpha=strength(view.alpha)*.8;ctx.strokeStyle=month===winter?'#4f8fb0':'#2c6a8c';ctx.lineWidth=1.1
      ctx.setLineDash(month===winter?[5,4]:[]);ctx.stroke()
    }
  }
  function base(ctx,view){
    if(!view.ice)return
    const decade=decadeOf(view.ice)
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    for(const pole of poles(view)){
      sea(ctx,view,pole,decade)
      shelves[pole].base(ctx,view,view.ice)
    }
    ctx.restore()
  }
  function places(ctx,view,taken=[]){
    if(view.ice)for(const pole of poles(view))shelves[pole].places(ctx,view,view.ice,taken)
  }
  return {base,places}
}

// What the key says about the ice of these years.
export function noteOf(years){
  const decade=decadeOf(years),name=t(decade+'s',decade+'er Jahre')
  const sea=[years[1]<first?t(`Nobody measured the sea ice before 1870. This is the estimate for the ${name}. In cold centuries it reached farther.`,`Vor 1870 hat niemand das Meereis gemessen. Hier steht die Schätzung für die ${name}. In kalten Jahrhunderten reichte es weiter.`)
      :t(`Sea ice of the ${name}: mean edge in March and September.`,`Meereis der ${name}: mittlerer Rand im März und September.`),
      years[1]>=first&&decade+9<guessed.south?decade+9<guessed.north?t('It is an estimate for both poles.','Es ist für beide Pole eine Schätzung.'):t('In the south it is an estimate, in the north it rests on ship reports.','Im Süden ist es eine Schätzung, im Norden beruht es auf Schiffsberichten.'):''].filter(Boolean).join(' ')
  return sea+' '+t('Ice shelves: outlines of the last decades. Those of Ellesmere Island are estimated from measured sizes. Red: broken off by the last visible year.','Schelfeis: Umrisse der letzten Jahrzehnte. Die von Ellesmere Island sind nach gemessenen Größen geschätzt. Rot: bis zum letzten sichtbaren Jahr abgebrochen.')
}
// A switch with its key. show(years) follows the visible years, show(null) hides both.
export function iceSwitch(change){
  const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text})
  const label=make('label'),input=make('input'),name=make('span'),key=make('div'),note=make('small'),by=make('small'),link=make('a','© Met Office (HadISST, OGL) · TermPicks · © OpenStreetMap · Greene et al.')
  const tags=[['Sea ice, summer','Meereis im Sommer','#cfe3ec'],['Sea ice, winter','Meereis im Winter','#8fb7ca'],['Ice shelf','Schelfeis',tones.shelf],['Front to the sea','Front zum Meer',tones.front],['Lifts off the ground','Löst sich vom Grund',tones.ground],['Broken off','Abgebrochen',tones.lost]].map(([en,de,tone])=>{
    const span=make('span')
    span.style.setProperty('--tone',tone)
    return {span,en,de}
  })
  input.type='checkbox'
  Object.assign(link,{href:'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#ice-of-both-poles',target:'_blank',rel:'noopener'})
  by.append(link)
  label.append(input,name)
  key.className='campaignKey iceKey'
  key.append(...tags.map(({span})=>span),note,by)
  let years=null
  function show(next){
    years=next&&next[1]>=borrowed?next:null
    label.hidden=!years;key.hidden=!years||!state.on
    input.checked=state.on
    name.textContent=t('Ice','Eis')
    label.title=t('Sea ice and ice shelves of both poles','Meereis und Schelfeis beider Pole')
    for(const {span,en,de} of tags)span.textContent=t(en,de)
    if(years)note.textContent=noteOf(years)
  }
  const again=()=>show(years)
  panels.add(again)
  input.onchange=()=>{state.on=input.checked;for(const update of panels)update();change()}
  show(null)
  return {label,key,show,years:()=>years&&state.on?years:null}
}
