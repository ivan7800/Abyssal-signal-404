import {endgameSync} from './endgame.js';
import {DESCENT_MISSIONS,descentNormalize,hangarNormalize} from './descent.js';
import {chronicleNormalize} from './chronicles.js';
import {rogueNormalize} from './rogue.js';
import {unknownNormalize} from './unknown.js';
import {tacticalNormalize} from './tactical.js';
import {transmissionNormalize} from './transmission.js';
export const TRAINING_MISSION=Object.freeze({...DESCENT_MISSIONS[0],name:'Academia Lázaro · entrenamiento',subtitle:'Simulación sin riesgo',length:900,bossEncounter:false,zones:[{name:'Academia',start:0,style:0,k:0,amp:0,hue:.48,ring:false}],objects:[{kind:'gate',x:0,z:100},{kind:'gate',x:0,z:220},{kind:'orb',x:0,z:310},{kind:'rock',x:0,z:440},{kind:'gate',x:0,z:600},{kind:'gate',x:0,z:750}],messages:['MARA: practica los controles. Puedes repetir sin perder progreso.','MARA: dispara al dron, salta y cruza las puertas.','MARA: confirma tus objetivos antes de salir.'],anomalies:[]});
export const TRAINING_TASKS=[['left','Muévete a la izquierda'],['right','Muévete a la derecha'],['fire','Dispara manualmente'],['jump','Salta'],['gate','Atraviesa una puerta']];
export function trainingObserve(task,g,input){return {...task,left:!!(task.left||g.x<-.8),right:!!(task.right||g.x>.8),fire:!!(task.fire||input.fire&&g.events.includes('fire')),jump:!!(task.jump||g.jumps>0),gate:!!(task.gate||g.gates>0)};}
export function trainingDone(task){return TRAINING_TASKS.every(([id])=>task[id]===true);}
export const SURVIVAL_ROUTES=Object.freeze([0,4,8,9,13,17,18,22,26,29]);
export function survivalMission(wave){const index=SURVIVAL_ROUTES[wave];if(index===undefined)throw new RangeError('Oleada inválida');const m=DESCENT_MISSIONS[index];return {...m,name:`OLEADA ${wave+1}/10 · ${m.name}`,objects:m.objects.filter(o=>!['shield','repair','guard'].includes(o.kind)),messages:[`MARA: oleada ${wave+1} de 10. Conserva la integridad.`,m.messages[1],m.messages[2]]};}
export function survivalNormalize(raw){const r={};for(const id of ['relaxed','balanced','classic']){const p=raw?.[id];r[id]={waves:Number.isInteger(p?.waves)?Math.max(0,Math.min(10,p.waves)):0,score:Number.isSafeInteger(p?.score)?Math.max(0,Math.min(1e9,p.score)):0};}return r;}
export function survivalRecord(raw,difficulty,waves,score){const r=survivalNormalize(raw);if(!Object.hasOwn(r,difficulty)||!Number.isInteger(waves)||waves<0||waves>10||!Number.isSafeInteger(score)||score<0)return r;const p=r[difficulty];if(waves>p.waves||waves===p.waves&&score>p.score)r[difficulty]={waves,score:Math.min(1e9,score)};return r;}
export function survivalAdvance(run,g){if(g.status!=='won'&&g.status!=='lost')return run;return {...run,wave:run.wave+Number(g.status==='won'),score:Math.min(1e9,run.score+g.score),shields:Math.min(5,g.shields),sanity:Math.max(0,Math.min(100,g.sanity)),ended:g.status==='lost'||run.wave===9};}
export function polishNormalize(raw){const r=raw&&typeof raw==='object'?raw:{};const records=transmissionNormalize(r.records);const out={unlocked:Math.max(Math.min(2,records.length),Number.isInteger(r.unlocked)?Math.max(0,Math.min(2,r.unlocked)):0),best:Number.isSafeInteger(r.best)?Math.max(0,Math.min(1e9,r.best)):0,records,descent:descentNormalize(r.descent),hangar:hangarNormalize(r.hangar,descentNormalize(r.descent).scores.length),tactical:tacticalNormalize(r.tactical),unknown:unknownNormalize(r.unknown),rogue:rogueNormalize(r.rogue),chronicles:chronicleNormalize(r.chronicles),training:r.training===true,survival:survivalNormalize(r.survival),endgame:r.endgame};out.endgame=endgameSync(out);return out;}
export function polishImport(text){if(typeof text!=='string'||text.length>250000)throw new Error('Archivo demasiado grande');const raw=JSON.parse(text);if(raw?.format!=='abyssal-signal-save'||raw.version!==1||!raw.progress||typeof raw.progress!=='object'||Array.isArray(raw.progress))throw new Error('Formato de guardado no reconocido');const r=raw.progress;
 // Every version-1 export contains these original fields. Reject incomplete backups before confirmation.
 if(!Number.isInteger(r.unlocked)||r.unlocked<0||r.unlocked>2||!Number.isSafeInteger(r.best)||r.best<0||!Array.isArray(r.records)||!r.descent||!Array.isArray(r.descent.scores)||r.descent.scores.length>30||!r.descent.scores.every(n=>Number.isSafeInteger(n)&&n>=0)||typeof r.descent.weapon!=='string'||typeof r.training!=='boolean'||!r.survival||typeof r.survival!=='object'||Array.isArray(r.survival))throw new Error('Copia incompleta o dañada; no se ha modificado el progreso');
 return polishNormalize(r);}
