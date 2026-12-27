import {disc,ink,line,num,say} from './bench.js'
import {path,reflect,through,turn} from '../enigmaCipher.js'

const brass='#c9a552',deep='#8d6c2b',ivory='#efe7d2',black='#241c14'
/** Where a pointer is on a sheet, and what happens when it presses. hit(x,y) gives back what lies there. */
function touch(b,redraw,hit,press){
  const {canvas}=redraw,find=e=>{const r=canvas.getBoundingClientRect();return hit(e.clientX-r.left,e.clientY-r.top)}
  canvas.addEventListener('pointermove',e=>{canvas.style.cursor=find(e)===undefined?'':'pointer'})
  canvas.addEventListener('click',e=>{const what=find(e);if(what!==undefined)press(what)})
}

/** Pascal's calculating machine with six wheels of ten teeth. Every wheel that passes nine takes the next one along. */
export function pascaline(b){
  const N=6,digits=[0,0,1,6,4,2],turned=digits.slice(),queue=[]
  let taking=false,bar=0,job=null,carries=0,dials=[],amount=358
  const value=()=>digits.reduce((sum,d)=>sum*10+d,0),seen=()=>taking?999999-value():value()
  const redraw=b.sheet((c,w,h)=>{
    const x0=12,W=w-24,y0=h*.06,H=h*.88,step=W/N,r=Math.min(step*(w<500?.47:.4),H*.27),yd=y0+H*.67,yw=y0+H*.2,wide=Math.min(step*.42,46),high=Math.min(H*.17,40)
    const metal=c.createLinearGradient(0,y0,W,y0+H);metal.addColorStop(0,'#dcbd72');metal.addColorStop(.5,brass);metal.addColorStop(1,'#a98238')
    c.fillStyle=metal;c.beginPath();c.roundRect(x0,y0,W,H,8);c.fill();c.strokeStyle=deep;c.lineWidth=1.5;c.beginPath();c.roundRect(x0+6,y0+6,W-12,H-12,5);c.stroke()
    c.textAlign='center';c.textBaseline='middle';dials=[]
    for(let i=0;i<N;i++){
      const x=x0+step*(i+.5),moving=job?.wheels.includes(i),f=moving?job.done:0,at=turned[i]+f
      // Window: the upper row of the drum shows what is missing to nine, the lower one the figure itself.
      for(const [row,sign] of [[0,-1],[1,1]]){
        const y=yw+(row?1:-1)*high*.56
        c.save();c.beginPath();c.rect(x-wide/2,y-high/2,wide,high);c.clip();c.fillStyle=ivory;c.fillRect(x-wide/2,y-high/2,wide,high)
        c.font=`600 ${high*.74}px Georgia,"Times New Roman",serif`;c.fillStyle=row?black:'#8c2f22'
        const d=digits[i],own=n=>row?(n+10)%10:9-(n+10)%10;c.fillText(own(d),x,y+f*high*-sign+1);c.fillText(own(d+1),x,y+(f-1)*high*-sign+1)
        const shade=c.createLinearGradient(0,y-high/2,0,y+high/2);shade.addColorStop(0,'#0007');shade.addColorStop(.3,'#0000');shade.addColorStop(.7,'#0000');shade.addColorStop(1,'#0006');c.fillStyle=shade;c.fillRect(x-wide/2,y-high/2,wide,high);c.restore()
        c.strokeStyle=deep;c.strokeRect(x-wide/2,y-high/2,wide,high)
      }
      // Dial: the ring with its figures stands still, the wheel with spokes turns up to the stop.
      const stop=Math.PI*.35,part=Math.PI/5
      c.fillStyle=deep;disc(c,x,yd,r);c.fillStyle='#e0c47c';disc(c,x,yd,r*.97);c.fillStyle='#1b1712';disc(c,x,yd,r*.7)
      c.fillStyle=black;c.font=`600 ${Math.max(9,r*.24)}px Georgia,"Times New Roman",serif`;for(let n=0;n<10;n++){const a=stop-n*part-part/2;c.fillText(n,x+Math.cos(a)*r*.835,yd+Math.sin(a)*r*.835)}
      c.strokeStyle=moving&&i!==job.wheel?ink.warm:brass;c.lineWidth=Math.max(2,r*.075);for(let n=0;n<10;n++){const a=stop+(at+n)*part;line(c,[x+Math.cos(a)*r*.14,yd+Math.sin(a)*r*.14],[x+Math.cos(a)*r*.67,yd+Math.sin(a)*r*.67])}
      c.fillStyle='#e9eceb';disc(c,x,yd,r*.15);c.strokeStyle='#e9eceb';c.lineWidth=3;line(c,[x+Math.cos(stop)*r*1.04,yd+Math.sin(stop)*r*1.04],[x+Math.cos(stop)*r*.62,yd+Math.sin(stop)*r*.62])
      if(job?.wheel===i&&!job.quiet){const a=stop-(job.left-f)*part+part/2;c.fillStyle='#f5f7f6';c.strokeStyle='#20262a';c.lineWidth=1.5;disc(c,x+Math.cos(a)*r*.52,yd+Math.sin(a)*r*.52,r*.1);c.beginPath();c.arc(x+Math.cos(a)*r*.52,yd+Math.sin(a)*r*.52,r*.1,0,7);c.stroke()}
      c.fillStyle='#4b3812';c.font=`${Math.max(9,Math.min(12,r*.26))}px Inter Variable,Inter,sans-serif`;if(w>420)c.fillText(num(10**(N-1-i)),x,y0+H-13)
      dials.push([x,yd,r])
    }
    // The bar covers the row that is not used.
    const y=yw+(bar?1:-1)*high*.56*(bar?bar*2-1:1);c.fillStyle='#b48d3f';c.strokeStyle='#6d5320';c.lineWidth=1.5;c.beginPath();c.roundRect(x0+10,y-high*.58,W-20,high*1.12,4);c.fill();c.stroke()
    c.fillStyle='#e9eceb';for(const x of [x0+22,x0+W-22])disc(c,x,y,4)
  })
  const shown=b.reading(say('In the windows','In den Fenstern')),truth=b.reading(say('On the wheels','Auf den Rädern')),passed=b.reading(say('Tens carried','Zehner übertragen'))
  const show=()=>{shown(num(seen()));truth(num(value()));passed(num(carries));redraw()}
  const words=()=>b.tell(taking?say('The wheels turn only one way, so Pascal takes away by adding. The upper row shows what is missing to 999,999. Whatever is added to the wheels disappears from the number in the windows.','Die Räder drehen sich nur in eine Richtung, darum zieht Pascal ab, indem er zuzählt. Die obere Reihe zeigt, was bis 999.999 fehlt. Was auf den Rädern dazukommt, verschwindet von der Zahl in den Fenstern.')
    :say('Put a pin into the wheel at a figure and turn it to the stop. When a wheel passes nine, a falling weight pushes the next one on. That is why all wheels can move with a single turn. The real machine for money had other wheels at the right, for sous and deniers.','Man steckt einen Stift bei einer Ziffer in das Rad und dreht bis zum Anschlag. Geht ein Rad über die Neun, schiebt ein fallendes Gewicht das nächste weiter. Darum können sich mit einer einzigen Drehung alle Räder bewegen. Die echte Maschine für Geld hatte rechts andere Räder für Sous und Deniers.'))
  const dial=(wheel,left)=>{if(left)queue.push({wheel,left,done:0})}
  const enter=n=>{[...String(n).padStart(N,'0')].map(Number).reverse().forEach((d,i)=>dial(N-1-i,d))}
  const set=n=>{queue.length=0;job=null;[...String(n).padStart(N,'0')].forEach((d,i)=>{digits[i]=turned[i]=+d})}
  b.clock(past=>{
    const to=taking?1:0;if(bar!==to){bar=b.calm?to:Math.max(0,Math.min(1,bar+(to-bar>0?1:-1)*past*4));redraw()}
    if(!job){job=queue.shift();if(!job)return}
    if(!job.wheels){let i=job.wheel;job.wheels=[i];while(digits[i]===9&&i)job.wheels.push(--i)}
    job.done+=past/(job.wheels.length>1?.55:.2)
    if(job.done>=1){for(const i of job.wheels){digits[i]=(digits[i]+1)%10;turned[i]++}carries+=job.wheels.length-1;job.done=0;job.wheels=null;if(!--job.left)job=null}
    if(job&&!job.wheels){let i=job.wheel;job.wheels=[i];while(digits[i]===9&&i)job.wheels.push(--i)}
    show()
  },{button:false})
  b.choice(say('Bar','Schieber'),[['add',say('Add','Addieren')],['take',say('Take away','Abziehen')]],'add',id=>{
    const keep=seen();taking=id==='take';set(taking?999999-keep:keep);go.textContent=taking?say('Take away','Abziehen'):say('Add','Addieren');words();show()
  })
  b.slider(say('Number','Zahl'),{min:1,max:9999,value:amount},v=>{amount=v})
  const go=b.button(say('Add','Addieren'),()=>enter(amount))
  b.button(say('All nines, then one','Lauter Neunen, dann eins'),()=>{set(999999);dial(N-1,1);show()})
  b.button(say('Back to zero','Auf null'),()=>{set(taking?999999:0);carries=0;show()})
  // A press on a figure of a ring turns the wheel from there to the stop.
  touch(b,redraw,(x,y)=>{for(const [i,[X,Y,r]] of dials.entries())if(Math.hypot(x-X,y-Y)<=r){const n=Math.floor((Math.PI*.35-Math.atan2(y-Y,x-X)+4*Math.PI)/(Math.PI/5))%10;return [i,n]}},([i,n])=>dial(i,n))
  words();show()
}

