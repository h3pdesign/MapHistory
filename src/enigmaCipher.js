// The Enigma of the German army: rotors I to V and reflector B, wired as in the machines that are left (cryptomuseum.com/crypto/enigma/wiring.htm).
// The model of src/inventions/enigma.js and the experiment of src/labs/computing.js both encipher with it.
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',at=sign=>sign.charCodeAt(0)-65,round=n=>(n%26+26)%26
/** Wiring of each rotor, and the letter in the window at which it takes the next one along. */
const rotors={I:['EKMFLGDQVZNTOWYHXUSPAIBRCJ','Q'],II:['AJDKSIRUXBLHWTMCQGZNPYFVOE','E'],III:['BDFHJLCPRTXVZNYEIWGAKMUSQO','V'],IV:['ESOVPZJAYQUIRHXLNFTGKDCMWB','J'],V:['VZBRGITYUPSDNHLXAWMJQOFECK','Z']}
const reflector='YRUHQSLDPXNGOKMIEBFZCWVJAT'
/** The rotors after the next key: the right one always turns, the middle one also when it stands at its own notch. */
export function turn([left,middle,right],order=['I','II','III']){
  const own=i=>at(rotors[order[i]][1]),double=middle===own(1)
  return [round(left+double),round(middle+(double||right===own(2))),round(right+1)]
}
/** A wire of a rotor: from the contact n on its right side to the one on the left, or the other way round. */
export function through(rotor,window,n,back){
  const wires=rotors[rotor][0]
  return round((back?wires.indexOf(A[round(n+window)]):at(wires[round(n+window)]))-window)
}
export const reflect=n=>at(reflector[n])
/** The way of the current for a key, from 0 to 25: key, plugboard, three rotors, reflector, three rotors, plugboard with the lamp. */
export function path(key,windows,{order=['I','II','III'],plugs=''}={}){
  const swap=n=>{const pair=plugs.split(' ').find(p=>p.includes(A[n]));return pair?at(pair.replace(A[n],'')):n}
  const way=[key,swap(key)]
  let n=way[1]
  for(const i of [2,1,0]){n=through(order[i],windows[i],n);way.push(n)}
  n=reflect(n);way.push(n)
  for(const i of [0,1,2]){n=through(order[i],windows[i],n,true);way.push(n)}
  way.push(swap(n))
  return way
}
/** Enciphers a text, or deciphers it from the same start. windows are the letters to be seen after each key. */
export function encipher(text,{start='AAA',order,plugs}={}){
  let stand=[...start].map(at),out=''
  const windows=[]
  for(const sign of text){stand=turn(stand,order);out+=A[path(at(sign),stand,{order,plugs}).at(-1)];windows.push(stand.map(n=>A[n]).join(''))}
  return {text:out,windows}
}
