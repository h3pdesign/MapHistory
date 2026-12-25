import {begin,course,free,read,shape,strength,vectors,town,write,veil} from './vectorMap.js'
import {softEdge} from './softEdge.js'
import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {fit} from './shore.js'

// Europe from 375 to 568: the kingdoms of the time below the movements of peoples.
// scripts/migrations.py builds the kingdoms, data/campaigns/migrations.txt holds the routes.
const ink={border:'#5d4034',text:'#33211a',realm:'#6b2f20',people:'#4d4a6b',halo:'#fbf5e4',seat:'#7a2a1c'}
// Kingdoms share the colours of their people's routes. The two empires and further neighbours have their own.
const tints={west:'#c9705c',east:'#c98a9c',V:'#5b8cc0',O:'#4fa3a0',H:'#a58a6f',N:'#c98ab0',S:'#a3b05c',B:'#a68bc4',F:'#7fae80',A:'#dba25c',L:'#c9ae62',W:'#8d93a3',other1:'#b9b39a',other2:'#a9b7b0',other3:'#c4a98c'}
const serif='Georgia,"Times New Roman",serif'
// Screen pixels per degree from which each class of town appears.
const steps=[6,20,45]
// Rank, position, English and German name, and the first and last year as a royal or imperial seat.
const towns=`0 12.49 41.89 Rome Rom
0 28.98 41.01 Constantinople Konstantinopel 330 1453
0 12.2 44.42 Ravenna Ravenna 402 751
0 10.32 36.85 Carthage Karthago 439 533
0 1.44 43.6 Toulouse Toulouse 418 507
0 2.35 48.85 Paris Paris 508 751
0 9.19 45.46 Milan Mailand 375 402
0 -8.43 41.55 Braga Braga 411 585
0 36.16 36.2 Antioch Antiochia
0 29.9 31.2 Alexandria Alexandria
0 -0.09 51.51 London London
1 6.64 49.75 Trier Trier 375 394
1 6.96 50.94 Cologne Köln
1 8.27 50 Mainz Mainz
1 8.36 49.63 Worms Worms 413 436
1 6.14 46.2 Geneva Genf 443 500
1 4.83 45.76 Lyon Lyon 470 534
1 4.63 43.68 Arles Arles
1 3 43.18 Narbonne Narbonne 507 531
1 -0.58 44.84 Bordeaux Bordeaux
1 1.91 47.9 Orléans Orléans
1 4.03 49.25 Reims Reims
1 3.32 49.38 Soissons Soissons 464 486
1 3.39 50.61 Tournai Tournai 460 486
1 0.69 47.39 Tours Tours
1 6.18 49.12 Metz Metz 511 751
1 -4.02 39.86 Toledo Toledo 546 711
1 2.18 41.38 Barcelona Barcelona 415 415
1 -5.99 37.39 Seville Sevilla
1 -6.34 38.92 Mérida Mérida 439 448
1 -0.98 37.6 Cartagena Cartagena
1 7.75 36.88 Hippo Regius Hippo_Regius 431 439
1 15.29 37.06 Syracuse Syrakus
1 14.25 40.85 Naples Neapel
1 9.16 45.19 Pavia Pavia 540 774
1 10.99 45.44 Verona Verona
1 13.37 45.77 Aquileia Aquileia
1 13.43 46.09 Cividale Cividale 568 776
1 16.48 43.54 Salona Salona
1 19.61 44.97 Sirmium Sirmium 473 567
1 20.45 44.82 Singidunum Singidunum
1 21.9 43.32 Naissus Naissus
1 23.32 42.7 Serdica Serdica
1 22.95 40.64 Thessalonica Thessaloniki
1 19.45 41.31 Dyrrhachium Dyrrhachium
1 26.56 41.68 Adrianople Adrianopel
1 27.58 43.22 Marcianopolis Markianopolis
1 23.73 37.97 Athens Athen
1 39.72 41 Trebizond Trapezunt
1 35.23 31.78 Jerusalem Jerusalem
1 0.17 46.64 Vouillé Vouillé
1 4.08 48.3 Troyes Troyes
2 1.36 51.35 Thanet Thanet
2 -1.8 51.09 Old_Sarum Old_Sarum
2 -1.71 55.61 Bamburgh Bamburgh 547 650
2 0.86 51.9 Colchester Colchester
2 -1.08 53.96 York York
2 6.65 50.69 Zülpich Zülpich
2 5.04 47.32 Dijon Dijon
2 7.75 48.58 Strasbourg Straßburg
2 10.9 48.37 Augsburg Augsburg
2 12.1 49.02 Regensburg Regensburg
2 14.48 48.21 Lauriacum Lauriacum
2 15.58 48.39 Favianis Favianis
2 16.37 48.21 Vindobona Vindobona
2 14.51 46.05 Emona Emona
2 13.48 43.49 Auximum Auximum
2 12.78 43.24 Taginae Taginae
2 11.26 43.77 Florence Florenz
2 7.9 44.68 Pollentia Pollentia
2 16.25 39.3 Cosenza Cosenza
2 15.65 38.11 Rhegium Rhegium
2 13.36 38.12 Palermo Palermo
2 25.39 43.61 Novae Novae 476 488
2 27.26 44.12 Durostorum Durostorum
2 24.75 42.15 Philippopolis Philippopolis
2 21.23 44.74 Viminacium Viminacium
2 17.84 46.79 Szólád Szólád
2 -5.6 36.02 Julia_Traducta Julia_Traducta
2 -0.88 41.65 Saragossa Saragossa`.split('\n').map(row=>{
  const [rank,lon,lat,en,de,from,to]=row.split(' ')
  return {rank:+rank,points:[+lon,+lat],name:[en,de].map(n=>n.replace(/_/g,' ')),from:+from,to:+to}
})
// Peoples without a mapped kingdom, with the years in which they are named here.
const peoples=[
  ['Goths','Goten',25.5,46.9,0,394],['Greuthungi','Greutungen',33,48.9,0,394],['Alans','Alanen',42.5,45.8,0,394],
  ['Alamanni','Alamannen',9.3,48.7,0,475],['Burgundians','Burgunden',10.3,49.8,0,410],['Lombards','Langobarden',11.2,52.7,0,489],['Thuringians','Thüringer',11.2,51,0,475],
  ['Saxons','Sachsen',9,53.2,0,999],['Angles','Angeln',9.5,54.6,0,525],['Jutes','Jüten',9,56,0,525],['Frisians','Friesen',6,53.1,0,999],['Danes','Dänen',11.9,55.5,500,999],
  ['Ostrogoths','Ostgoten',25.3,43.2,476,488],['Gepids','Gepiden',22.6,47.4,0,511],['Picts','Pikten',-3.9,57,0,999],['Irish','Iren',-7.8,53.2,0,999],['Britons','Briten',-3.3,52.3,411,440],
  ['Slavs','Slawen',28,50.6,450,999],['Balts','Balten',23.5,55.6,0,999],['Swedes','Svear',17,59.8,0,999],['Moors','Mauren',2.5,34.6,0,999],['Basques','Basken',-2,42.9,0,999],
  ['Kutrigurs','Kutriguren',33.5,47.6,500,560],['Antes','Anten',30.5,48.9,500,565]
].map(([en,de,lon,lat,from,to])=>({name:[en,de],points:[lon,lat],from,to}))

