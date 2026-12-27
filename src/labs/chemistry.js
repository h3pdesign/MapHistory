import {ink,lightColour,line,num,say} from './bench.js'

// Year of discovery of each element, by number; 0 known since antiquity. After the Royal Society of Chemistry; sources differ by some years.
const signs='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ')
const years=[1766,1895,1817,1797,1808,0,1772,1774,1886,1898,1807,1755,1825,1824,1669,0,1774,1894,1807,1808,1879,1791,1801,1798,1774,0,1739,1751,0,1746,1875,1886,1250,1817,1826,1898,1861,1790,1794,1789,1801,1781,1937,1844,1803,1803,0,1817,1863,0,0,1783,1811,1898,1860,1808,1839,1803,1885,1885,1945,1879,1901,1880,1843,1886,1878,1843,1879,1878,1907,1923,1802,1783,1925,1803,1803,1748,0,0,1861,0,1500,1898,1940,1900,1939,1898,1899,1829,1913,1789,1940,1940,1944,1944,1949,1950,1952,1952,1955,1963,1965,1964,1967,1974,1981,1984,1982,1994,1994,1996,2004,1998,2003,2000,2009,2006]
export const elements=signs.map((sign,i)=>({sign,year:years[i],number:i+1}))
/** Column 1 to 18 and row 1 to 9 of an element; the last two rows hold the lanthanides and actinides. */
export function cell(n){
  if(n===1)return [1,1]
  if(n===2)return [18,1]
  if(n<=18){const i=(n-3)%8;return [i<2?i+1:i+11,n<=10?2:3]}
  if(n<=54){const i=(n-19)%18;return [i+1,n<=36?4:5]}
  const i=(n-55)%32,row=n<=86?6:7
  return i<2?[i+1,row]:i<17?[i+2,row+2]:[i-13,row]
}
// What Mendeleev foretold in 1871, and what was found: mass, density.
const foretold={21:['Eka-boron','Eka-Bor',1871,1879,44,45,'',''],31:['Eka-aluminium','Eka-Aluminium',1871,1875,68,69.7,6,5.9],32:['Eka-silicon','Eka-Silicium',1871,1886,72,72.6,5.5,5.3]}
/** Mendeleev: the elements in the order of their discovery. */
export function table(b){
  let year=1869,pick=32
  const known=e=>e.year<=year,era=y=>y===0?'#d9b25f':y<1700?'#c98b4e':y<1800?'#7fdc8a':y<1870?'#5cc8ff':y<1940?'#b7a6ff':'#f58fc0'
  const size=(w,h)=>{const s=Math.min((w-12)/18,(h-10)/9.4);return [s,(w-18*s)/2,(h-9.4*s)/2]}
  const redraw=b.sheet((c,w,h)=>{
    const [s,left,top]=size(w,h)
    c.textAlign='center';c.textBaseline='middle'
    for(const e of elements){
      const [col,row]=cell(e.number),x=left+(col-1)*s,y=top+(row-1)*s+(row>7?s*.4:0),on=known(e),gap=!on&&year>=1871&&foretold[e.number]
      c.fillStyle=on?era(e.year):gap?'#ffd16633':'#1a282d';c.beginPath();c.roundRect(x+1,y+1,s-2,s-2,Math.min(5,s*.15));c.fill()
      if(e.number===pick||gap){c.strokeStyle=e.number===pick?'#fff':ink.sun;c.lineWidth=e.number===pick?2:1.4;if(gap)c.setLineDash([3,3]);c.stroke();c.setLineDash([])}
      c.fillStyle=on?'#0e191d':gap?ink.sun:'#51656b';c.font=`600 ${Math.max(9,s*.4)}px Inter Variable,sans-serif`
      c.fillText(gap?'?':e.sign,x+s/2,y+s/2+1)
    }
  })
  const many=b.reading(say('Known elements','Bekannte Elemente')),own=b.reading(say('Chosen','Gewählt'))
  const show=()=>{
    const e=elements[pick-1],hint=foretold[pick]
    many(`${elements.filter(known).length} / 118`)
    own(`${e.number} ${e.sign}, ${e.year===0?say('known since antiquity','seit der Antike bekannt'):e.year<1600?say('Middle Ages','Mittelalter'):e.year}`)
    b.tell(hint&&year>=1871?`${say(...hint)}: ${say(`Mendeleev foretold an atomic mass of ${hint[4]}`,`Mendelejew sagte die Atommasse ${hint[4]} voraus`)}${hint[6]?say(` and a density of ${hint[6]}`,` und die Dichte ${num(hint[6],hint[6]%1?1:0)}`):''}. ${say(`Found in ${hint[3]}: ${num(hint[5],1)}`,`Gefunden ${hint[3]}: ${num(hint[5],1)}`)}${hint[7]?say(` and ${num(hint[7],1)}`,` und ${num(hint[7],1)}`):''}.`
      :say('Move the year and watch the table fill. In 1871 Mendeleev left gaps for elements that nobody had seen (the question marks) and foretold what they would be like. Choose one.','Schiebe das Jahr und sieh, wie sich die Tafel füllt. 1871 ließ Mendelejew Lücken für Elemente, die niemand kannte (die Fragezeichen), und sagte ihre Eigenschaften voraus. Wähle eines.'))
    redraw()
  }
  redraw.canvas.style.cursor='pointer'
  redraw.canvas.onclick=e=>{const box=redraw.canvas.getBoundingClientRect(),[s,left,top]=size(box.width,box.height),x=e.clientX-box.left,y=e.clientY-box.top,hit=elements.find(({number})=>{const [col,row]=cell(number),a=left+(col-1)*s,d=top+(row-1)*s+(row>7?s*.4:0);return x>=a&&x<a+s&&y>=d&&y<d+s});if(hit){pick=hit.number;show()}}
  const clock=b.clock(past=>{year=Math.min(2010,year+past*22);slide.value=Math.round(year);show();if(year>=2010)clock.set(false)})
  const slide=b.slider(say('Year','Jahr'),{min:1650,max:2010,value:year,show:v=>String(v)},v=>{year=v;clock.set(false);show()})
  b.slider(say('Element','Element'),{min:1,max:118,value:pick,show:n=>elements[n-1].sign},v=>{pick=v;show()})
  clock.set(false);year=1871;slide.value=year
  show()
}
// Strong lines in nanometres
const lines={
  H:[[656.3,1],[486.1,.7],[434,.45],[410.2,.3]],He:[[667.8,.6],[587.6,1],[501.6,.6],[492.2,.35],[471.3,.3],[447.1,.6]],Na:[[589,1],[589.6,.9],[568.8,.15]],
  Li:[[670.8,1],[610.4,.4]],K:[[766.5,.9],[769.9,.8],[404.4,.3]],Cs:[[455.5,1],[459.3,.8]],Hg:[[579.1,.6],[577,.6],[546.1,1],[435.8,.9],[404.7,.6]],
  Ne:[[703.2,.6],[692.9,.5],[659.9,.5],[650.7,.7],[640.2,1],[638.3,.7],[633.4,.7],[630.5,.4],[626.6,.6],[621.7,.5],[616.4,.5],[614.3,.8],[609.6,.6],[607.4,.6],[603,.4],[594.5,.5],[588.2,.5],[585.2,.9],[540.1,.3]]
}
// Dark lines of the Sun with Fraunhofer's letters. A and B arise in the air of the Earth.
const sun=[[759.4,'A'],[686.7,'B'],[656.3,'C'],[589.6,'D'],[589,''],[527,'E'],[486.1,'F'],[430.8,'G'],[396.8,'H'],[393.4,'K']]
/** Bunsen and Kirchhoff: every element has its own lines. */
export function spectrum(b){
  let pick='H'
  const redraw=b.sheet((c,w,h)=>{
    const left=14,right=w-14,x=nm=>left+(nm-385)/(785-385)*(right-left),band=h*.3
    const strip=(y,draw,name)=>{c.fillStyle='#000';c.fillRect(left,y,right-left,band);draw(y);c.fillStyle=ink.text;c.textAlign='left';c.fillText(name,left,y-8)}
    strip(h*.1,y=>{c.globalCompositeOperation='lighter';for(const [nm,k] of lines[pick]){c.strokeStyle=lightColour(nm);c.globalAlpha=.25*k;c.lineWidth=9;line(c,[x(nm),y+4],[x(nm),y+band-4]);c.globalAlpha=.4+.6*k;c.lineWidth=2.4;line(c,[x(nm),y+1],[x(nm),y+band-1])}c.globalAlpha=1;c.globalCompositeOperation='source-over'},say('Glowing vapour in the flame or tube: ','Leuchtender Dampf in Flamme oder Röhre: ')+pick)
    strip(h*.55,y=>{for(let q=left;q<right;q++){c.fillStyle=lightColour(385+(q-left)/(right-left)*400);c.fillRect(q,y,1.5,band)}for(const [nm] of sun){c.strokeStyle='#000';c.lineWidth=2;line(c,[x(nm),y],[x(nm),y+band])}},say('Sunlight with Fraunhofer’s dark lines','Sonnenlicht mit Fraunhofers dunklen Linien'))
    c.setLineDash([3,4]);c.lineWidth=1;for(const [nm] of lines[pick])if(sun.some(([s])=>Math.abs(s-nm)<.4)){c.strokeStyle='#fff';line(c,[x(nm),h*.1+band],[x(nm),h*.55])}c.setLineDash([])
    c.fillStyle=ink.soft;c.textAlign='center';for(const [nm,name] of sun)if(name&&name!=='H')c.fillText(name==='K'?'K H':name,x(nm)+(name==='K'?3:0),h*.55+band+16)
    c.textAlign='center';for(let nm=400;nm<=750;nm+=50)c.fillText(nm+(nm===750&&w>420?' nm':''),x(nm),h-4)
  })
  const own=b.reading(say('Lines in nanometres','Linien in Nanometern')),same=b.reading(say('Also dark in sunlight','Auch dunkel im Sonnenlicht'))
  const notes={H:['The four lines of hydrogen follow one formula, found by the teacher Balmer in 1885. Bohr explained it in 1913.','Die vier Linien des Wasserstoffs folgen einer Formel, die der Lehrer Balmer 1885 fand. Bohr erklärte sie 1913.'],He:['Its yellow line was seen on the Sun in 1868, 27 years before anyone held helium in a vessel on Earth.','Seine gelbe Linie sah man 1868 an der Sonne, 27 Jahre bevor jemand auf der Erde Helium in einem Gefäß hatte.'],Na:['A grain of salt is enough for the yellow double line. The same line is dark in sunlight: sodium in the Sun swallows it.','Ein Körnchen Salz genügt für die gelbe Doppellinie. Dieselbe Linie ist im Sonnenlicht dunkel: Natrium in der Sonne verschluckt sie.'],Cs:['Bunsen and Kirchhoff found two unknown blue lines in mineral water from Dürkheim in 1860. They named the new element caesium, sky-blue.','Bunsen und Kirchhoff fanden 1860 in Mineralwasser aus Dürkheim zwei unbekannte blaue Linien. Sie nannten das neue Element Caesium, himmelblau.'],Li:['A red flame, and one strong red line.','Eine rote Flamme und eine starke rote Linie.'],K:['Its strong lines lie at the far edge of red, hardly visible.','Seine starken Linien liegen am äußersten Rand des Rots und sind kaum zu sehen.'],Hg:['The lines of mercury lamps. They serve to check measuring devices.','Die Linien der Quecksilberlampen. Mit ihnen prüft man Messgeräte.'],Ne:['Many lines in red and orange make the colour of neon signs.','Viele Linien in Rot und Orange ergeben die Farbe der Leuchtreklamen.']}
  const show=()=>{const all=lines[pick].map(([nm])=>nm).sort((p,q)=>p-q);own(all.slice(0,6).map(v=>num(v,1)).join(' · ')+(all.length>6?' …':''));same(all.filter(nm=>sun.some(([s])=>Math.abs(s-nm)<.4)).map(v=>num(v,1)).join(' · ')||'—');b.tell(say(...notes[pick]));redraw()}
  b.choice(say('Element','Element'),[['H',say('Hydrogen','Wasserstoff')],['He','Helium'],['Na',say('Sodium','Natrium')],['Li','Lithium'],['K',say('Potassium','Kalium')],['Cs',say('Caesium','Caesium')],['Hg',say('Mercury','Quecksilber')],['Ne','Neon']],pick,v=>{pick=v;show()})
  show()
}
