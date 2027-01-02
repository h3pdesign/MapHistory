import {createElement,Rotate3d} from 'lucide'
import {make,of,t} from '../biology/parts.js'
import {fullScreenButton,leaveFullScreen} from '../fullScreen.js'
import {growInto} from '../grow.js'

// A thing in 3D on its page, for works with model:true. The picture stands until the model is built by build(id) of the museum. Returns the stage and stop(), which frees it.
export function turnable(country,own,picture){
  const host=make('div','cmStage',picture),hint=make('p','cmHint',createElement(Rotate3d),t('Drag to turn, scroll or pinch to come closer.','Ziehen zum Drehen, scrollen oder zwei Finger zum Heranholen.'))
  let stage,gone=false
  hint.hidden=true
  Promise.all([import('../planeStage.js'),Promise.all([country.build(own.id),growInto(host,'contain')])]).then(([{planeStage},[model]])=>{
    if(gone||!host.isConnected)return model.dispose()
    stage=planeStage(host,model,{title:of(own.name),sub:of(own.year),label:t(`Model: ${own.name[0]}. Turn it with the arrow keys, plus and minus bring it closer, Shift and the arrow keys move it.`,`Modell: ${own.name[1]}. Mit den Pfeiltasten drehen, mit Plus und Minus heranholen, mit Umschalt und Pfeiltasten verschieben.`)})
    stage.settle();stage.view(...model.look)
    host.append(fullScreenButton(host));host.classList.add('ready');hint.hidden=false
  }).catch(error=>console.warn('The picture stays, the model cannot be shown.',error))
  return {el:make('div','cmTurn',host,hint),stop(){gone=true;if(stage){leaveFullScreen();stage.dispose();stage=null}}}
}
