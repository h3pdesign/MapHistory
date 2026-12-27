import {ball,ink,line,num,say} from '../../labs/bench.js'
import {elements} from '../elements.js'

// The building set for molecules. Atoms are joined by the rule of their free arms, and springs between the bonds find the shape in space.
export const arms={C:4,N:3,O:2,S:2,H:1,F:1,Cl:1}
const lone={N:1,O:2,S:2},looks={C:['#6b777d','#171d20',.48],H:['#eef4f4','#8a9aa0',.33],O:['#ff5f50','#7a1410',.45],N:['#5f86ff','#16277a',.46],S:['#ffd83b','#8a6500',.57],F:['#b9f06a','#4c7a12',.42],Cl:['#48cf6a','#0d5a24',.55]}
// Heavy atoms, the bonds between them (from, to, order), and the name. Hydrogen fills the arms that are left.
const ring=(n,from=0,double)=>[...Array(n)].map((_,i)=>[from+i,from+(i+1)%n,double&&i%2===0?2:1])
export const known=[
  [['Water','Wasser'],'O',[]],[['Methane','Methan'],'C',[]],[['Ammonia','Ammoniak'],'N',[]],[['Hydrogen chloride','Chlorwasserstoff'],'Cl',[]],[['Hydrogen sulphide','Schwefelwasserstoff'],'S',[]],[['Hydrogen fluoride','Fluorwasserstoff'],'F',[]],
  [['Oxygen','Sauerstoff'],'O O',[[0,1,2]]],[['Nitrogen','Stickstoff'],'N N',[[0,1,3]]],[['Chlorine','Chlor'],'Cl Cl',[[0,1,1]]],[['Hydrogen peroxide','Wasserstoffperoxid'],'O O',[[0,1,1]]],
  [['Carbon dioxide','Kohlendioxid'],'O C O',[[0,1,2],[1,2,2]]],[['Ethane','Ethan'],'C C',[[0,1,1]]],[['Ethene','Ethen'],'C C',[[0,1,2]]],[['Ethyne','Ethin'],'C C',[[0,1,3]]],[['Propane','Propan'],'C C C',[[0,1,1],[1,2,1]]],
  [['Butane','Butan'],'C C C C',[[0,1,1],[1,2,1],[2,3,1]]],[['Isobutane','Isobutan'],'C C C C',[[0,1,1],[1,2,1],[1,3,1]]],
  [['Methanol','Methanol'],'C O',[[0,1,1]]],[['Ethanol, drinking alcohol','Ethanol, Trinkalkohol'],'C C O',[[0,1,1],[1,2,1]]],[['Dimethyl ether','Dimethylether'],'C O C',[[0,1,1],[1,2,1]]],[['Glycerol','Glycerin'],'C C C O O O',[[0,1,1],[1,2,1],[0,3,1],[1,4,1],[2,5,1]]],
  [['Formaldehyde','Formaldehyd'],'C O',[[0,1,2]]],[['Formic acid','Ameisensäure'],'C O O',[[0,1,2],[0,2,1]]],[['Acetic acid, in vinegar','Essigsäure'],'C C O O',[[0,1,1],[1,2,2],[1,3,1]]],[['Acetone','Aceton'],'C C C O',[[0,1,1],[1,2,1],[1,3,2]]],
  [['Lactic acid','Milchsäure'],'C C C O O O',[[0,1,1],[1,2,1],[1,3,1],[2,4,2],[2,5,1]]],[['Urea','Harnstoff'],'C O N N',[[0,1,2],[0,2,1],[0,3,1]]],[['Glycine, an amino acid','Glycin, eine Aminosäure'],'N C C O O',[[0,1,1],[1,2,1],[2,3,2],[2,4,1]]],[['Alanine, an amino acid','Alanin, eine Aminosäure'],'N C C O O C',[[0,1,1],[1,2,1],[2,3,2],[2,4,1],[1,5,1]]],
  [['Chloroform','Chloroform'],'C Cl Cl Cl',[[0,1,1],[0,2,1],[0,3,1]]],[['Freon 12, once in refrigerators','Freon 12, früher in Kühlschränken'],'C Cl Cl F F',[[0,1,1],[0,2,1],[0,3,1],[0,4,1]]],
  [['Benzene','Benzol'],'C C C C C C',ring(6,0,true)],[['Cyclohexane','Cyclohexan'],'C C C C C C',ring(6)],
  [['Vanillin','Vanillin'],'C C C C C C C O O O C',[...ring(6,0,true),[0,6,1],[6,7,2],[3,8,1],[2,9,1],[9,10,1]]],
  [['Aspirin','Aspirin'],'C C C C C C C O O O C O C',[...ring(6,0,true),[0,6,1],[6,7,2],[6,8,1],[1,9,1],[9,10,1],[10,11,2],[10,12,1]]],
  [['Caffeine','Koffein'],'N C N C C C O O N C N C C C',[[0,1,1],[1,2,1],[2,3,1],[3,4,2],[4,5,1],[5,0,1],[1,6,2],[5,7,2],[3,8,1],[8,9,2],[9,10,1],[10,4,1],[0,11,1],[2,12,1],[10,13,1]]]
].map(([name,atoms,bonds])=>({name,atoms:atoms.split(' '),bonds}))
const free=(atoms,bonds,i)=>arms[atoms[i]]-bonds.reduce((n,[a,b,o])=>n+(a===i||b===i?o:0),0)
/** Hydrogen on every free arm. */
export function filled(atoms,bonds){
  const all=[...atoms],joined=bonds.map(own=>[...own])
  atoms.forEach((_,i)=>{for(let n=free(atoms,bonds,i);n>0;n--){all.push('H');joined.push([i,all.length-1,1])}})
  return {atoms:all,bonds:joined}
}
/** The same text for the same molecule, however it was put together: each atom learns its neighbours, round after round. Double bonds in a ring that take turns count as one kind. */
export function signOf(atoms,bonds){
  const touch=atoms.map((_,i)=>bonds.filter(([a,b])=>a===i||b===i).map(([a,b,o])=>[a===i?b:a,o]))
  const six=new Set
  const walk=path=>{const at=path.at(-1);for(const [to] of touch[at]){if(path.length===6&&to===path[0]){
    const orders=path.map((a,i)=>touch[a].find(([n])=>n===path[(i+1)%6])[1]);if(orders.every((o,i)=>o===(i%2?1:2))||orders.every((o,i)=>o===(i%2?2:1)))path.forEach((a,i)=>six.add([a,path[(i+1)%6]].sort((p,q)=>p-q).join()))
  }else if(path.length<6&&!path.includes(to)&&atoms[to]!=='H')walk([...path,to])}}
  if(atoms.length<60)atoms.forEach((a,i)=>{if(a==='C')walk([i])})
  let marks=[...atoms]
  for(let n=0;n<8;n++){
    const next=marks.map((m,i)=>m+'('+touch[i].map(([j,o])=>(six.has([i,j].sort((p,q)=>p-q).join())?'~':o)+marks[j]).sort().join()+')'),short=[...new Set(next)].sort()
    // Short numbers keep the text from growing, and the list of what they stand for is the same for the same molecule.
    if(n===7)return next.sort().join('|')
    marks=next.map((m,i)=>atoms[i]+short.indexOf(m))
  }
}
const names=new Map(known.map(own=>{const {atoms,bonds}=filled(own.atoms,own.bonds);return [signOf(atoms,bonds),own.name]}))
names.set(signOf(['H','H'],[[0,1,1]]),['Hydrogen','Wasserstoff'])
export const nameOf=(atoms,bonds)=>names.get(signOf(atoms,bonds))
export function formula(atoms){
  const n={};for(const a of atoms)n[a]=(n[a]||0)+1
  const small=v=>v>1?[...String(v)].map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join(''):''
  return (n.C?['C','H',...Object.keys(n).filter(s=>s!=='C'&&s!=='H').sort()]:Object.keys(n).sort((a,b)=>(a==='H'?-1:b==='H'?1:0)||(a<b?-1:1))).filter(s=>n[s]).map(s=>s+small(n[s])).join('')
}
const mass=Object.fromEntries(Object.keys(arms).map(s=>[s,elements.find(e=>e.sign===s).mass]))

