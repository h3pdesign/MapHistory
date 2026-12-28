import {disc,ink,lightColour,line,num,say,shine} from '../../labs/bench.js'
import {elementOf} from '../elements.js'
import {bands,lines} from '../lines.js'
import {beaker,blend,bubbles,burner,flame as fire,frame,hex,shape,TAU,top} from './glass.js'

// Experiments with fire and light: the flame test and the alkali metals on water.
const nameOf=sign=>say(...elementOf(sign).name)
const glow={Li:['#ff2747',['crimson','Karminrot']],Na:['#ffb21f',['bright yellow','leuchtendes Gelb']],K:['#c39bff',['pale lilac','blasses Violett']],Rb:['#e0559a',['reddish violet','rötliches Violett']],Cs:['#7f92ff',['blue violet','Blauviolett']],
  Ca:['#ff7038',['brick red','Ziegelrot']],Sr:['#ff1d2d',['deep red','tiefes Rot']],Ba:['#b9e64c',['apple green','Apfelgrün']],Cu:['#2fdcae',['blue green','Blaugrün']],In:['#6a63ff',['indigo blue','Indigoblau']],
  Ga:['#9a6cff',['violet','Violett']],Tl:['#2cf565',['pure green','reines Grün']],B:['#6cec4e',['bright green','leuchtendes Grün']],Mn:['#cfe06a',['pale yellow green','blasses Gelbgrün']],Mo:['#bfe874',['pale yellow green','blasses Gelbgrün']],
  P:['#9cebc2',['pale bluish green','blasses Blaugrün']],Zn:['#86e8d2',['bluish green','Blaugrün']],Sb:['#b5e8b4',['pale green','blasses Grün']],Te:['#a2eeb0',['pale green','blasses Grün']],
  Pb:['#a9c6f5',['pale blue','blasses Blau']],As:['#8caeff',['pale blue','blasses Blau']],Se:['#4c8bff',['azure blue','Azurblau']]}
export const signs=Object.keys(glow)
// Elements whose measured bands are not at hand: a wide glow drawn after the colour of the flame, as [middle, strength, half its width] in nanometres.
export const haze={Mn:[[560,.5,60]],Mo:[[555,.5,85]],Zn:[[505,.45,70]],Sb:[[530,.35,95]],Te:[[525,.35,90]],Pb:[[470,.35,80]],As:[[465,.4,80]],Se:[[462,.55,60]]}
const notes={
  Ca:['The broad bands come from calcium hydroxide, a molecule that forms in the flame.','Die breiten Banden stammen von Calciumhydroxid, einem Molekül, das in der Flamme entsteht.'],
  Sr:['The red comes from strontium hydroxide, a molecule in the flame. The free atoms alone would shine blue.','Das Rot stammt von Strontiumhydroxid, einem Molekül in der Flamme. Die freien Atome allein würden blau leuchten.'],
  Ba:['Most of the green comes from the bands of barium hydroxide, a molecule in the flame.','Das meiste Grün stammt von den Banden des Bariumhydroxids, eines Moleküls in der Flamme.'],
  Cu:['Most of the green comes from the bands of copper hydroxide, a molecule in the flame. With chlorine the flame turns blue.','Das meiste Grün stammt von den Banden des Kupferhydroxids, eines Moleküls in der Flamme. Mit Chlor wird die Flamme blau.'],
  Ga:['Two violet lines at the edge of what the eye can see. By them Lecoq de Boisbaudran found the element in 1875.','Zwei violette Linien am Rand des Sichtbaren. An ihnen fand Lecoq de Boisbaudran 1875 das Element.'],
  Tl:['One single green line. Crookes saw it in 1861 and named the element after a green shoot, in Greek thallos. Its salts are very poisonous.','Eine einzige grüne Linie. Crookes sah sie 1861 und benannte das Element nach einem grünen Zweig, griechisch thallos. Seine Salze sind sehr giftig.'],
  B:['No lines of atoms here: the bands come from boron dioxide, a molecule in the flame. Chemists know boric acid by this green.','Hier leuchten keine Atome: Die Banden stammen von Bordioxid, einem Molekül in der Flamme. An diesem Grün erkennen Chemiker Borsäure.'],
  Mn:['The strong lines lie in the violet, where the eye is weak. The yellow green comes from its oxide.','Die starken Linien liegen im Violett, wo das Auge schwach ist. Das Gelbgrün stammt vom Oxid.'],
  Mo:['Shown by its oxide and its sulfide. No sharp lines, only a wide glow.','Oxid und Sulfid zeigen es. Keine scharfen Linien, nur ein breites Leuchten.'],
  P:['Phosphates show it faintly. The light comes from a short-lived molecule of hydrogen, phosphorus and oxygen.','Phosphate zeigen es schwach. Das Licht stammt von einem kurzlebigen Molekül aus Wasserstoff, Phosphor und Sauerstoff.'],
  Zn:['Bright streaks in the flame. The lines of zinc need more heat than a Bunsen burner gives.','Helle Streifen in der Flamme. Die Linien des Zinks brauchen mehr Hitze, als ein Bunsenbrenner gibt.'],
  Sb:['Faint and easily mistaken. Chemists use other tests for antimony.','Schwach und leicht zu verwechseln. Chemiker weisen Antimon anders nach.'],
  Te:['Faint and easily mistaken. Chemists use other tests for tellurium.','Schwach und leicht zu verwechseln. Chemiker weisen Tellur anders nach.'],
  Pb:['One line at the edge of the violet, and a faint blue glow. Lead is poisonous.','Eine Linie am Rand des Violetts und ein schwaches blaues Leuchten. Blei ist giftig.'],
  As:['The flame smells of garlic, and the smoke is very poisonous.','Die Flamme riecht nach Knoblauch, und der Rauch ist sehr giftig.'],
  Se:['A clear blue, with a smell of rotten radish. The smoke is poisonous.','Ein klares Blau, dazu ein Geruch nach faulem Rettich. Der Rauch ist giftig.']
}

