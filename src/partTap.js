import {marksIn,partPicker} from './partPick.js'

/** Calls tapped(x,y,reach) after a tap on canvas, not after a turn of the model: one finger, short and in one place. */
export function onTap(canvas,tapped){
  let down=null
  canvas.addEventListener('pointerdown',e=>{down=!down&&e.isPrimary&&e.button===0?{x:e.offsetX,y:e.offsetY,at:e.timeStamp}:null})
  canvas.addEventListener('pointercancel',()=>{down=null})
  canvas.addEventListener('pointerup',e=>{
    const from=down,mouse=e.pointerType==='mouse';down=null
    if(from&&e.isPrimary&&e.timeStamp-from.at<700&&Math.hypot(e.offsetX-from.x,e.offsetY-from.y)<(mouse?4:9))tapped(e.offsetX,e.offsetY,mouse?6:14)
  })
}
/**
 * The parts of the one model on a stage, for src/shipStage.js and src/planeStage.js. model and stand are lists of what stands in the scene, stand hides what lies behind it.
 * Nothing is built before open(). body is the name of what has no mark of its own, see bodyOf of src/partWords.js.
 */
export function partTap({renderer,camera,canvas,model,stand,request=()=>{}}){
  let picker=null,set=null,body
  const parts=()=>set??=(picker??=partPicker(renderer)).partsOf(model,0,body)
  // The stages clear the picture before each drawing, which would take the model away here.
  const over=run=>{renderer.autoClear=false;const out=run();renderer.autoClear=true;return out}
  return {
    /** After parts were added or taken away. Whoever sets changed(marks) hears of it. */
    renew(){set?.dispose();set=null;if(body)this.changed?.(marksIn(model,body))},
    /** tapped({slot,mark}) is called after a tap on a part, or with null beside the model. Gives back the marks of all parts. */
    open(name,tapped){
      body=name
      onTap(canvas,(x,y,reach)=>{
        const w=canvas.clientWidth,h=canvas.clientHeight
        parts()
        tapped(over(()=>picker.pick({x,y,w,h,reach,sets:[set],ground:stand,camera,each:render=>render(0,camera)})))
      })
      return marksIn(model,body)
    },
    /** Lights up parts: strength(mark) from 0 to 1. Without it all go dark. */
    light(strength){if(strength||set)parts().light(strength||(()=>0));request()},
    /** Turrets that are trained, as in add() of src/steelShip.js. */
    train(aim,trained){set?.train(aim,trained)},
    /** Draws the glow over the finished picture. */
    draw(){if(set?.on)over(()=>{for(const kind of ['hidden','near']){set.use(kind);renderer.render(set.scene,camera)}})},
    dispose(){set?.dispose();picker?.dispose()}
  }
}
