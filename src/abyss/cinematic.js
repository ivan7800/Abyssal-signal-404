import {titanProfile} from './leviathan.js';
// CINEMATIC: deterministic presentation only; never alters collision or simulation state.
const cinemaClamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
const cinemaFreeze=rows=>Object.freeze(rows.map(r=>Object.freeze({...r,color:Object.freeze(r.color)})));
export const CINEMA_WEAPONS=cinemaFreeze([
{id:'standard',shape:'pulse',color:[.92,.76,.35],length:2.5,radius:.085},
{id:'scatter',shape:'fan',color:[1,.57,.24],length:1.55,radius:.10},
{id:'rapid',shape:'needle',color:[.49,.94,.72],length:3.3,radius:.05},
{id:'pierce',shape:'spear',color:[.88,.89,1],length:4.7,radius:.12},
{id:'missile',shape:'missile',color:[1,.62,.22],length:2.4,radius:.16},
{id:'plasma',shape:'orb',color:[.35,1,.50],length:1.8,radius:.24},
{id:'laser',shape:'beam',color:[.25,.95,1],length:6.4,radius:.08},
{id:'chain',shape:'arc',color:[.55,.65,1],length:3.2,radius:.13},
{id:'time',shape:'clock',color:[.8,.56,1],length:2.1,radius:.18},
{id:'singularity',shape:'void',color:[.7,.3,1],length:2.2,radius:.26},
{id:'entropy',shape:'shard',color:[1,.19,.30],length:3.8,radius:.18},
{id:'antimatter',shape:'lance',color:[1,.95,.62],length:4.6,radius:.28}
]);
export const CINEMA_SHIPS=cinemaFreeze([
{id:'lazaro',nose:1.9,span:1.6,sweep:-.85,tail:-1.3,engines:2,canopy:.68,color:[.43,.49,.51]},
{id:'phantom',nose:2.5,span:1.05,sweep:-1.6,tail:-1.65,engines:2,canopy:.42,color:[.43,.35,.72]},
{id:'leviathan',nose:1.4,span:2.1,sweep:-.45,tail:-1.6,engines:4,canopy:.85,color:[.63,.40,.22]},
{id:'seraphim',nose:2.0,span:2.0,sweep:.25,tail:-1.1,engines:2,canopy:.75,color:[.25,.65,.49]},
{id:'revenant',nose:1.65,span:1.45,sweep:-1.15,tail:-1.8,engines:3,canopy:.55,color:[.70,.29,.34]},
{id:'omega',nose:2.25,span:2.35,sweep:-.55,tail:-1.45,engines:4,canopy:.95,color:[.68,.74,.92]}
]);
const cinemaWeaponMap=new Map(CINEMA_WEAPONS.map(w=>[w.id,w]));
export function cinemaWeapon(id){return cinemaWeaponMap.get(id)||CINEMA_WEAPONS[0];}
export function cinemaShip(id){return CINEMA_SHIPS.find(s=>s.id===id)||CINEMA_SHIPS[0];}
export function cinemaBudget(quality='balanced',reduced=false){
 if(reduced)return {dust:0,fragments:4,lights:2,bursts:1,collapse:4};
 return quality==='low'?{dust:10,fragments:4,lights:3,bursts:3,collapse:12}:quality==='high'?{dust:48,fragments:16,lights:8,bursts:7,collapse:44}:{dust:24,fragments:8,lights:5,bursts:5,collapse:26};
}
export function cinemaAtmosphere(g,quality='balanced',reduced=false){
 const dim=Number.isInteger(g.mission?.dimension)?g.mission.dimension:g.level??0;
 const depth=cinemaClamp(dim,0,9),fear=cinemaClamp(1-(g.sanity??100)/100,0,1);
 return {density:1+depth*.035+fear*.18,nebula:reduced?.30:quality==='low'?.45:.76+depth*.024,phase:reduced?0:g.z*.0015};
}
export function cinemaLights(g,budget){
 const lights=[],push=(x,z,color,power)=>{if(lights.length<budget.lights&&Number.isFinite(x)&&Number.isFinite(z))lights.push({x,z,color,power});};
 for(const f of (g.fx??[]).slice(-budget.lights).reverse())if(['kill','armor','hit','gate'].includes(f.kind))push(f.x,f.z,f.kind==='gate'?[.28,.86,.81]:[1,.43,.20],.65*cinemaClamp(1-f.t/.65,0,1));
 if(g.boss&&!g.boss.done)push(g.boss.x,g.boss.z,g.guardian?.color??[1,.21,.16],.65);
 for(const b of (g.bullets??[]).slice(-budget.lights).reverse())push(b.x,b.z,cinemaWeapon(b.profile?.id).color,.25);
 return lights;
}
export function cinemaLit(color,x,z,lights){
 const c=color.slice();for(const q of lights){const d=(x-q.x)**2+((z-q.z)*.30)**2,w=q.power/(1+d*.17);for(let i=0;i<3;i++)c[i]=cinemaClamp(c[i]+q.color[i]*w*.27,0,1);}return c;
}
export function cinemaBurst(f,budget){
 const t=cinemaClamp(f.t,0,.65),fade=1-t/.65,n=f.kind==='kill'?budget.fragments:f.kind==='armor'?Math.min(5,budget.fragments):Math.min(3,budget.fragments);
 return Array.from({length:n},(_,i)=>{const a=i*2.399963+f.x*.17,d=t*(4+i%5*2);return {x:f.x+Math.cos(a)*d,y:1.25+Math.sin(a)*d*.55+t*1.3,z:f.z+Math.cos(a*1.7)*d,size:Math.max(.018,(.09+i%3*.04)*fade),fade};});
}
export function cinemaCollapse(age,budget){
 const t=cinemaClamp(age,0,2.4),fade=1-t/2.4;
 if(fade<=0)return [];
 return Array.from({length:budget.collapse},(_,i)=>{const a=i*2.399963,dist=.8+t*(2+i%7*.75);return {x:Math.cos(a)*dist,y:Math.sin(a)*dist*.7+1.4,z:Math.cos(a*2.1)*dist,size:Math.max(.025,(.14+i%4*.09)*fade),fade};});
}
export function cinemaNotice(g,state){
 if(state==='result')return {title:g.status==='won'?'EXTRACCIÓN CONFIRMADA':'SEÑAL PERDIDA',detail:g.status==='won'?(g.boss?.done&&titanProfile(g.guardian)?titanProfile(g.guardian).ending+' · ':'Expediente actualizado · ')+Math.round(g.score)+' puntos':'Integridad agotada · revisa tu estrategia'};
 if(state!=='playing')return null;
 if(g.boss&&g.bossClock<2.2)return {title:g.mission.boss,detail:'CONTACTO · '+(titanProfile(g.guardian)?.intro??'GUARDIÁN')};
 if(g.boss&&g.phaseLock>0)return {title:'FASE '+g.bossPhase,detail:'LA ENTIDAD SE TRANSFORMA'};
 if(g.time<2.6)return {title:g.mission.chronicleTitle??g.mission.name,detail:g.mission.subtitle??'INICIANDO INCURSIÓN'};
 return null;
}

