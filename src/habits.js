// Drawings of the habits of the orders, from the short description in data/orders-ways.txt. They show the garments and their
// colours, not a real person. The first letter is the figure, then follow the parts, each a letter and a colour. An f gives
// a darker skin. What the hands hold comes from the way of life: a book, a candle, a bowl or a cross.
const colours={W:['#f5f1e6','#cfc7b2'],K:['#33333a','#17171b'],B:['#7a5638','#553a24'],D:['#5a4030','#3c2a1f'],G:['#8b8a86','#65645f'],A:['#b3afa6','#8b877d'],N:['#2f4068','#1d2a49'],
  S:['#4d86bd','#2f6396'],R:['#b52a25','#861a17'],U:['#6e7f92','#4e5e70'],O:['#d8c7a0','#ae9b70'],L:['#4a3222','#2d1d13'],F:['#3b7a4b','#28573a']}
const fair=['#dfb391','#b07f5b'],dark=['#b07b53','#81543a'],hair='#4b3a2c'
const path=(d,[fill,edge],more='')=>`<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width=".9" stroke-linejoin="round"${more}/>`
const folds=(d,[,edge])=>`<path d="${d}" fill="none" stroke="${edge}" stroke-width="1" stroke-linecap="round" opacity=".55"/>`
const plain=(d,fill)=>`<path d="${d}" fill="${fill}"/>`
// Light from the left and shade on the right, laid over the cloth.
const light=(d,strong=.13)=>`<path d="${d}" fill="#fff" fill-opacity="${strong}"/>`,shade=(d,strong=.12)=>`<path d="${d}" fill="#000" fill-opacity="${strong}"/>`
// Draws the left half and its mirror image.
const both=text=>text+`<g transform="matrix(-1 0 0 1 120 0)">${text}</g>`
// Signs lie around their own middle and are moved to the breast, the scapular or the cloak.
const signs={
  tau:c=>plain('M-7-8H7V-4H2V9H-2V-4H-7Z',c),latin:c=>plain('M-1.8-10H1.8V-4.8H7V-1.2H1.8V10H-1.8V-1.2H-7V-4.8H-1.8Z',c),
  maltese:c=>plain('M0 0L-4-9.5 0-7 4-9.5ZM0 0L9.5-4 7 0 9.5 4ZM0 0L4 9.5 0 7-4 9.5ZM0 0L-9.5 4-7 0-9.5-4Z',c),
  fleur:c=>plain('M-1.3-5V-1.3H-5V-3.6L-9.5 0-5 3.6V1.3H-1.3V5H-3.6L0 9.5 3.6 5H1.3V1.3H5V3.6L9.5 0 5-3.6V-1.3H1.3V-5H3.6L0-9.5-3.6-5Z',c),
  double:c=>plain('M-1.4-10H1.4V-7H5V-4.4H1.4V-1.6H7.5V1.2H1.4V10H-1.4V1.2H-7.5V-1.6H-1.4V-4.4H-5V-7H-1.4Z',c),
  heart:c=>plain('M0 8C-9 1-7-5-3.5-5-1.5-5 0-3 0-3S1.5-5 3.5-5C7-5 9 1 0 8ZM-1-11H1V-9H3V-7.2H1V-5H-1V-7.2H-3V-9H-1Z',c),
  scross:c=>plain('M-1.2-10H1.2V-5H5V-2.6H1.2V10H-1.2V-2.6H-5V-5H-1.2Z',c)+`<path d="M4 0C2-3-5-2-4 1S5 3 4 6-3 8-4.5 5" fill="none" stroke="${c}" stroke-width="1.6"/>`,
  trinity:()=>plain('M-1.9-10H1.9V10H-1.9Z',colours.R[0])+plain('M-7.5-3.9H7.5V-.1H-7.5Z',colours.S[0]),
  aragon:()=>`<path d="M-6-8H6V1C6 6 0 9 0 9S-6 6-6 1Z" fill="#d9a93a" stroke="#8d6a1c" stroke-width=".8"/>`+plain('M-6-8H6V-1H-6Z',colours.R[0])+plain('M-1-7H1V-5.3H2.8V-3.6H1V-1.8H-1V-3.6H-2.8V-5.3H-1Z','#fff')+plain('M-4-1H-2.4V6.2L-4 5ZM-.8-1H.8V8.2L0 8.7-.8 8.2ZM2.4-1H4V5L2.4 6.2Z',colours.R[0])
}
// Lowered eyes, brows, nose and mouth. at is the height of the eyes.
const face=(at,[,edge],brow=hair)=>`<path d="M60 ${at-16}Q72 ${at-14} 71 ${at}T60 ${at+12.6}Q68 ${at+4} 66 ${at-4}T60 ${at-16}Z" fill="${edge}" fill-opacity=".22"/>`
  +`<path d="M52.6 ${at-3.6}Q55 ${at-5} 57.6 ${at-3.8}M62.4 ${at-3.8}Q65 ${at-5} 67.4 ${at-3.6}" fill="none" stroke="${brow}" stroke-width="1" stroke-linecap="round"/>`
  +`<path d="M53.2 ${at}Q55.3 ${at+1.7} 57.4 ${at}M62.6 ${at}Q64.7 ${at+1.7} 66.8 ${at}" fill="none" stroke="#3a2a20" stroke-width="1.05" stroke-linecap="round"/>`
  +`<path d="M60.4 ${at-1}Q61.6 ${at+3} 61.4 ${at+4.2}Q60.2 ${at+5} 58.8 ${at+4.2}" fill="none" stroke="${edge}" stroke-width=".9" stroke-linecap="round"/>`
  +`<path d="M57.2 ${at+7.4}Q60 ${at+8.6} 62.8 ${at+7.4}" fill="none" stroke="#9c5647" stroke-width="1.1" stroke-linecap="round"/>`
