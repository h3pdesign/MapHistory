import {createElement,Rotate3d} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {fullScreenButton,leaveFullScreen} from '../fullScreen.js'
import {growInto} from '../grow.js'
import './writing.css'

// The scriptorium as a model that opens when it comes into view, with a button for each step of a book.
const steps=[
  ['skin',['Skin','Haut'],['A calf or sheep skin lies in lime until the hair comes off. Then it is stretched on a frame, scraped with a round knife, wetted, tightened and scraped again. A large Bible took the skins of hundreds of animals.','Eine Kalbs- oder Schafshaut liegt in Kalk, bis sich die Haare lösen. Dann wird sie auf einen Rahmen gespannt, mit einem runden Messer geschabt, befeuchtet, nachgespannt und wieder geschabt. Eine große Bibel brauchte die Häute von Hunderten Tieren.']],
  ['lines',['Lines','Linien'],['Sheets are cut and folded, usually four together. An awl pricks holes down the margins, and a ruler and a blunt point join them to lines. The holes can still be found in many books.','Die Bögen werden geschnitten und gefaltet, meist vier zusammen. Eine Ahle sticht Löcher in den Rand, Lineal und stumpfer Griffel verbinden sie zu Linien. In vielen Büchern findet man die Löcher noch.']],
  ['write',['Writing','Schreiben'],['The scribe has a goose quill in one hand and a knife in the other, to hold the sheet down, to scrape out mistakes and to sharpen the pen. The ink comes from oak galls and iron. The book to be copied stands beside him.','Der Schreiber hält in einer Hand den Gänsekiel und in der anderen ein Messer, um das Blatt festzuhalten, Fehler auszuschaben und die Feder zu schärfen. Die Tinte kommt aus Galläpfeln und Eisen. Daneben steht das Buch, das er abschreibt.']],
  ['paint',['Painting','Malen'],['Gold comes first, as thin leaf on a ground of chalk and glue, and is rubbed with a tooth until it shines. Then the colours, from shells: red lead, green copper, and for the finest books ultramarine from Afghanistan.','Zuerst kommt das Gold, als dünnes Blatt auf einen Grund aus Kreide und Leim, und wird mit einem Zahn poliert, bis es glänzt. Dann die Farben, aus Muschelschalen: rotes Blei, grünes Kupfer und für die feinsten Bücher Ultramarin aus Afghanistan.']],
  ['bind',['Binding','Binden'],['The gatherings are sewn to cords on a frame. The cords go through boards of oak, leather covers the boards, and clasps keep the parchment from curling. Finished books lie flat in a cupboard.','Die Lagen werden auf einem Rahmen an Schnüre geheftet. Die Schnüre laufen durch Bretter aus Eiche, Leder deckt die Bretter, und Schließen halten das Pergament flach. Fertige Bücher liegen im Schrank.']]
]
export function scriptorium(){
  const host=make('div','wrRoom',Object.assign(new Image(1280,640),{src:'./writing/scriptorium.webp',alt:t('Model of a scriptorium','Modell eines Skriptoriums'),loading:'lazy',decoding:'async'})),hint=make('p','wrTurn',createElement(Rotate3d),t('Drag to turn, scroll or pinch to come closer.','Ziehen zum Drehen, scrollen oder zwei Finger zum Heranholen.'))
  const words=make('p','wrWords'),row=make('div','wrSteps'),whole=['all',['The whole room','Der ganze Raum'],['Five steps of a book stand side by side here, from the skin on the left to the finished volume on the right. In a real monastery they took months and were spread over several rooms and workshops. Nobody was allowed a candle near the books, so writing stopped at dusk.','Fünf Schritte eines Buches stehen hier nebeneinander, von der Haut links bis zum fertigen Band rechts. In einem wirklichen Kloster dauerten sie Monate und verteilten sich auf mehrere Räume und Werkstätten. Niemand durfte mit einer Kerze in die Nähe der Bücher, darum endete das Schreiben mit der Dämmerung.']]
  words.setAttribute('aria-live','polite');hint.hidden=true
  let at='all',go=()=>{}
  const all=[whole,...steps],buttons=all.map(([id,name],i)=>{const b=button('',()=>{at=id;draw();go(true)},i?make('i','',String(i)):'',of(name));row.append(b);return b})
  function draw(){all.forEach(([id,,text],i)=>{buttons[i].setAttribute('aria-pressed',id===at);if(id===at)words.textContent=of(text)})}
  draw()
  const el=make('div','wrHouse',host,make('div','wrBeside',row,words,hint))
  let stage,asked=false,gone=false
  const near=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting||asked)return
    asked=true;near.disconnect()
    Promise.all([import('../planeStage.js'),import('./scriptorium.js'),growInto(host,'cover')]).then(([{planeStage},{default:build,middle}])=>{
      if(gone||!host.isConnected)return
      const model=build()
      stage=planeStage(host,model,{title:of(['Scriptorium','Skriptorium']),sub:of(['a monastery about 1150','ein Kloster um 1150']),label:t('Model of a scriptorium. Turn it with the arrow keys, plus and minus bring it closer, Shift and the arrow keys move it.','Modell eines Skriptoriums. Mit den Pfeiltasten drehen, mit Plus und Minus heranholen, mit Umschalt und Pfeiltasten verschieben.')})
      stage.settle()
      const {controls,camera,request}=stage.inspection,scale=model.group.scale.x
      let run=0
      go=smooth=>{
        cancelAnimationFrame(run)
        const from=[camera.position.clone(),controls.target.clone()]
        stage.view(...model.look)
        const to=[camera.position.clone(),controls.target.clone()]
        if(at!=='all'){
          const x=middle[at]*scale+model.group.position.x,narrow=camera.aspect<1.2?1.45:1
          to[1].set(x,1.05*scale+model.group.position.y,-.3*scale);to[0].set(x+(x>0?-1.7:1.7)*scale*narrow,2.7*scale*narrow,5.6*scale*narrow)
        }
        const calm=!smooth||matchMedia('(prefers-reduced-motion:reduce)').matches,start=performance.now()
        const step=now=>{
          const f=calm?1:Math.min(1,(now-start)/900),e=f*f*(3-2*f)
          camera.position.lerpVectors(from[0],to[0],e);controls.target.lerpVectors(from[1],to[1],e);controls.update();request()
          if(f<1&&!gone)run=requestAnimationFrame(step)
        }
        step(calm?start:start+1)
      }
      go(false)
      host.append(fullScreenButton(host));host.classList.add('ready');hint.hidden=false
    }).catch(error=>console.warn('The picture stays, the model cannot be shown.',error))
  },{rootMargin:'200px'})
  near.observe(host)
  // The hall is thrown away when an exhibit opens or the language changes: the model goes with it.
  const watch=new MutationObserver(()=>{if(el.isConnected){born=true;return}if(!born)return;gone=true;near.disconnect();watch.disconnect();leaveFullScreen();stage?.dispose();stage=null})
  let born=false
  watch.observe(document.body,{childList:true,subtree:true})
  return el
}
