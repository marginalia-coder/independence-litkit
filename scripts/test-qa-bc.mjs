import assert from 'node:assert/strict'
import { readRevisionProgress, recordRevisionAnswer } from '../src/utils/revisionProgress.js'
import { isSameHashActivation } from '../src/utils/hashNavigation.js'
import { readFileSync } from 'node:fs'
const location = {hash:'#/themes?theme=gender'}
const event = (href, extra = {}) => ({button:0,target:{closest:()=>({getAttribute:()=>href,hasAttribute:()=>false,target:''})}, ...extra})
assert(isSameHashActivation(event(location.hash),location))
for(const extra of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{altKey:true},{button:1},{defaultPrevented:true}]) assert(!isSameHashActivation(event(location.hash,extra),location))
assert(!isSameHashActivation(event('#/themes?theme=other'),location))
assert(!isSameHashActivation(event('https://example.com'),location))
console.log('PASS same-hash activation and modified clicks')
globalThis.localStorage={getItem:()=>JSON.stringify({version:2,quizzes:{totalAnswered:'2',totalCorrect:'1',bestScore:200,sessionsCompleted:-1},timeline:{totalAnswered:5,totalCorrect:8},characters:{totalAnswered:7,totalCorrect:3,bestScore:75,sessionsCompleted:2},completedIds:['a','a',null,5]})}
const p=readRevisionProgress();assert.equal(p.quizzes.totalAnswered,0);assert.equal(p.quizzes.bestScore,100);assert.equal(p.timeline.totalCorrect,5);assert.equal(p.characters.totalCorrect,3);assert.deepEqual(p.completedIds,['a']);assert.equal(recordRevisionAnswer(p,'quizzes','b',true).quizzes.totalAnswered,1)
globalThis.localStorage={getItem:()=>{throw Error('denied')}};assert.equal(readRevisionProgress().quizzes.totalAnswered,0)
console.log('PASS malformed and denied revision storage')
for(const f of ['Mascot.css','MascotSprite.css']) {const css=readFileSync('src/components/'+f,'utf8');assert(!/mascot-sleep[^}]*scale\s*:\s*1\.25/.test(css));assert(!/mascot-(?:independent-butterfly|butterfly-flight|butterfly-wings)/.test(css))}
console.log('PASS obsolete CSS removed')
