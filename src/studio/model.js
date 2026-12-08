import {ENEMIES,POWERS} from '../engine/core.js';
import {validateCourse} from '../engine/rail.js';
import {MISSIONS} from '../abyss/campaign.js';
import {MADNESS_EVENTS} from '../abyss/madness.js';
import {LEVIATHANS} from '../abyss/leviathan.js';
import {DARK_PALETTES} from '../abyss/art.js';
export const STUDIO_KINDS=Object.freeze([...new Set(['gate','dot','shield','pad','rock','sweeper',...Object.keys(ENEMIES),...Object.keys(POWERS)])]);
export const STUDIO_ANOMALIES=Object.freeze(['echo','breath','ghost','fold','watcher']);
const studioCopy=v=>JSON.parse(JSON.stringify(v));
export function studioPreset(i=0){if(!MISSIONS[i])throw new RangeError('Plantilla desconocida');const m=MISSIONS[i];return studioCopy({schema:1,name:m.name,subtitle:m.subtitle,length:m.length,bossType:i,boss:m.boss,hp:m.hp,palette:i,lighting:{fog:DARK_PALETTES[i].fog,accent:DARK_PALETTES[i].accent},messages:m.messages,zones:m.zones,objects:m.objects,anomalies:MADNESS_EVENTS[i]});}
const studioNum=(v,a,b,label,integer=false)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<a||v>b||(integer&&!Number.isInteger(v)))throw new RangeError(label+' fuera de rango ('+a+'–'+b+')');return v;};
const studioText=(v,label,max=160)=>{if(typeof v!=='string'||!v.trim()||v.length>max)throw new TypeError(label+' inválido (1–'+max+' caracteres)');return v;};
const studioArray=(v,max,label,min=0)=>{if(!Array.isArray(v)||v.length<min||v.length>max)throw new TypeError(label+' inválido');return v;};
export function studioValidate(d){
 if(d?.schema!==1)throw new TypeError('Esquema de nivel no compatible');
 const length=studioNum(d.length,400,6000,'Longitud',true),bossType=studioNum(d.bossType,0,2,'Entidad',true),palette=studioNum(d.palette,0,2,'Paleta',true);
 const color=(v,label)=>studioArray(v,3,label,3).map(n=>studioNum(n,0,1,label));
 const zones=studioArray(d.zones,20,'Zonas',1).map(z=>({name:studioText(z.name,'Zona',80),start:studioNum(z.start,0,length-160,'Inicio'),style:studioNum(z.style,0,7,'Estilo',true),k:studioNum(z.k,-.1,.1,'Curvatura'),amp:studioNum(z.amp,0,1.55,'Ondulación'),hue:studioNum(z.hue,0,1,'Tono'),ring:z.ring===true}));
 const objects=studioArray(d.objects,1200,'Objetos').map(o=>{if(!STUDIO_KINDS.includes(o.kind))throw new TypeError('Tipo de objeto desconocido');return {kind:o.kind,x:studioNum(o.x,-11,11,'Posición lateral'),z:studioNum(o.z,0,length-151,'Distancia'),phase:studioNum(o.phase??0,-100,100,'Fase')};}).sort((a,b)=>a.z-b.z);
 const anomalies=studioArray(d.anomalies,30,'Anomalías').map(e=>{if(!STUDIO_ANOMALIES.includes(e.kind))throw new TypeError('Anomalía desconocida');return {kind:e.kind,text:studioText(e.text,'Eco',240),at:studioNum(e.at,0,(length-160)/length,'Activación'),duration:studioNum(e.duration,1,12,'Duración')};}).sort((a,b)=>a.at-b.at);
 const out={schema:1,name:studioText(d.name,'Nombre',80),subtitle:studioText(d.subtitle,'Subtítulo',120),length,bossType,boss:studioText(d.boss,'Jefe',80),hp:studioNum(d.hp,4,120,'Vida',true),palette,lighting:{fog:color(d.lighting?.fog,'Niebla'),accent:color(d.lighting?.accent,'Luz')},messages:studioArray(d.messages,3,'Radio',3).map(t=>studioText(t,'Radio',240)),zones,objects,anomalies};
 validateCourse(out);return out;
}
export function studioGenerate(d,seed,spacing=100){const out=studioValidate(d);studioNum(seed,0,4294967295,'Semilla',true);studioNum(spacing,65,180,'Separación');let n=seed>>>0;const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);const list=Object.keys(ENEMIES);out.objects=[];for(let z=75,i=0;z+50<out.length-150;z+=spacing,i++){const x=Math.round(rand()*14-7);out.objects.push({kind:'gate',x,z,phase:0},{kind:'dot',x,z:z-10,phase:0},{kind:i%4===0?'shield':list[Math.floor(rand()*list.length)],x:i%4===0?x:-x,z:z+32,phase:rand()*6});}return studioValidate(out);}
export function studioMission(d){return studioValidate(d);}
export function studioParse(text){if(typeof text!=='string'||text.length>500000)throw new RangeError('Archivo demasiado grande');return studioValidate(JSON.parse(text));}
