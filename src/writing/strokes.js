import {glyph} from '../stones/letters.js'

// Signs that are simple enough to be drawn as lines: Greek and Latin capitals, ogham, the Korean alphabet of 1446 and Braille.
// Each is {w,box,d,line}: width, [x0,y0,x1,y1] and an SVG path in thousandths of the size of a letter, from the foot line upwards negative. line is the width of the stroke.
const made=(w,box,d,line=0)=>({w,box,d,line})
const disc=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`

/** A capital of Roman and Greek inscriptions, 740 high. */
export function capital(c){
  const [w,path]=glyph(c),s=7.4
  const d=path.replace(/([MLHVCZ])([^MLHVCZ]*)/g,(_,kind,rest)=>{
    const n=(rest.match(/-?[\d.]+/g)||[]).map(Number)
    return kind+n.map((v,i)=>Math.round(kind==='V'||kind!=='H'&&i%2?v*s-740:v*s)).join(' ')
  })
  return made(w*s,[0,-740,w*s,c==='Q'?140:0],d,76)
}

// Ogham runs up the edge of a stone. Here the edge lies flat and is read from the left: [strokes, side], -1 below the edge (right of it on the stone), 1 above, 2 slanting across, 0 a notch on the edge.
const ogham={B:[1,-1],L:[2,-1],V:[3,-1],S:[4,-1],N:[5,-1],H:[1,1],D:[2,1],T:[3,1],C:[4,1],Q:[5,1],M:[1,2],G:[2,2],NG:[3,2],Z:[4,2],R:[5,2],A:[1,0],O:[2,0],U:[3,0],E:[4,0],I:[5,0]}
export function notch(c){
  const [n,side]=ogham[c],step=side?115:135,w=n*step+110
  let d=''
  for(let i=0;i<n;i++){
    const x=110+i*step
    d+=side===0?`M${x} -45V45`:side===2?`M${x-70} 330L${x+70} -330`:`M${x} 0V${side<0?330:-330}`
  }
  return made(w,[0,-340,w,340],d,side?56:84)
}

// The letters of King Sejong in a box of 100. The dot of the vowels was round.
const jamo={
  ㄱ:'M14 20H84V88',ㄴ:'M18 12V82H88',ㄷ:'M86 18H18V82H88',ㄹ:'M16 14H84V48H18V84H88',ㅁ:'M18 16H82V84H18Z',ㅂ:'M18 10V86H82V10M18 46H82',ㅅ:'M50 12C48 46 34 72 12 88M50 30C56 58 70 76 90 88',ㅇ:'M50 14a36 36 0 1 0 .1 0Z',
  ㅿ:'M50 12L90 86H10Z',ㅈ:'M14 16H86M50 16C48 48 34 74 12 88M50 34C56 60 70 78 90 88',ㅊ:'M50-6V6M14 18H86M50 18C48 48 34 74 12 88M50 36C56 60 70 78 90 88',ㅋ:'M14 20H84V88M16 52H84',ㅌ:'M86 16H18V84H88M18 50H82',ㅍ:'M12 16H88M12 84H88M34 16V84M66 16V84',
  ㅎ:'M50-8V4M16 16H84M50 34a27 27 0 1 0 .1 0Z',ㆁ:'M50 26a32 32 0 1 0 .1 0ZM50 26V0'
}
// Vowels: u the upright line, l the lying line, and where their dots sit.
const vowels={ㅏ:{u:1,dots:['r']},ㅑ:{u:1,dots:['r1','r2']},ㅓ:{u:1,dots:['l']},ㅕ:{u:1,dots:['l1','l2']},ㅣ:{u:1},ㅔ:{u:2,dots:['l']},ㅖ:{u:2,dots:['l1','l2']},ㅐ:{u:2,dots:['m']},
  ㅗ:{l:1,dots:['t']},ㅛ:{l:1,dots:['t1','t2']},ㅜ:{l:1,dots:['b']},ㅠ:{l:1,dots:['b1','b2']},ㅡ:{l:1},ㅚ:{u:1,l:1,dots:['t']},ㅟ:{u:1,l:1,dots:['b']},ㅘ:{u:1,l:1,dots:['t','r']},ㅝ:{u:1,l:1,dots:['b','l']},ㅞ:{u:2,l:1,dots:['b','l']},ㅙ:{u:2,l:1,dots:['t','m']}}
/** One syllable of Hangul: first consonant (ㅸ is ㅂ over a ring), vowel, and a last consonant or ''. */
export function block(first,vowel,last){
  const v=vowels[vowel],high=last?620:940,wide=v.u?(v.u===2?560:640):900,x0=30,y0=-870
  let d=''
  const part=(path,x,y,w,h)=>{d+=path.replace(/([MLHVCaZ])([^MLHVCaZ]*)/g,(_,kind,rest)=>{
    const n=(rest.match(/-?\d*\.?\d+/g)||[]).map(Number),r=v=>Math.round(v*10)/10
    if(kind==='a')return 'a'+[r(n[0]*w/100),r(n[1]*h/100),n[2],n[3],n[4],r(n[5]*w/100),r(n[6]*h/100)].join(' ')
    return kind+n.map((v,i)=>r(kind==='V'||kind!=='H'&&i%2?y+v*h/100:x+v*w/100)).join(' ')
  })}
  const tall=v.l?high*.56:high*.92
  if(first==='ㅸ'){part(jamo.ㅂ,x0,y0,wide-40,tall*.55);part(jamo.ㅇ,x0+(wide-40)*.25,y0+tall*.58,(wide-40)*.5,tall*.42)}
  else part(jamo[first],x0,y0,wide-40,tall)
  const dots=[]
  if(v.l){
    const y=y0+high*(v.dots?.[0][0]==='b'?.7:.84),from=v.u?10:20,to=v.u?wide:900,mid=(from+to)/2
    d+=`M${from} ${Math.round(y)}H${to}`
    for(const at of v.dots||[])if('tb'.includes(at[0]))dots.push([mid+(at[1]?(at[1]-1.5)*260:0),y+(at[0]==='t'?-1:1)*high*.13])
  }
  if(v.u){
    const a=v.u===2?700:780,b=a+170,mid=y0+high/2
    d+=`M${a} ${y0-10}V${Math.round(y0+high)}`+(v.u===2?`M${b} ${y0-10}V${Math.round(y0+high)}`:'')
    for(const at of v.dots||[])if('lrm'.includes(at[0]))dots.push([at[0]==='l'?a-100:at[0]==='m'?a+85:a+100,mid+(at[1]?(at[1]-1.5)*high*.34:0)])
  }
  if(last)part(jamo[last],120,y0+high+50,700,270)
  // A line of no length with round ends is a dot.
  for(const [x,y] of dots)d+=`M${Math.round(x)} ${Math.round(y)}h.1`
  return made(980,[0,-900,980,110],d,78)
}

// Braille: the numbers of the raised dots, 1 to 3 down the left, 4 to 6 down the right.
const cells={a:'1',b:'12',c:'14',d:'145',e:'15',f:'124',g:'1245',h:'125',i:'24',j:'245',k:'13',l:'123',m:'134',n:'1345',o:'135',p:'1234',q:'12345',r:'1235',s:'234',t:'2345',u:'136',v:'1236',w:'2456',x:'1346',y:'13456',z:'1356',ä:'345',ö:'246',ü:'1256',ß:'2346'}
export const dots=c=>cells[c]
export function cell(c){
  let d=''
  for(const n of cells[c])d+=disc(n>3?480:180,-760+((n-1)%3)*300,86)
  return made(700,[60,-880,600,-40],d)
}