// RC15: narrative presentation is independent of progression and save formats.
export const CINEMA_CAST=Object.freeze({
 ADA:Object.freeze({name:'Ada Ríos',role:'Piloto de reconocimiento',mark:'AR',pitch:1.04,rate:.92}),
 MARA:Object.freeze({name:'Mara Vidal',role:'Control de operaciones',mark:'MV',pitch:1.12,rate:.98}),
 VEGA:Object.freeze({name:'Dra. Inés Vega',role:'Investigación de resonancia',mark:'IV',pitch:.92,rate:.88}),
 SALVAT:Object.freeze({name:'Salvat',role:'Director del proyecto Lázaro',mark:'S',pitch:.78,rate:.82})
});
export const CINEMA_INTRO=Object.freeze([
 ['17 NOV 1981 · 03:17','La señal','El receptor registra un mensaje fechado mañana. En el módulo de control no queda nadie para explicarlo.'],
 ['ESTACIÓN LÁZARO · CONTROL','La expedición','Mara conserva el contacto. Vega advierte que las coordenadas cambian. Salvat ha desaparecido después de encender el emisor.'],
 ['NAVE DE RECONOCIMIENTO · ADA RÍOS','El umbral','Las puertas recuperan fragmentos de transmisión. Escucha las voces, protege la nave y decide qué merece regresar.']
].map(([label,title,text])=>Object.freeze({label,title,text})));
const cinemaEpilogues=Object.freeze({
 'story:seal':['La última cinta','Mara conserva la grabación bajo llave. Durante años nadie vuelve a abrir el canal.','silence'],
 'story:broadcast':['El expediente abierto','Los informes llegan a la prensa. Una estación sin antena responde con tres pulsos.','signal'],
 'story:return':['Los nombres','Vega revisa los registros liberados. Esta vez ninguna voz coincide con una fecha futura.','dawn'],
 'chronicle:seal':['Estación clausurada','La puerta permanece sellada. En el archivo físico, los nombres de los ausentes sobreviven al silencio.','silence'],
 'chronicle:transmit':['La prueba','La comisión recibe las grabaciones. El último pulso no tiene origen detectable.','signal'],
 'chronicle:return':['Memorias separadas','Mara termina el inventario. Ninguna cinta reproduce ya su propia voz antes de hablar.','dawn'],
 'chronicle:exile':['Al otro lado','Ada vigila el umbral. Salvat apaga el último receptor para que el camino no vuelva a abrirse.','exile'],
 'chronicle:dawn':['Una mañana sin eco','La última transmisión termina. Mara espera una repetición que nunca llega.','dawn']
});
export function cinemaEpilogue(mode,id){const key=mode+':'+id;if(!Object.hasOwn(cinemaEpilogues,key))return null;const [title,text,scene]=cinemaEpilogues[key];return {title,text,scene};}
export function cinemaRadio(message){const m=typeof message==='string'?message.match(/^(ADA|MARA|VEGA|SALVAT):\s*(.*)$/s):null;return m?{id:m[1],...CINEMA_CAST[m[1]],text:m[2]}:null;}
export function cinemaLocalVoice(speech){try{return speech?.getVoices?.().find(v=>v.localService===true&&/^es(?:[-_]|$)/i.test(v.lang))??null;}catch{return null;}}
export function cinemaSpeak(message,speech,Utterance,volume){
 const who=cinemaRadio(message),voice=cinemaLocalVoice(speech);
 if(!who||!voice||typeof Utterance!=='function'||!Number.isFinite(volume)||volume<=0)return false;
 try{const u=new Utterance(who.text.slice(0,600));u.voice=voice;u.lang=voice.lang;u.pitch=who.pitch;u.rate=who.rate;u.volume=Math.min(1,volume);speech.cancel();speech.speak(u);return true;}catch{return false;}
}

