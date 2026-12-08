import {AbyssGame} from './game.js';
import {DESCENT_MISSIONS} from './descent.js';
import {lateralDelta,lateralPosition,clamp} from '../engine/core.js';
// Optional discoveries are isolated from the legacy simulation and saved only on extraction.
const unknownCards=[
 ['Caja negra de Nerea','La expedición llegó a Lázaro antes de despegar.','Brújula de Nerea','Apunta al instante del despegue, no al norte.'],
 ['Registro geométrico','El corredor posee una salida fuera de esta realidad.','Prisma invertido','Refracta una habitación inexistente.'],
 ['Muestra del tejido','Las células contienen recuerdos de técnicos desaparecidos.','Membrana de Lázaro','Se contrae al recibir señales humanas.'],
 ['Auxilio bajo la fosa','Una voz solicita rescate desde una profundidad sin fondo.','Perla de presión','No pesa hasta que alguien pronuncia su nombre.'],
 ['Plano de la ciudad','Los edificios fueron construidos desde sus ruinas.','Reloj inverso','Marca horas que todavía no han sucedido.'],
 ['Salmo de Vega','Una grabación reproduce diez voces de Inés.','Campana muda','Vibra cuando desaparece la frecuencia.'],
 ['Observación no autorizada','Ada aparece en una fotografía anterior a 1981.','Iris mineral','Cerrado, sigue todos tus movimientos.'],
 ['Orden de fabricación','La máquina registró el nacimiento de su inventor.','Engranaje causal','Gira antes de recibir energía.'],
 ['Último mensaje','La señal procede de una estación extinguida hace millones de años.','Ceniza del último sol','Solo brilla con los ojos cerrados.'],
 ['Testimonio de Ada','El mensaje recuerda una misión que nunca realizó.','Semilla primordial','Contiene coordenadas imposibles.']
];
export const UNKNOWN_RECORDS=Object.freeze(unknownCards.map(([title,body,name,detail],dimension)=>Object.freeze({id:'echo-'+dimension,artifact:'relic-'+dimension,title,body,name,detail,dimension})));
export const UNKNOWN_SECTORS=Object.freeze([{id:'nereida',name:'NEREIDA · Cementerio de expediciones',at:2,need:0,dim:3},{id:'palimpsesto',name:'PALIMPSESTO · Templo de las voces',at:5,need:2,dim:5},{id:'cero',name:'CERO · Antes del universo',at:8,need:5,dim:9}].map(Object.freeze));
export function unknownNormalize(raw){
 const list=Array.isArray(raw?.records)?raw.records:[],art=Array.isArray(raw?.artifacts)?raw.artifacts:[],cleared=Array.isArray(raw?.cleared)?raw.cleared:[];
 const records=UNKNOWN_RECORDS.filter(r=>list.includes(r.id)).map(r=>r.id),artifacts=UNKNOWN_RECORDS.filter(r=>art.includes(r.artifact)).map(r=>r.artifact);
 return {records,artifacts,cleared:UNKNOWN_SECTORS.filter(s=>cleared.includes(s.id)&&records.length>=s.at&&artifacts.length>=s.need).map(s=>s.id)};
}
export function unknownAvailable(raw,index){const r=unknownNormalize(raw),s=UNKNOWN_SECTORS[index];return !!s&&r.records.length>=s.at&&r.artifacts.length>=s.need;}
export function unknownCommit(raw,g){
 const r=unknownNormalize(raw);if(!g||g.status!=='won'||!g.unknown)return r;
 return unknownNormalize({records:[...r.records,...g.unknown.records],artifacts:[...r.artifacts,...g.unknown.artifacts],cleared:[...r.cleared,...(g.mission.hiddenSector?[g.mission.hiddenSector]:[])]});
}
export function unknownMission(index){
 const m=DESCENT_MISSIONS[index];if(!m)throw new RangeError('Sector desconocido');
 const dim=m.dimension,stage=index%3,r=UNKNOWN_RECORDS[dim],length=m.length,sites=[];
 if(stage===0)sites.push({kind:'signal',id:r.id,x:6*(dim%2?1:-1),z:Math.round(length*.38),maxSanity:100});
 if(stage===1){sites.push({kind:'artifact',id:r.artifact,x:7*(dim%2?-1:1),z:Math.round(length*.62),maxSanity:dim%3===2?65:100});sites.push({kind:'mimic',id:'mimic-'+dim,x:-5,z:Math.round(length*.32),maxSanity:100});}
 return {...m,unknownSites:sites.sort((a,b)=>a.z-b.z),unknownSeed:7919+index*137};
}
export function unknownSecretMission(index,raw){
 if(!unknownAvailable(raw,index))throw new RangeError('Sector cifrado');
 const s=UNKNOWN_SECTORS[index],m=DESCENT_MISSIONS[s.dim*3+2],length=1250+index*210,objects=[];
 for(let i=0;i<6;i++){const z=100+i*140;objects.push({kind:'gate',x:[0,-4,4,0,4,-4][i],z,phase:0});if(i%2===0)objects.push({kind:'orb',x:i%4===0?-7:7,z:z+56,phase:0});}
 return {...m,name:s.name,subtitle:'Frecuencia clasificada',length,bossEncounter:true,zones:[{...m.zones[0],start:0}],objects,unknownSites:[{kind:'signal',id:UNKNOWN_RECORDS[s.dim].id,x:5,z:320,maxSanity:100},{kind:'artifact',id:UNKNOWN_RECORDS[s.dim].artifact,x:-5,z:600,maxSanity:100},{kind:'mimic',id:'secret-'+index,x:7,z:770,maxSanity:100}],unknownSeed:44021+index*719,hiddenSector:s.id,anomalies:[],messages:['MARA: frecuencia secreta confirmada.','VEGA: recupera las señales antes del núcleo.','ADA: la estación no figura en las cartas.']};
}
export function createUnknown(m){return {sites:m.unknownSites.map(s=>({...s,done:false,announced:false})),records:[],artifacts:[],event:null,eventCount:0,seed:m.unknownSeed>>>0,nextEvent:.21};}
function unknownRand(u){u.seed=(Math.imul(u.seed,1664525)+1013904223)>>>0;return u.seed/4294967296;}
export class UnknownGame extends AbyssGame{
 constructor(index,difficulty,loadout,secret=null,raw=null,missionOverride=null){
  super(index,difficulty,missionOverride??(secret===null?unknownMission(index):unknownSecretMission(secret,raw)),loadout);
  this.unknown=createUnknown(this.mission);this.secretIndex=secret;
 }
 get discoveryHint(){
  if(!this.unknown||this.boss)return '';
  const s=this.unknown.sites.find(s=>!s.done&&s.z>=this.z);
  if(!s||s.z-this.z>150)return '';
  if(s.kind==='mimic')return '⚠ SEÑAL INESTABLE · evita el contacto';
  if(this.sanity>s.maxSanity)return 'ECO CIFRADO · cordura ≤ '+s.maxSanity+'%';
  const d=lateralDelta(this.x,lateralPosition(s.x,s.z,this.zones),s.z,this.zones);
  return 'SEÑAL '+(d>1?'←':d<-1?'→':'◆')+' · '+Math.round(s.z-this.z)+' m';
 }
 step(dt,input={}){
  if(this.status!=='playing'||!Number.isFinite(dt)||dt<=0)return;
  const prev=this.z;super.step(dt,input);const u=this.unknown;
  if(!u||this.status==='lost')return;
  for(const s of u.sites){
   if(s.done)continue;const dist=s.z-this.z;
   if(!s.announced&&dist<=150&&dist>0){s.announced=true;this.radio.push(s.kind==='mimic'?'VEGA: suministro anómalo, no lo toques.':s.maxSanity<100?'VEGA: eco cifrado; solo se abre con cordura baja.':'MARA: señal recuperable. Sigue la indicación del HUD.');}
   if(s.z<=prev||s.z>this.z)continue;
   s.done=true;const x=lateralPosition(s.x,s.z,this.zones);
   if(Math.abs(lateralDelta(this.x,x,s.z,this.zones))>1.8||this.height>1.4||this.sanity>s.maxSanity)continue;
   if(s.kind==='mimic'){this.hit();this.sanity=clamp(this.sanity-12,0,100);this.radio.push('ALERTA · el suministro estaba vivo.');this.emit('unknown-mimic');}
   else{const list=s.kind==='signal'?u.records:u.artifacts;if(!list.includes(s.id)){list.push(s.id);this.award(s.kind==='signal'?400:800);this.radio.push('HALLAZGO RECUPERADO · extrae la nave para archivarlo.');this.emit('unknown-found');}}
  }
  if(this.boss||this.status!=='playing'){u.event=null;return;}
  if(u.event){u.event.age+=Math.min(.05,dt);if(u.event.age>=u.event.duration)u.event=null;}
  const ratio=this.z/this.routeLength;
  if(!u.event&&ratio>=u.nextEvent&&u.eventCount<3){
   const kind=['derelict','observer','distress'][Math.floor(unknownRand(u)*3)],side=unknownRand(u)<.5?-1:1;
   u.event={kind,side,age:0,duration:5.5};u.eventCount++;u.nextEvent=ratio+.22+unknownRand(u)*.09;
   this.radio.push({derelict:'ECO: nave abandonada. No responde.',observer:'VEGA: objeto gigantesco sin firma hostil.',distress:'CANAL DESCONOCIDO: no regreses a Lázaro.'}[kind]);this.emit('unknown-event');
  }
 }
}