export function builder(b){
  const words=pair=>say(...pair)
  let atoms=[],bonds=[],spots=[],pairs=[],chosen=0,turn=.5,tilt=-.25,pull=null,hits=[],calmDown=0,zoom=60
  const freeOf=i=>free(atoms,bonds,i),dir=()=>{const a=Math.random()*7,z=Math.random()*2-1,r=Math.sqrt(1-z*z);return [Math.cos(a)*r,Math.sin(a)*r,z]}
  function set(next){atoms=[...next.atoms];bonds=next.bonds.map(o=>[...o]);spots=atoms.map(()=>[0,0,0].map(()=>(Math.random()-.5)*4));
    // Neighbours start close to each other
    for(const [a,q] of [...bonds].sort((m,n)=>m[1]-n[1])){const d=dir();spots[q]=spots[a].map((v,i)=>v+d[i])}
    electrons();for(let i=0;i<500;i++)relax(.09);chosen=-1;changed()}
  /** Pairs of electrons without a partner push the bonds aside: that is why water is bent. */
  function electrons(){pairs=atoms.flatMap((s,i)=>[...Array(lone[s]||0)].map(()=>({at:i,p:spots[i].map((v,k)=>v+dir()[k]*.6)})))}
  function relax(k){
    const force=spots.map(()=>[0,0,0]),push=(i,j,f,d,own=force)=>{for(let q=0;q<3;q++){own[i][q]-=f*d[q];own[j][q]+=f*d[q]}}
    const between=(p,q)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||.01;return [d.map(v=>v/l),l]}
    for(const [i,j,o] of bonds){const [d,l]=between(spots[i],spots[j]);push(i,j,-(l-(atoms[i]==='H'||atoms[j]==='H'?1.05:[0,1.5,1.34,1.2][o]))*3.4,d)}
    for(let i=0;i<spots.length;i++)for(let j=i+1;j<spots.length;j++){const [d,l]=between(spots[i],spots[j]);if(l<5)push(i,j,.28/(l*l+.1),d)}
    // Everything bound to one atom keeps as far apart as it can.
    const lonely=pairs.map(()=>[0,0,0])
    atoms.forEach((_,i)=>{
      const near=[...bonds.filter(([a,q])=>a===i||q===i).map(([a,q])=>({v:between(spots[i],spots[a===i?q:a]),f:force[a===i?q:a],w:1})),...pairs.map((own,n)=>own.at===i&&{v:between(spots[i],own.p),f:lonely[n],w:1.12}).filter(Boolean)]
      for(let m=0;m<near.length;m++)for(let n=m+1;n<near.length;n++){
        const [p]=near[m].v,[q]=near[n].v,[d,l]=between(p,q),f=.9*near[m].w*near[n].w/(l*l+.05)
        for(let k=0;k<3;k++){near[m].f[k]-=f*d[k];near[n].f[k]+=f*d[k];}
      }
    })
    // A double bond cannot twist: what hangs on both ends lies in one plane.
    for(const [i,j,o] of bonds)if(o===2){
      const [axis]=between(spots[i],spots[j]),side=(own,not)=>bonds.filter(([a,q])=>a===own&&q!==not||q===own&&a!==not).map(([a,q])=>a===own?q:a),p=side(i,j)[0]
      if(p===undefined)continue
      const [u]=between(spots[i],spots[p]),n=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]],l=Math.hypot(...n)
      if(l<.2)continue
      for(const q of side(j,i)){const off=spots[q].reduce((s,v,k)=>s+(v-spots[j][k])*n[k]/l,0);for(let k=0;k<3;k++){force[q][k]-=off*n[k]/l*1.6;force[j][k]+=off*n[k]/l*1.6}}
    }
    spots.forEach((p,i)=>{for(let q=0;q<3;q++)p[q]+=Math.max(-.3,Math.min(.3,force[i][q]*k))})
    pairs.forEach((own,n)=>{const c=spots[own.at],d=own.p.map((v,q)=>v+lonely[n][q]*k-c[q]),l=Math.hypot(...d)||1;own.p=d.map((v,q)=>c[q]+v/l*.6)})
    const mid=[0,1,2].map(q=>spots.reduce((s,p)=>s+p[q],0)/spots.length);for(const p of spots)for(let q=0;q<3;q++)p[q]-=mid[q];for(const {p} of pairs)for(let q=0;q<3;q++)p[q]-=mid[q]
  }
  const add=sign=>{
    if(!atoms.length){atoms=[sign];spots=[[0,0,0]];chosen=0;electrons();changed();return}
    const at=chosen>=0&&freeOf(chosen)>0?chosen:atoms.findIndex((_,i)=>freeOf(i)>0)
    if(at<0||atoms.length>=40){b.tell(at<0?say('No arm is free. Take away an atom, or press a double bond.','Kein Arm ist frei. Nehmen Sie ein Atom weg oder drücken Sie auf eine Doppelbindung.'):say('Forty atoms are enough for this table.','Vierzig Atome sind genug für diesen Tisch.'));return}
    const d=dir();atoms.push(sign);spots.push(spots[at].map((v,i)=>v+d[i]));bonds.push([at,atoms.length-1,1]);chosen=arms[sign]>1?atoms.length-1:at;electrons();changed()
  }
  function changed(){
    calmDown=4;const open=atoms.reduce((n,_,i)=>n+freeOf(i),0),name=!open&&atoms.length>1&&nameOf(atoms,bonds)
    sum(atoms.length?formula(atoms):'–');weight(atoms.length?num(atoms.reduce((m,s)=>m+mass[s],0),2)+' u':'–');left(String(open))
    title=name?words(name):''
    b.tell(name?say(`This is ${title.replace(/^[A-Z]/,l=>l.toLowerCase())}. `,`Das ist ${title}. `)+(also[name[0]]?words(also[name[0]]):say('Drag to turn it.','Ziehen dreht es.'))
      :!atoms.length?say('Choose an atom to begin.','Wählen Sie ein Atom für den Anfang.')
      :open?say('Press an atom to build on there, press a bond to make it double or triple. The rings show free arms.','Drücken Sie ein Atom, um dort weiterzubauen, oder eine Bindung, um sie doppelt oder dreifach zu machen. Die Ringe zeigen freie Arme.')
      :say('All arms are taken. This lab has no name for it, but it obeys the rules.','Alle Arme sind vergeben. Dieses Labor kennt keinen Namen dafür, aber die Regeln stimmen.'))
    draw()
  }
  const also={'Ethanol, drinking alcohol':['The same atoms can also be joined with the oxygen in the middle: then it is a gas, dimethyl ether.','Aus denselben Atomen entsteht mit dem Sauerstoff in der Mitte ein Gas, Dimethylether.'],'Dimethyl ether':['It has the same atoms as drinking alcohol, only in another order.','Es hat dieselben Atome wie Trinkalkohol, nur anders verbunden.'],
    Water:['It is bent, because two pairs of electrons on the oxygen push the hydrogen aside. That is why ice floats and water sticks to itself.','Es ist geknickt, weil zwei Elektronenpaare am Sauerstoff den Wasserstoff beiseite drücken. Deshalb schwimmt Eis, und Wasser haftet an sich selbst.'],
    Urea:['Friedrich Wöhler made it in 1828 from a salt, the first substance of living things from a laboratory.','Friedrich Wöhler gewann ihn 1828 aus einem Salz, den ersten Stoff des Lebens aus dem Labor.'],Benzene:['The three double bonds belong to all six carbon atoms together.','Die drei Doppelbindungen gehören allen sechs Kohlenstoffatomen gemeinsam.'],
    'Freon 12, once in refrigerators':['It broke down the ozone layer and has been banned step by step since 1987.','Es zerstörte die Ozonschicht und ist seit 1987 Schritt für Schritt verboten.'],Caffeine:['Coffee and tea make it to keep insects away.','Kaffee und Tee bilden es, um Insekten fernzuhalten.'],Aspirin:['Felix Hoffmann made it pure at Bayer in 1897.','Felix Hoffmann stellte es 1897 bei Bayer rein her.'],
    Butane:['Isobutane has the same formula, but a fork.','Isobutan hat dieselbe Formel, aber eine Gabel.']}
  let title=''
  const signs=Object.keys(arms),name=s=>words(elements.find(e=>e.sign===s).name)
  const palette=b.choice(say('Add an atom','Atom anfügen'),signs.map(s=>[s,name(s)]),'',s=>{palette.set('');add(s)})
  b.button(say('Fill with hydrogen','Mit Wasserstoff füllen'),()=>{const next=filled(atoms,bonds);for(const s of next.atoms.slice(atoms.length)){const at=next.bonds[bonds.length][0],d=dir();atoms.push(s);spots.push(spots[at].map((v,i)=>v+d[i]));bonds.push(next.bonds[bonds.length])}electrons();changed()})
  b.button(say('Take away','Wegnehmen'),()=>{
    if(!atoms.length)return
    let i=chosen>=0?chosen:atoms.length-1
    // Only an end can go, else the molecule would fall in two.
    const hangs=n=>bonds.filter(([a,q])=>a===n||q===n).length
    if(hangs(i)>1){const end=atoms.findLastIndex((_,n)=>hangs(n)<=1&&bonds.some(([a,q])=>(a===i&&q===n)||(q===i&&a===n)));i=end>=0?end:atoms.findLastIndex((_,n)=>hangs(n)<=1)}
    if(i<0){bonds.pop();electrons();changed();return}
    const mate=bonds.find(([a,q])=>a===i||q===i);atoms.splice(i,1);spots.splice(i,1);bonds=bonds.filter(([a,q])=>a!==i&&q!==i).map(([a,q,o])=>[a-(a>i),q-(q>i),o])
    chosen=mate?(j=>j-(j>i))(mate[0]===i?mate[1]:mate[0]):0;electrons();changed()
  })
  b.button(say('Empty table','Leerer Tisch'),()=>{atoms=[];bonds=[];spots=[];pairs=[];chosen=0;changed()})
  let next=0;const shows=['Water','Ethanol, drinking alcohol','Benzene','Aspirin','Glycine, an amino acid','Caffeine','Isobutane','Vanillin','Carbon dioxide','Urea']
  b.button(say('Show an example','Beispiel zeigen'),()=>{const own=known.find(k=>k.name[0]===shows[next%shows.length]);next++;set(filled(own.atoms,own.bonds))})
  const sum=b.reading(say('Formula','Formel')),weight=b.reading(say('Mass','Masse')),left=b.reading(say('Free arms','Freie Arme'))
  const draw=b.sheet((c,w,h)=>{
    const cs=Math.cos(turn),sn=Math.sin(turn),ct=Math.cos(tilt),st=Math.sin(tilt)
    const far=Math.max(1.6,...spots.map(p=>Math.hypot(...p)+.4));zoom+=(Math.min(120,(h-40)/2/far,(w-24)/2/far)-zoom)*(calmDown>0?.12:1)
    const at=p=>{const x=p[0]*cs+p[2]*sn,z=-p[0]*sn+p[2]*cs,y=p[1]*ct-z*st,d=p[1]*st+z*ct,k=zoom*(1+d*.045);return [w/2+x*k,h/2+8+y*k,d,k]}
    const seen=spots.map(at);hits=seen
    const items=[...seen.map((s,i)=>({z:s[2],i})),...bonds.map((o,n)=>({z:(seen[o[0]][2]+seen[o[1]][2])/2-.05,n}))].sort((a,q)=>a.z-q.z)
    for(const {i,n} of items){
      if(n!==undefined){
        const [a,q,o]=bonds[n],[ax,ay,,k]=seen[a],[qx,qy]=seen[q],long=Math.hypot(...spots[a].map((v,i)=>v-spots[q][i]))||1,s1=looks[atoms[a]][2]*.8/long,s2=looks[atoms[q]][2]*.8/long,x1=ax+(qx-ax)*s1,y1=ay+(qy-ay)*s1,x2=qx-(qx-ax)*s2,y2=qy-(qy-ay)*s2,l=Math.hypot(x2-x1,y2-y1)||1,ox=-(y2-y1)/l*k*.13,oy=(x2-x1)/l*k*.13
        for(let m=0;m<o;m++){const s=m-(o-1)/2;for(const [wide,tone] of [[.17,'#5b6b71'],[.08,'#d5dfe1']]){c.strokeStyle=tone;c.lineWidth=k*wide/(o>1?1.35:1);line(c,[x1+ox*s,y1+oy*s],[x2+ox*s,y2+oy*s])}}
        continue
      }
      const [x,y,,k]=seen[i],[light,dark,r]=looks[atoms[i]];ball(c,x,y,r*k,light,dark)
      if(i===chosen){c.strokeStyle='#ffd166';c.lineWidth=2.4;c.beginPath();c.arc(x,y,r*k+4,0,7);c.stroke()}
      if(atoms.length<9||atoms[i]!=='H'){c.fillStyle='CSHNO'.includes(atoms[i])&&atoms[i]!=='H'&&atoms[i]!=='S'?'#fff':'#14201f';c.font=`650 ${Math.max(9,r*k*.62)}px Inter Variable,Inter,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(atoms[i],x,y)}
      const open=freeOf(i);c.lineWidth=1.6;c.strokeStyle='#9fd7e8';for(let m=0;m<open;m++){const a=-.7+m*.62;c.beginPath();c.arc(x+Math.cos(a)*(r*k+11),y+Math.sin(a)*(r*k+11),3.4,0,7);c.stroke()}
    }
    c.textAlign='left';c.textBaseline='alphabetic'
    if(title){c.font='400 21px "Iowan Old Style","Palatino Linotype",Georgia,serif';c.fillStyle=ink.text;c.fillText(title,18,32)}
  })
  const el=draw.canvas;el.tabIndex=0;el.style.cursor='grab';el.style.touchAction='pan-y'
  el.onpointerdown=e=>{pull={x:e.clientX,y:e.clientY,moved:0};el.setPointerCapture?.(e.pointerId)}
  el.onpointermove=e=>{if(!pull)return;const dx=e.clientX-pull.x,dy=e.clientY-pull.y;pull.moved+=Math.abs(dx)+Math.abs(dy);if(pull.moved>5){turn+=dx*.011;if(e.pointerType==='mouse')tilt=Math.max(-1.5,Math.min(1.5,tilt+dy*.011))}pull.x=e.clientX;pull.y=e.clientY;draw()}
  el.onpointercancel=()=>{pull=null}
  el.onpointerup=e=>{
    const was=pull;pull=null;if(!was||was.moved>5)return
    const box=el.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top,near=hits.map(([a,q,z,k],i)=>({i,z,d:Math.hypot(a-x,q-y)/k})).filter(o=>o.d<looks[atoms[o.i]][2]+.1).sort((p,q)=>q.z-p.z)[0]
    if(near){chosen=near.i;draw();return}
    const at=bonds.findIndex(([a,q])=>{const [x1,y1]=hits[a],[x2,y2]=hits[q],k=Math.max(0,Math.min(1,((x-x1)*(x2-x1)+(y-y1)*(y2-y1))/((x2-x1)**2+(y2-y1)**2||1)));return Math.hypot(x1+(x2-x1)*k-x,y1+(y2-y1)*k-y)<14})
    if(at>=0){const own=bonds[at];if(own[2]<3&&freeOf(own[0])>0&&freeOf(own[1])>0)own[2]++;else own[2]=1;changed()}
  }
  el.onkeydown=e=>{const d={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(d){turn+=d[0];tilt+=d[1];e.preventDefault();draw()}else if((e.key===','||e.key==='.')&&atoms.length){chosen=(chosen+(e.key==='.'?1:-1)+atoms.length)%atoms.length;draw()}}
  b.clock(dt=>{if(calmDown>0&&atoms.length){calmDown-=dt;for(let i=0;i<4;i++)relax(.05)}if(!pull&&!b.calm)turn+=dt*.22;if(calmDown>0||!pull)draw()},{button:false})
  const first=known.find(k=>k.name[0]==='Ethanol, drinking alcohol');set(filled(first.atoms,first.bonds))
}