// RC17: projected geometry for the hangar, independent of the live renderer.
export function commandShipMesh(id,angle=0){
 const q=cinemaShip(id),a=Number.isFinite(angle)?angle:0;
 const pts=[[0,.22,q.nose],[0,q.canopy,-.35],[-q.span,.04,q.sweep],[q.span,.04,q.sweep],[0,.2,q.tail],[-.48,-.16,-.65],[.48,-.16,-.65]];
 const proj=([x,y,z])=>{const u=x*Math.cos(a)+z*Math.sin(a),v=z*Math.cos(a)-x*Math.sin(a);return [150+u*43,85-y*45-v*22,v];};
 const p=pts.map(proj),faces=[[0,1,2],[0,3,1],[2,1,4],[1,3,4],[0,2,5],[0,6,3],[2,4,5],[3,6,4],[5,4,6],[0,5,6]];
 return faces.map((f,i)=>({points:f.map(j=>p[j].slice(0,2)),depth:f.reduce((s,j)=>s+p[j][2],0)/3,color:q.color.map(c=>Math.round(255*Math.min(1,c*(.66+(i%4)*.22))))})).sort((a,b)=>a.depth-b.depth);
}
export function commandMapState(cleared,dimension){
 const n=Number.isInteger(cleared)?Math.max(0,Math.min(30,cleared)):0;
 if(!Number.isInteger(dimension)||dimension<0||dimension>9)return null;
 const completed=Math.max(0,Math.min(3,n-dimension*3));
 return {completed,locked:dimension*3>n,target:dimension*3+Math.min(2,completed)};
}
