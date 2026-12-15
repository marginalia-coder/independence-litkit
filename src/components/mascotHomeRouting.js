// M5-D: local CSS-pixel routing. Protect actual homepage controls and text,
// including the existing 54px safe footprint, parallax and hover movement.
import { CLEARANCE } from './mascotSafeZones.js'
export const validWalkingDirection = (a,b) => Math.abs(b.x-a.x) > .01 && Math.abs(b.y-a.y) <= Math.abs(b.x-a.x)*1.5 + 1e-8
export function homeObstacles(zone, doc = document) {
  const pad = CLEARANCE + 18
  return [...doc.querySelectorAll('.exhibition-fragment, .exhibition-title h1, .exhibition-author, .exhibition [data-mascot-obstacle]')].map(el => {
    let r = el.getBoundingClientRect()
    if (el.matches('h1,p')) { const range = doc.createRange(); range.selectNodeContents(el); r = range.getBoundingClientRect() }
    if (!r.width || !r.height) return null
    return { left:r.left-zone.left-pad, right:r.right-zone.left+pad, top:r.top-zone.top-pad, bottom:r.bottom-zone.top+pad }
  }).filter(Boolean)
}
const inside = (p,r) => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom
export const homeBounds = zone => ({left:CLEARANCE,right:zone.width-CLEARANCE,top:CLEARANCE,bottom:zone.height-CLEARANCE-36})
export const freePoint = (p,b,obstacles) => inside(p,b) && !obstacles.some(r=>inside(p,r))
// Exact segment/rectangle intersection (slab test), including endpoints.
export function clearSegment(a,b,obstacles) {
  return !obstacles.some(r=>{
    let lo=0, hi=1
    for (const [axis,min,max] of [['x',r.left,r.right],['y',r.top,r.bottom]]) {
      const d=b[axis]-a[axis]
      if (Math.abs(d)<1e-9) { if(a[axis]<min || a[axis]>max) return false; continue }
      const t1=(min-a[axis])/d,t2=(max-a[axis])/d
      lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2))
      if(lo>hi)return false
    }
    return true
  })
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function nearestFree(p,b,obstacles) {
  if(freePoint(p,b,obstacles))return p
  const xs=[b.left,b.right,Math.max(b.left,Math.min(b.right,p.x))],ys=[b.top,b.bottom,Math.max(b.top,Math.min(b.bottom,p.y))]
  for(const r of obstacles){xs.push(r.left-1,r.right+1);ys.push(r.top-1,r.bottom+1)}
  let best=null
  for(const x of xs)for(const y of ys){const q={x,y};if(freePoint(q,b,obstacles)&&(!best||dist(p,q)<dist(p,best)))best=q}
  return best
}
export function findHomePath(start,target,b,obstacles) {
  if(!freePoint(start,b,obstacles)||!freePoint(target,b,obstacles))return null
  const edge=(a,c)=>validWalkingDirection(a,c)&&clearSegment(a,c,obstacles)
  if(edge(start,target))return [target]
  // Grid anchored at the origin: each move is horizontal or 45 degrees.
  const step=24, open=[{p:start,g:0,path:[]}], best=new Map([[`${start.x},${start.y}`,0]])
  let iterations=0
  while(open.length&&iterations++<3500){
    open.sort((a,c)=>a.g+dist(a.p,target)-c.g-dist(c.p,target))
    const cur=open.shift(); if(cur.g>best.get(`${cur.p.x},${cur.p.y}`))continue
    if(edge(cur.p,target))return [...cur.path,target]
    for(const dx of [-step,step])for(const dy of [-step,0,step]){
      const p={x:cur.p.x+dx,y:cur.p.y+dy},k=`${p.x},${p.y}`,g=cur.g+dist(cur.p,p)
      if(!freePoint(p,b,obstacles)||!edge(cur.p,p)||g>=(best.get(k)??Infinity))continue
      best.set(k,g);open.push({p,g,path:[...cur.path,p]})
    }
  }
  return null
}
// Reject short back-and-forth runs: each reversal mirrors the kitten sprite.
// A single-direction route needs no extra restriction.
export function smoothFacingPath(start,path){
  const runs=[];let previous=start
  for(const point of path){
    const dx=point.x-previous.x, direction=Math.sign(dx)
    const last=runs[runs.length-1]
    if(last?.direction===direction)last.distance+=Math.abs(dx)
    else runs.push({direction,distance:Math.abs(dx)})
    previous=point
  }
  return runs.length<=1 || runs.every(run=>run.distance>=65)
}
export function chooseHomePath(start,b,obstacles,random=Math.random){
  for(let i=0;i<32;i++){
    // Bias towards the middle of the stage, but allow the full width.
    const u=i<22?.18+random()*.64:random()
    const target={x:b.left+(b.right-b.left)*u,y:b.top+(b.bottom-b.top)*random()}
    if(dist(start,target)<65)continue
    const path=findHomePath(start,target,b,obstacles)
    if(path){ // simplify only if the resulting edge remains safe and nonvertical
      const result=[];let a=start,j=0
      while(j<path.length){let k=path.length-1;while(k>j&&!(validWalkingDirection(a,path[k])&&clearSegment(a,path[k],obstacles)))k--;a=path[k];result.push(a);j=k+1}
      if(smoothFacingPath(start,result))return result
    }
  }
  return null
}
export function homePoint(zone,point,obstacles=homeObstacles(zone)){
  const b=homeBounds(zone),p={x:CLEARANCE+point.x*(b.right-b.left),y:CLEARANCE+point.y*(b.bottom-b.top)}
  const q=nearestFree(p,b,obstacles)
  return q?{side:'home',x:(q.x-b.left)/Math.max(1,b.right-b.left),y:(q.y-b.top)/Math.max(1,b.bottom-b.top),edgeOffset:null}:null
}
