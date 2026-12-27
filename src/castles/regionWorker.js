import {layOut,parcels} from './region.js'

onmessage=({data:[name,id,buffers,options]})=>{const laid=layOut(name,id,buffers,options);postMessage(laid,parcels(laid))}
