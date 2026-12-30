import {language} from './i18n.js'
import {read} from './records.js'
import {timeScale} from './historyIndex.js'
import {campaignMap} from './campaignMap.js'
import {free,screenPoint} from './vectorMap.js'

export function nextYear(year,step,end){
  return Math.min(end,year+step+(year<0&&year+step>=0?1:0))
}

export function economyPoints({rows,first,last},year,index){
  if(year<first||year>last)return []
  return rows.flatMap(row=>{
    const value=row[4+index][year-first]
    return value==null?[]:[[row[0],row[1],row[2],row[3],value]]
  })
}

export function historyLens({host,markers,draw,change,t,fmt,go}){
  const fold=document.createElement('details')
  fold.className='yearLens'
  fold.innerHTML=`<summary></summary><div>
    <label><span></span><input type="number" step="1" name="date"></label>
    <input type="range" name="seek">
    <div><button type="button"></button><select name="step">${[1,5,10,25,100,500].map(n=>'<option>'+n+'</option>').join('')}</select><span></span></div>
    <label><span></span><input type="checkbox" name="split"></label>
    <fieldset hidden><label><span></span><input name="prior" type="number"></label><input type="range" min="10" max="90" value="50" name="width"></fieldset>
    <label><span></span><input type="checkbox" name="ships"></label>
    <label><span></span><input type="checkbox" name="trade"></label>
    <label><span></span><input type="checkbox" name="migrations"></label>
    <label><span></span><select name="indicator"><option></option><option></option><option></option></select></label>
    <label><span></span><input type="range" min="0" max="100" name="opacity" value="85"></label>
    <small></small>
    <p hidden><span></span> <a target="_blank" rel="noopener">World Bank</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
    <nav><button></button><button></button><button></button></nav>
  </div>`
  host.prepend(fold)
  const field=name=>fold.querySelector('[name="'+name+'"]')
  const [date,seek,step,split,prior,width,ships,trade,migrations,indicator,opacity]=['date','seek','step','split','prior','width','ships','trade','migrations','indicator','opacity'].map(field)
  const [play,coast,river,city]=fold.querySelectorAll('button'),note=fold.querySelector('p')
  const layers=new Map()
  let timer,data,loading,active=false,names,scale
  function caption(){play.textContent=timer?t('Pause','Pause'):t('Play years','Jahre abspielen')}
  function stop(){clearInterval(timer);timer=null;caption()}
  function labels(){
    caption()
    names=new Intl.DisplayNames(language,{type:'region'})
    fold.querySelector('summary').textContent=t('Time & comparison','Zeit & Vergleich')
    ;[['Year','Jahr'],['years / s','Jahre / s'],['Compare dates','Jahre vergleichen'],['Left year','Jahr links'],['Voyage ships · world map','Reiseschiffe · Weltkarte'],['Trade routes','Handelswege'],['Migrations · 375–568','Völkerwanderung · 375–568'],['1961–2023','1961–2023'],['Layer opacity','Deckkraft der Ebenen'],['National figures at capital locations. Rounded values, gaps omitted.','Landeswerte an Hauptstädten. Gerundete Werte, Lücken ausgelassen.']].forEach((words,i)=>fold.querySelectorAll('span')[i].textContent=t(...words))
    ;[['Off','Aus'],['People / km²','Einwohner / km²'],['GDP / person · 2015 US$','BIP / Kopf · US$ 2015']].forEach((words,i)=>indicator.options[i].textContent=t(...words))
    for(const [input,en,de] of [[seek,'Year','Jahr'],[step,'Years per second','Jahre pro Sekunde'],[width,'Divider','Trennlinie']])input.setAttribute('aria-label',t(en,de))
    coast.textContent=t('Birka · early shore ≈ 930','Birka · frühes Ufer um 930')
    river.textContent=t('Dresden · Elbe 1750','Dresden · Elbe 1750')
    city.textContent=t('Hamburg · city growth','Hamburg · Stadtwachstum')
    status()
  }
  function status(){
    note.hidden=!indicator.selectedIndex
    note.querySelector('a').href='https://data.worldbank.org/indicator/'+(indicator.selectedIndex===1?'EN.POP.DNST':'NY.GDP.PCAP.KD')
    const missing=y=>y<1961||y>2023
    fold.querySelector('small').textContent=indicator.selectedIndex&&loading==='error'?t('Data unavailable','Daten nicht verfügbar'):
      indicator.selectedIndex&&(missing(+date.value)||split.checked&&missing(+prior.value))?t('National data only for 1961–2023.','Landesdaten nur für 1961–2023.'):
      ships.checked?t('Symbols mark routes, not exact positions.','Symbole markieren Routen, keine genauen Positionen.'):t('Explore city plans and historical waters','Stadtpläne und historische Gewässer')
  }
  function update(){
    for(const slider of [seek,width,opacity]){
      const fraction=(+slider.value-Number(slider.min))/(Number(slider.max)-Number(slider.min)||1)
      slider.style.setProperty('--pct',fraction*100+'%')
    }
    fold.querySelector('fieldset').hidden=!split.checked
    // Leave room for both dates. DOM markers sit above the canvas labels.
    const cut=width.value+'%',edge='min(100%, calc('+cut+' + 104px))'
    markers.style.clipPath=split.checked?`polygon(${cut} 38px, ${edge} 38px, ${edge} 0, 100% 0, 100% 100%, ${cut} 100%)`:''
    status()
    draw()
  }
  function sync([lo,hi],[min,max]){
    for(const input of [date,prior]){
      input.min=min
      input.max=max
    }
    date.value=hi
    // Match the timeline’s wider spacing in recent centuries.
    seek.min=0
    seek.max=Math.max(1,max-min)
    scale=timeScale(min,max,+seek.max)
    seek.value=Number.isFinite(scale(hi))?scale(hi):+seek.max
    seek.setAttribute('aria-valuetext',fmt(hi))
    if(lo!==hi||!prior.value||+prior.value<min||+prior.value>max){
      prior.value=lo!==hi?lo:Math.max(min,hi-50)||-1
      split.checked=false
    }
    active=lo===hi
    if(!active)stop()
    update()
  }
  function jump(y,fade=true){
    change(Math.min(+date.max,Math.max(+date.min,Math.round(y)))||1,fade)
  }
  date.onchange=()=>{stop();jump(+date.value)}
  seek.oninput=()=>{stop();jump(scale.invert(+seek.value),false)}
  play.onclick=()=>{
    if(timer)return stop()
    const tick=()=>{
      if(document.hidden)return
      const y=+date.value
      jump(y>=+date.max?+date.min:nextYear(y,+step.value,+date.max))
      if(+date.value>=+date.max)stop()
    }
    timer=setInterval(tick,1000)
    caption()
    tick()
  }
  prior.onchange=()=>{prior.value=Math.min(+date.max,Math.max(+date.min,Math.round(+prior.value)))||1;update()}
  width.oninput=opacity.oninput=update
  split.onchange=()=>{if(split.checked&&!active)jump(+date.value,false);update()}
  for(const input of [ships,trade,migrations,indicator])input.onchange=()=>{
    if((input.checked||input.selectedIndex>0)&&!active)jump(input===indicator?Math.min(2023,+date.value):input===migrations?450:+date.value,false)
    if(input.checked&&input!==ships&&!layers.has(input)){
      const layer=campaignMap(draw,input.name)
      layers.set(input,layer)
      layer.load().then(draw).catch(()=>{layers.delete(input);input.checked=false;update()})
    }
    if(indicator.selectedIndex&&!data&&loading!==true){
      loading=true
      read('economies').then(rows=>{data=rows;loading=false;update()}).catch(()=>{loading='error';update()})
    }
    update()
  }
  coast.onclick=()=>go('birka',930)
  river.onclick=()=>go('dresden',1750)
  city.onclick=()=>go('hamburg',1750)
  function drawLayers(ctx,view,taken){
    const value=+opacity.value/100
    if(!value||!view.years)return
    for(const [input,layer] of layers){
      if(!input.checked||view.theme?.routes===input.name&&!view.noRoutes)continue
      const own={...view,noRoutes:false,alpha:value}
      layer.base(ctx,own)
      layer.places(ctx,own,taken)
    }
    const index=indicator.selectedIndex-1,year=view.years[1]
    if(index<0||!data)return
    const formatter=new Intl.NumberFormat(language)
    ctx.save()
    ctx.font='600 11px system-ui'
    ctx.textAlign='left';ctx.textBaseline='middle'
    for(const [code,name,lon,lat,n] of economyPoints(data,year,index)){
      const [x,y,z]=screenPoint([lon,lat],view)
      if(z<=0||x<0||y<0||x>view.w||y>view.h)continue
      const label=(/^[A-Z]{2}$/.test(code)?names.of(code):name)+' · '+formatter.format(n)+(index?' $':'/km²')
      const r=2+Math.log1p(n/(index?200:1))*1.15
      ctx.globalAlpha=value*.82
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
      ctx.fillStyle=index?'#08756c':'#a83956';ctx.fill()
      ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke()
      const box=[x+r+2,y-8,x+r+8+ctx.measureText(label).width,y+8]
      if(box[2]>view.w||!free(taken,box))continue
      ctx.globalAlpha=value;ctx.lineWidth=3
      ctx.strokeText(label,x+r+5,y);ctx.fillStyle='#132738';ctx.fillText(label,x+r+5,y)
      taken.push(box)
    }
    ctx.restore()
  }
  labels()
  return {sync,labels,stop,drawLayers,get routes(){return [...layers.keys()].filter(input=>input.checked).map(input=>input.name)},get ships(){return ships.checked},get split(){return split.checked?{year:+prior.value,ratio:+width.value/100,labels:[fmt(+prior.value),fmt(+date.value)]}:null}}
}
