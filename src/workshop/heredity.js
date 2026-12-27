import {ink,num,say} from '../labs/bench.js'

// The bench for inheritance: plants whose plans (genes) are set by hand are crossed, and every seed draws one half of the plan from each
// parent. Chance comes from a counted harvest, so that a link shows the same seeds again. Not contained: new mutations and seeds that fail.
const W=400,H=250,SOIL=112
/**
 * Kinds of plant. Each trait: name, its forms by the number of dominant letters (2, 1, 0), and what it can be counted by. Peas have four
 * of Mendel's seven traits, on different chromosomes or far apart. Colour and pollen of the sweet pea lie close together on one.
 */
const shapes={R:[['round','rund'],['wrinkled','runzlig']],Y:[['yellow','gelb'],['green','grün']],P:[['violet','violett'],['white','weiß']],T:[['tall','hoch'],['short','niedrig']],F:[['purple','purpurn'],['red','rot']],L:[['long pollen','langer Pollen'],['round pollen','runder Pollen']],C:[['red','rot'],['pink','rosa'],['white','weiß']]}
const kinds={pea:['R','Y','P','T'],sweet:['F','L'],four:['C']}
const views={both:['R','Y'],shape:['R'],colour:['Y'],flower:['P'],height:['T'],all:['R','Y','P']}
/** A random number from 0 to 1 that only depends on the harvest and its place in it. */
const dice=seed=>()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
/** The two halves of a plant's plan: for each letter how many dominant ones (0 or 1) lie on either half. */
const halves=p=>kinds[p.t].map((letter,i)=>{const n=+p[letter],turned=p.t==='sweet'&&i&&p.phase==='apart';return n===2?[1,1]:n===0?[0,0]:turned?[0,1]:[1,0]})
/** Seeds or pollen of a plant: every mixture of letters with its chance. link is how often linked letters are parted, 0 to 0.5. */
export function gametes(p,link=.5){
  let all=[[[],1]]
  const own=halves(p)
  if(p.t==='sweet'){
    const [a,b]=own,sum=new Map
    for(const side of [0,1])for(const swap of [0,1]){const key=a[side]+','+b[swap?1-side:side];sum.set(key,(sum.get(key)||0)+(swap?link:1-link)/2)}
    return [...sum].filter(([,k])=>k>0).map(([key,k])=>[key.split(',').map(Number),k])
  }
  for(const [x,y] of own)all=all.flatMap(([letters,k])=>x===y?[[[...letters,x],k]]:[[[...letters,1],k/2],[[...letters,0],k/2]])
  return all
}
const formOf=(letter,n)=>letter==='C'?2-n:n?0:1
/** The forms to be expected from two plants: [{key, forms, chance}]. */
export function expected(a,b,letters,link){
  const at=letters.map(letter=>kinds[a.t].indexOf(letter)),sum=new Map
  for(const [g,k] of gametes(a,link))for(const [h,q] of gametes(b,link)){const key=letters.map((letter,i)=>formOf(letter,g[at[i]]+h[at[i]])).join('');sum.set(key,(sum.get(key)||0)+k*q)}
  return [...sum].toSorted(([a],[b])=>a<b?-1:1).map(([key,chance])=>({key,forms:[...key].map(Number),chance}))
}
/** Counts a harvest of n seeds. */
export function harvest(a,b,letters,link,n,no){
  const forms=expected(a,b,letters,link),roll=dice(no*7919+n),counts=forms.map(()=>0),first=[]
  for(let i=0;i<n;i++){let v=roll(),k=0;while(k<forms.length-1&&(v-=forms[k].chance)>=0)k++;counts[k]++;if(first.length<240)first.push(k)}
  const chi=forms.reduce((sum,{chance},i)=>sum+(counts[i]-n*chance)**2/(n*chance),0)
  return {forms,counts,first,chi,free:forms.length-1}
}
// Limits that chance alone passes in one of twenty harvests, for 1 to 7 degrees of freedom
const limit=[0,3.84,5.99,7.81,9.49,11.07,12.59,14.07]
/** The smallest whole numbers in the ratio of the chances, or null if there are none below 65. */
export function ratio(forms){for(let n=1;n<=64;n++)if(forms.every(({chance})=>Math.abs(chance*n-Math.round(chance*n))<1e-6))return forms.map(({chance})=>Math.round(chance*n));return null}