// What a way of life puts into the hands, in the middle of the breast.
const things={
  t:()=>path('M42 98L60 102 78 98V113L60 118 42 113Z',['#7a3b2a','#4d2217'])+path('M44 96.5Q52 95 60 100 68 95 76 96.5V110.5Q68 109 60 114 52 109 44 110.5Z',['#f7f0dd','#b3a27d'])
    +'<path d="M60 100V114M47 100Q53 99.6 57 102.4M47 103.4Q53 103 57 105.8M47 106.8Q53 106.4 57 109.2M73 100Q67 99.6 63 102.4M73 103.4Q67 103 63 105.8M73 106.8Q67 106.4 63 109.2" fill="none" stroke="#8d7a58" stroke-width=".7"/>',
  c:()=>path('M58 82H62V112H58Z',['#f6ecd2','#c6b387'])+plain('M60 70Q65 77 60 82 55 77 60 70Z','#f2a93b')+plain('M60 74.5Q62.3 78 60 81 57.7 78 60 74.5Z','#fff1b8'),
  n:()=>plain('M53 97Q55 93 53 89M60 96Q62 92 60 88M67 97Q69 93 67 89','none').replace('/>',' stroke="#8d8d88" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/>')+path('M44 100H76Q75 113 66 115H54Q45 113 44 100Z',['#b98a5a','#7c5631'])+'<ellipse cx="60" cy="100" rx="16" ry="2.8" fill="#8f3f26" stroke="#7c5631" stroke-width=".8"/>',
  m:()=>path('M58.4 78H61.6V86H68V89.2H61.6V112H58.4V89.2H52V86H58.4Z',['#8a6138','#573a1d'])
}
/** The habit as SVG, or an empty text where none is described. ways are the letters of the way of life, for what the hands hold. */
export function habit(spec,ways=''){
  if(!spec)return ''
  const [figure,...words]=spec.split(' '),part={}
  let sign=''
  for(const word of words)if(word[0]==='m')sign=word.slice(1)
    else part[word[0]]=[colours[word[1]]||[],word.slice(2),word[1]]
  const [name,tone='']=sign.split('-'),c=id=>part[id]?.[0],mark=id=>part[id]?.[1]||'',t=c('t'),cleric=figure==='C',nun=figure==='N',knight=figure==='X',skin=part.f?dark:fair
  let out='<ellipse cx="60" cy="211" rx="40" ry="4.5" fill="#0002"/>'
  if(c('c'))out+=path('M41 60C27 74 20 130 15 203Q60 213 105 203C100 130 93 74 79 60Z',[c('c')[1],c('c')[1]])
  // Shoes, or the white stockings of the Theatines.
  if(name==='whitehose')out+=both(path('M46 196H56V210H46Z',colours.W))
  out+=both(path('M44 206Q50 202 57 206V211H42Z',colours.K))
  const hem=name==='whitehose'?192:207
  out+=path(cleric?`M43 60Q60 53 77 60L85 ${hem}Q60 ${hem+4} 35 ${hem}Z`:`M41 60Q60 52 79 60L91 ${hem-1}Q60 ${hem+5} 29 ${hem-1}Z`,t)
  out+=folds(cleric?`M48 128L45 ${hem-8}M72 128L75 ${hem-8}`:`M46 128L39 ${hem-8}M53 132L50 ${hem-5}M67 132L70 ${hem-5}M74 128L81 ${hem-8}`,t)
  out+=light(`M43 62Q36 120 34 ${hem-3}L42 ${hem-2}Q44 124 50 60Z`)+shade(`M70 58Q78 124 78 ${hem-2}L${cleric?84:90} ${hem-3}Q85 120 78 61Z`)
  if(cleric)out+=Array.from({length:12},(_,i)=>`<circle cx="60" cy="${76+i*10}" r="1.1" fill="${name==='buttons'&&i<3?'#a4744a':'#74747c'}"/>`).join('')
  if(c('r'))out+=path('M41 60Q60 52 79 60L86 150Q60 156 34 150Z',c('r'))+folds('M46 112L42 147M53 116L51 150M60 116V151M67 116L69 150M74 112L78 147',c('r'))
  if(c('s')){
    out+=path('M48 62H72L75 193Q60 196 45 193Z',c('s'))+folds('M54 130L52 188M66 130L68 188',c('s'))
    if(mark('s'))out+=path('M33 141L46 140V152L32 153ZM87 141L74 140V152L88 153Z',c('s'))
  }
  // The end of the belt or cord hangs down, with knots in a cord.
  if(c('b')&&!cleric){
    const cord='WCQJ'.includes(part.b[2])&&part.b[2]!=='W',belt=part.b[2]==='C'?colours.W:part.b[2]==='Q'?colours.K:part.b[2]==='J'?colours.S:c('b')
    const over=!c('s')||mark('b'),line=belt[0]===t?.[0]?[t[1],t[1]]:belt
    if(over)out+=path('M37 119Q60 125 83 119V124Q60 130 37 124Z',line)
    if(cord)out+=`<path d="M73 122Q77 148 75 178M69 123Q71 140 69 162" fill="none" stroke="${line[1]}" stroke-width="3.4" stroke-linecap="round"/><path d="M73 122Q77 148 75 178M69 123Q71 140 69 162" fill="none" stroke="${line[0]}" stroke-width="2.2" stroke-linecap="round"/>`+[146,157,168].map(y=>`<circle cx="75.6" cy="${y}" r="2.5" fill="${line[0]}" stroke="${line[1]}" stroke-width=".7"/>`).join('')
    else if(over)out+=path('M57.5 122H62.5V165L60 169 57.5 165Z',line)
  }
  if(cleric&&part.b)out+=path('M39 112Q60 118 81 112V121Q60 127 39 121Z',colours.K)+(part.b[2]==='H'?path('M68 120L79 119 81 168 71 169Z',colours.K):'')
  // The arms rest in the wide sleeves.
  const thing=!knight&&things[[...ways].find(way=>things[way]&&(way!=='c'||nun))]
  if(!knight)out+=both(path(cleric?'M44 60C35 68 32 92 36 108L61 118 62 108 48 98 51 74Z':'M43 60C32 70 28 96 31 116L40 125 61 119 62 106 47 98 51 74Z',c('r')||t)+folds('M37 78Q34 96 38 112M43 86Q40 100 46 114',c('r')||t))+
    light('M42 62C33 72 30 96 33 114L37 119Q35 88 45 64Z',.16)+shade('M78 62C87 72 90 96 87 114L82 121Q86 88 75 64Z',.14)+
    // The hands rest on each other or hold a book, a candle or a bowl.
    (thing?thing():'')+both(path(thing?'M50 106Q55 103.5 58.5 106.5L59 112Q54 116 49.5 112.5Z':'M51 108Q57 104 61 108L61.5 114Q56 118 51 115Z',skin)+`<path d="M53 ${thing?109:111}Q56 ${thing?107.5:109.5} 59 ${thing?109:111}" fill="none" stroke="${skin[1]}" stroke-width=".7"/>`)
  else out+=both(path('M43 60C32 70 29 90 33 104L58 112 60 104 45 94 50 74Z',t))+
    `<path d="M60 96V190" stroke="#8f959c" stroke-width="4.4"/><path d="M60 98V188" stroke="#d6dadd" stroke-width="2.2"/><path d="M48 98H72" stroke="#7a5a2c" stroke-width="3.4" stroke-linecap="round"/><path d="M60 98V84" stroke="#4a3222" stroke-width="3.4"/><circle cx="60" cy="82" r="3" fill="#b08a45"/>`+both(path('M53 101Q60 97 60 101V110Q54 112 52 107Z',skin))
  if(c('c'))out+=both(path(knight?'M50 57C36 62 26 110 15 203Q27 208 39 207C39 150 42 100 54 62Z':'M50 57C35 62 25 110 15 203Q22 206 31 206C31 150 33 100 52 64Z',c('c'))+folds('M36 96C31 130 27 165 24 198',c('c')))
  const white=colours.W
  if(nun){
    // White linen around the face, the veil above it.
    if(mark('h')==='*'&&name!=='sari'){
      out+=path('M55 46H65V60H55Z',skin)+path('M44 58Q60 50 76 58Q80 78 60 82 40 78 44 58Z',white)+`<ellipse cx="60" cy="37" rx="11.5" ry="14.5" fill="${skin[0]}"/>`+face(39,skin)
      out+=path('M60 15C48 15 45 25 46 33L18 21Q14 32 24 42L45 48Q48 34 49 30 60 24 71 30 72 34 75 48L96 42Q106 32 102 21L74 33C75 25 72 15 60 15Z',white)+folds('M46 33L26 36M74 33L94 36M60 15V26',white)
    }else{
      const veil=c('h'),scarf=mark('h')==='='
      out+=path('M60 13C41 13 39 34 36 66Q34 88 30 100 42 98 48 74H72Q78 98 90 100 86 88 84 66C81 34 79 13 60 13Z',veil)
      out+=path('M60 18C48 18 46 32 46 44 45 60 42 68 44 74Q60 86 76 74C78 68 75 60 74 44 74 32 72 18 60 18Z',scarf?veil:white)+`<ellipse cx="60" cy="39" rx="10.5" ry="13.5" fill="${skin[0]}"/>`+face(40.5,skin)+shade('M74 44Q74 66 78 73 70 80 62 80 72 70 70.5 40Z',.07)+folds('M50 62Q60 71 70 62M47 68Q60 78 73 68',scarf?veil:white)
      if(!scarf)out+=path('M49 34Q50 25 60 25T71 34Q60 29 49 34Z',white)
      out+=path('M60 13C46 13 42 24 40 42Q46 25 60 22T80 42C78 24 74 13 60 13Z',veil)
      out+=light('M58 14C46 15 42 28 40 44 38 66 35 86 32 98L37 97Q42 78 44 50 46 26 58 14Z',.14)+folds('M41 60Q40 80 36 96M79 60Q80 80 84 96',veil)
      // The tall hat of the East, or the flat one of the Beguines.
      if(scarf)out+=path('M47 6Q60 2 73 6L72 28Q60 23 48 28Z',veil)+light('M49 6.6L53 5.4 53 25.4 49.6 26.6Z')
      if(name==='flathat')out+=path('M36 17Q60 5 84 17 60 25 36 17Z',colours.K)+light('M42 15.6Q58 9.4 70 11 56 13 46 18.4Z',.2)
      if(name==='sari')out+=[0,3.4,6].map((x,i)=>`<path d="M40 42Q46 25 60 22T80 42" transform="translate(0 ${-x*.55})" fill="none" stroke="${colours.S[0]}" stroke-width="${i?1:1.8}"/>`).join('')+`<path d="M84 66Q86 88 90 100L101 200M80 70L86 104 96 201" fill="none" stroke="${colours.S[0]}" stroke-width="1.8"/>`
      if(name==='crown')out+=`<path d="M41 37Q46 20 60 17T79 37M60 12V22" fill="none" stroke="#fff" stroke-width="3"/>`+[[41,36],[50,21],[60,17],[70,21],[79,36]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.7" fill="${colours.R[0]}"/>`).join('')
    }
  }else{
    const hood=c('h')||c('c')&&!cleric&&!knight&&c('c')||null
    if(cleric)out+=path('M55 48H65V60H55Z',skin)
    if(cleric){
      if(c('c'))out+=path('M42 60Q60 52 78 60Q82 74 78 80 60 72 42 80 38 74 42 60Z',c('c'))
      out+=path('M52 55Q60 60 68 55V61Q60 66 52 61Z',white)
    }else if(knight)out+=path('M45 62Q43 18 60 18T75 62Q60 74 45 62Z',['#a7adb3','#70767c'])
    else{
      if(mark('h')==='^')out+=path('M46 58C38 34 52 16 60 -1 68 16 82 34 74 58Z',hood)
      else if(mark('h')!=='='&&name!=='chechia'&&hood)out+=path('M43 60Q38 36 50 34H70Q82 36 77 60Z',[hood[1],hood[1]])
      if(hood)out+=path('M38 68Q42 52 53 51 60 60 67 51 78 52 82 68 74 86 60 88 46 86 38 68Z',hood)+folds('M45 70Q60 80 75 70',hood)
      if(name==='chechia')out+=both(path('M52 52C42 56 38 62 36 72L52 78Z',hood||t))
    }
    if(!knight&&mark('h')!=='='&&mark('h')!=='^')out+=both(`<ellipse cx="48.6" cy="40" rx="2" ry="3.2" fill="${skin[0]}" stroke="${skin[1]}" stroke-width=".7"/>`)
    out+=`<ellipse cx="60" cy="38" rx="11" ry="14.5" fill="${skin[0]}"/>`+face(40,skin)
    if(name==='beard')out+=plain('M49 40Q48 61 60 68 72 61 71 40 69 46 64 45.5 60 43.8 56 45.5 51 46 49 40ZM57 48.3Q60 50 63 48.3 60 47 57 48.3Z',hair)+folds('M54 50Q55 58 59 64M66 50Q65 58 61 64M60 52V64',['','#7a6350'])
    if(mark('h')==='=')out+=path('M46 34C44 60 36 74 34 92L48 88Q48 60 50 34ZM74 34C76 60 84 74 86 92L72 88Q72 60 70 34Z',hood)+path('M47 10Q60 6 73 10L72 32Q60 28 48 32Z',hood)
    else if(name==='chechia')out+=path('M50 18H70L72 31Q60 27 48 31Z',colours.R)
    else if(mark('h')==='^')out+=path('M46 58C41 36 53 20 60 6 67 20 79 36 74 58 74 34 68 24 60 24S46 34 46 58Z',hood)
    // Monks shaved the crown of the head and kept a ring of hair.
    else if(!knight&&!cleric)out+=plain('M48.4 42Q46 32 49.4 27.5 54 32 60 32T70.6 27.5Q74 32 71.6 42 70.9 37 69 35.2L67.6 33.8 65.6 35.4 63.4 34 60.6 35.6 57.6 34 55.4 35.4 53 33.9 51 35.2Q49.1 37 48.4 42Z',hair)+light('M54 27Q57 24.6 61 25.2 58 27.4 54.4 29Z',.35)
    else if(cleric)out+=plain('M48.5 38Q45 20 60 20T71.5 38Q70 28 60 28T48.5 38Z',hair)+
      // The biretta, a stiff cap with ridges.
      (c('h')?path('M48 27L46 13Q53 15 55 11 60 15 65 11 67 15 74 13L72 27Q60 23 48 27Z',c('h'))+folds('M55 12L54 24M65 12L66 24',c('h'))+`<circle cx="60" cy="11.5" r="2" fill="${c('h')[1]}"/>`:'')
  }
  const draw=signs[name]
  if(draw){
    const [x,y,size]=knight?[88,118,1.25]:nun?[name==='heart'?60:78,name==='heart'?92:140,.95]:c('s')?[60,name==='aragon'?98:148,1]:c('c')&&!cleric?[86,112,.9]:[72,88,.85]
    if(tone==='RW')out+=`<g transform="translate(${x} ${y})">${plain('M-7-4.8H7V-1.2H-7Z','#fff')}${plain('M-1.8-10H1.8V10H-1.8Z',colours.R[0])}</g>`
    else out+=`<g transform="translate(${x} ${y}) scale(${size})">${draw((name==='fleur'&&tone==='G'?colours.F:colours[tone]||colours.R)[0])}</g>`
  }
  return `<svg viewBox="8 -4 104 222" aria-hidden="true">${out}</svg>`
}
