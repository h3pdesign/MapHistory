import {button,make,of,t} from '../../biology/parts.js'

// The kiln: clay, glaze and fire are chosen, and the vase comes out as it would have: porous, cracked, sunk or perfect. Temperatures and colours after the Museum of Oriental Ceramics, Osaka
// (moco.or.jp/en/intro/guidance) and Ceramics Today (Classical Porcelain). Three heats stand for the whole range.
const CLAY={red:['Red clay','Roter Ton'],stone:['Stoneware clay','Steinzeugton'],kaolin:['Kaolin and china stone','Kaolin und Porzellanstein']}
const GLAZE={none:['No glaze','Ohne Glasur'],lead:['Lead glaze, three colours','Bleiglasur, drei Farben'],celadon:['Ash with a little iron','Asche mit wenig Eisen'],black:['Ash with much iron','Asche mit viel Eisen'],blue:['Cobalt under clear glaze','Kobalt unter klarer Glasur'],red:['Ash with copper','Asche mit Kupfer']}
const HEAT={800:'800 °C',1100:'1100 °C',1300:'1300 °C'}
const AIR={smoke:['Little air, smoky','Wenig Luft, rauchig'],clear:['Much air, clear','Viel Luft, klar']}
const choice={clay:'kaolin',glaze:'blue',heat:'1300',air:'smoke'}

