import * as battle from '../waterlooData.js'
import {demCredit} from '../export.js'

// Waterloo keeps its own plan, terrain registration, campaign figures and sources.
export default {
  ...battle,id:'waterloo',title:'Battle of Waterloo',campaign:true,music:true,gain:4,
  commands:['Wellington','Napoleon','Blücher'],
  samples:[['Infantry','PIC'],['Cavalry','UB'],['Artillery','GB'],['Square','FG']],
  labelOffsets:[18,15,-14,18,18,-16],
  plan:{image:'./waterloo.jpg',alt:'Plan of the battle field of Waterloo, 1908',height:702,ratio:5172/3024,scan:5172},
  sources:`
      <p>Commanders identify initial commands or the indicated operation. Picton and Ponsonby died in battle. Arrows follow interpolated moves. Engagements indicate participation in a sector.</p>
      <p><a target="_blank" rel="noopener" href="https://en.wikipedia.org/wiki/Waterloo_campaign_order_of_battle">Campaign order of battle</a> gives paper strengths and campaign losses, including earlier fighting. Allied losses cover 16–19 June. Young Guard losses include prisoners. <a target="_blank" rel="noopener" href="https://recursos.march.es/culturales/documentos/conferencias/4_54644.pdf?v=459375812#page=99">Prussian losses</a> cover Waterloo only. Parent units overlap. Never add the markers. A dash means unavailable.</p>
      <p>Morning and pursuit follow the <a target="_blank" rel="noopener" href="https://erenow.org/ww/waterloo-battlefield-guide/15.php">battlefield chronology</a> and <a target="_blank" rel="noopener" href="https://www.encyclopaedia.com/wp-content/uploads/2025/09/95-40.pdf#page=198">Creasy’s account</a>. Music · <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:British_Grenadiers.ogg">The British Grenadiers</a>, US Army Strings, 2007. A modern performance of a traditional march, public domain in the US.</p>
      <p>Selected formations, schematic movements and compressed time. Dashed trails show recent movement. Symbols do not show troop strength. The printed positions on the <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Plan_of_the_Battle_Field_of_Waterloo.jpg">1908 plan</a> remain fixed. Select Original map to inspect them.</p>
      <p>Crossed swords show areas of fighting. Dashed gold lines indicate approximate directions of artillery fire. These are interpretive cues, not recorded shots.</p>
      <p>3D uses modern <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus GLO-30</a> elevations, including later changes to the battlefield. Five landmarks give an approximate fit (39 m RMS). Drag to orbit, right-drag to pan, scroll to zoom, Shift + scroll to rotate.</p>
      <p>DEM ${demCredit}</p>
      <p>Symbols adapted from <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:PLAN_DU_CHAMP_DE_BATAILLE_DE_WATERLOO_(W.B._CRAAN,_1816).jpg">Craan’s 1816 key</a>, with a diagonal for cavalry and a hollow square for defensive formations. Army colours follow the 1908 plate.</p>
      <p>Timing varies between accounts. See <a target="_blank" rel="noopener" href="https://library.brown.edu/cds/askb/waterloo/battle.html">Brown University</a> and the <a target="_blank" rel="noopener" href="https://www.nam.ac.uk/explore/battle-waterloo">National Army Museum</a>.</p>`
}
