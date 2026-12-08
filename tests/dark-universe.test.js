import test from 'node:test';
import assert from 'node:assert/strict';
import {AbyssRenderer,DARK_UNIVERSE,universeProfile,universeDetail,darkPalette} from '../src/abyss/art.js';
import {AbyssGame} from '../src/abyss/game.js';
import {DESCENT_MISSIONS} from '../src/abyss/descent.js';
import {readFileSync} from 'node:fs';
const renderer=()=>Object.create(AbyssRenderer.prototype);
test('ten unique dimension silhouettes and validated legacy fallback',()=>{
 assert.equal(DARK_UNIVERSE.length,10);
 assert.equal(new Set(DARK_UNIVERSE.map(q=>q.shape)).size,10);
 for(const id of [undefined,null,-1,10,'2',NaN])assert.equal(universeProfile({mission:{dimension:id}}),null);
 assert.equal(universeProfile(new AbyssGame()),null);
});
test('all dimensions emit distinct finite world geometry and preserve state',()=>{
 const r=renderer(),seen=new Set();r.quality='high';
 for(const m of DESCENT_MISSIONS.filter(m=>m.stage===0)){
  const g=new AbyssGame(m.dimension*3,'balanced',m),p=darkPalette(g),q=universeProfile(g),a=[],l=[],b=[],n=[],snapshot=JSON.stringify(g);
  r.dimensionScenery(a,l,g,p,0,30,1,q,false);r.dimensionScenery(b,n,g,p,0,30,1,q,false);
  assert.deepEqual(a,b);assert.deepEqual(l,n);assert.ok(a.length&&l.length);
  assert.equal(a.length%18,0);assert.equal(l.length%12,0);assert.ok(a.every(Number.isFinite)&&l.every(Number.isFinite));
  assert.ok(a.filter((_,i)=>i%6>=3).every(v=>v>=0&&v<=1));
  assert.equal(JSON.stringify(g),snapshot);seen.add(JSON.stringify(a.filter((_,i)=>i%6<3)));
 }
 assert.equal(seen.size,10);
});
test('detail respects low and reduced motion and is bounded across dimensions',()=>{
 assert.equal(universeDetail('low'),0);assert.equal(universeDetail('high',true),0);
 for(const m of DESCENT_MISSIONS){const g=new AbyssGame(m.dimension*3+m.stage,'balanced',m),q=universeProfile(g),p=darkPalette(g),r=renderer();const sizes=[];
  for(const [quality,reduced] of [['low',false],['balanced',false],['high',false],['high',true]]){r.quality=quality;const a=[],l=[];r.dimensionScenery(a,l,g,p,120,40,-1,q,reduced);sizes.push(a.length+l.length);assert.ok(a.length+l.length<24000);assert.ok(a.every(Number.isFinite)&&l.every(Number.isFinite));}
  assert.ok(sizes[0]<=sizes[1]&&sizes[1]<=sizes[2]);assert.equal(sizes[0],sizes[3]);
 }
});
test('actual renderer decoration integrates authored dimensions across all routes',()=>{
 const r=renderer();r.quality='low';
 for(const m of DESCENT_MISSIONS){const g=new AbyssGame(m.dimension*3+m.stage,'balanced',m),a=[],l=[],snapshot=JSON.stringify(g);r.decorate(a,l,g,true);assert.ok(a.length>0&&a.length%18===0&&l.length%12===0);assert.ok(a.every(Number.isFinite)&&l.every(Number.isFinite));assert.equal(JSON.stringify(g),snapshot);}
 for(const file of ['JUGAR.html','STUDIO.html'])assert.ok(readFileSync(file,'utf8').includes('dimensionScenery(a,l,g,p,world,z,side,q,reduced)'));
});
