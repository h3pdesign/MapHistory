import {begin,free,read,shape,strength,tappable,write} from './vectorMap.js'
import {trail,writeAlong} from './routeLabels.js'
import {language} from './i18n.js'
import {readingTime} from './readingTime.js'

// The siege of the Dybbøl redoubts in 1864, drawn over their plan in src/plans.js, moment by moment.
// scripts/dybbol.py builds the file from data/dybbol.txt.
const serif='Georgia,"Times New Roman",serif'
const ink={dane:'#b3202c',prussian:'#1d4e89',boom:'#5d4034',ruin:'#c4452e',bridge:'#6b4a2b',halo:'#fbf5e4'}
const side={t:'dane',c:'dane',d:'dane',s:'dane',x:'bridge',w:'boom',v:'ruin'}
const colour=kind=>ink[side[kind]||'prussian']
const sources={
  '':{credit:'Austrian General Staff, Der Feldzug in Schleswig und Jütland, 1870',source:'https://archive.org/details/10618593bsb'},
  mhd:{credit:'Danish Military History',source:'https://english.military-history-denmark.dk/?p=83'},
  k64:{credit:'1864.dk',source:'https://1864.dk/krigen-1864/dybboel-copy-2/'}
}
export const year=1864
// Label, date, title and what happened, in English and German.
export const moments=[
  [['Feb','Feb.'],['February 1864','Februar 1864'],['The Danes hold the line','Die Dänen halten die Linie'],
    ['After giving up the Danevirke about 26,000 Danes dig in behind ten redoubts. Two floating bridges lead back to Als.','Nach der Räumung des Danewerks graben sich etwa 26.000 Dänen hinter zehn Schanzen ein. Zwei Schiffbrücken führen zurück nach Alsen.']],
  [['15 Mar','15. März'],['15 to 28 March','15. bis 28. März'],['Fire across the bay','Beschuss über die Bucht'],
    ['Prussian guns at Gammelmark hit the redoubts from the side. On 17 March the Prussians take the villages in front of the line.','Preußische Geschütze bei Gammelmark treffen die Schanzen von der Seite. Am 17. März nehmen die Preußen die Dörfer vor der Linie.']],
  [['2 Apr','2. Apr.'],['30 March to 2 April','30. März bis 2. April'],['First parallel','Erste Parallele'],
    ['The first siege trench is dug in the night to 30 March. From 2 April 52 guns fire on the line and set Sønderborg on fire.','In der Nacht zum 30. März entsteht der erste Belagerungsgraben. Ab 2. April beschießen 52 Geschütze die Linie und setzen Sonderburg in Brand.']],
  [['8 Apr','8. Apr.'],['8 to 10 April','8. bis 10. April'],['Half-parallel and mortars','Halbparallele und Mörser'],
    ['The trenches move closer, and mortars are placed behind them. Dybbøl Mill collapses on 10 April.','Die Gräben rücken näher, dahinter stehen Mörser. Am 10. April stürzt die Düppeler Mühle ein.']],
  [['11 Apr','11. Apr.'],['11 to 13 April','11. bis 13. April'],['Second parallel','Zweite Parallele'],
    ['Four new batteries in the north fire on the Danish guns on Als.','Vier neue Batterien im Norden beschießen die dänischen Geschütze auf Alsen.']],
  [['17 Apr','17. Apr.'],['15 to 17 April','15. bis 17. April'],['Third parallel','Dritte Parallele'],
    ['The Prussians stand 200 to 350 m from the redoubts. Most Danish guns there are out of action.','Die Preußen stehen 200 bis 350 m vor den Schanzen. Die meisten dänischen Geschütze dort sind ausgefallen.']],
  [['10 am','10 Uhr'],['18 April, 10 am','18. April, 10 Uhr'],['The assault','Der Sturm'],
    ['After six hours of shelling six columns, about 10,000 men, leave the third parallel. Within a quarter of an hour they hold redoubts I to VI.','Nach sechs Stunden Beschuss brechen sechs Kolonnen mit etwa 10.000 Mann aus der dritten Parallele vor. Nach einer Viertelstunde halten sie die Schanzen I bis VI.']],
  [['11 am','11 Uhr'],['18 April, about 11 am','18. April, gegen 11 Uhr'],['Counterattack at the mill','Gegenangriff an der Mühle'],
    ['The Danish 8th Brigade drives the Prussians back to the mill. Then their reserve attacks, and Raven’s brigade turns north.','Die dänische 8. Brigade wirft die Preußen bis zur Mühle zurück. Dann greift deren Reserve an, und die Brigade Raven schwenkt nach Norden.']],
  [['2 pm','14 Uhr'],['18 April, noon to 2 pm','18. April, 12 bis 14 Uhr'],['Retreat to Als','Rückzug nach Alsen'],
    ['The last Danes cross the southern bridge. The Danes lose about 4,800 men, most of them captured, the Prussians about 1,200.','Die letzten Dänen gehen über die südliche Brücke. Die Dänen verlieren etwa 4.800 Mann, die meisten gefangen, die Preußen etwa 1.200.']]
].map(([label,date,title,text])=>({label,date,title,text}))
// The guns on the far side of the bay need a wider view.
const wide=[9.748,54.8965,3700]
export const storm=6
const kinds={b:['Prussian battery','Preußische Batterie']}
export function unpack(data){
  return data.map(([kind,from,to,en,de,lines,textEn,textDe,source])=>{
    const shapes=lines.map(l=>shape(l,1e6)),names=[en,de].map((n,i)=>kinds[kind]?`${kinds[kind][i]} ${n}`:n)
    return {kind,from,to,shapes,label:[en,de],about:en?{names,dates:to>from?['1864','1864']:moments[from].date,
      text:[textEn,textDe],colour:colour(kind),theme:sources[source]||sources['']}:null}
  })
}
const stroke=(ctx,colour,width)=>{ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()}
// A line with its corners rounded off. It starts and ends where its points do.
function curve(ctx,line){
  ctx.beginPath()
  line.forEach((p,i)=>{
    const next=line[i+1]
    if(!i)ctx.moveTo(...p)
    else if(next&&i<line.length-2)ctx.quadraticCurveTo(...p,(p[0]+next[0])/2,(p[1]+next[1])/2)
    else if(next)ctx.quadraticCurveTo(...p,...next)
    else if(i===1)ctx.lineTo(...p)
  })
}
function arrow(ctx,line,colour,width){
  if(line.length<2)return
  const [x,y]=line.at(-1),[a,b]=line.at(-2),turn=Math.atan2(y-b,x-a),high=width*2.6
  // The line stops inside the head.
  const cut=[...line.slice(0,-1),[x-Math.cos(turn)*high,y-Math.sin(turn)*high]]
  const head=grow=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(turn)
    ctx.beginPath();ctx.moveTo(grow*1.6,0);ctx.lineTo(-high*1.3-grow,-high*.75-grow);ctx.lineTo(-high*1.3-grow,high*.75+grow);ctx.closePath()
    ctx.restore()
  }
  curve(ctx,cut);stroke(ctx,ink.halo,width+2.4);head(1.3);ctx.fillStyle=ink.halo;ctx.fill()
  curve(ctx,cut);stroke(ctx,colour,width);head(0);ctx.fillStyle=colour;ctx.fill()
}
// A battery is open at the back and faces its target.
function battery(ctx,[x,y],[a,b],colour,r){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(Math.atan2(b-y,a-x))
  ctx.beginPath();ctx.moveTo(-r*.7,-r);ctx.lineTo(r*.4,-r);ctx.lineTo(r*.4,r);ctx.lineTo(-r*.7,r)
  stroke(ctx,ink.halo,r*.55+2.4);stroke(ctx,colour,r*.55)
  ctx.restore()
}
function ship(ctx,[x,y],[a,b],r){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(Math.atan2(b-y,a-x))
  ctx.beginPath();ctx.moveTo(r*1.5,0);ctx.quadraticCurveTo(r*.6,-r*.6,-r*1.3,-r*.35);ctx.lineTo(-r*1.3,r*.35);ctx.quadraticCurveTo(r*.6,r*.6,r*1.5,0);ctx.closePath()
  stroke(ctx,ink.halo,3);ctx.fillStyle=ink.dane;ctx.fill()
  ctx.beginPath();ctx.arc(r*.25,0,r*.24,0,7);ctx.arc(-r*.55,0,r*.24,0,7);ctx.fillStyle=ink.halo;ctx.fill()
  ctx.restore()
}
export function siege(draw){
  let items=null,asked=false,moment=storm,timer=null,renew=()=>{}
  function load(){
    if(asked)return
    asked=true
    read('dybbol/siege').then(data=>{items=unpack(data);draw()}).catch(()=>setTimeout(()=>{asked=false},5000))
  }
  const now=()=>(items||[]).filter(item=>item.from<=moment&&item.to>=moment)
  const order='vqtuwxofcbads'
  function base(ctx,view){
    load()
    const {place,seen,ring,size}=begin(ctx,view),metre=size/111195,full=strength(view.alpha)
    const list=now().filter(item=>item.shapes.some(seen)).sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind))
    const lineOf=s=>trail([s],place,view.globe,size).filter(Boolean)
    const trace=shapes=>{ctx.beginPath();for(const s of shapes)lineOf(s).forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p))}
    ctx.save()
    ctx.globalAlpha=full
    ctx.lineCap=ctx.lineJoin='round'
    for(const item of list){
      const {kind,shapes,about}=item,paint=colour(kind),fresh=item.from===moment&&moment>0
      const tap=where=>about&&tappable({marks:view.marks,theme:about.theme},about,where)
      ctx.setLineDash([])
      if(kind==='v'){
        ctx.beginPath()
        shapes.forEach(ring)
        ctx.fillStyle=paint;ctx.globalAlpha=full*.6;ctx.fill();ctx.globalAlpha=full
        stroke(ctx,paint,1.2)
        tap({lines:shapes})
      }else if(kind==='q'){
        ctx.beginPath()
        shapes.forEach(ring)
        ctx.fillStyle=ink.prussian;ctx.globalAlpha=full*.75;ctx.fill();ctx.globalAlpha=full
        stroke(ctx,ink.halo,1.2)
      }else if(kind==='t'||kind==='u'){
        // New trenches are drawn heavier than those already there.
        const wide=Math.max(fresh?2.4:1.5,Math.min(fresh?6:4.5,(fresh?7:5)*metre))
        trace(shapes);stroke(ctx,ink.halo,wide+2);stroke(ctx,paint,wide)
        tap({lines:shapes})
      }else if(kind==='x'){
        trace(shapes);stroke(ctx,paint,Math.max(3,Math.min(9,9*metre)));stroke(ctx,ink.halo,Math.max(1,Math.min(5,5*metre)))
        tap({lines:shapes})
      }else if('wof'.includes(kind)){
        trace(shapes)
        ctx.setLineDash(kind==='o'?[9,5]:kind==='f'?[2,6]:[5,3])
        ctx.globalAlpha=full*(kind==='f' ? .7 : 1)
        stroke(ctx,kind==='w'?ink.boom:paint,kind==='w'?2.4:1.8)
        ctx.globalAlpha=full
        tap({lines:shapes})
      }else for(const s of shapes){
        const line=lineOf(s)
        if(line.length<2)continue
        const r=Math.max(3.4,Math.min(9,11*metre))
        if('bc'.includes(kind)){
          const [x,y]=line[0]
          battery(ctx,...line,paint,r)
          tap({box:[x-r-3,y-r-3,x+r+3,y+r+3]})
        }else if(kind==='s'){
          const at=line[1]||line[0]
          ctx.setLineDash([3,5]);curve(ctx,line);stroke(ctx,paint,1.6);ctx.setLineDash([])
          ship(ctx,at,line.at(-1),Math.max(7,Math.min(16,22*metre)))
          tap({box:[at[0]-14,at[1]-10,at[0]+14,at[1]+10]})
        }else{
          arrow(ctx,line,paint,Math.max(2.6,Math.min(6,7*metre)))
          tap({lines:[s]})
        }
      }
    }
    ctx.restore()
  }
  function places(ctx,view,boxes){
    const {place,size}=begin(ctx,view),de=Number(language==='de')
    ctx.save()
    ctx.globalAlpha=strength(view.alpha)
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round'
    const label=(item,x,y,font,away)=>{
      const text=item.label[de]
      ctx.font=font
      const wide=ctx.measureText(text).width
      for(const [left,mid] of [[x-away-wide,y],[x+away,y],[x-wide/2,y-away-5],[x-wide/2,y+away+5]]){
        const space=[left-2,mid-7,left+wide+2,mid+7]
        if(space[0]<2||space[2]>view.w-2||space[1]<2||space[3]>view.h-2||!free(boxes,space))continue
        boxes.push(space)
        write(ctx,text,left,mid,item.about.colour,ink.halo)
        tappable({marks:view.marks,theme:item.about.theme},item.about,{box:space})
        return
      }
    }
    const own={marks:view.marks,w:view.w,h:view.h},list=now().filter(i=>i.about).sort((a,b)=>'sadxubtcowf'.indexOf(a.kind)-'sadxubtcowf'.indexOf(b.kind)||b.from-a.from)
    for(const item of list){
      const {kind,shapes,about}=item
      if('bc'.includes(kind)){
        if(size<(kind==='b'?9000:item.about.text[0]?9000:60000))continue
        const [[x,y]=[]]=trail([shapes[0]],place,view.globe,size)
        if(x>0&&y>0&&x<view.w&&y<view.h)label(item,x,y,`600 ${kind==='b'?11:11.5}px ${serif}`,Math.max(3.4,Math.min(9,11*size/111195))+5)
      }else if(kind==='s'){
        const line=trail([shapes[0]],place,view.globe,size).filter(Boolean)
        if(line.length>1&&size>4000)label(item,...line[1],`italic 700 12.5px ${serif}`,17)
      }else if(kind!=='v'&&size>=('ad'.includes(kind)?4000:'xu'.includes(kind)?7000:11000)){
        for(const s of [...shapes].sort((a,b)=>b.reach-a.reach).slice(0,3))if(writeAlong(ctx,{...own,theme:about.theme},boxes,trail([s],place,view.globe,size),about,{text:item.label[de],type:12,colour:about.colour,halo:ink.halo,gap:6}))break
      }
    }
    ctx.restore()
  }
  function go(next){
    moment=next??storm
    renew()
    draw()
  }
  function pause(){clearTimeout(timer);timer=null}
  // The moments as buttons, with what happened, and a legend.
  function controls(host,open){
    const de=Number(language==='de'),make=(tag,text='',className='')=>Object.assign(document.createElement(tag),{textContent:text,className})
    const list=make('div','','campaigns'),story=make('p','','siegeText'),play=make('button')
    const step=()=>{
      timer=setTimeout(()=>{
        if(!host.isConnected&&host.isConnected!==undefined)return pause()
        go(moment+1)
        if(moment<moments.length-1)step()
        else{pause();renew()}
      },readingTime(story.textContent,4500))
    }
    play.onclick=()=>{
      if(timer){pause();return renew()}
      open()
      go(moment===moments.length-1||moment===storm?0:moment)
      step()
      renew()
    }
    const buttons=moments.map(({label,date,title},i)=>{
      const b=make('button',label[de])
      b.title=`${date[de]} · ${title[de]}`
      b.onclick=()=>{pause();open(i===1?wide:null);go(i)}
      return b
    })
    list.append(play,...buttons)
    renew=()=>{
      play.textContent=timer?'Pause':['▶ Play','▶ Abspielen'][de]
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===moment)))
      const {date,title,text}=moments[moment]
      story.textContent=`${date[de]} · ${title[de]}. ${text[de]}`
    }
    renew()
    host.append(make('div',['Siege of Dybbøl, 1864','Belagerung der Düppeler Schanzen, 1864'][de],'atlasHeading'),list,story,key(de))
  }
  function key(de){
    const host=Object.assign(document.createElement('div'),{className:'waterKey'})
    const way=(ctx,paint,y=8)=>{ctx.beginPath();ctx.moveTo(1,y);ctx.lineTo(23,y);stroke(ctx,paint,2.6)}
    for(const [names,paint] of [
      [['Danish trench','Dänischer Graben'],ctx=>way(ctx,ink.dane)],[['Prussian trench','Preußischer Graben'],ctx=>way(ctx,ink.prussian)],
      [['Danish battery','Dänische Batterie'],ctx=>battery(ctx,[12,8],[24,8],ink.dane,5)],[['Prussian battery','Preußische Batterie'],ctx=>battery(ctx,[12,8],[24,8],ink.prussian,5)],
      [['Redoubt taken','Eroberte Schanze'],ctx=>{ctx.beginPath();ctx.moveTo(6,5);ctx.lineTo(14,2);ctx.lineTo(19,7);ctx.lineTo(15,14);ctx.lineTo(7,13);ctx.closePath();ctx.fillStyle=ink.prussian;ctx.fill()}],
      [['Burnt or destroyed','Verbrannt oder zerstört'],ctx=>{ctx.beginPath();ctx.rect(5,3,14,10);ctx.fillStyle=ink.ruin+'99';ctx.fill();stroke(ctx,ink.ruin,1.2)}],
      [['Danish movement','Dänische Bewegung'],ctx=>arrow(ctx,[[2,8],[22,8]],ink.dane,2.6)],[['Prussian movement','Preußische Bewegung'],ctx=>arrow(ctx,[[2,8],[22,8]],ink.prussian,2.6)]
    ]){
      const item=document.createElement('span'),canvas=Object.assign(document.createElement('canvas'),{width:72,height:48}),ctx=canvas.getContext('2d')
      ctx.scale(3,3)
      ctx.lineCap=ctx.lineJoin='round'
      paint(ctx)
      item.append(canvas,names[de])
      host.append(item)
    }
    return host
  }
  const caption=de=>moments[moment].date[de]+' · '+moments[moment].title[de]
  return {base,places,controls,caption,go(next){pause();go(next)}}
}
