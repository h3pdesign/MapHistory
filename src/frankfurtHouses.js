import {kasselHouse,timbered} from './kasselHouses.js'
import {saxonHouse} from './saxonHouses.js'

// The dwelling houses of Frankfurt between 1750 and 1943, for src/cityView.js, after src/kasselHouses.js and src/saxonHouses.js. Those of the
// Old Town and of Sachsenhausen were of timber too, but most hid it behind plaster or slates, and nearly every roof was of slate.
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),roofs='#5d6166 #6a6d70 #565a60 #73736f #63676a #7a5a4c'.split(' ').map(hex)
export const frankfurtHouse=(m,house,...rest)=>timbered(house)?kasselHouse(m,{...house,roofs,bare:.38,clad:.76},...rest):saxonHouse(m,{...house,slated:.18},...rest)
