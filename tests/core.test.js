import test from 'node:test';import assert from 'node:assert/strict';import {Game,course,BASE,MAX,LENGTH} from '../src/engine/core.js';
const tick=(g,n,input={})=>{for(let i=0;i<n;i++)g.step(1/120,input)};
function gate(x){let g=new Game();g.objects=[{kind:'gate',x:0,z:1,done:false}];g.x=x;tick(g,4);return g}
test('course ordered, 32 gates, 3 enemy families',()=>{let a=course();assert.equal(a.filter(o=>o.kind==='gate').length,32);assert.ok(a.every((o,i)=>!i||a[i-1].z<=o.z));assert.ok(['orb','cube','dart'].every(k=>a.some(o=>o.kind===k)))});
test('gate center boosts speed and score',()=>{let g=gate(0);assert.equal(g.gates,1);assert.ok(g.speed>BASE);assert.equal(g.combo,1.5);assert.ok(g.score>0)});
test('gate edge damages shields',()=>{let g=gate(2.4);assert.equal(g.shields,4);assert.equal(g.gates,0)});
test('gate outside does not penalize',()=>assert.equal(gate(5).shields,5));
test('movement is clamped',()=>{let g=new Game();tick(g,300,{axis:1});assert.equal(g.x,11)});
test('shooting destroys target',()=>{let g=new Game();g.objects=[{kind:'orb',x:0,z:15,done:false}];tick(g,15,{fire:true});assert.equal(g.kills,1);assert.equal(g.score,100)});
test('invulnerability avoids repeated damage',()=>{let g=new Game();g.hit();g.hit();assert.equal(g.shields,4)});
test('shield pickup capped',()=>{let g=new Game();g.objects=[{kind:'shield',x:0,z:1,done:false}];tick(g,4);assert.equal(g.shields,5)});
test('zero shields ends game',()=>{let g=new Game();g.shields=1;g.hit();assert.equal(g.status,'lost')});
test('restart clears previous run',()=>{let g=gate(0);g.reset();assert.equal(g.score,0);assert.equal(g.speed,BASE);assert.equal(g.gates,0)});
test('continuous run through designed course',()=>{let g=new Game();for(let i=0;i<120*100&&g.status==='playing';i++){let o=g.objects.find(o=>!o.done&&o.kind==='gate'&&o.z>=g.z);g.step(1/120,{target:o?.x??0,fire:true})}assert.equal(g.status,'won');assert.ok(g.gates>=20);assert.ok(g.kills>0);assert.ok(g.speed<=MAX);console.log(JSON.stringify({gates:g.gates,kills:g.kills,score:g.score,seconds:g.time,shields:g.shields}))});