export function flames(b){
  let own='Na',secret=null,blue=false,t=0,dip=1,told=''
  // Only what lines or measured bands tell apart can be an unknown sample.
  const now=()=>secret||own,clear=s=>bands[s]||lines[s]&&!haze[s]
  const words=()=>{
    if(secret)return told||say('A salt from a jar without a label. Compare its spectrum with those of the elements, then press the name.','Ein Salz aus einem Glas ohne Etikett. Vergleichen Sie sein Spektrum mit denen der Elemente und drücken Sie dann den Namen.')
    const [,colour]=glow[own]
    if(own==='K')return blue?say('The blue glass swallows the yellow of the sodium. Now the lilac of the potassium shows, as Bunsen’s pupils learned to look for it.','Das blaue Glas verschluckt das Gelb des Natriums. Jetzt zeigt sich das Violett des Kaliums. So lernten es Bunsens Schüler.'):say('Potassium gives a pale lilac, but the smallest trace of sodium outshines it. Hold the blue cobalt glass before it.','Kalium leuchtet blass violett, doch die kleinste Spur Natrium überstrahlt es. Halten Sie das blaue Kobaltglas davor.')
    if(notes[own])return `${nameOf(own)}: ${say(...colour)}. ${say(...notes[own])}`
    return say(`${nameOf(own)}: ${colour[0]}. The heat lifts electrons in the atoms, and falling back they send out light of a few exact colours.`,`${nameOf(own)}: ${colour[1]}. Die Hitze hebt Elektronen in den Atomen an, und beim Zurückfallen senden sie Licht weniger, genauer Farben aus.`)
  }
  const keys=b.choice(say('Element in the flame','Element in der Flamme'),signs.map(s=>[s,nameOf(s)]),own,sign=>{
    if(secret){
      told=sign===secret?say(`Right, it is ${nameOf(sign)}. This is how Bunsen and Kirchhoff found caesium and rubidium in 1860 and 1861: by lines that fitted no known metal.`,`Richtig, es ist ${nameOf(sign)}. So fanden Bunsen und Kirchhoff 1860 und 1861 Caesium und Rubidium: an Linien, die zu keinem bekannten Metall passten.`)
        :say(`${nameOf(sign)} gives another spectrum, shown below for comparison. Try again.`,`${nameOf(sign)} hat ein anderes Spektrum, unten zum Vergleich gezeigt. Versuchen Sie es noch einmal.`)
      own=sign;if(sign===secret)secret=null
    }else{own=sign;dip=0;told=''}
    b.tell(told||words());draw()
  })
  const glassKey=b.button(say('Hold up cobalt glass','Kobaltglas vorhalten'),()=>{blue=!blue;glassKey.setAttribute('aria-pressed',String(blue));if(!told)b.tell(words());draw()})
  glassKey.setAttribute('aria-pressed','false')
  b.button(say('Unknown sample','Unbekannte Probe'),()=>{const rest=signs.filter(s=>s!==own&&s!==secret&&clear(s));secret=rest[Math.random()*rest.length|0];told='';own='';keys.set('');dip=0;b.tell(words());draw()})
  const light=b.reading(say('Strongest line','Stärkste Linie')),energy=b.reading(say('Energy of one light particle','Energie eines Lichtteilchens'))
  const strip=(c,sheet,x,y,w,h,own,wide,title)=>{
    const X=nm=>x+(nm-385)/(785-385)*w
    c.fillStyle='#030506';c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.globalCompositeOperation='lighter'
    for(const [nm,power,half] of wide){
      const g=c.createLinearGradient(X(nm-half),0,X(nm+half),0)
      for(let i=0;i<=12;i++){const q=nm+(i/6-1)*half,k=.8*power*Math.sin(i/12*Math.PI)**2*(blue&&q>490&&q<680?.04:1);g.addColorStop(i/12,lightColour(q).replace(')',`,${k.toFixed(3)})`))}
      c.globalAlpha=1;c.fillStyle=g;c.fillRect(X(nm-half),y,X(nm+half)-X(nm-half),h)
    }
    for(const [nm,power] of own){
      // Cobalt glass lets blue and deep red pass.
      const p=power*(blue&&nm>490&&nm<680?.04:1);c.fillStyle=lightColour(nm);c.globalAlpha=.25*p;c.fillRect(X(nm)-5,y,10,h);c.globalAlpha=Math.min(1,.3+.8*p)*(p<.06?p*5:1);c.fillRect(X(nm)-1.2,y,2.4,h)
    }
    c.restore();c.strokeStyle='#ffffff30';c.lineWidth=1;c.strokeRect(x,y,w,h);sheet.words(title,x,y-8)
    return X
  }
  // The lines of zinc need more heat than this flame gives. Potassium always carries a trace of sodium.
  const linesOf=sign=>sign==='Zn'?[]:[...(lines[sign]||[]),...(sign==='K'?[[589,.85],[589.6,.8]]:[])]
  const wideOf=sign=>[...(bands[sign]||[]).map(([nm,k])=>[nm,k,9]),...(haze[sign]||[])]
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,sign=now(),x=Math.max(104,W*.17),mouth=burner(c,x,352),ready=Math.min(1,dip)
    top(c,W)
    const seen=sign==='K'&&!blue?'#ffc04a':sign==='Na'&&blue?'#46529e':glow[sign][0]
    fire(c,x,mouth,190,t,blend('#4a8dff',seen,ready),.25+.75*ready)
    // the rod of magnesia with the salt
    c.strokeStyle='#e9e4d8';c.lineWidth=5;line(c,[x+88,mouth-44+(1-ready)*60],[x+6,mouth-62+(1-ready)*60]);c.fillStyle='#fff';disc(c,x+6,mouth-62+(1-ready)*60,4.5)
    if(blue){c.fillStyle='#1b3bd05a';c.fillRect(x-62,mouth-205,124,150);c.strokeStyle='#8fb0ffb0';c.lineWidth=2;c.strokeRect(x-62,mouth-205,124,150)}
    // the spectroscope takes in the light at its slit
    const left=Math.max(x+116,W*.33),wide=W-left-22
    shine(c,x,mouth-96,60,seen)
    const X=strip(c,sheet,left,74,wide,110,linesOf(sign),wideOf(sign),secret?say('Spectrum of the unknown sample','Spektrum der unbekannten Probe'):say(`Spectrum of ${nameOf(sign).toLowerCase()}`,`Spektrum: ${nameOf(sign)}`))
    if(secret&&own)strip(c,sheet,left,240,wide,62,linesOf(own),wideOf(own),say(`${nameOf(own)} for comparison`,`${nameOf(own)} zum Vergleich`))
    else{const g=c.createLinearGradient(left,0,left+wide,0);for(let nm=385;nm<=785;nm+=20)g.addColorStop((nm-385)/400,lightColour(nm));c.globalAlpha=.8;c.fillStyle=g;c.fillRect(left,240,wide,62);c.globalAlpha=1;sheet.words(wide>330?say('Glowing iron: all colours','Glühendes Eisen: alle Farben'):say('Glowing iron','Glühendes Eisen'),left,232)}
    for(const nm of wide>330?[400,450,500,550,600,650,700,750]:[400,500,600,700]){sheet.words(String(nm),X(nm),322,{align:'center',big:.88});c.strokeStyle='#ffffff40';c.lineWidth=1;line(c,[X(nm),302],[X(nm),307])}
    sheet.words('nm',left+wide,322,{align:'right',big:.88})
    const first=[...(linesOf(sign).length?lines[sign]:bands[sign]||[])].sort((p,q)=>q[1]-p[1])[0]?.[0]
    light(secret?'?':first?num(first,1)+' nm'+(linesOf(sign).length?'':say(' (band)',' (Bande)')):'—');energy(secret?'?':first?num(1239.842/first,2)+' eV':'—')
  })
  b.clock(dt=>{t+=dt;dip+=dt*1.6;draw()},{button:false});b.tell(words());b.onEnd(()=>{})
  if(b.calm)dip=1
}

