// How each instrument of the museum of music sounds and which notes it has. 60 is the middle c, one step is a semitone, parts of a step are smaller intervals.
//   notes     all that it plays, low to high. chromatic ones are shown like the keys of a piano, others side by side
//   voice     the sound, see sound.js, or a function that gives the sound of a note
//   strings   open strings of an instrument with a neck, where the place of the finger makes the note. frets: how many, free: no frets
//   choices   ways to play it: {name, voice?, drone?, pedal?, drive?}
//   drone     notes that go on below the tune
//   names     names of the notes where c, d, e would mislead
//   shared    the c on which the shared tune begins, where the instrument has its notes
const run=(from,to)=>Array.from({length:to-from+1},(_,i)=>from+i)
/** The natural tones of a tube without holes: whole multiples of its lowest tone. */
export const natural=(base,from,to)=>run(from,to).map(n=>base+12*Math.log2(n))
const wood=Object.assign([[120,.5,.5],[240,.8,.5],[480,.6,.6],[1000,.4,.8]],{base:.4})
const gut={kind:'string',pick:.24,tilt:1.35,decay:1.9,damp:.24,dull:3200,many:22,body:wood,taps:[[500,600,.1,.03]]}
const lutes={...gut,pick:.17,tilt:1.1,decay:2.4,damp:.17,dull:4200,many:26,course:[[0,1,0],[3,.7,0]]}
const fiddle=Object.assign([[280,.9,.3],[460,1,.3],[720,.5,.3],[1100,.6,.35],[2600,1.25,.55],[4200,.4,.4]],{base:.16})
const wire={kind:'string',pick:.12,tilt:.72,decay:3.6,damp:.05,dull:9500,many:44,stiff:3e-5,body:Object.assign([[220,.4,.7],[900,.5,.9],[2600,.5,.8]],{base:.5}),taps:[[2900,1800,.12,.018]]}
// Pipes of a church organ as ranks: [how much higher, how loud, how far from true in cents, its overtones]
const principal=[1,.52,.3,.17,.1,.06,.04,.02],flute=[1,.1,.14,.02,.02],reed=Array.from({length:24},(_,i)=>1/(i+1)**.72)
const brassy=(bright,edge)=>(n,g)=>Math.exp(-(Math.max(0,g-bright)/edge))/n**.25*(g<bright?.55+.45*g/bright:1)
const bell={kind:'modal',decay:2.6,slope:.45,modes:[[1,1,1,.7],[2.01,.34,.5],[2.62,.3,.34,1.3],[3.9,.18,.24],[5.3,.1,.16],[7.1,.05,.1]],tap:[2600,2600,.1,.02]}
const slendro=[59.6,62,64.4,66.8,69.2,71.6,74]

