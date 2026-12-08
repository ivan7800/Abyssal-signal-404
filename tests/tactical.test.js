import test from 'node:test';
import assert from 'node:assert/strict';
import {TACTICAL_MISSIONS,TacticalGame,tacticalNormalize,tacticalRecord} from '../src/abyss/tactical.js';
import {validateCourse} from '../src/engine/rail.js';
import {polishNormalize,polishExport,polishImport} from '../src/abyss/polish.js';
import {attackBands} from '../src/abyss/leviathan.js';
import {enemyPose} from '../src/engine/core.js';
test('twelve contracts have valid geometry and sufficient tagged objectives',()=>{
 assert.equal(TACTICAL_MISSIONS.length,12);assert.equal(new Set(TACTICAL_MISSIONS.map(m=>m.tactical.id)).size,12);
 for(const m of TACTICAL_MISSIONS){validateCourse(m);assert.ok(m.objects.filter(o=>o.tacticalRole==='primary').length>=m.tactical.required);assert.equal(m.objects.filter(o=>o.tacticalRole==='secondary').length,2);}
});
test('stealth rejects actual fire even on relaxed',()=>{const g=new TacticalGame(3,'relaxed');assert.equal(g.difficulty.autofire,false);g.step(1/120,{fire:true});assert.equal(g.status,'lost');assert.match(g.contractFailure,/detectado/);});
test('an unfinished objective cannot be converted into a victory at the exit',()=>{const g=new TacticalGame(0,'balanced');g.z=g.length-0.01;g.step(.05,{});assert.equal(g.status,'lost');assert.equal(g.contractResult,null);});
test('deadline fails when time expires',()=>{const g=new TacticalGame(6,'balanced');g.time=g.deadline;g.step(.05,{});assert.equal(g.status,'lost');});
test('missed escort gates reduce the separate escort hull',()=>{const g=new TacticalGame(5,'balanced');g.x=10;g.z=154.99;g.step(.05,{});assert.equal(g.escortHull,2);});
test('destroying a marked target increments once',()=>{const g=new TacticalGame(0,'balanced');const o=g.contractTargets.find(x=>x.tacticalRole==='primary');g.damageEnemy(o,{x:o.x},10);assert.equal(g.primary,1);g.mark(o);assert.equal(g.primary,1);});
test('rank records remain independent, normalize and migrate in JSON backup',()=>{let r=tacticalRecord(null,'balanced',0,{rank:'A',score:200});r=tacticalRecord(r,'balanced',0,{rank:'B',score:999});assert.equal(r.balanced[0].rank,'A');assert.equal(r.classic[0],null);assert.deepEqual(tacticalRecord(r,'balanced',99,{rank:'S',score:100}),r);const p=polishNormalize({tactical:r,descent:{scores:[10]}});assert.deepEqual(polishImport(polishExport(p)),p);assert.equal(p.tactical.balanced[0].rank,'A');assert.equal(p.descent.scores.length,1);assert.equal(tacticalNormalize({balanced:[{rank:'Z',score:1}]}).balanced[0],null);});
for(const [i,m] of TACTICAL_MISSIONS.entries())test('contract playable in Incursión: '+m.tactical.id,()=>{
 const g=new TacticalGame(i,'balanced',{id:'standard',tier:1});
 for(let t=0;t<120*180&&g.status==='playing';t++){
  const o=g.contractTargets.find(o=>!o.done&&o.z>g.z);
  let x=g.boss?.x??(o?(m.tactical.kind==='kill'&&o.tacticalRole==='primary'?enemyPose(o,g.z,g.zones).x:o.x):0);
  if(g.attack)x=[-9,-7,-3,0,3,7,9].filter(v=>attackBands(g.attack).every(b=>Math.abs(v-b.x)>b.width+.4)).sort((a,b)=>Math.abs(a-g.x)-Math.abs(b-g.x))[0];
  g.step(1/120,{target:x,fire:m.tactical.id!=='stealth'});g.events.length=0;
 }
 assert.equal(g.status,'won',m.name+' '+g.contractFailure+' '+g.primary+'/'+m.tactical.required+' time '+g.time);assert.ok(g.contractResult.rank);assert.ok(g.contractResult.bonus>0);
});
