import {ENEMIES} from '../engine/core.js';
// Ten authored dimension cards, three routes per card; fixed seeds make scores comparable.
const cards=[
 ['La señal','Acero inundado','El receptor',0,[0,2,7],[.52,.68,.72],'MARA: el transmisor de reserva sigue activo.'],
 ['El corredor','Obsidiana','El testigo',1,[3,4,6],[.63,.40,.78],'VEGA: las distancias se pliegan alrededor de la nave.'],
 ['La carne matemática','Tejido vivo','La boca de Lázaro',2,[1,5,7],[.93,.27,.25],'ADA: las paredes tienen pulso.'],
 ['El océano negro','Fosas de agua inmóvil','El abisal',2,[4,1,6],[.20,.56,.78],'MARA: no hay superficie. La presión sube sin explicación.'],
 ['La ciudad invertida','Torres suspendidas','El arquitecto',0,[7,3,2],[.86,.64,.30],'VEGA: los edificios proyectan sombras hacia las estrellas.'],
 ['La catedral del vacío','Bóvedas de hueso','El cantor',1,[6,2,3],[.72,.69,.49],'ADA: cada arco repite una palabra de mi infancia.'],
 ['Los que observan','Ojos minerales','El coro de ojos',1,[5,7,4],[.88,.41,.62],'MARA: algo cuenta nuestras respiraciones.'],
 ['La máquina de Dios','Conductos de cobre','El demiurgo',0,[2,5,0],[.96,.47,.18],'SALVAT: la máquina no fabrica materia. Fabrica causas.'],
 ['El universo muerto','Ceniza estelar','El último sol',2,[0,6,1],[.48,.61,.90],'VEGA: la luz de esas estrellas llega desde un futuro sin nosotros.'],
 ['El origen','Membrana primordial','La raíz',2,[7,4,5],[.82,.20,.43],'ADA: esto no es una puerta. Es la cicatriz de un universo.']
];
export const DESCENT_WORLDS=Object.freeze(cards.map(([name,subtitle,boss,bossType,styles,color,radio],id)=>Object.freeze({id,name,subtitle,boss,bossType,styles:Object.freeze(styles),color:Object.freeze(color),radio})));
const kinds=Object.keys(ENEMIES);
export const DESCENT_MISSIONS=Object.freeze(DESCENT_WORLDS.flatMap(w=>Array.from({length:3},(_,stage)=>{
 const index=w.id*3+stage,length=1120+w.id*65+stage*240,bossEncounter=stage===2;
 const zones=w.styles.map((style,j)=>({name:['Entrada','Fractura','Salida'][j],start:[0,Math.floor(length*.32),Math.floor(length*.66)][j],style:(style+stage)%8,k:j===1?(w.id%2?-.035:.035)*(1+stage*.25):0,amp:j===1?.35:0,hue:(w.id*.097+stage*.035+j*.06)%1,ring:false}));
 const objects=[];const add=(kind,x,z,phase=0)=>objects.push({kind,x,z,phase});
 for(let j=0;100+j*105<length-(bossEncounter?225:120);j++){
  const z=100+j*105,x=j===0?0:Math.round((4+stage*.7)*Math.sin(j*.77+w.id*.72+stage*.4));
  add('gate',x,z);add('dot',x,z-18);add('dot',x,z-9);
  if(j===0)add('shield',0,z+25);else{add(kinds[(w.id*3+j+stage*7)%kinds.length],-x,z+34,j*.6);if(stage>0&&j%2===0)add(kinds[(w.id*3+j+11)%kinds.length],x,z+49,j*.7);if(j%4===0)add('rock',-x,z+65);if(j%3===1)add('repair',x,z+66);if(j%4===2)add(['wide','rapid','pierce','guard'][w.id%4],x,z+72);}
 }
 const color=w.color,lighting={fog:color.map(v=>v*.045),floor:color.map(v=>.04+v*.085),edge:color.map(v=>.10+v*.27),accent:color.slice(),metal:color.map(v=>.045+v*.22),tint:color.map(v=>v*.8)};
 return Object.freeze({name:`${String(index+1).padStart(2,'0')} · ${w.name} / ${['Umbral','Tránsito','Núcleo'][stage]}`,subtitle:w.subtitle,dimension:w.id,stage,length,bossEncounter,boss:w.boss,bossType:w.bossType,palette:w.bossType,artType:w.bossType,bossVariant:w.id,hp:18+w.id*2,lighting,zones,objects,messages:[w.radio,`ADA: ${w.subtitle}. ${stage===2?'La entidad está cerca.':'Busco una salida estable.'}`,stage===2?`VEGA: neutraliza a ${w.boss}.`:'MARA: mantén el rumbo hasta la salida.'],anomalies:[{kind:['ghost','fold','breath','watcher','echo'][w.id%5],text:w.radio,at:.23,duration:5},{kind:'watcher',text:'La señal reconoce esta ruta.',at:.63,duration:5}]});
})));
export const DESCENT_WEAPONS=Object.freeze([{id:'standard',name:'Pulso Lázaro',at:0,detail:'Disparo doble equilibrado.'},{id:'scatter',name:'Dispersor',at:3,detail:'Cinco proyectiles en abanico.'},{id:'rapid',name:'Aguja',at:9,detail:'Cadencia elevada.'},{id:'pierce',name:'Lanza',at:15,detail:'Proyectiles penetrantes.'}].map(Object.freeze));
export function descentNormalize(raw){const r=raw&&typeof raw==='object'?raw:{};const scores=Array.isArray(r.scores)?r.scores.slice(0,30).map(s=>Number.isSafeInteger(s)&&s>=0?Math.min(s,1e9):null):[];let cleared=0;while(cleared<scores.length&&scores[cleared]!==null)cleared++;const clean=scores.slice(0,cleared);const weapon=DESCENT_WEAPONS.find(w=>w.id===r.weapon&&w.at<=cleared)?.id??'standard';return {scores:clean,weapon};}
export function descentComplete(raw,index,score){const d=descentNormalize(raw);if(!Number.isInteger(index)||index<0||index>=30||index>d.scores.length||!Number.isSafeInteger(score)||score<0)return d;d.scores[index]=Math.max(d.scores[index]??0,Math.min(score,1e9));return d;}
export function descentLoadout(raw){const d=descentNormalize(raw);return {id:d.weapon,tier:1+Number(d.scores.length>=12)+Number(d.scores.length>=24)};}
export function descentFireProfile(loadout){if(!loadout)return null;const t=Math.max(1,Math.min(3,loadout.tier||1));const profile={standard:{offsets:[-.34,.34],cadence:.115,spread:0,pierce:false},scatter:{offsets:[-1.3,-.65,0,.65,1.3],cadence:.16,spread:5,pierce:false},rapid:{offsets:[-.30,.30],cadence:.072,spread:0,pierce:false},pierce:{offsets:[0],cadence:.105,spread:0,pierce:true}}[loadout.id];return {...(profile??{offsets:[-.34,.34],cadence:.115,spread:0,pierce:false}),tier:t};}
export function descentMedals(raw){const d=descentNormalize(raw),n=d.scores.length;return [{name:'Primer contacto',done:n>=1},{name:'Tres umbrales',done:n>=3},{name:'Cartógrafo',done:n>=15},{name:'Testigo del origen',done:n===30},{name:'Un millón de ecos',done:d.scores.reduce((a,b)=>a+b,0)>=1000000}];}
