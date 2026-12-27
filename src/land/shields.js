import {named} from '../partMarks.js'
shield=named('handshield',shield)
// Shields of the soldiers with their boss, rim, grip and painted signs. The face looks along x; sizes in metres.
const bronze=['#b98a43','metal'],brass=['#d0a545','metal'],steel=['#aeb4b8','metal'],hide=['#6d4526','leather'],black=['#17181a','paint'],wood=['#7a5a36','wood']
const TAU=Math.PI*2

export function shield(k,kind,o,centre,turn){
  const {at,ball,loft,ring,turned,tube,bar}=k,face=o.shieldLook||[o.shieldColour||'#8f2a23','paint'],mark=[o.mark||'#d9b04a',o.markFinish||'paint'],metal=o.boss||brass
  // How far the face stands out at a place, for what is painted on it
  let X=()=>0
  /** A brush stroke along places [height, side, half width]. */
  const stroke=(path,look=mark,d=.0025)=>loft(path.map(([y,z,w],i)=>{const [a,b]=[path[Math.max(0,i-1)],path[Math.min(path.length-1,i+1)]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=[-(b[1]-a[1])/l*w,(b[0]-a[0])/l*w],p=(s,e)=>[X(y+q[0]*s,z+q[1]*s)+e,y+q[0]*s,z+q[1]*s];return [p(-1,-.002),p(-1,d*.5),p(0,d),p(1,d*.5),p(1,-.002)]}),look)
  const disc=(y,z,ry,rz,look=mark,d=.003,n=20)=>loft([[1,-.002],[1,d*.6],[.8,d],[.02,d*1.1]].map(([t,e])=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,p=[y+ry*t*Math.sin(a),z+rz*t*Math.cos(a)];return [X(...p)+e,...p]})),look)
  /** The board: an outline by angle, drawn in rings from the middle so that it can be curved. */
  const board=(edge,look,thick=.01,n=44,rows=5)=>{const line=(t,d)=>Array.from({length:n},(_,i)=>{const [y,z]=edge(i/n*TAU);return [X(y*t,z*t)+d,y*t,z*t]});loft([...Array.from({length:rows},(_,i)=>line(.02+.98*i/(rows-1),0)),...Array.from({length:rows},(_,i)=>line(.02+.98*(1-i/(rows-1)),-thick))],look)}
  const rim=(edge,r,look,n=44)=>{const p=Array.from({length:n},(_,i)=>{const [y,z]=edge(i/n*TAU);return [X(y,z)-.005,y,z]});p.forEach((q,i)=>bar(q,p[(i+1)%n],r,look,r,6))}
  const grip=(z,x=-.02)=>{bar([x-.004,0,z-.16],[x-.004,0,z+.16],.009,wood,.009,6)}
  at(centre,turn,()=>{
    if(kind==='round'){
      const r=o.shieldSize||.45,deep=.105*Math.min(1,r/.4);X=(y,z)=>-.05+deep*Math.sqrt(Math.max(0,1-Math.min(1,(y*y+z*z)/(r*.93)**2)**1.5))
      turned([[-.05,r],[-.044,r*.985],[-.044,r*.945],...Array.from({length:11},(_,i)=>{const d=r*.93*(1-i/10);return [X(d,0),d]})],face,{n:52});turned([[-.052,r*.94],[-.052,r],[-.047,r*1.006],[-.041,r],[-.041,r*.95],[-.05,r*.93]],o.rimLook||bronze,{n:52});for(let i=0;i<24;i++){const a=i/24*TAU;ball([-.041,r*.972*Math.cos(a),r*.972*Math.sin(a)],.0055,bronze,{n:5})}
      // Inside: the arm band, the grip at the rim and the cord on its studs
      tube([[-.045,.08,0],[-.02,.05,0],[-.012,0,0],[-.02,-.05,0],[-.045,-.08,0]].map(([x,y])=>[x-.055,y,0]),Array(5).fill([.035,.0025]),bronze,{n:6,steps:3});for(let i=0;i<8;i++){const p=j=>{const a=j/8*TAU;return [-.052,r*.88*Math.cos(a),r*.88*Math.sin(a)]},m=p(i+.5);tube([p(i),[m[0]-.015,m[1]*.9,m[2]*.9],p(i+1)],[.0035,.0035,.0035],['#8c2f28','cloth'],{n:5,steps:3});ball(p(i),[.012,.009,.009],bronze,{n:6})}
      if(o.emblem==='lambda')for(const s of [-1,1])stroke([[r*.62,0,.03],[r*.2,.1*s*r/.45,.032],[-r*.55,.24*s*r/.45,.036]],mark,.004)
      if(o.emblem==='star'){const star=['#8d5f22','metal'];for(let i=0;i<16;i++){const a=i/16*TAU,q=r*(i%2?.5:.74);stroke([.09,.3,.6,1].map(t=>[q*t*Math.cos(a),q*t*Math.sin(a),.026*(1.05-t)]),star,.006)}disc(0,0,r*.13,r*.13,star,.009,24);for(const q of [.8,.84])ring([X(r*q,0),0,0],r*q,.003,star,[0,Math.PI/2,0],48)}
      if(o.emblem==='owl'){
        // The owl of the Athenian coins: body to the side, face to the viewer, olive twig and moon
        const dark=[o.shieldColour,'paint'];disc(-.04,0,.17,.088);disc(.145,.012,.082,.092);stroke([[.07,.06,.03],[-.05,.085,.034],[-.16,.055,.022],[-.25,.02,.012]],mark,.006)
        for(const s of [-1,1]){disc(.155,.012+.04*s,.033,.034,dark,.006,16);disc(.155,.012+.04*s,.024,.025,mark,.0075,16);disc(.155,.012+.04*s,.012,.012,black,.009,12);stroke([[-.19,.012+.03*s,.013],[-.24,.0+.035*s,.011]]);for(let i=-1;i<2;i++)stroke([[-.24,.035*s,.007],[-.265,.035*s+.02*i+.01,.004]])}
        stroke([[.15,.012,.009],[.118,.012,.002]],black,.009);for(let j=0;j<5;j++)for(let i=-1;i<=1;i++)disc(.045-j*.036,-.012+i*.03+(j%2)*.012,.009,.006,dark,.006,7);for(let j=0;j<4;j++)stroke([[.05-j*.05,.045,.004],[.01-j*.05,.1-j*.006,.004]],dark,.0095)
        stroke([[.2,-.15,.005],[.26,-.2,.004],[.27,-.24,.003]]);for(const [y,z] of [[.225,-.2],[.27,-.17],[.215,-.15]])stroke([[y,z,.004],[y-.02,z-.03,.013],[y-.035,z-.065,.002]]);stroke([[.02,-.2,.004],[-.02,-.185,.016],[-.055,-.21,.004]])
      }
      if(o.emblem==='boss'){turned([[X(.09,0)-.004,.1],[X(.09,0)+.004,.1],[X(0,0)+.004,.075],[X(0,0)+.045,.045],[X(0,0)+.055,.0]],bronze,{n:26});for(let i=0;i<8;i++){const a=i/8*TAU;ball([X(.088,0)+.006,.088*Math.cos(a),.088*Math.sin(a)],.006,bronze,{n:6})}}
      if(o.emblem==='quarters')for(let i=0;i<4;i++){const line=(t,e)=>Array.from({length:8},(_,j)=>{const a=(i+j/14)*Math.PI/2,y=r*t*Math.cos(a),z=r*t*Math.sin(a);return [X(y,z)+e,y,z]}),at=[.2,.4,.6,.78,.93];loft(at.map(t=>[...line(t,.003),...line(t,-.002).reverse()]),mark)}
      if(o.emblem==='quarters')turned([[X(0,0)-.012,.09],[X(0,0)+.004,.09],[X(0,0)+.008,.066],[X(0,0)+.04,.05],[X(0,0)+.058,.025],[X(0,0)+.062,0]],metal,{n:24})
      // The stepped fret of the Aztecs in feathers, with a fringe below
      if(o.emblem==='fret'){for(const s of [-1,1])for(let i=0;i<4;i++){const y=s*r*(.09+i*.18),a=-r*(.62-i*.1),b=r*(.1+i*.13);stroke(Array.from({length:7},(_,j)=>[y,a+(b-a)*j/6,.036]),mark,.006)};ring([X(r*.86,0),0,0],r*.86,.014,mark,[0,Math.PI/2,0],48);for(let i=0;i<19;i++){const z=-r*.9+i*r*.1,y=-Math.sqrt(Math.max(0,r*r-z*z))*.97;tube([[-.035,y,z],[-.03,y-.09,z*1.04],[-.045,y-.2,z*1.1]],[[.012,.003],[.017,.003],[.004,.001]],[['#2f6a4a','#a3282d','#d9b04a'][i%3],'cloth'],{n:6,steps:3,across:[0,0,1]})}}
      // Rays around the boss, as on the painted shields of the late Roman army
      if(o.emblem==='rays'){for(let i=0;i<12;i++){const a=i/12*TAU;stroke([.3,.5,.74].map((t,j)=>[r*t*Math.cos(a),r*t*Math.sin(a),[.03,.022,.002][j]]),mark,.003)}ring([X(r*.82,0),0,0],r*.82,.009,mark,[0,Math.PI/2,0],48);turned([[X(0,0)-.012,.09],[X(0,0)+.004,.09],[X(0,0)+.008,.066],[X(0,0)+.045,.045],[X(0,0)+.058,0]],metal,{n:24})}
      if(o.emblem==='rings')for(const q of [.35,.62])ring([X(r*q,0),0,0],r*q,.008,mark,[0,Math.PI/2,0],40)
    }
    if(kind==='pelta'){
      const edge=a=>{const y=Math.sin(a)*.3,z=Math.cos(a)*.34;return [y>.02?y*(.35+Math.abs(z)*1.9):y,z]};X=(y,z)=>.03-.35*(y*y+z*z);board(edge,face,.012);rim(edge,.009,hide)
      for(const s of [-1,1]){disc(-.06,.13*s,.05,.05,['#f0e8d2','paint']);disc(-.06,.13*s,.022,.022,black,.005,14);stroke([[.02,.07*s,.008],[.035,.14*s,.01],[.01,.2*s,.004]],black)}stroke([[-.17,-.09,.005],[-.2,0,.012],[-.17,.09,.005]],['#8f2a23','paint']);grip(0)
    }
    if(['scutum','ovalscutum','oval','kite','gerrhon','cowhide','egypt'].includes(kind)){
      const [H,W,bend]={scutum:[.52,.41,.85],gerrhon:[.6,.31,.25],cowhide:[.66,.27,.12],egypt:[.5,.25,.18],ovalscutum:[.6,.375,.6],oval:[.55,.32,.12],kite:[.62,.29,.5]}[kind];X=(y,z)=>.13-z*z*bend
      const edge={scutum:a=>{const c=Math.cos(a),s=Math.sin(a),q=(Math.abs(c)**14+Math.abs(s)**14)**(-1/14);return [H*s*q,W*c*q]},gerrhon:a=>{const c=Math.cos(a),s=Math.sin(a),q=(Math.abs(c)**10+Math.abs(s)**10)**(-1/10);return [H*s*q,W*c*q]},egypt:a=>{const c=Math.cos(a),s=Math.sin(a),q=s<0?(Math.abs(c)**12+Math.abs(s)**12)**(-1/12):(Math.abs(c)**2.6+Math.abs(s)**2)**(-1/2.3);return [H*s*q,W*c*q*(s<0?1-.1*Math.min(1,-s*q):1)]},cowhide:a=>[H*Math.sin(a),W*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**1.25],kite:a=>{const s=Math.sin(a),c=Math.cos(a);return [s>0?s*.32+.12:s*(H+.1)+.12,W*Math.sign(c)*Math.abs(c)**(s<0?1.35:1)]}}[kind]||(a=>[H*Math.sin(a),W*Math.cos(a)])
      board(edge,face,.01,kind==='scutum'?56:44,6);rim(edge,kind==='scutum'?.0085:.007,kind==='kite'||kind==='gerrhon'||kind==='cowhide'||kind==='egypt'||o.rimLook?o.rimLook||hide:metal,kind==='scutum'?56:44)
      if(kind==='egypt')for(const [y,z,a,b] of [[.22,.08,.12,.07],[-.05,-.12,.13,.06],[-.32,.09,.09,.08],[.33,-.12,.06,.05]])disc(y,z,a,b,[o.mark||'#e8dfc8',o.shieldLook?.[1]||'paint'],.003,18)
      if(kind==='scutum'||kind==='oval'&&!o.plain){
        // Wings above and below the boss and bolts of lightning to the sides
        const q=kind==='oval'?.8:1
        for(const v of [-1,1])for(const s of [-1,1]){
          for(let i=0;i<4;i++)stroke([[(.12+i*.005)*v,.02*s,.007],[(.22+i*.02)*v*q,(.035+i*.028)*s*q,.012],[(.4-i*.045)*v*q,(.1+i*.052)*s*q,.011],[(.45-i*.062)*v*q,(.105+i*.066)*s*q,.002]],mark)
          stroke([[.1*v,.015*s,.006],[.13*v,.05*s,.011],[.16*v,.1*s,.006]],mark,.004)
          if(kind==='scutum'){const p=[.075,.12,.105,.155].map((y,i)=>[y*v,[.12,.2,.215,.3][i]*s]);for(let i=0;i<3;i++)stroke([[...p[i],.006],[...p[i+1],.006]],mark);stroke([[.155*v,.3*s,.016],[.18*v,.345*s,.001]],mark)}
        }
        for(const v of [-1,1])stroke([[.13*v,0,.005],[.4*v*q,0,.006],[.4*v*q,0,.018],[.47*v*q,0,.001]],mark)
        for(const s of kind==='scutum'?[-1,1]:[]){stroke([[0,.13*s,.006],[0,.28*s,.006]],mark);stroke([[0,.28*s,.018],[0,.35*s,.001]],mark)}
      }
      if(kind==='ovalscutum')stroke([[H*.94,0,.004],[.3,0,.017],[.12,0,.03],[-.12,0,.03],[-.3,0,.017],[-H*.94,0,.004]],wood,.02);if(kind==='ovalscutum'&&o.mark)for(const v of [-1,1])for(const s of [-1,1])for(let i=0;i<3;i++)stroke([[.15*v,(.05+i*.02)*s,.006],[(.3-i*.04)*v,(.09+i*.05)*s,.011],[(.42-i*.07)*v,(.1+i*.07)*s,.002]],mark)
      // Wicker held by rows of hide; a cowhide laced to its stick, with fur at the top
      if(kind==='gerrhon'&&!o.shieldColour){for(let i=-9;i<10;i++)stroke([[.57,i*.031,.009],[-.57,i*.031,.009]],[i%2?'#b79a62':'#a5854c','cloth'],.006);for(const y of [-.42,-.14,.14,.42])stroke([[y,-.3,.02],[y+.03,0,.02],[y,.3,.02]],[o.mark||'#8f2a23','leather'],.009)}
      if(kind==='cowhide'){bar([.09,-.86,0],[.09,.84,0],.011,wood,.011,8);tube([[.09,.8,0],[.09,.9,0],[.08,.98,0]],[.012,.03,.012],['#6b5238','fur'],{n:9});for(const z of [-.055,.055])for(let i=0;i<13;i++)disc(.5-i*.083,z,.014,.03,[i%2?'#e3d9c4':'#4a3022','leather'],.006,8);if(o.mark)for(const [y,z,a,b] of [[.32,.12,.1,.05],[-.1,-.15,.12,.06],[-.34,.1,.08,.05]])disc(y,z,a,b,mark,.004,14)}
      if(o.chief)loft([.02,.25,.5,.75,.9,.985].map(s=>{const w=W*Math.sqrt(1-s*s)*.985,line=e=>Array.from({length:11},(_,i)=>{const z=w*(i/5-1),y=s*.32+.12;return [X(y,z)+e,y,z]});return [...line(.004),...line(-.002).reverse()]}),[o.chief,'paint'])
      if(o.cross){stroke([[.42,0,.035],[-.5,0,.035]],[o.cross,'paint']);stroke([[.17,-.27,.035],[.17,0,.035],[.17,.27,.035]],[o.cross,'paint'],.003)}
      const by=kind==='kite'?.12:0,b0=X(by,0)
      if(kind==='scutum'){loft([.128,.136].map(x=>[[x-.012,-.12,-.105],[x-.012,.12,-.105],[x,.12,0],[x-.012,.12,.105],[x-.012,-.12,.105],[x,-.12,0]]),metal);for(const y of [-1,0,1])for(const z of [-1,1])ball([.13,.1*y,.088*z],.006,steel,{n:7})}
      if(kind==='ovalscutum')loft([.146,.153].map(x=>[[x-.02,-.055,-.13],[x-.02,.055,-.13],[x,.055,0],[x-.02,.055,.13],[x-.02,-.055,.13],[x,-.055,0]]),metal)
      if(!o.cross&&!o.chief&&!['gerrhon','cowhide','egypt'].includes(kind))turned([[b0-.004,.092],[b0+.006,.092],[b0+.008,.07],[b0+.035,.062],[b0+.06,.04],[b0+.068,0]],metal,{centre:[kind==='ovalscutum'?.012:0,by,0],n:26});if(kind==='oval'||kind==='kite'&&!o.cross&&!o.chief)for(let i=0;i<8;i++){const a=i/8*TAU;ball([b0+.007,by+.081*Math.cos(a),.081*Math.sin(a)],.005,steel,{n:6})}
      grip(0,.1)
    }
  })
}
