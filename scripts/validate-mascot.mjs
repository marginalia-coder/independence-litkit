import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {validWalkingDirection,clearSegment,findHomePath,chooseHomePath,nearestFree,freePoint,homeBounds,smoothFacingPath} from '../src/components/mascotHomeRouting.js'
import {calculateSafeZones,measureSafeZones} from '../src/components/mascotSafeZones.js'
import {mascotDialogue} from '../src/components/mascotDialogue.js'
assert(!validWalkingDirection({x:20,y:20},{x:20,y:200}))
assert(!validWalkingDirection({x:20,y:20},{x:30,y:200}))
assert(validWalkingDirection({x:20,y:20},{x:100,y:140}))
assert(validWalkingDirection({x:20,y:20},{x:100,y:20}))
const b=homeBounds({width:1200,height:700}), obstacles=[{left:450,right:750,top:200,bottom:390}]
const start={x:170,y:300},target={x:1040,y:300}
assert(!clearSegment(start,target,obstacles))
const path=findHomePath(start,target,b,obstacles);assert(path?.length>1)
function verify(start,path,b,obs){assert(path?.length);for(const q of path){assert(freePoint(q,b,obs));assert(validWalkingDirection(start,q));assert(clearSegment(start,q,obs));start=q}}
verify(start,path,b,obstacles)
verify(start,findHomePath(start,{x:170,y:550},b,obstacles),b,obstacles)
assert(freePoint(nearestFree({x:600,y:300},b,obstacles),b,obstacles))
let seed=123;const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32)
assert(!smoothFacingPath({x:100,y:100},[{x:124,y:124},{x:100,y:148},{x:124,y:172}]))
assert(smoothFacingPath({x:100,y:100},[{x:180,y:140},{x:100,y:180}]))
assert(smoothFacingPath({x:100,y:100},[{x:124,y:124},{x:150,y:148}]))
for(let i=0;i<100;i++){
  const route=chooseHomePath(start,b,obstacles,rand)
  verify(start,route,b,obstacles)
  assert(smoothFacingPath(start,route))
}
const lanes=calculateSafeZones(1440,900,{left:300,right:1140},80);assert.equal(lanes.length,2);assert(lanes[0].width<300);assert(lanes[1].left>1140)
assert.deepEqual(calculateSafeZones(700,900,{left:200,right:500}),[])
const home={getBoundingClientRect:()=>({bottom:900}),querySelector:()=>({getBoundingClientRect:()=>({bottom:90})})}
globalThis.document={documentElement:{clientWidth:1440,clientHeight:900},querySelector:s=>s==='.exhibition'?home:null}
assert.equal(measureSafeZones()[0].side,'home');assert.equal(measureSafeZones()[0].width,1440)
document.documentElement.clientWidth=700;assert.deepEqual(measureSafeZones(),[])
const load=f=>JSON.parse(readFileSync(new URL('../src/data/'+f,import.meta.url)))
function item(file,id){const d=load(file);return d.id===id?d:(Array.isArray(d)?d:d.events??d.sections??d.works??[]).find(x=>x.id===id)}
let count=0
for(const entries of Object.values(mascotDialogue))for(const e of entries){
  const [file,id]=e.source.split(':');const source=item(file,id);assert(source,e.source);assert.notEqual(source.spoiler,true)
  const u=new URL(e.href,'https://example.invalid'),p=u.searchParams
  const destination=({ '/plot':()=>item('plot/part1.json',p.get('event')), '/characters':()=>item('characters/major.json',p.get('character')), '/history':()=>item('history/timeline.json',p.get('entry')), '/themes':()=>item('themes.json',p.get('theme')), '/context':()=>['author','making','beyond'].includes(p.get('tab')) })[u.pathname]?.();assert(destination,e.href);assert.notEqual(destination.spoiler,true);count++
}
assert.equal(count,21);assert(item('themes.json','gender').plotEventIds.includes('p1-04'));assert.equal(mascotDialogue.plot[0].source,'plot/part1.json:p1-04')
console.log('PASS: routing, angle restriction, obstacle avoidance, lane/mobile rules, 21 dialogue source/destination IDs and patronage-theme link.')