/** The Enigma with the rotors I, II and III. The way of the current is drawn through all wires. */
export function enigma(b){
  const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',order=['I','II','III'],rows=['QWERTZUIO','ASDFGHJK','PYXCVBNML'],PLUGS='WG UM SV OJ PR XK'
  let start=[12,0,15],stand=start.slice(),plugs=PLUGS,way=null,typed='',out='',queue=[],wait=0,glow=0,keys=[]
  const redraw=b.sheet((c,w,h)=>{
    const wide=w>=500,D=wide?w*.55:w,x0=10,top=30,H=(wide?h-10:h*.56)-top,dy=H/26,Y=n=>top+(n+.5)*dy,small=(D-20)/6.1,edge=[0,1,2,3,4].map(i=>x0+small*(1.05+i*1.24)-(i===4?small*.2:0))
    c.textAlign='center';c.textBaseline='middle'
    const name=(x,over,sign)=>{c.fillStyle=ink.soft;c.font='11px Inter Variable,Inter,sans-serif';c.fillText(over,x,9);if(sign){c.fillStyle=ink.sun;c.font='700 14px Inter Variable,Inter,sans-serif';c.fillText(sign,x,22)}}
    const wire=(x1,a,x2,z,colour,wideness)=>{c.strokeStyle=colour;c.lineWidth=wideness;const s=(x1-x2)*.22;line(c,[x1,Y(a)],[x1-s,Y(a)],[x2+s,Y(z)],[x2,Y(z)])},faint='#3a5157'
    // Reflector, three rotors and the plugboard with all their wires
    c.strokeStyle='#2b4047';c.lineWidth=1;for(let i=0;i<3;i++){c.fillStyle='#14242a';c.fillRect(edge[i],top,edge[i+1]-edge[i],H);c.strokeRect(edge[i],top,edge[i+1]-edge[i],H);name((edge[i]+edge[i+1])/2,say('Rotor ','Walze ')+order[i],A[stand[i]]);for(let n=0;n<26;n++)wire(edge[i+1],n,edge[i],through(order[i],stand[i],n),faint,.7)}
    const arc=(a,z,colour,k)=>{c.strokeStyle=colour;c.lineWidth=k;c.beginPath();c.moveTo(edge[0],Y(a));const s=Math.min(small*.98,8+Math.abs(z-a)*dy*.42);c.bezierCurveTo(edge[0]-s*1.25,Y(a),edge[0]-s*1.25,Y(z),edge[0],Y(z));c.stroke()}
    name((x0+edge[0])/2,say('Mirror',wide?'Umkehrwalze':'Umkehrw.'));for(let n=0;n<26;n++)if(n<reflect(n))arc(n,reflect(n),faint,.7)
    const swap=n=>{const p=plugs.split(' ').find(p=>p.includes(A[n]));return p?A.indexOf(p.replace(A[n],'')):n};name((edge[3]+edge[4])/2,say('Cables','Stecker'));for(let n=0;n<26;n++)wire(edge[4],n,edge[3],swap(n),faint,.7)
    if(way){
      const go=(from,colour,list)=>list.forEach(([e,f],i)=>wire(edge[e],way[from+i],edge[f],way[from+i+1],colour,2.4))
      go(0,ink.warm,[[4,3],[3,2],[2,1],[1,0]]);arc(way[4],way[5],ink.sun,2.4);go(5,ink.cool,[[0,1],[1,2],[2,3],[3,4]])
      c.font='700 13px Inter Variable,Inter,sans-serif';for(const [n,colour] of [[way[0],ink.warm],[way[9],ink.cool]]){c.fillStyle=colour;c.textAlign='left';c.fillText(A[n],edge[4]+5,Y(n))}c.textAlign='center'
    }
    // Lamps above, keys below. On a small screen the lamp lights in its key.
    keys=[]
    const board=(x,y,W,H,lit)=>{
      const s=W/9,r=Math.min(s*.42,H/3*.42)
      rows.forEach((row,j)=>[...row].forEach((sign,i)=>{
        const X=x+s*(i+.5+[0,.4,0][j]),Q=y+H/3*(j+.5),n=A.indexOf(sign),lamp=lit!=='keys'&&way&&glow>0&&way[9]===n,down=lit!=='lamps'&&way&&glow>.3&&way[0]===n
        c.fillStyle=lamp?ink.sun:down?ink.warm:lit==='lamps'?'#1b2a2f':'#26282a';if(lamp){c.shadowColor=ink.sun;c.shadowBlur=16}disc(c,X,Q,r);c.shadowBlur=0
        c.strokeStyle=lit==='lamps'?'#4a5f65':'#b4babd';c.lineWidth=1.4;c.beginPath();c.arc(X,Q,r,0,7);c.stroke();c.fillStyle=lamp||down?'#1a1206':ink.text;c.font=`600 ${r*.95}px Inter Variable,Inter,sans-serif`;c.fillText(sign,X,Q+.5)
        if(lit!=='lamps')keys.push([X,Q,Math.max(r,s*.48),n])
      }))
    }
    if(wide){const x=D+4,W=w-D-14;c.fillStyle=ink.soft;c.font='11px Inter Variable,Inter,sans-serif';c.fillText(say('Lamps','Lampen'),x+W/2,9);board(x,20,W,h*.4,'lamps');c.fillStyle=ink.soft;c.font='11px Inter Variable,Inter,sans-serif';c.fillText(say('Keys','Tasten'),x+W/2,h*.4+36);board(x,h*.4+46,W,h*.6-56,'keys')}
    else board(8,h*.58,w-16,h*.41,'both')
  })
  const read=b.reading(say('Typed','Getippt')),secret=b.reading(say('Enciphered','Verschlüsselt'))
  const last=text=>(text.length>20?'… ':'')+text.slice(-20).replace(/(.{5})(?=.)/g,'$1 ')||'–',show=()=>{read(last(typed));secret(last(out));redraw()}
  const press=n=>{stand=turn(stand,order);way=path(n,stand,{order,plugs});typed+=A[n];out+=A[way[9]];glow=1.6;show()}
  const reset=()=>{stand=start.slice();way=null;typed=out='';queue=[];show()}
  const send=text=>{reset();queue=[...text].map(sign=>A.indexOf(sign));wait=.4}
  ;['I','II','III'].forEach((name,i)=>b.slider(say('Start of rotor ','Start der Walze ')+name,{min:0,max:25,value:start[i],show:v=>A[v]},v=>{start[i]=v;reset()}))
  b.choice(say('Plugboard','Steckerbrett'),[[PLUGS,say('Six cables','Sechs Kabel')],['',say('No cables','Keine Kabel')]],plugs,id=>{plugs=id;reset()})
  b.button(say('Send WETTERBERICHT','WETTERBERICHT senden'),()=>{b.tell(about);send('WETTERBERICHT')})
  b.button(say('Decipher it','Entschlüsseln'),()=>{if(!out)return;b.tell(say('The rotors stand at the start again, and the secret text is typed in. The same machine with the same setting gives the clear text back, because the current runs the same way in the other direction.','Die Walzen stehen wieder am Anfang, und der Geheimtext wird eingetippt. Dieselbe Maschine mit derselben Einstellung gibt den Klartext zurück, denn der Strom nimmt denselben Weg in der anderen Richtung.'));send(out)})
  b.button(say('Rotors to the start','Walzen auf Anfang'),reset)
  b.clock(past=>{if(queue.length&&(wait-=past)<=0){press(queue.shift());wait=.75}if(glow>0){glow-=past;if(glow<=0||glow<=.3&&glow+past>.3)redraw()}},{button:false})
  touch(b,redraw,(x,y)=>keys.find(([X,Y,r])=>Math.hypot(x-X,y-Y)<=r)?.[3],n=>{queue=[];press(n)})
  redraw.canvas.tabIndex=0
  redraw.canvas.addEventListener('keydown',e=>{const n=A.indexOf(e.key.toUpperCase());if(e.key.length===1&&n>=0&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();queue=[];press(n)}})
  const about=say('Press a key and follow the current: orange on its way in, blue on its way back to the lamp. The right rotor moves with every key, so the same letter becomes another one each time. No letter ever turns into itself, and this weakness helped to break the cipher.','Eine Taste drücken und dem Strom folgen: orange auf dem Hinweg, blau zurück zur Lampe. Die rechte Walze rückt mit jeder Taste weiter, darum wird derselbe Buchstabe jedes Mal zu einem anderen. Nie wird ein Buchstabe zu sich selbst, und diese Schwäche half, den Code zu brechen.')
  b.tell(about);send('WETTER')
}