const gene=(letter,name,low=letter.toLowerCase())=>({k:letter,name,options:[[2,[letter+letter,letter+letter]],[1,[letter+low,letter+low]],[0,[low+low,low+low]]]})
const height=p=>p.t==='pea'?(+p.T?72:34):p.t==='sweet'?60:44
const free=(state,w)=>{for(const x of [90,310,200,40,360,145,255])if(state.parts.every(p=>p.t==='cross'||Math.abs(p.x-x)>34))return [x,SOIL];return [w/2,SOIL]}
const tools={
  pea:{name:['Garden pea','Gartenerbse'],base:{R:2,Y:2,P:2,T:2},reach:()=>17,place:free,icon:{T:0},props:[gene('R',['Shape of the seeds','Form der Samen']),gene('Y',['Colour of the seeds','Farbe der Samen']),gene('P',['Flower','Blüte']),gene('T',['Height','Höhe'])]},
  sweet:{name:['Sweet pea','Duftwicke'],base:{F:2,L:2,phase:'joined'},reach:()=>17,place:free,props:[gene('F',['Flower','Blüte']),gene('L',['Pollen','Pollen']),{k:'phase',name:['Which letters lie together','Welche Buchstaben zusammenliegen'],when:p=>p.F===1&&p.L===1,options:[['joined',['FL and fl','FL und fl']],['apart',['Fl and fL','Fl und fL']]]}]},
  four:{name:['Four o’clock flower','Wunderblume'],base:{C:2},reach:()=>17,place:free,props:[gene('C',['Flower','Blüte'])]},
  cross:{name:['Brush: cross two plants','Pinsel: zwei Pflanzen kreuzen'],base:{n:100,no:1,look:'both'},reach:()=>11,place:(s,w)=>[w/2,60],props:[{k:'n',name:['Seeds','Samen'],min:1,max:8000,step:1},{k:'no',name:['Harvest number','Ernte Nummer'],min:1,max:200,step:1},{k:'look',name:['Count in peas','Bei Erbsen zählen'],options:[['both',['Shape and colour of seeds','Form und Farbe der Samen']],['shape',['Shape of seeds','Form der Samen']],['colour',['Colour of seeds','Farbe der Samen']],['flower',['Colour of flowers','Farbe der Blüten']],['height',['Height','Höhe']],['all',['Shape, colour and flower','Form, Farbe und Blüte']]]}]}
}
const petals={pea:['#a565d6','#f7f4ef'],sweet:['#8d3bb8','#e0435c'],four:['#d92e55','#f58fb4','#fbf6f0']}
const oval=(c,x,y,a,b,turn=0)=>{c.beginPath();c.ellipse(x,y,a,b,turn,0,7);c.fill()}
/** One seed or flower with the forms of its letters. */
function seed(c,x,y,r,letters,forms){
  const form=letter=>forms[letters.indexOf(letter)],has=letter=>letters.includes(letter)
  if(has('C')||has('F')||has('P')&&!has('R')){
    const kind=has('C')?'four':has('F')?'sweet':'pea';c.fillStyle=petals[kind][form(has('C')?'C':has('F')?'F':'P')]
    for(let i=0;i<5;i++){const a=i/5*2*Math.PI-1.57;oval(c,x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,r*.5,r*.42,a)}
    c.fillStyle='#ffe28a';if(has('L')){if(form('L')===0)oval(c,x,y,r*.42,r*.17,.5);else oval(c,x,y,r*.24,r*.24)}else oval(c,x,y,r*.18,r*.18)
    return
  }
  if(has('T')){const h=form('T')?r*.9:r*2;c.strokeStyle='#7ed07a';c.lineWidth=r*.24;c.beginPath();c.moveTo(x,y+r);c.lineTo(x,y+r-h);c.stroke();c.fillStyle='#5fb457';oval(c,x-r*.3,y+r-h*.6,r*.34,r*.16,.5);oval(c,x+r*.3,y+r-h*.85,r*.34,r*.16,-.5);return}
  const [light,dark]=has('Y')&&form('Y')?['#b7dd7c','#5c8f3a']:has('Y')?['#ffe98a','#c29a24']:['#e9dfb0','#9c8c4c'],g=c.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);g.addColorStop(0,light);g.addColorStop(1,dark);c.fillStyle=g
  if(has('R')&&form('R')){c.beginPath();for(let i=0;i<=26;i++){const a=i/26*2*Math.PI,k=r*(.88+.1*Math.sin(5*a+x)+.06*Math.sin(8*a+y));c[i?'lineTo':'moveTo'](x+Math.cos(a)*k,y+Math.sin(a)*k)}c.fill();c.strokeStyle='#3a2c0c80';c.lineWidth=r*.15;c.beginPath();c.moveTo(x-r*.55,y-r*.2);c.quadraticCurveTo(x-r*.1,y+r*.15,x+r*.1,y-r*.5);c.moveTo(x-r*.3,y+r*.5);c.quadraticCurveTo(x+r*.1,y+r*.1,x+r*.6,y+r*.2);c.stroke()}
  else{c.beginPath();c.arc(x,y,r,0,7);c.fill()}
  if(has('P')){c.fillStyle=petals.pea[form('P')];oval(c,x+r*.75,y-r*.75,r*.42,r*.42)}
}
function draw(c,p,px,info={}){
  const line=c.lineWidth
  if(p.t==='cross'){
    c.fillStyle='#0c1518cc';c.beginPath();c.arc(0,0,10,0,7);c.fill();c.strokeStyle=info.ready===false?'#ff8d7a':'#ffd166';c.lineWidth=line*1.3;c.stroke()
    c.save();c.rotate(.7);const g=c.createLinearGradient(0,-8,0,3);g.addColorStop(0,'#d9a766');g.addColorStop(1,'#8a5c2a');c.fillStyle=g;c.fillRect(-1,-8,2,10);c.fillStyle='#b9c4c8';c.fillRect(-1.4,1.4,2.8,1.8);c.fillStyle='#f4e8cf';c.beginPath();c.moveTo(-1.4,3.2);c.quadraticCurveTo(-1.8,6,0,8);c.quadraticCurveTo(1.8,6,1.4,3.2);c.fill();c.restore();return
  }
  const tall=info.icon?27:height(p),low=info.icon?14:0,bloom=petals[p.t][p.t==='pea'?+p.P?0:1:p.t==='sweet'?+p.F?0:1:2-p.C]
  if(!info.icon){c.fillStyle='#00000055';oval(c,0,1,16,2.4)}
  // A stick to climb on, the stem winding round it, leaves in pairs, flowers and pods
  if(p.t!=='four'){c.strokeStyle='#8d6b43';c.lineWidth=1.1;c.beginPath();c.moveTo(0,low);c.lineTo(0,low-tall-3);c.stroke()}
  const n=Math.max(3,Math.round(tall/9)),x=i=>p.t==='four'?0:Math.sin(i*1.9)*2.6,y=i=>low-tall*i/n
  c.strokeStyle='#4f9a4a';c.lineWidth=1.5;c.beginPath();c.moveTo(0,low);for(let i=1;i<=n;i++)c.quadraticCurveTo(x(i-.5)*1.6,y(i-.5),x(i),y(i));c.stroke()
  for(let i=1;i<=n;i++)for(const side of [-1,1]){
    const s=(p.t==='four'?1.25:1)*(1-.35*i/n),lx=x(i)+side*6.4*s,ly=y(i)+1.5
    c.fillStyle=(i+side)%2?'#5fb457':'#4a9a48';oval(c,lx,ly,5.6*s,2.8*s,side*-.35);c.strokeStyle='#2f6e3460';c.lineWidth=.35;c.beginPath();c.moveTo(x(i),y(i)+.6);c.lineTo(lx+side*4.6*s,ly-1.4*s);c.stroke()
    if(i>=n*.45&&(i*2+(side>0?1:0))%3!==1){
      const fx=x(i)+side*9*s,fy=y(i)-3.4
      if(p.t==='four'){c.fillStyle=bloom;for(let k=0;k<5;k++){const a=k/5*6.283;oval(c,fx+Math.cos(a)*2,fy+Math.sin(a)*2,2.1,1.7,a)}c.fillStyle='#ffe28a';oval(c,fx,fy,.9,.9)}
      else{c.fillStyle=bloom;oval(c,fx,fy-1.4,3.5,2.7);c.fillStyle='#ffffff50';oval(c,fx-1.3,fy+.4,1.5,1.9,.4);oval(c,fx+1.3,fy+.4,1.5,1.9,-.4)}
    }else if(i>1&&p.t==='pea'&&i<n*.6){c.fillStyle='#7cc46c';oval(c,x(i)+side*8,y(i)+4.6,5,1.5,side*.5)}
  }
  if(info.plan&&!info.icon){c.textAlign='center';c.fillStyle=ink.text;c.font=`600 ${12*px}px Inter Variable,Inter,sans-serif`;c.fillText(info.plan,0,low+8+7*px)}
}
const planOf=p=>kinds[p.t].map(l=>[l.toLowerCase().repeat(2),l+l.toLowerCase(),l+l][+p[l]]).join(' ')
const words=(letters,forms)=>[0,1].map(lang=>letters.map((l,i)=>shapes[l][forms[i]][lang]).join(', '))
function simulate(state){
  const plants=state.parts.filter(({t})=>t!=='cross'),link=(state.env.link??50)/100
  const rows=state.parts.filter(({t})=>t==='cross').map((p,i)=>{
    // The brush joins the two nearest plants of one kind. With a single plant of the kind it pollinates that plant itself.
    const near=plants.toSorted((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)),a=near[0],b=a&&(near.slice(1).find(q=>q.t===a.t)||a)
    if(!a)return {p,i}
    const letters=a.t==='pea'?views[p.look]||views.both:kinds[a.t]
    return {p,i,a,b,letters,...harvest(a,b,letters,link,Math.max(1,Math.round(p.n)),Math.round(p.no))}
  })
  let follow=rows[0]
  return {
    changed(){return true},
    info(p){return p.t==='cross'?{ready:!!rows.find(row=>row.p===p)?.a}:{plan:planOf(p)}},
    paint(c,px,top){
      if(!top){
        for(const {p,a,b} of rows)if(a){c.strokeStyle='#ffd16699';c.lineWidth=1.4*px;c.setLineDash([4*px,4*px]);for(const q of new Set([a,b])){c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo((p.x+q.x)/2,Math.min(p.y,q.y-height(q)*.8)-12,q.x+Math.sign(p.x-q.x)*6,q.y-height(q)*.75);c.stroke()}c.setLineDash([])}
        return
      }
      const own=rows.filter(({a})=>a),wide=(W-12-(own.length-1)*8)/Math.max(1,own.length)
      own.slice(0,4).forEach((row,k)=>{
        // A tray of seeds, and beside it how many there are of each form with a mark for the expected number
        const x=6+k*(wide+8),y=SOIL+22,h=H-y-6,split=own.length>1?.44:.5,s=wide*split-6
        c.fillStyle='#f3efe2';c.beginPath();c.roundRect(x,y,wide,h,4);c.fill();c.fillStyle='#2a221a';c.beginPath();c.roundRect(x+4,y+4,s,h-8,3);c.fill()
        const n=row.first.length,size=Math.min(17,Math.sqrt(s*(h-12)/n)),per=Math.max(1,Math.floor(s/size)),lines=Math.ceil(n/per),step=Math.min(size,(h-12)/lines)
        row.first.forEach((form,i)=>seed(c,x+4+(i%per+.5)*(s/per),y+6+(Math.floor(i/per)+.5)*step,Math.min(size,step)*.4,row.letters,row.forms[form].forms))
        const left=x+s+12,room=wide-s-18,most=Math.max(...row.counts,...row.forms.map(({chance})=>chance*Math.round(row.p.n))),tall=Math.min(23,(h-8)/row.forms.length)
        row.forms.forEach(({forms,chance},i)=>{
          const top=y+5+i*tall,bar=Math.min(6,tall*.3),text=words(row.letters,forms)
          c.textAlign='left';c.fillStyle='#1d2a30';c.font=`600 ${Math.min(12*px,tall*.52)}px Inter Variable,Inter,sans-serif`;c.fillText(num(row.counts[i])+'  '+say(...text),left,top+tall*.46,room)
          c.fillStyle='#d9d0b8';c.fillRect(left,top+tall*.56,room,bar);c.fillStyle='#3d8f45';c.fillRect(left,top+tall*.56,room*row.counts[i]/most,bar)
          c.fillStyle='#b7430c';c.fillRect(left+room*chance*Math.round(row.p.n)/most-.5,top+tall*.56-1.2,1,bar+2.4)
        })
      })
    },
    values(chosen){
      const p=state.parts[chosen],row=rows.find(own=>own.p===p)||(follow&&rows[0]);if(!row?.a)return []
      const list=row.forms.map(({key,forms},i)=>({id:'n'+key,name:words(row.letters,forms),value:row.counts[i],unit:'',digits:0})),[a,b]=row.counts
      if(row.forms.length===2)list.push({id:'q',name:['Ratio','Verhältnis'],value:a/b,unit:': 1',digits:2})
      if(row.free)list.push({id:'x',name:['Deviation χ²','Abweichung χ²'],value:row.chi,unit:'',digits:2},{id:'l',name:['Limit for chance (5 %)','Grenze des Zufalls (5 %)'],value:limit[row.free],unit:'',digits:2})
      return list
    },
    told(){
      const row=rows[0]
      if(!row)return say('Take the brush from the shelf to cross the plants.','Nimm den Pinsel aus dem Regal, um die Pflanzen zu kreuzen.')
      if(!row.a)return say('The brush needs a plant.','Der Pinsel braucht eine Pflanze.')
      const law=ratio(row.forms)
      if(!row.free)return say('All seeds show the same form.','Alle Samen zeigen dieselbe Form.')
      return (row.a===row.b?say('The plant pollinates itself. ','Die Pflanze bestäubt sich selbst. '):'')+(law?say(`Expected ratio ${law.join(' : ')}. `,`Erwartetes Verhältnis ${law.join(' : ')}. `):say('Linked genes: no simple ratio. ','Gekoppelte Gene: kein einfaches Verhältnis. '))+(row.chi>limit[row.free]?say('This harvest strays more than nineteen of twenty do.','Diese Ernte weicht stärker ab als neunzehn von zwanzig.'):say('The harvest agrees with it.','Die Ernte passt dazu.'))
    }
  }
}
const on=(t,x,more)=>({t,x,y:SOIL,...more}),brush=(x,more)=>({t:'cross',x,y:58,...more})
export default {
  id:'heredity',world:[W,H],unit:'',tools,draw,simulate,
  env:[{k:'link',name:['Linked letters parted (sweet pea)','Kopplung getrennt (Duftwicke)'],min:0,max:50,step:.5,value:12.5,unit:'%',digits:1}],
  ground(c,w,h){
    const g=c.createLinearGradient(0,0,0,SOIL);g.addColorStop(0,'#16303c');g.addColorStop(.7,'#2a4a48');g.addColorStop(1,'#3c5a45');c.fillStyle=g;c.fillRect(0,0,w,SOIL)
    // The wall of a monastery garden, and the bed
    c.fillStyle='#ffffff0b';for(let y=22;y<SOIL-14;y+=9)for(let x=(y/9|0)%2?-9:0;x<w;x+=20)c.fillRect(x,y,19,8)
    c.fillStyle='#4c3726';c.fillRect(0,SOIL-3,w,h);const f=c.createLinearGradient(0,SOIL,0,h);f.addColorStop(0,'#5a4230');f.addColorStop(.25,'#33261c');f.addColorStop(1,'#1c1510');c.fillStyle=f;c.fillRect(0,SOIL-1,w,h-SOIL+1)
    c.fillStyle='#00000030';for(let i=0;i<110;i++){const v=Math.sin(i*77.7)*43758.5453,u=Math.sin(i*33.3)*24634.6345;c.beginPath();c.ellipse((v-Math.floor(v))*w,SOIL+2+(u-Math.floor(u))*17,1.6,.7,0,0,7);c.fill()}
  },
  facts:[
    {name:['What Mendel counted','Was Mendel zählte'],rows:[[['Round, wrinkled','Rund, runzlig'],['5,474 : 1,850','5474 : 1850']],[['Yellow, green','Gelb, grün'],['6,022 : 2,001','6022 : 2001']],[['Violet flowers, white','Violette Blüten, weiße'],'705 : 224'],[['Tall, short','Hoch, niedrig'],'787 : 277'],[['Round yellow, wrinkled yellow, round green, wrinkled green','Rund gelb, runzlig gelb, rund grün, runzlig grün'],'315 : 101 : 108 : 32']],source:['Mendel, Versuche über Pflanzen-Hybriden, 1866','Mendel, Versuche über Pflanzen-Hybriden, 1866']},
    {name:['Simplified here','Hier vereinfacht'],rows:[[['Every seed sprouts, nothing mutates','Jeder Samen keimt, nichts mutiert'],''],[['The red mark on a bar is the expected number','Der rote Strich am Balken ist die erwartete Zahl'],'']]}
  ],
  presets:[
    {id:'one',year:'1865',who:['Mendel','Mendel'],name:['Three to one','Drei zu eins'],entry:'1865 Mendel presents his pea experiments',pick:2,formula:'\\text{Rr}×\\text{Rr}→3:1',
      text:['Two round peas can have wrinkled offspring, because each hides the letter r. Gregor Mendel counted 7,324 seeds: 5,474 round and 1,850 wrinkled. He was the first to look for a law in such numbers.','Zwei runde Erbsen können runzlige Nachkommen haben, denn jede trägt den Buchstaben r versteckt in sich. Gregor Mendel zählte 7324 Samen: 5474 runde und 1850 runzlige. Er suchte als Erster ein Gesetz in solchen Zahlen.'],
      tasks:[['Take 10, 100, 1,000 and 7,324 seeds and write down the ratio each time. When does it settle?','Nimm 10, 100, 1000 und 7324 Samen und schreib jedes Mal das Verhältnis auf. Wann wird es fest?'],['Change the harvest number: same parents, other luck.','Ändere die Nummer der Ernte: gleiche Eltern, anderes Glück.'],['Which parents give half round and half wrinkled seeds?','Welche Eltern ergeben halb runde, halb runzlige Samen?']],
      parts:[on('pea',90,{R:1,Y:2}),on('pea',310,{R:1,Y:2}),brush(200,{look:'shape',n:120,no:2})]},
    {id:'two',year:'1865',who:['Mendel','Mendel'],name:['Two traits at once','Zwei Merkmale zugleich'],entry:'1865 Mendel presents his pea experiments',pick:2,formula:'9:3:3:1',
      text:['Do shape and colour stay together? Mendel got 556 seeds from 15 plants: 315 round and yellow, 101 wrinkled and yellow, 108 round and green, 32 wrinkled and green. The letters are drawn apart from each other.','Bleiben Form und Farbe zusammen? Mendel erhielt von 15 Pflanzen 556 Samen: 315 rund und gelb, 101 runzlig und gelb, 108 rund und grün, 32 runzlig und grün. Die Buchstaben werden unabhängig voneinander gezogen.'],
      tasks:[['Work out χ² for Mendel’s own numbers and compare it with a few harvests here. Was he lucky?','Berechne χ² für Mendels eigene Zahlen und vergleiche es mit einigen Ernten hier. Hatte er Glück?'],['Count the flowers as well. How many forms are there now?','Zähl auch die Blüten mit. Wie viele Formen gibt es nun?'],['A plant with round yellow seeds: with which partner do you find out what it hides?','Eine Pflanze mit runden gelben Samen: Mit welchem Partner findest du heraus, was sie versteckt?']],
      parts:[on('pea',90,{R:1,Y:1,P:1}),on('pea',310,{R:1,Y:1,P:1}),brush(200,{n:556})]},
    {id:'pink',year:'1900',who:['Correns','Correns'],name:['Red and white make pink','Rot und Weiß ergibt Rosa'],entry:'1900 Mendel is discovered again',pick:2,formula:'1:2:1',
      text:['Carl Correns was one of three botanists who found Mendel’s laws again in 1900. Not every plant hides a letter as the pea does. In the four o’clock flower a red and a white parent have pink children, and among the grandchildren red and white come back.','Carl Correns war einer von drei Botanikern, die Mendels Gesetze 1900 wiederfanden. Nicht jede Pflanze versteckt einen Buchstaben wie die Erbse. Bei der Wunderblume haben rote und weiße Eltern rosa Kinder, und unter den Enkeln kehren Rot und Weiß zurück.'],
      tasks:[['Cross red with white first. Then pink with pink.','Kreuze zuerst Rot mit Weiß. Dann Rosa mit Rosa.'],['Can you breed a plant that has only pink offspring by itself?','Kannst du eine Pflanze züchten, die von allein nur rosa Nachkommen hat?']],
      parts:[on('four',90,{C:1}),on('four',310,{C:1}),brush(200,{n:100})]},
    {id:'linked',year:'1905',who:['Bateson, Saunders, Punnett','Bateson, Saunders, Punnett'],name:['Traits that stick together','Merkmale, die zusammenhalten'],entry:'1910 A fly with white eyes',pick:2,
      text:['In sweet peas purple flowers and long pollen came together far more often than Mendel’s law allows. Punnett reckoned with 7 : 1 : 1 : 7 kinds of pollen, so 12.5 % are parted. Thomas Hunt Morgan found the reason in flies: genes on one chromosome travel together, and the closer they lie, the more rarely they are parted.','Bei Duftwicken traten purpurne Blüten und langer Pollen viel öfter zusammen auf, als Mendels Gesetz erlaubt. Punnett rechnete mit 7 : 1 : 1 : 7 Arten von Pollen, 12,5 % sind also getrennt. Thomas Hunt Morgan fand den Grund bei Fliegen: Gene auf einem Chromosom reisen zusammen, und je näher sie liegen, desto seltener werden sie getrennt.'],
      tasks:[['Set the linkage to 50 %. Which old ratio returns?','Stell die Kopplung auf 50 %. Welches alte Verhältnis kehrt zurück?'],['Cross with a plant ff ll. The share of mixed forms is then the distance on the chromosome.','Kreuze mit einer Pflanze ff ll. Der Anteil der gemischten Formen ist dann der Abstand auf dem Chromosom.'],['Let F and l lie together in both parents. What changes?','Lass bei beiden Eltern F und l zusammenliegen. Was ändert sich?']],
      parts:[on('sweet',90,{F:1,L:1}),on('sweet',310,{F:1,L:1}),brush(200,{n:400})]}
  ]
}
