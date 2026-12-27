/** Shows the large picture at address in place of the light one, as soon as it is there. Without it the light one stays. */
export function sharper(image,address){
  const large=Object.assign(new Image(),{src:address})
  large.decode().then(()=>{image.src=address}).catch(()=>{})
}
