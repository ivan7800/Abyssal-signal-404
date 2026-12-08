import test from 'node:test';import assert from 'node:assert/strict';import {Game,course,BASE,MAX,CRUISE_MAX,POWERS} from '../src/engine/core.js';
const tick=(g,n,input={})=>{for(let i=0;i<n;i++)g.step(1/120,input)};
function isolated(){const g=new Game();g.objects=[];return g}
function collect(kind){const g=isolated();g.objects=[{kind,x:0,z:1,done:false}];tick(g,4);return g}
test('authored course includes 16 pads and 8 power-ups in four families',()=>{let a=course();assert.equal(a.filter(o=>o.kind==='pad').length,16);for(let k of Object.keys(POWERS).slice(0,4))assert.equal(a.filter(o=>o.kind===k).length,2)});
test('manual jump uses gravity and held input cannot repeat',()=>{const g=isolated();tick(g,44,{jump:true});assert.ok(g.height>1.5);tick(g,120,{jump:true});assert.equal(g.height,0);assert.equal(g.jumps,1);tick(g,1);tick(g,1,{jump:true});assert.equal(g.jumps,2)});
test('pad launches higher and adds speed',()=>{const g=collect('pad');assert.equal(g.jumps,1);assert.ok(g.speed>BASE);tick(g,55);assert.ok(g.height>2.7);tick(g,100);assert.equal(g.height,0)});
test('airborne collision clears rock; ground collision damages',()=>{const a=isolated(),b=isolated();for(const g of [a,b])g.objects=[{kind:'rock',x:0,z:1,done:false}];a.height=3;tick(a,4);tick(b,4);assert.equal(a.shields,5);assert.equal(b.shields,4)});
test('boost raises speed and decays to cruise cap after expiry',()=>{const g=collect('boost');assert.equal(g.pickups,1);tick(g,360);assert.ok(g.speed>CRUISE_MAX&&g.speed<=MAX);tick(g,360);assert.equal(g.powers.boost,0);assert.ok(g.speed<=CRUISE_MAX)});
test('rapid pickup creates four spreading bullets at elevated ship height',()=>{const g=collect('rapid');g.height=2;g.step(1/120,{fire:true});assert.equal(g.bullets.length,4);assert.ok(g.bullets.every(b=>b.y>2.9));assert.ok(g.bullets[0].vx<0&&g.bullets[3].vx>0)});
test('slow motion reduces world travel without slowing input or timer',()=>{const a=isolated(),b=isolated();a.activate('slow');tick(a,120,{axis:1});tick(b,120,{axis:1});assert.equal(a.x,b.x);assert.ok(Math.abs(a.z/b.z-.55)<.001);assert.ok(Math.abs(a.powers.slow-4)<.001)});
test('guard blocks damage without consuming shields and expires',()=>{const g=collect('guard');g.hit();assert.equal(g.shields,5);tick(g,740);g.hit();assert.equal(g.shields,4)});
test('jumped shot misses low target',()=>{const g=isolated();g.height=3;g.objects=[{kind:'orb',x:0,z:15,done:false}];tick(g,15,{fire:true});assert.equal(g.kills,0)});
test('missed gate resets streak but retains best streak',()=>{const g=isolated();g.objects=[{kind:'gate',x:0,z:1,done:false},{kind:'gate',x:10,z:4,done:false}];tick(g,15);assert.equal(g.gateStreak,0);assert.equal(g.bestStreak,1)});
test('restart clears powers, height, jump latch and streak',()=>{const g=collect('boost');g.jump();g.gateStreak=3;g.reset();assert.equal(g.height,0);assert.equal(g.vy,0);assert.equal(g.jumps,0);assert.equal(g.pickups,0);assert.equal(g.gateStreak,0);assert.ok(Object.values(g.powers).every(v=>v===0))});