export function polishExport(save){return JSON.stringify({format:'abyssal-signal-save',version:1,progress:polishNormalize(save)},null,2);}

// RC18: bounded, deterministic input journal; no arbitrary game-state deserialization.
// Version 1 intentionally remains compatible with RC18; bump if simulation semantics change.
export const DIRECTOR_LIMIT=36000;
const directorKeys=['fire','jump','thrust','brake','evade','barrier','secondary','investigate'];
export function directorFingerprint(save){return JSON.stringify([save.records,save.unlocked,save.chronicles,save.descent,save.hangar]);}
export function directorCreate(mode,index,difficulty,save){
 if(!['story','descent'].includes(mode)||!Number.isInteger(index)||index<0||index>=(mode==='story'?3:30)||!['relaxed','balanced','classic'].includes(difficulty))return null;
 return {version:1,mode,index,difficulty,fingerprint:directorFingerprint(save),ticks:0,rows:[]};
}
export function directorRecord(j,input){
 if(!j||j.ticks>=DIRECTOR_LIMIT)return false;input=input&&typeof input==='object'?input:{};
 const axis=Number.isFinite(input.axis)?Math.max(-1,Math.min(1,input.axis)):0,mask=directorKeys.reduce((n,k,i)=>n+(input[k]?2**i:0),0),last=j.rows.at(-1);
 if(last&&last[0]===axis&&last[1]===mask)last[2]++;else j.rows.push([axis,mask,1]);j.ticks++;return true;
}
export function directorInput(row){return {axis:row[0],...Object.fromEntries(directorKeys.map((k,i)=>[k,!!(row[1]&(2**i))]))};}
export function directorRead(raw,save){
 if(typeof raw!=='string'||raw.length>1200000)return null;
 try{const j=JSON.parse(raw),expected=directorCreate(j.mode,j.index,j.difficulty,save);if(!expected||j.version!==1||j.fingerprint!==expected.fingerprint||!Number.isInteger(j.ticks)||j.ticks<1||j.ticks>DIRECTOR_LIMIT||!Array.isArray(j.rows)||j.rows.length>j.ticks)return null;
 let sum=0;for(const r of j.rows){if(!Array.isArray(r)||r.length!==3||!Number.isFinite(r[0])||Math.abs(r[0])>1||!Number.isInteger(r[1])||r[1]<0||r[1]>255||!Number.isInteger(r[2])||r[2]<1||r[2]>DIRECTOR_LIMIT)return null;sum+=r[2];if(sum>j.ticks)return null;}
 return sum===j.ticks?{...expected,ticks:j.ticks,rows:j.rows}:null;}catch{return null;}
}
export function directorReplay(g,j,cursor,budget=240){
 let remaining=Math.max(0,Math.min(600,Math.floor(budget)||0));
 while(remaining--&&cursor.row<j.rows.length&&g.status==='playing'){
  const r=j.rows[cursor.row];g.step(1/120,directorInput(r));g.events.length=0;g.radio.length=0;cursor.ticks++;cursor.offset++;if(cursor.offset===r[2]){cursor.row++;cursor.offset=0;}
 }
 return cursor.row===j.rows.length||g.status!=='playing';
}
export function directorPerf(state,dt,ceiling='high',adaptive=false){
 const levels=['low','balanced','high'],cap=Math.max(0,levels.indexOf(ceiling)),s=state??{fps:60,low:0,high:0,quality:levels[cap]};
 if(!Number.isFinite(dt)||dt<=0||dt>.25)return {...s,low:0,high:0,quality:levels[adaptive?Math.max(0,Math.min(cap,levels.indexOf(s.quality))):cap]};
 const fps=s.fps+(1/dt-s.fps)*Math.min(1,dt*2);let i=Math.max(0,Math.min(cap,levels.indexOf(s.quality))),low=fps<38?s.low+dt:0,high=fps>56?s.high+dt:0;
 if(!adaptive){i=cap;low=high=0;}else if(low>=2&&i>0){i--;low=high=0;}else if(high>=10&&i<cap){i++;low=high=0;}
 return {fps,low,high,quality:levels[i]};
}