export const voices={
  boneflute:{notes:[77,79,81,84,86,89],voice:{kind:'tone',harmonics:[1,.16,.05,.015],breath:.34,attack:.06,release:.09,shake:[4.6,9,.35],loud:.7}},
  bulllyre:{notes:[55,57,59,60,62,64,65,67,69,71,72].map(n=>n-12),voice:{...gut,pick:.3,decay:2.5,buzz:.05},shared:48},
  lur:{notes:natural(39,2,10),voice:{kind:'tone',harmonics:brassy(760,420),breath:.05,attack:.09,release:.13,swell:true,shake:[4.5,5,.6],loud:.62}},
  bells:{notes:run(55,79),voice:bell,shared:60},
  kithara:{notes:[52,54,55,57,59,61,62,64],voice:{...gut,pick:.13,tilt:1.05,decay:2.1}},
  hydraulis:{notes:[60,62,64,65,67,69,71,72,74,76,77,79,81],voice:{kind:'tone',harmonics:principal,ranks:[[1,1,0],[2,.45,3]],breath:.06,attack:.03,release:.06,loud:.5},shared:60},
  oud:{strings:[36,41,45,50,55,60],free:true,reach:17,notes:[43,45,46.5,48,50,51.5,53,55,57,58.5,60,62,63.5,65,67],names:{46.5:['B½♭','H½♭'],51.5:['E½♭','E½♭'],58.5:['B½♭','H½♭'],63.5:['E½♭','E½♭']},voice:{...lutes,pick:.14,decay:1.7,dull:3600}},
  sitar:{strings:[41,48,53],frets:21,notes:[47,48,50,52,53,54,55,57,59,60,62,64,66,67],shared:48,voice:{kind:'string',pick:.08,tilt:.95,decay:4.2,damp:.07,dull:7000,many:34,buzz:.075,body:wood,taps:[[1800,1500,.1,.02]]},
    choices:[{name:['With drone','Mit Bordun'],drone:{notes:[43,48,48,36],every:.95}},{name:['Alone','Allein']}]},
  qin:{strings:[36,38,41,43,45,48,50],free:true,reach:24,notes:[36,38,41,43,45,48,50,53,55,57,60,62],voice:{...gut,pick:.1,tilt:1.25,decay:4.6,damp:.13,dull:3600,many:28}},
  mbira:{notes:[43,45,47,48,50,52,53,55,57,59,60,62,64,65,67,69,71,72,74,76,77,79],shared:60,voice:{kind:'modal',decay:1.5,slope:.45,modes:[[1,1,1],[5.42,.17,.2],[9.1,.05,.1]],tap:[3200,2600,.14,.11]}},
  gamelan:{notes:[38,50,...slendro],names:{38:['Gong','Gong'],50:['Kempul','Kempul'],59.6:['6̣','6̣'],62:['1','1'],64.4:['2','2'],66.8:['3','3'],69.2:['5','5'],71.6:['6','6'],74:['1̇','1̇']},
    voice:n=>n<55?{kind:'modal',decay:n<45?7.5:3.4,slope:0,most:7,rise:.012,modes:[[1,1,1,n<45?1.6:2.2],[2,.32,.7,.9],[2.71,.1,.3],[3.4,.08,.24]]}:{kind:'modal',decay:3.4,slope:.3,modes:[[1,1,1,.9],[2.76,.36,.35],[5.4,.16,.18],[8.9,.06,.09]],tap:[3000,2400,.13,.016]}},
  siku:{notes:[64,66,67,69,71,72,74,76,78,79,81,83,84],shared:67,voice:{kind:'tone',harmonics:[1,.05,.28,.03,.08],breath:.62,attack:.035,release:.08,loud:.66}},
  hurdygurdy:{notes:run(60,81),shared:62,voice:{kind:'tone',harmonics:(n,g)=>1/n**.62,body:fiddle,attack:.03,release:.05,loud:.42,scrape:.07},
    choices:[{name:['With drones','Mit Bordun'],drone:{notes:[38,45]}},{name:['Melody only','Nur Melodie']}]},
  lute:{strings:[43,48,53,57,62,67],frets:9,notes:run(43,76),shared:60,voice:lutes},
  violin:{strings:[55,62,69,76],free:true,reach:19,notes:run(55,93),shared:67,voice:{kind:'tone',harmonics:n=>1/n,body:fiddle,attack:.07,release:.12,shake:[5.6,16,.28],loud:.5,scrape:.05}},
  harpsichord:{notes:run(29,84),shared:60,voice:wire,choices:[{name:['One set of strings','Ein Saitenchor']},{name:['With the octave strings','Mit den Oktavsaiten'],voice:{...wire,course:[[0,1,0],[2,.75,0],[-1,.62,1]]}},{name:['Lute stop','Lautenzug'],voice:{...wire,pick:.06,decay:.7,damp:.3,dull:3500,tilt:.6}}]},
  organ:{notes:run(36,84),shared:60,voice:{kind:'tone',harmonics:principal,ranks:[[1,1,0],[2,.72,1],[3,.34,-1],[4,.46,2],[6,.26,-2],[8,.24,1],[12,.13,2]],attack:.02,release:.07,loud:.4},
    choices:[{name:['Full organ','Volles Werk']},{name:['One principal','Ein Prinzipal'],voice:{kind:'tone',harmonics:principal,ranks:[[1,1,0]],attack:.03,release:.08,loud:.46,breath:.02}},{name:['Flutes','Flöten'],voice:{kind:'tone',harmonics:flute,ranks:[[1,1,0],[2,.35,2]],attack:.05,release:.1,loud:.55,breath:.06}},{name:['Trumpet pipes','Trompeten'],voice:{kind:'tone',harmonics:reed,ranks:[[1,1,0,reed],[1,.5,2,principal],[2,.3,1,principal]],attack:.015,release:.06,loud:.34}}]},
  trumpet:{notes:natural(36,3,16),shared:72.0,voice:{kind:'tone',harmonics:brassy(1500,900),attack:.035,release:.07,swell:true,shake:[5.2,5,.5],loud:.46}},
  fortepiano:{notes:run(29,89),shared:60,voice:{kind:'string',pick:.11,tilt:1.02,decay:3.1,slope:.75,damp:.1,dull:5200,many:32,stiff:1.2e-4,course:[[0,1,0],[1.4,.85,0]],body:Object.assign([[180,.5,.7],[700,.4,.9]],{base:.55}),taps:[[1500,1300,.16,.03],[260,200,.2,.05]],release:.07},choices:[{name:['Dampers fall','Dämpfer fallen']},{name:['Knee lever raised','Kniehebel gehoben'],pedal:true}]},
  armonica:{notes:run(55,91),shared:72,voice:{kind:'tone',harmonics:[1,.05,.02],ranks:[[1,1,0],[1,.42,3]],attack:.2,release:.55,scrape:.018,loud:.62}},
  timpani:{notes:[43,48,50,53],voice:{kind:'modal',decay:2.1,slope:.5,rise:.002,modes:[[1,1,1],[1.5,.72,.8],[1.98,.5,.6],[2.44,.3,.45],[2.94,.16,.3],[.85,.34,.16]],tap:[130,160,1.1,.09]}},
  saxophone:{notes:run(49,80),shared:60,voice:{kind:'tone',harmonics:(n,g)=>(n%2?1:.82)/n**.7,body:Object.assign([[520,.9,.6],[1300,.9,.45],[2900,.35,.45]],{base:.2}),breath:.1,attack:.05,release:.08,swell:true,shake:[5.2,13,.35],loud:.5}},
  grand:{notes:run(21,108),shared:60,voice:{kind:'string',pick:.125,tilt:1.05,decay:8,slope:.72,longest:16,most:6,damp:.065,dull:8200,many:40,stiff:1.6e-4,course:[[0,1,0],[.9,.8,0],[-.7,.7,0]],body:Object.assign([[120,.5,.8],[500,.35,1]],{base:.6}),taps:[[900,900,.14,.03],[180,160,.24,.06]],release:.09},choices:[{name:['Dampers fall','Dämpfer fallen']},{name:['Pedal held down','Pedal gehalten'],pedal:true}]},
  theremin:{notes:run(55,84),shared:60,glide:true,voice:{kind:'tone',harmonics:[1,.3,.13,.06,.03,.014],attack:.12,release:.18,shake:[5.6,26,.2],loud:.5}},
  guitar:{strings:[40,45,50,55,59,64],frets:21,notes:run(40,85),shared:60,voice:{kind:'string',pick:.18,tilt:.95,decay:6,slope:.35,damp:.06,dull:5200,many:30,stiff:4e-5,taps:[[2200,1600,.07,.012]],release:.06},
    choices:[{name:['Clean','Klar']},{name:['Overdriven','Übersteuert'],drive:9}]},
  minimoog:{notes:run(41,84),shared:60,voice:{kind:'synth',loud:.42},knobs:true,
    choices:[{name:['Lead','Solostimme'],set:{wave:'sawtooth',cut:2600,peak:5,fall:.5}},{name:['Deep bass','Tiefer Bass'],set:{wave:'sawtooth',cut:620,peak:9,fall:.28,down:12}},{name:['Hollow','Hohl'],set:{wave:'square',cut:1700,peak:3,fall:.8}}]},
  tr808:{notes:['bass','snare','clap','closed','open','cowbell','tom','rim'],voice:{kind:'drum'}}
}
/** The sound of a note, with the way of playing that is chosen. */
export const voiceOf=(id,note,choice=0)=>{const {voice,choices}=voices[id],own=choices?.[choice]?.voice||voice;return typeof own==='function'?own(note):own}
/** Whether all notes from the lowest to the highest are there, so that they can be shown like the keys of a piano. */
export const chromatic=id=>{const {notes}=voices[id];return notes.length>12&&notes.every((n,i)=>!i||n===notes[i-1]+1)}
const english=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],german=['C','Cis','D','Es','E','F','Fis','G','As','A','B','H']
/** What a note is called, in English and German. */
export const nameOf=(id,note)=>voices[id].names?.[note]||[english,german].map(names=>names[((Math.round(note)%12)+12)%12])
/** The shared tune is played where all its notes are there, a few cents aside. */
export const sharedOn=Object.keys(voices).filter(id=>voices[id].shared)
/** The note of the instrument that is nearest to another. */
export const nearest=(id,note)=>voices[id].notes.reduce((a,b)=>Math.abs(b-note)<Math.abs(a-note)?b:a)
