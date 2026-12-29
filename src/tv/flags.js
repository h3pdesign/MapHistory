// The flags of one land battle on one picture for the TV app, drawn by src/battles/flags.js. TV/FieldBuilder.swift asks for it.
import {flagSheet} from '../battles/flags.js'
import {flush} from './canvas.js'
/** keys: the names of the flags, as JSON. */
export function flags(keys){
  const canvas=flagSheet(JSON.parse(keys)).map.image
  flush()
  globalThis.native.keep(canvas.getContext('2d').canvas.id)
  canvas.width=0
  flush()
}