export function migrationsMap(draw){
  const at=[0,0,0],routes=campaignMap(draw,'migrations')
  let moments=null,detail,loading,wanted=false,note=null
  function load(){
    return loading??=Promise.all([read('migrations/map'),routes.load()]).then(([data])=>{
      moments=data.steps.map(([year,realms])=>({year,realms:realms.map(([en,de,colour,lon,lat,rings])=>{
        const shapes=rings.map(r=>shape(r,1000))
        return {name:[en,de],colour,at:course([[lon,lat]]),rings:shapes,reach:Math.max(...shapes.map(r=>r.reach))}
      })}))
    }).catch(error=>{loading=null;throw error})
  }
  // Fine coasts follow once the overview would look angular.
  function refine(){
    if(wanted)return
    wanted=true
    read('migrations/detail').then(data=>{detail=data.steps.map(step=>step.map(rings=>rings.map(r=>shape(r,10000))));draw()}).catch(()=>{})
  }
  // The kingdoms of the last visible year. The whole period and years beyond it show them around 480.
  function moment(years){
    const [first,last]=years??[480,480],year=last<375||last>600||last-first>150?480:last
    let index=0
    moments.forEach((s,i)=>{if(s.year<=year)index=i})
    return {index,...moments[index]}
  }
  function base(screen,view){
    if(!moments)return
    const {ctx,finish}=softEdge(screen,view,'migrations')
    const {size,seen,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),now=moment(view.years)
    if(size>60)refine()
    const fine=size>60&&detail?.[now.index]
    ctx.save()
    ctx.lineJoin='round'
    fit(ctx,view,draw,()=>now.realms.forEach((r,i)=>{
      const near=(fine?fine[i]:r.rings).filter(seen)
      if(!near.length)return
      ctx.beginPath()
      near.forEach(ring)
      ctx.globalAlpha=alpha*.3;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*.5;ctx.fillStyle=tints[r.colour];ctx.fill('evenodd')
      ctx.globalAlpha=solid*.55*fade;ctx.strokeStyle=ink.border;ctx.lineWidth=.8;ctx.stroke()
    }))
    ctx.restore()
    finish()
    routes.base(screen,view)
    if(note&&note.year!==now.year){
      note.year=now.year
      note.textContent=language==='de'?`Reiche um ${now.year}`:`Kingdoms around ${now.year}`
    }
  }
  function places(ctx,view,boxes=[]){
    if(!moments)return
    const {size,place}=begin(ctx,view),{globe,w,h}=view,german=Number(language==='de'),now=moment(view.years)
    routes.places(ctx,view,boxes)
    const spot=(p,edge)=>{
      place(vectors(p,globe),0,at)
      return at[2]>.05&&at[0]>edge&&at[0]<w-edge&&at[1]>edge&&at[1]<h-edge
    }
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.lineJoin='round'
    let named=0
    function townNames(low,high){
      ctx.textAlign='left'
      for(const p of towns){
        if(p.rank<low||p.rank>high||size<steps[p.rank]||named>=120||!spot(p,4))continue
        const [x,y]=at,r=[3.8,3.2,2.5][p.rank],type=[13,12,11.5][p.rank],seat=now.year>=p.from&&now.year<=p.to
        const mark=town(view,p,x,y,r)
        if(mark.hidden||!free(boxes,[x-r,y-r,x+r,y+r]))continue
        mark.drawn=true
        boxes.push([x-r-1,y-r-1,x+r+1,y+r+1])
        ctx.beginPath()
        if(seat)ctx.rect(x-r,y-r,2*r,2*r)
        else ctx.arc(x,y,r,0,7)
        ctx.fillStyle=seat?ink.seat:ink.halo;ctx.fill()
        ctx.strokeStyle=seat?ink.halo:ink.text;ctx.lineWidth=1.3;ctx.stroke()
        const name=p.name[german]
        ctx.font=`${p.rank?500:700} ${type}px ${serif}`
        const wide=ctx.measureText(name).width
        for(const [left,mid] of [[x+r+4,y],[x-r-4-wide,y],[x-wide/2,y-r-type*.8],[x-wide/2,y+r+type*.8]]){
          const area=[left-2,mid-type/2-2,left+wide+2,mid+type/2+2]
          if(area[0]<2||area[2]>w-2||area[1]<2||area[3]>h-2||!free(boxes,area))continue
          boxes.push(mark.box=area);named++
          write(ctx,name,left,mid,ink.text,ink.halo)
          break
        }
      }
    }
    function areaNames(items,style,letters,colour,room){
      ctx.textAlign='center'
      ctx.font=`${style} ${letters}px ${serif}`
      if('letterSpacing' in ctx)ctx.letterSpacing=letters*.1+'px'
      for(const p of items){
        if(!spot(p.at||p,0))continue
        const [x,y]=at,text=room?p.name[german].toUpperCase():p.name[german]
        const lines=ctx.measureText(text).width>(room?p.reach*size*.8:1e9)?text.split(' '):[text]
        const wide=Math.max(...lines.map(line=>ctx.measureText(line).width)),tall=lines.length*letters*1.15
        if(room&&wide>p.reach*size*1.3)continue
        for(const shift of [0,-1.3,1.3,-2.6,2.6]){
          const top=y+shift*letters-tall/2,area=[x-wide/2-2,top,x+wide/2+2,top+tall]
          if(!free(boxes,area))continue
          boxes.push(area)
          lines.forEach((line,i)=>write(ctx,line,x,top+(i+.5)*letters*1.15,colour,ink.halo,2.5))
          break
        }
      }
      if('letterSpacing' in ctx)ctx.letterSpacing='0px'
    }
    const letters=Math.min(20,9+Math.max(0,Math.log2(size/8))*2.2)
    townNames(0,0)
    if(size<500)areaNames(now.realms,600,letters,ink.realm,true)
    if(size>9&&size<400)areaNames(peoples.filter(p=>now.year>=p.from&&now.year<=p.to),'italic 500',letters*.95,ink.people,false)
    townNames(1,2)
    ctx.restore()
  }
  function controls(host,api){
    routes.controls(host,api)
    note=document.createElement('small')
    host.append(note)
  }
  return {load,base,places,controls}
}
