import {jena} from './jenaModels.js'
import {saxonHouse} from './saxonHouses.js'

// Jena from the years of Goethe and Schiller to today, in the valley of the Saale between the Landgrafen, the Jenzig and the Kernberge. See
// src/rome3d.js, src/paris3d.js and src/dresden3d.js for what each entry means. The outlines and years come from data/plans/jena.txt, houses and
// trees from data/plans/jena-town.txt.
export const jena3d={
  id:'jena',name:['Jena','Jena'],span:[1775,2026],usual:1800,shapes:jena,town:true,timed:true,fields:true,labels:'light',pack:[1530,2,8,8],
  ground:{file:'plans/jena.dem',west:11.545,south:50.905,east:11.630,north:50.955,nx:426,ny:397,far:{cells:48,reach:130}},
  river:139.6,water:'Saale',waterName:['Saale','Saale'],waterAt:[11.5934,50.9270],beyond:'plans/jena-river',heart:[11.5872,50.9286],country:'#9aa565',haze:'#d3dacd',fog:[6000,28000],
  bridges:'^(Camsdorf Bridge|Paradise Bridge)$',gates:/^-$/,groves:/^-$/,houses:()=>({kind:'northern'}),house:saxonHouse,clear:[],
  hour:16,windows:.42,lamps:year=>year<1862?.4:year<1902?.75:1,
  known:[
    ['#2f7d6b','stands today, and on a plan of 1836 or 1914','steht heute und auf einem Plan von 1836 oder 1914'],
    ['#3f74b5','stands today, year estimated','steht heute, Baujahr geschätzt'],
    ['#d79a2b','gone, its ground on an old plan, its division into houses derived','verschwunden, Grund auf einem alten Plan, Teilung in Häuser abgeleitet']
  ],
  moved:['Jena Palace|1471','University Church|1594','Zeiss Building 15|1916','Zeiss Building 36|1935','Zeiss Building 59|1965','Weigel’s house|1667','University library|1858','Hanfried monument|1858','Napoleon’s Stone|1806','Landgrafen|1909'],
  walls:{default:[7,null,'limestone',0]},roofed:['house'],
  common:Object.fromEntries([...'aknoxbstmfpj'].map(k=>[k,['none',0]])),
  sights:[
    [['Old town from the south','Altstadt von Süden'],11.5872,50.9286,520,180,,1.05]
  ],
  periods:[[1800,['Goethe and Schiller’s Jena','Jena zur Zeit Goethes und Schillers']]],
  models:{},
  about:['',''],sources:[]
}