/** Stibitz's adder from two telephone relays, and four places one after the other. */
export function adder(b){
  let places=1,A=1,B=0,a=11,z=6,bits=[],rest=0,spots=[]
  const live='#ffd166',dead='#4b6167'
  // One place: two relays with changeover contacts. The lamp for the sum lights if exactly one of them has pulled, the lamp for the carry if both have.
  function circuit(c,w,h){
    const s=Math.min(w/600,h/330),X=x=>w/2+(x-300)*s,Y=y=>h/2+(y-165)*s,wire=(on,...p)=>{c.strokeStyle=on?live:dead;c.lineWidth=on?3*s+.6:2*s+.4;line(c,...p.map(([x,y])=>[X(x),Y(y)]))},text=(t,x,y,colour=ink.soft,size=13)=>{c.fillStyle=colour;c.font=`600 ${Math.max(9.5,size*s)}px Inter Variable,Inter,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,X(x),Y(y))}
    spots=[]
    // Battery and its two rails
    wire(1,[40,120],[40,30],[560,30]);wire(1,[40,185],[40,305],[560,305]);c.strokeStyle=ink.text;c.lineWidth=2.4*s+.4;line(c,[X(22),Y(120)],[X(58),Y(120)]);line(c,[X(31),Y(132)],[X(49),Y(132)]);line(c,[X(22),Y(173)],[X(58),Y(173)]);line(c,[X(31),Y(185)],[X(49),Y(185)]);c.setLineDash([3,4]);line(c,[X(40),Y(136)],[X(40),Y(169)]);c.setLineDash([])
    // Switches with their coils
    for(const [name,x,on] of [['A',120,A],['B',210,B]]){
      wire(1,[x,30],[x,62]);wire(on,on?[x,62]:[x+20,66],[x,98]);wire(on,[x,98],[x,190]);wire(on,[x,262],[x,305]);c.fillStyle=ink.text;for(const y of [62,98])disc(c,X(x),Y(y),4*s+.5)
      c.fillStyle='#22343a';c.strokeStyle=on?live:ink.line;c.lineWidth=2;c.beginPath();c.roundRect(X(x-22),Y(190),44*s,72*s,4);c.fill();c.stroke();c.strokeStyle=on?'#e08a52':'#a55a33';c.lineWidth=2.4*s;for(let i=0;i<7;i++)line(c,[X(x-20),Y(199+i*9)],[X(x+20),Y(196+i*9)])
      text(name,x-32,80,on?live:ink.text,20);text(on?'1':'0',x-32,104,on?live:ink.soft,15);spots.push([X(x)-45*s,Y(45),75*s,75*s,name]);text(say('Relay ','Relais ')+name,x+34,280,ink.soft,11)
    }
    // Contacts: x of the arm, two sides. The arm falls to the right when the relay pulls.
    const arm=(name,on,x,y,hot,down)=>{c.fillStyle=ink.text;for(const dx of [-16,16])disc(c,X(x+dx),Y(y+(down?-30:30)),3.6*s+.4);wire(hot,[x,y],[x+(on?16:-16),y+(down?-30:30)]);c.fillStyle=ink.text;disc(c,X(x),Y(y),3.6*s+.4);text(name,x+(down?26:26),y-(down?4:-4),on?live:ink.soft,12)}
    const sum=A!==B,both=A&&B
    text(say('Sum','Summe'),370,14,ink.soft,12);wire(1,[370,30],[370,62]);arm('A',A,370,62,1);arm('B',B,370,172,sum,true)
    wire(!A,[354,92],[354,112],[386,132],[386,142]);wire(A,[386,92],[386,112],[354,132],[354,142]);wire(sum,[370,172],[370,226]);wire(sum,[370,268],[370,305])
    text(say('Carry','Übertrag'),490,14,ink.soft,12);wire(1,[490,30],[490,62]);arm('A',A,490,62,1);c.fillStyle=ink.text;wire(A,[506,92],[506,120],[490,120],[490,130]);arm('B',B,490,130,A);wire(both,[506,160],[506,190],[490,190],[490,226]);wire(both,[490,268],[490,305])
    for(const [x,on,t] of [[370,sum,'1'],[490,both,'2']]){c.fillStyle=on?live:'#1a2a30';if(on){c.shadowColor=live;c.shadowBlur=22*s}disc(c,X(x),Y(247),21*s);c.shadowBlur=0;c.strokeStyle=on?'#fff3cf':ink.line;c.lineWidth=2;c.beginPath();c.arc(X(x),Y(247),21*s,0,7);c.stroke();text(t,x,248,on?'#3a2708':ink.soft,17)}
  }
  // Four places: the carry walks from right to left through the relays.
  function row(c,w,h){
    const n=4,S=Math.min(118,(w-70)/n),x0=(w-S*n)/2+18,y=[.12,.24,.5,.8].map(f=>f*h),font=(size,bold=600)=>{c.font=`${bold} ${size}px Inter Variable,Inter,sans-serif`}
    c.textAlign='center';c.textBaseline='middle';spots=[]
    for(let i=0;i<n;i++){
      const p=n-1-i,x=x0+S*(i+.5),{x:u=0,y:v=0,c:k=0,sum=0,over=0}=bits[p]||{}
      font(20);c.fillStyle=u?live:ink.soft;c.fillText(u,x,y[0]);c.fillStyle=v?live:ink.soft;c.fillText(v,x,y[1]);spots.push([x-S/2,y[0]-14,S,28,['a',p]],[x-S/2,y[1]-14,S,28,['z',p]])
      c.fillStyle='#16262c';c.strokeStyle='#4a5f65';c.lineWidth=1.5;c.beginPath();c.roundRect(x-S*.42,y[2]-h*.13,S*.84,h*.26,6);c.fill();c.stroke()
      ;[['A',u],['B',v],['C',k]].forEach(([name,on],j)=>{const X=x+(j-1)*S*.26,e=S*.085;c.fillStyle=on?'#e08a52':'#7b4a30';c.fillRect(X-e,y[2]-h*.01,e*2,h*.09);c.strokeStyle=on?live:ink.line;c.lineWidth=3;line(c,[X-e*1.1,y[2]-h*.02-(on?0:h*.035)],[X+e*1.1,y[2]-h*.02]);c.fillStyle=on?live:ink.soft;font(10.5);c.fillText(name,X,y[2]-h*.09)})
      {c.strokeStyle=over?live:dead;c.lineWidth=over?3:2;const from=x-S*.42;line(c,[from,y[2]],[from-S*.16,y[2]])}
      c.strokeStyle=sum?live:dead;c.lineWidth=2;line(c,[x,y[2]+h*.13],[x,y[3]-15]);c.fillStyle=sum?live:'#1a2a30';if(sum){c.shadowColor=live;c.shadowBlur=18}disc(c,x,y[3],15);c.shadowBlur=0;c.strokeStyle=sum?'#fff3cf':ink.line;c.beginPath();c.arc(x,y[3],15,0,7);c.stroke();c.fillStyle=sum?'#3a2708':ink.soft;font(13);c.fillText(2**p,x,y[3]+1)
    }
    const over=bits[n-1]?.over,x=x0-26;c.strokeStyle=over?live:dead;c.lineWidth=2;line(c,[x0+S*.08-S*.16,y[2]],[x,y[2]],[x,y[3]-15]);c.fillStyle=over?live:'#1a2a30';if(over){c.shadowColor=live;c.shadowBlur=18}disc(c,x,y[3],15);c.shadowBlur=0;c.strokeStyle=over?'#fff3cf':ink.line;c.beginPath();c.arc(x,y[3],15,0,7);c.stroke();font(13);c.fillStyle=over?'#3a2708':ink.soft;c.fillText(16,x,y[3]+1)
  }
  const redraw=b.sheet((c,w,h)=>places===1?circuit(c,w,h):row(c,w,h))
  const sum=b.reading(say('Sum','Summe')),binary=b.reading(say('In zeros and ones','In Nullen und Einsen')),used=b.reading(say('Relays that have pulled','Angezogene Relais'))
  const settle=()=>{
    // Each place takes the carry of the place before it, one step at a time.
    let changed=false
    bits=[0,1,2,3].map(p=>{const x=a>>p&1,y=z>>p&1,c=p?bits[p-1]?.over||0:0,s=x+y+c,next={x,y,c,sum:s&1,over:s>>1};changed||=JSON.stringify(next)!==JSON.stringify(bits[p]);return next})
    return changed
  }
  const show=()=>{
    if(places===1){sum(`${A} + ${B} = ${A+B}`);binary(`${A} + ${B} = ${(A+B).toString(2).padStart(2,'0')}`);used(num(A+B))}
    else{const v=bits.reduce((n,{sum},p)=>n+sum*2**p,0)+(bits[3]?.over||0)*16;sum(`${a} + ${z} = ${v}`);binary([a,z].map(n=>n.toString(2).padStart(4,'0')).join(' + ')+' = '+v.toString(2).padStart(5,'0'));used(num(bits.reduce((n,{x,y,c})=>n+x+y+c,0)))}
    redraw()
  }
  const flip=[['A',()=>{A=1-A}],['B',()=>{B=1-B}]].map(([name,act])=>b.button(say('Switch ','Schalter ')+name,()=>{act();show()}))
  const pair=[b.slider(say('First number','Erste Zahl'),{min:0,max:15,value:a},v=>{a=v;settle();show()}),b.slider(say('Second number','Zweite Zahl'),{min:0,max:15,value:z},v=>{z=v;settle();show()})]
  const mode=n=>{
    places=n;for(const el of flip)el.style.display=n===1?'':'none';for(const {input} of pair)input.parentElement.style.display=n===1?'none':''
    b.tell(n===1?say('In November 1937 George Stibitz screwed two telephone relays to a board on his kitchen table. The lamp 1 lights if one switch is on, the lamp 2 if both are. Two contacts that change over are all it takes to add in zeros and ones.','Im November 1937 schraubte George Stibitz auf seinem Küchentisch zwei Telefonrelais auf ein Brett. Die Lampe 1 leuchtet, wenn ein Schalter an ist, die Lampe 2, wenn beide an sind. Zwei Umschaltkontakte genügen, um mit Nullen und Einsen zu addieren.')
      :say('Four places in a row add numbers up to 15. A third relay in each place takes the carry of its neighbour, which therefore walks from right to left. Here it is slowed down. Computers still add in this way, with transistors in place of relays.','Vier Stellen nebeneinander addieren Zahlen bis 15. Ein drittes Relais je Stelle nimmt den Übertrag des Nachbarn auf, der darum von rechts nach links wandert. Hier ist er verlangsamt. Computer addieren noch immer so, mit Transistoren statt Relais.'))
    bits=[];if(n===4)settle();show()
  }
  b.choice(say('Places','Stellen'),[[1,say('One place','Eine Stelle')],[4,say('Four places','Vier Stellen')]],1,mode)
  b.clock(past=>{if(places===4&&(rest-=past)<=0){rest=.45;if(settle())show()}},{button:false})
  touch(b,redraw,(x,y)=>spots.find(([X,Y,W,H])=>x>=X&&x<=X+W&&y>=Y&&y<=Y+H)?.[4],what=>{
    if(what==='A')A=1-A;else if(what==='B')B=1-B
    else{const [which,p]=what;if(which==='a')pair[0].value=a^=1<<p;else pair[1].value=z^=1<<p;settle()}
    show()
  })
  mode(1)
}