// Heat set free by a mole of the metal in much water, in kJ, from the heats of formation in the CRC Handbook.
const wild={Li:[223,.42],Na:[184,1],K:[197,1.5],Rb:[195,3],Cs:[203,4]}
export function alkali(b){
  let sign='Na',lump=null,t=0,pink=0,sparks=[],waves=[],flash=0
  const gas=bubbles(240)
  const reset=()=>{lump=null;pink=0;sparks=[];waves=[];gas.all.length=0;flash=0}
  const words=()=>({
    Li:say('Lithium floats, hisses and stays solid. It sets free the most heat of all, but slowly.','Lithium schwimmt, zischt und bleibt fest. Es setzt von allen die meiste Wärme frei, aber langsam.'),
    Na:say('Sodium melts to a ball and races over the water on a cushion of hydrogen.','Natrium schmilzt zur Kugel und rast auf einem Polster aus Wasserstoff über das Wasser.'),
    K:say('Potassium sets its hydrogen on fire at once. The flame is lilac from the vapour of the metal.','Kalium entzündet seinen Wasserstoff sofort. Die Flamme ist violett vom Dampf des Metalls.'),
    Rb:say('Rubidium is heavier than water. It bursts apart below the surface.','Rubidium ist schwerer als Wasser. Es zerplatzt unter der Oberfläche.'),
    Cs:say('Caesium explodes as it touches the water. In 2015 fast cameras showed the reason with sodium and potassium: electrons leave so quickly that the charged metal tears itself apart.','Caesium explodiert bei der Berührung. 2015 zeigten schnelle Kameras den Grund an Natrium und Kalium: Die Elektronen gehen so rasch, dass das geladene Metall sich selbst zerreißt.')
  })[sign]
  b.choice(say('Metal','Metall'),Object.keys(wild).map(s=>[s,nameOf(s)]),sign,next=>{sign=next;reset();show();draw()})
  const key=b.button(say('Drop it in','Hineinwerfen'),()=>{reset();lump={x:.35,y:-1,v:.32,size:1,wet:false};b.tell(words());draw()})
  key.classList.add('main')
  const heat=b.reading(say('Heat from one mole','Wärme aus einem Mol')),melts=b.reading(say('Melts at','Schmilzt bei')),dense=b.reading(say('Density','Dichte'))
  const show=()=>{const e=elementOf(sign);heat(wild[sign][0]+' kJ');melts(num(e.melts-273.15)+' °C');dense(num(e.density,2)+' g/cm³');b.tell(say('Water with a drop of phenolphthalein, which turns pink in a lye. Throw in a piece as large as a pea.','Wasser mit einem Tropfen Phenolphthalein, das sich in Lauge rosa färbt. Werfen Sie ein erbsengroßes Stück hinein.'))}
  const surface=214
  const step=dt=>{
    t+=dt;flash=Math.max(0,flash-dt*2.2)
    const [,speed]=wild[sign],sinks=sign==='Rb'||sign==='Cs'
    if(lump){
      if(!lump.wet){lump.y+=dt*2.6;if(lump.y>=0){lump.wet=true;lump.y=0;waves.push({x:lump.x,r:4})}}
      else{
        if(sinks)lump.y+=dt*.8
        else{lump.x+=lump.v*speed*dt;if(lump.x<.06||lump.x>.94)lump.v*=-1;lump.x=Math.max(.06,Math.min(.94,lump.x));if(Math.random()<dt*1.4)lump.v*=-1}
        lump.size-=dt*(sinks?.2:.11*speed);pink=Math.min(1,pink+dt*(sinks?.3:.13)*speed)
        for(let i=0;i<(sinks?5:2);i++)gas.add(lump.x*1000,surface+4+lump.y*90+Math.random()*7,.8+Math.random()*2)
        if(Math.random()<dt*5)waves.push({x:lump.x,r:4})
        if(sinks&&lump.y>(sign==='Cs'?.12:.42)||lump.size<=.12&&sign!=='Li'){
          const many=sinks?150:26
          flash=sinks?1:.35;for(let i=0;i<many;i++){const a=-Math.PI*Math.random(),v=(sinks?170:60)*(.4+Math.random());sparks.push({x:lump.x,dx:0,y:surface+lump.y*60,vx:Math.cos(a)*v,vy:Math.sin(a)*v*1.5,life:.6+Math.random()*.9,water:sinks&&i%2})}
          if(sinks)pink=.8;lump=null
        }else if(lump.size<=.05)lump=null
      }
    }
    for(const s of sparks){s.dx+=s.vx*dt;s.y+=s.vy*dt;s.vy+=290*dt;s.life-=dt}sparks=sparks.filter(s=>s.life>0&&s.y<surface+20)
    for(const v of waves)v.r+=60*dt;waves=waves.filter(v=>v.r<130)
    gas.move(dt,surface);draw()
  }
  const draw=b.sheet((c,w,h)=>{
    const sheet=frame(c,w,h),{W}=sheet,wide=Math.min(W-60,620),l=(W-wide)/2,X=x=>l+16+x*(wide-32),[tone]=glow[sign]
    top(c,W)
    beaker(c,W/2,352,wide,196,{color:blend('#b7dde6','#f04fa4',pink),level:.735,opacity:.34+.3*pink})
    c.save();c.beginPath();c.rect(l+4,surface-14,wide-8,150);c.clip()
    c.strokeStyle='#ffffff50';c.lineWidth=1.2;for(const v of waves){c.globalAlpha=1-v.r/130;c.beginPath();c.ellipse(X(v.x),surface,v.r,v.r*.13,0,0,TAU);c.stroke()}c.restore()
    c.save();for(const g of gas.all){c.fillStyle='#ffffff90';disc(c,X(g.x/1000),g.y,g.r)}c.restore()
    if(lump){
      const x=X(lump.x),y=surface-5+lump.y*(lump.wet?90:150),r=11*Math.cbrt(lump.size),melted=sign!=='Li'&&lump.wet
      if(lump.wet&&sign==='K')fire(c,x,y,64,t*1.4,'#c39bff',1)
      if(lump.wet&&sign==='Rb')shine(c,x,y,50,'#ff9ac0')
      c.save();c.translate(x,y);const g=c.createRadialGradient(-r*.3,-r*.4,1,0,0,r*1.1);g.addColorStop(0,'#fff');g.addColorStop(.4,sign==='Cs'?'#ead9a0':'#c9d0d3');g.addColorStop(1,'#70797d');c.fillStyle=g
      if(melted)disc(c,0,0,r);else{shape(c,[[-r,-r*.5],[-r*.3,-r*.9],[r*.8,-r*.7],[r,r*.3],[r*.4,r*.8],[-r*.8,r*.6]],true);c.fill()}
      c.restore()
    }
    c.save();c.globalCompositeOperation='lighter';for(const s of sparks){c.fillStyle=(s.water?'#bfe4ee':tone)+hex(Math.min(1,s.life));disc(c,X(s.x)+s.dx,s.y,s.water?2.2:2.8)}
    if(flash)shine(c,W/2,surface,330*flash,tone);c.restore()
    if(!lump&&!pink)[say('Never try this at home.','Nie zu Hause versuchen!'),say('It takes goggles, a screen and a teacher.','Das braucht Brille, Schutzscheibe und Fachleute.')].forEach((text,i)=>sheet.words(text,W/2,52+i*24,{align:'center'}))
    else sheet.words(sign==='Li'?'2 Li + 2 H₂O → 2 LiOH + H₂':`2 ${sign} + 2 H₂O → 2 ${sign}OH + H₂`,W/2,40,{align:'center',color:ink.text,big:1.2})
  })
  show();b.clock(step,{button:false})
}