/** What comes out: the body, the surface, and what is to be said about it. Exported for the test. */
export function fire({clay,glaze,heat,air}){
  const hot=+heat,smoke=air==='smoke',out={name:null,say:[],piece:'',body:'',skin:null,sunk:false,dull:false}
  const say=(en,de)=>out.say.push([en,de])
  // The body.
  if(clay==='red'){
    out.body=smoke?'#6d4a3b':hot>1000?'#8a4028':'#bf6a45'
    if(hot===800){out.name=['Earthenware','Irdenware'];say('Red clay is ready at this heat. It stays porous and soaks up water, and it is soft enough to scratch.','Bei dieser Hitze ist roter Ton fertig. Er bleibt porös, saugt Wasser auf und lässt sich ritzen.')}
    else if(hot===1100){out.name=['Hard red ware','Harte rote Ware'];say('Dense and hard, almost stoneware. A few degrees more and the iron in the clay would begin to melt it.','Dicht und hart, fast schon Steinzeug. Ein paar Grad mehr, und das Eisen im Ton brächte ihn zum Schmelzen.')}
    else{out.name=['A puddle','Ein Fladen'];out.sunk=true;say('Too hot. The iron in red clay makes it melt: the vase has bubbled and sunk down, and sticks to the shelf.','Zu heiß. Das Eisen im roten Ton lässt ihn schmelzen: Die Vase hat Blasen geworfen, ist zusammengesunken und klebt am Boden.')}
  }else if(clay==='stone'){
    out.body=smoke?'#8b8477':'#b79a73'
    if(hot===800){out.name=['Half-baked','Halb gar'];say('Much too cool for this clay. It crumbles and lets water through.','Viel zu kühl für diesen Ton. Er bröselt und lässt Wasser durch.')}
    else if(hot===1100){out.name=['Young stoneware','Junges Steinzeug'];say('The clay begins to sinter: its grains grow together, and water hardly gets through any more.','Der Ton beginnt zu sintern: Seine Körner wachsen zusammen, und Wasser kommt kaum noch hindurch.')}
    else{out.name=['Stoneware','Steinzeug'];say('Dense as rock, grey or buff. Light does not pass through it, but it rings and holds tea for centuries.','Dicht wie Fels, grau oder gelblich. Licht geht nicht hindurch, aber es klingt und hält Tee jahrhundertelang.')}
  }else{
    out.body=smoke||hot<1300?'#eef0ee':'#f1e9d8'
    if(hot===800){out.name=['Biscuit','Schrühbrand'];say('White, but as soft as chalk. Kaolin hardly notices 800 degrees.','Weiß, aber weich wie Kreide. Kaolin bemerkt 800 Grad kaum.')}
    else if(hot===1100){out.name=['Not yet porcelain','Noch kein Porzellan'];say('White and firm, but still full of pores, and no light comes through. This is where potters in Europe were stuck for two hundred years.','Weiß und fest, aber noch voller Poren, und kein Licht kommt hindurch. An dieser Stelle steckten Europas Töpfer zweihundert Jahre lang fest.')}
    else{out.name=['Porcelain','Porzellan'];say('The china stone has turned to glass and holds the kaolin together. The wall is white, rings like a bell, and light shines through.','Der Porzellanstein ist zu Glas geworden und hält das Kaolin zusammen. Die Wand ist weiß, klingt wie eine Glocke, und Licht scheint hindurch.')}
  }
  // The glaze.
  if(glaze==='lead'){
    if(hot===800){out.skin='lead';say('Lead glaze melts early. Green comes from copper, amber from iron, and both run as they like. Lovely for a grave, poisonous for a cup.','Bleiglasur schmilzt früh. Grün kommt vom Kupfer, Bernstein vom Eisen, und beide laufen, wie sie wollen. Schön für ein Grab, giftig für eine Tasse.');if(clay==='kaolin')out.piece='horse'}
    else{out.skin='burnt';out.dull=true;say('The lead has burnt away or run down to the foot. What is left is stains.','Das Blei ist verbrannt oder zum Fuß hinuntergelaufen. Übrig sind Flecken.')}
  }else if(glaze!=='none'){
    if(hot===800){out.skin='dust';out.dull=true;say('The glaze has not melted. It lies on the vase like dust and rubs off.','Die Glasur ist nicht geschmolzen. Sie liegt wie Staub auf der Vase und reibt sich ab.')}
    else{
      if(hot===1100){out.dull=true;say('The glaze has only begun to melt and stays dull.','Die Glasur hat erst angefangen zu schmelzen und bleibt stumpf.')}
      if(glaze==='celadon'){out.skin=smoke?'green':'yellow';smoke?say('Starved of air, the fire takes oxygen from the iron, and the glaze turns the colour of jade: celadon.','Dem Feuer fehlt Luft, es nimmt dem Eisen Sauerstoff, und die Glasur bekommt die Farbe von Jade: Seladon.'):say('With plenty of air the iron rusts in the glaze, and it turns yellow-brown. Less air would have made it green.','Bei viel Luft rostet das Eisen in der Glasur, und sie wird gelbbraun. Mit weniger Luft wäre sie grün geworden.')}
      if(glaze==='black'){out.skin='black';say('With eight to ten per cent of iron the glaze turns black, in any air. Where it runs, brown threads appear: hare’s fur.','Mit acht bis zehn Prozent Eisen wird die Glasur schwarz, bei jeder Luft. Wo sie läuft, zeigen sich braune Fäden: Hasenfell.')}
      if(glaze==='blue'){out.skin=clay==='kaolin'?'blue':'murky';clay==='kaolin'?say('Cobalt is the only colour that stands this heat in any air. Painted under the glaze, it can never be rubbed off.','Kobalt hält diese Hitze bei jeder Luft aus. Unter die Glasur gemalt, lässt es sich nie mehr abreiben.'):say('The blue is there, but on dark clay nobody sees it shine. It needs a white ground.','Das Blau ist da, aber auf dunklem Ton leuchtet es nicht. Es braucht einen weißen Grund.')}
      if(glaze==='red'){out.skin=smoke?'copper':'copperGreen';smoke?say('The rarest success: copper turns deep red, but only if the smoke comes at the right hour. Most of these vases came out grey and were smashed.','Der seltenste Erfolg: Kupfer wird tiefrot, aber nur, wenn der Rauch zur richtigen Stunde kommt. Die meisten dieser Vasen kamen grau heraus und wurden zerschlagen.'):say('With plenty of air copper turns green. For red, the kiln has to smoke.','Bei viel Luft wird Kupfer grün. Für Rot muss der Ofen rauchen.')}
    }
  }
  // A piece in the museum that was made in this way.
  if(!out.sunk&&!out.piece){
    if(glaze==='none'&&clay==='red'&&hot<1300)out.piece=hot===800?'flame':'teapot'
    if(hot===1300&&!out.dull)out.piece={celadon:smoke&&clay==='stone'?'guanvase':'',black:clay==='stone'?'hare':'',blue:clay==='kaolin'?'dragonjar':''}[glaze]||out.piece
  }
  return out
}
const SHAPE='M84 18H136Q140 18 138 24Q131 44 134 66Q137 84 164 104Q194 128 188 172Q180 222 146 258Q142 264 142 276H78Q78 264 74 258Q40 222 32 172Q26 128 56 104Q83 84 86 66Q89 44 82 24Q80 18 84 18Z',SUNK='M58 186Q72 172 92 180Q104 170 124 178Q150 170 160 190Q192 204 202 240Q212 268 190 276H30Q8 268 20 240Q30 206 58 186Z'
const SKIN={green:'#a9c6ae',yellow:'#b09a5b',black:'#1d1714',murky:'#7d786c',copper:'#8f1f26',copperGreen:'#6f9a7e',dust:'#d8d3c8',burnt:'#a58b72',lead:'#e3cf9c'}
/** Peonies on a winding stem between pointed leaves at the foot and a collar on the shoulder, as the painters of Jingdezhen liked them. */
function painting(ink,wash){
  const leaf=(x,y,turn,size=1)=>`<path transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" d="M0 0Q7 -8 20 -2Q10 7 0 0Z" fill="${ink}"/>`
  const flower=(x,y,size)=>`<g transform="translate(${x} ${y}) scale(${size})">${[0,1,2,3,4,5,6,7].map(n=>`<ellipse cy="-13" rx="6.5" ry="9" transform="rotate(${n*45})" fill="${wash}" stroke="${ink}" stroke-width="1.6"/>`).join('')}${[0,1,2,3,4,5].map(n=>`<ellipse cy="-6" rx="4" ry="6" transform="rotate(${n*60+20})" fill="${ink}"/>`).join('')}<circle r="3" fill="#fff"/></g>`
  const row=(n,from,step,draw)=>Array.from({length:n},(_,k)=>draw(from+k*step)).join('')
  return `<g fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"><path d="M84 28H136M85 33H135M86 76Q110 82 134 76M84 81Q110 87 136 81M36 128Q110 146 184 128M34 133Q110 151 186 133M46 226Q110 242 174 226M50 231Q110 247 170 231"/><path stroke-width="2.6" d="M24 190Q44 150 72 168T110 200T150 172T196 190"/><path d="M72 168Q84 158 80 148M150 172Q140 158 146 148M110 200Q112 214 122 216"/></g>
    ${row(7,92,6,x=>`<path d="M${x} 40Q${x+5} 52 ${x} 64Q${x-5} 52 ${x} 40Z" fill="${ink}" opacity=".85"/>`)}
    ${row(6,62,19.5,x=>`<path d="M${x-8} ${98+Math.abs(x-110)*-.06}Q${x} ${92} ${x+8} ${98+Math.abs(x-110)*-.06}Q${x+9} 112 ${x} 120Q${x-9} 112 ${x-8} ${98+Math.abs(x-110)*-.06}Z" fill="${wash}" stroke="${ink}" stroke-width="1.6"/><circle cx="${x}" cy="106" r="2.6" fill="${ink}"/>`)}
    ${row(9,70,10,x=>`<path d="M${x-5} 276V258Q${x} 242 ${x+5} 258V276" fill="${wash}" stroke="${ink}" stroke-width="1.6"/><path d="M${x} 270V256" stroke="${ink}" stroke-width="2"/>`)}
    ${leaf(50,172,-50)}${leaf(64,164,20,.9)}${leaf(88,178,60,.9)}${leaf(96,192,-70)}${leaf(126,196,-95)}${leaf(134,184,40,.9)}${leaf(164,172,-60)}${leaf(176,178,70,.8)}${leaf(122,216,10,.9)}${leaf(40,178,90)}
    ${flower(110,172,1.25)}${flower(56,196,.9)}${flower(164,198,.9)}`
}
function drawing({body,skin,sunk,dull},{clay,heat}){
  const shape=sunk?SUNK:SHAPE,fill=skin==='blue'?body:SKIN[skin]||body,thin=clay==='kaolin'&&heat==='1300'
  let on=''
  if(skin==='lead')on='<g opacity=".92"><path fill="#4f7f45" d="M20 96H200V120Q188 168 176 118Q166 190 152 126Q140 214 128 130Q114 176 102 124Q88 220 74 126Q62 172 50 118Q36 160 20 116Z"/><path fill="#b9702a" d="M60 10H160V60Q150 92 140 62Q130 112 118 64Q106 96 94 62Q84 104 74 60Q66 76 60 56Z"/></g>'
  if(skin==='black')on='<g stroke="#8a5a2b" stroke-width="1.3" opacity=".8">'+Array.from({length:38},(_,i)=>`<path d="M${30+i*4.3} ${96+i*7%19}V${150+i*23%70}"/>`).join('')+'</g>'
  if(skin==='copper')on='<path fill="#e6d8cc" opacity=".75" d="M70 10H150V27Q110 33 70 27Z"/><path fill="#5d0f18" opacity=".55" d="M30 200Q110 232 190 200V280H30Z"/>'
  if(skin==='dust'||skin==='burnt')on='<g fill="'+(skin==='dust'?body:'#6b5138')+'" opacity=".6">'+Array.from({length:26},(_,i)=>`<ellipse cx="${36+i*47%150}" cy="${30+i*67%240}" rx="${4+i%4*3}" ry="${3+i%3*3}"/>`).join('')+'</g>'
  if(skin==='green'&&!dull)on='<g fill="none" stroke="#6f8f78" stroke-width=".7" opacity=".7"><path d="M50 110L78 132L70 170L104 190L96 236M78 132L122 120L150 150L188 142M122 120L112 84L128 60M104 190L150 184L176 206M150 184L150 150M70 170L34 176M96 236L140 248"/></g>'
  if(skin==='blue'||skin==='murky'){
    on=painting(skin==='blue'?'#27489a':'#4a5570',skin==='blue'?'#8ea6d6':'#6d7686')
  }
  return `<svg viewBox="0 0 220 300" aria-hidden="true"><defs><clipPath id="klIn"><path d="${shape}"/></clipPath><linearGradient id="klSide"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient><radialGradient id="klThin"><stop offset="0" stop-color="#ffe9c0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9c0" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="110" cy="279" rx="${sunk?104:62}" ry="9" fill="#0007"/><path d="${shape}" fill="${fill}"/><g clip-path="url(#klIn)">${on}${skin&&!sunk?`<path d="M70 268H150V282H70Z" fill="${body}"/>`:''}${thin&&(!skin||skin==='blue')?'<ellipse cx="118" cy="170" rx="60" ry="76" fill="url(#klThin)" opacity=".6"/>':''}<path d="M0 0H220V300H0Z" fill="url(#klSide)"/>${skin&&!dull&&!sunk?'<path d="M70 128Q56 150 60 184" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".55"/><path d="M95 34Q92 52 94 64" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>':''}</g></svg>`
}
export function kiln(pieces,visit){
  const show=make('div','klShow'),said=make('div','klSaid');said.setAttribute('aria-live','polite')
  const groups=[['clay',t('Clay','Ton'),CLAY],['glaze',t('Glaze','Glasur'),GLAZE],['heat',t('Heat','Hitze'),HEAT],['air',t('Air in the kiln','Luft im Ofen'),AIR]].map(([key,title,options])=>{
    const row=make('div','klRow',Object.entries(options).map(([id,name])=>Object.assign(button('',()=>{choice[key]=id;draw(true)},typeof name==='string'?name:of(name)),{value:id})))
    const group=make('div','klGroup',make('h3','',title),row)
    row.setAttribute('role','group');row.setAttribute('aria-label',title)
    return {key,row,group}
  })
  function draw(fired){
    for(const {key,row} of groups)for(const el of row.children)el.setAttribute('aria-pressed',String(el.value===choice[key]))
    const out=fire(choice)
    show.innerHTML=drawing(out,choice)
    if(fired)show.firstChild.classList.add('klHot')
    said.replaceChildren(make('h3','',of(out.name)),...out.say.map(words=>make('p','',of(words))))
    if(out.piece)said.append(button('cmLink',()=>visit(out.piece),t('Made in this way: ','So entstand: ')+of(pieces.get(out.piece).name)))
  }
  draw()
  return make('div','kiln',make('div','klOven',show),make('div','klCard',...groups.map(g=>g.group),said))
}
