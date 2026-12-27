// Positions of the telegraph in steps of 45 degrees: the beam, then its two arms, which lie back over the beam at 0. They are examples and spell nothing.
export const signs=[[0,2,-2],[2,2,2],[0,1,-3],[2,-2,2],[0,3,2],[2,-1,-1],[0,-2,-2],[2,3,-3],[0,-1,1],[0,0,0]]
export const angles=sign=>sign.map(n=>n*Math.PI/4)
