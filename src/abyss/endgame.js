import {AbyssGame} from './game.js';
import {DESCENT_MISSIONS,DESCENT_WEAPONS} from './descent.js';
import {ENEMIES} from '../engine/core.js';
import {ABOMINATIONS} from './leviathan.js';
const endModes=['descent','tactical','unknown','rogue','daily','bossrush','story','survival','ngplus','challenge'];
const endKeys=['attempts','wins','losses','kills','gates','jumps','pickups','seconds','score','bosses'];
const endInt=(v,max=1e9)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export const END_CHALLENGES=Object.freeze([
 {id:'blackout',name:'APAGÓN · sin reparación',index:9,detail:'Sin suministros defensivos ni recuperación automática.'},
 {id:'horde',name:'HORDA · enemigos reforzados',index:18,detail:'Más resistencia en los enemigos del recorrido.'},
 {id:'final',name:'ÚLTIMO ECO · guardián reforzado',index:29,detail:'Núcleo con un 50% más de vida.'}
].map(Object.freeze));
export function endgameNormalize(raw){
 const r=raw&&typeof raw==='object'?raw:{},stats=Object.fromEntries(endKeys.map(k=>[k,endInt(r.stats?.[k])]));
 const weapons=Object.fromEntries(DESCENT_WEAPONS.map(w=>[w.id,endInt(r.weapons?.[w.id])]));
 const modes=Object.fromEntries(endModes.map(m=>[m,endInt(r.modes?.[m])]));
 const enemies=Object.keys(ENEMIES).filter(k=>Array.isArray(r.enemies)&&r.enemies.includes(k));
 const guardians=ABOMINATIONS.filter(g=>Array.isArray(r.guardians)&&r.guardians.includes(g.id)).map(g=>g.id);
 const endings=['seal','transmit','return','exile','dawn'].filter(k=>Array.isArray(r.endings)&&r.endings.includes(k));
 const ng=[];for(const n of Array.isArray(r.ng)?r.ng.slice(0,30):[]){if(!Number.isSafeInteger(n)||n<0)break;ng.push(endInt(n));}
 const challenges=Object.fromEntries(END_CHALLENGES.map(c=>[c.id,Number.isSafeInteger(r.challenges?.[c.id])&&r.challenges[c.id]>=0?endInt(r.challenges[c.id]):null]));
 return {stats,weapons,modes,enemies,guardians,endings,ng:endings.length?ng:[],challenges:endings.length?challenges:Object.fromEntries(END_CHALLENGES.map(c=>[c.id,null])),achievements:END_ACHIEVEMENTS.filter(a=>Array.isArray(r.achievements)&&r.achievements.includes(a.id)).map(a=>a.id)};
}
export function endgameUnlocked(save){return !!(save.chronicles?.ending||save.endgame?.endings?.length);}
export function endgameMission(mode,index){
 const challenge=mode==='challenge'?END_CHALLENGES[index]:null;
 if(mode!=='ngplus'&&!challenge)throw new RangeError('Desafío inválido');
 const base=DESCENT_MISSIONS[challenge?.index??index];if(!base)throw new RangeError('Sector inválido');
 const harsh=mode==='ngplus'||challenge?.id==='blackout';
 return {...base,name:(challenge?.name??'NUEVA PARTIDA+ · '+base.name),subtitle:challenge?.detail??'Entidades reforzadas · sin recuperación automática',objects:base.objects.filter(o=>!harsh||!['repair','shield','guard'].includes(o.kind)).map(o=>({...o})),hp:Math.ceil(base.hp*(mode==='ngplus'?1.25:challenge?.id==='final'?1.5:1)),messages:['MARA: el archivo ha cambiado. '+(challenge?.detail??'No habrá recuperación automática.'),base.messages[1],base.messages[2]]};
}
export class EndgameGame extends AbyssGame{
 constructor(mode,index,difficulty,loadout,save){
  if(!endgameUnlocked(save)||mode==='ngplus'&&index>Math.min(29,endgameNormalize(save.endgame).ng.length))throw new Error('Expedición bloqueada');
  const m=endgameMission(mode,index);super(mode==='challenge'?END_CHALLENGES[index].index:index,difficulty,m,loadout);this.endMode=mode;this.endIndex=index;
  if(mode==='ngplus'||END_CHALLENGES[index]?.id==='blackout')this.difficulty.recovery=0;
  if(mode==='ngplus'||END_CHALLENGES[index]?.id==='horde')for(const o of this.objects)if(ENEMIES[o.kind]){o.hp+=mode==='ngplus'?1:2;o.elite=true;}
 }
}
export function endgameRecord(raw,g,mode){
 const r=endgameNormalize(raw);
 if(!endModes.includes(mode)||!g||!['won','lost'].includes(g.status))return r;
 const win=g.status==='won',add=(k,v)=>{r.stats[k]=endInt(r.stats[k]+endInt(v));};
 add('attempts',1);add(win?'wins':'losses',1);for(const k of ['kills','gates','jumps','pickups','score'])add(k,g[k]);add('seconds',g.time);
 if(win){r.modes[mode]=endInt(r.modes[mode]+1);const id=g.weaponProfile?.id;if(Object.hasOwn(r.weapons,id))r.weapons[id]=endInt(r.weapons[id]+1);if(g.boss?.done){add('bosses',1);if(g.guardian&&!r.guardians.includes(g.guardian.id))r.guardians.push(g.guardian.id);}}
 for(const k of g.defeatedKinds??[])if(Object.hasOwn(ENEMIES,k)&&!r.enemies.includes(k))r.enemies.push(k);
 if(win&&g instanceof EndgameGame&&g.endMode===mode&&r.endings.length){
  if(mode==='ngplus'&&g.endIndex<=r.ng.length)r.ng[g.endIndex]=Math.max(r.ng[g.endIndex]??0,endInt(g.score));
  if(mode==='challenge'){const c=END_CHALLENGES[g.endIndex];r.challenges[c.id]=Math.max(r.challenges[c.id]??0,endInt(g.score));}
 }
 return endgameNormalize(r);
}
const endBest=(map,key)=>Math.max(0,...Object.values(map??{}).map(r=>r?.[key]??0));
const endTactical=s=>new Set(Object.values(s.tactical??{}).flatMap(rows=>Array.isArray(rows)?rows.flatMap((r,i)=>r?[i]:[]):[])).size;
const endRanks=s=>new Set(Object.values(s.tactical??{}).flatMap(rows=>Array.isArray(rows)?rows.flatMap((r,i)=>r?.rank==='S'?[i]:[]):[])).size;
const endRows=[
 ['training','Academia','Completa el entrenamiento',s=>s.training===true],
 ['contact','Primer contacto','Supera 1 sector DESCENT',s=>s.descent.scores.length>=1],
 ['depth3','Tres umbrales','Supera 3 sectores DESCENT',s=>s.descent.scores.length>=3],
 ['depth15','Cartógrafo','Supera 15 sectores DESCENT',s=>s.descent.scores.length>=15],
 ['depth30','Testigo del origen','Supera 30 sectores DESCENT',s=>s.descent.scores.length===30],
 ['million','Un millón de ecos','Acumula 1.000.000 puntos de DESCENT',s=>s.descent.scores.reduce((a,b)=>a+b,0)>=1000000],
 ['files10','Archivista I','Recupera 10 documentos CHRONICLES',s=>s.chronicles.docs.length>=10],
 ['files30','Archivista II','Recupera 30 documentos CHRONICLES',s=>s.chronicles.docs.length>=30],
 ['files50','Archivista III','Recupera 50 documentos CHRONICLES',s=>s.chronicles.docs.length===50],
 ['ending','El último mensaje','Elige un final CHRONICLES',s=>s.endgame.endings.length>=1],
 ['endings','Cinco realidades','Registra los cinco finales',s=>s.endgame.endings.length===5],
 ['signals','Radiofaro','Recupera 10 señales UNKNOWN',s=>s.unknown.records.length===10],
 ['artifacts','Coleccionista','Recupera 10 artefactos UNKNOWN',s=>s.unknown.artifacts.length===10],
 ['secrets','Frecuencias selladas','Completa los 3 sectores secretos',s=>s.unknown.cleared.length===3],
 ['tact1','Operador','Completa un contrato táctico',s=>endTactical(s)>=1],
 ['tact12','Comandante','Completa los 12 contratos',s=>endTactical(s)===12],
 ['tactS','Precisión absoluta','Rango S en los 12 contratos',s=>endRanks(s)===12],
 ['survival','Resistencia','Completa 10 oleadas',s=>endBest(s.survival,'waves')>=10],
 ['rogue3','Explorador','Alcanza 3 sectores de expedición',s=>endBest(s.rogue.best,'depth')>=3],
 ['rogue9','Veterano dimensional','Alcanza 9 sectores de expedición',s=>endBest(s.rogue.best,'depth')>=9],
 ['rogue15','Más allá del vacío','Alcanza 15 sectores de expedición',s=>endBest(s.rogue.best,'depth')>=15],
 ['daily','Hoy no','Completa un desafío diario',s=>endBest(s.rogue.daily,'depth')>=3],
 ['rush','Cazadioses','Completa Boss Rush',s=>endBest(s.rogue.rush,'depth')>=10],
 ['ng1','Regreso','Supera el primer sector NG+',s=>s.endgame.ng.length>=1],
 ['ng30','Eterno retorno','Completa 30 sectores NG+',s=>s.endgame.ng.length===30],
 ['challenge','Expediente negro','Completa los 3 desafíos finales',s=>Object.values(s.endgame.challenges).every(n=>n!==null)],
 ['wins10','Piloto de pruebas','Gana 10 incursiones registradas',s=>s.endgame.stats.wins>=10],
 ['wins50','As de Lázaro','Gana 50 incursiones registradas',s=>s.endgame.stats.wins>=50],
 ['kills100','Interceptor','Elimina 100 entidades registradas',s=>s.endgame.stats.kills>=100],
 ['kills1000','Extinción','Elimina 1000 entidades registradas',s=>s.endgame.stats.kills>=1000],
 ['gates100','Umbrales','Cruza 100 puertas registradas',s=>s.endgame.stats.gates>=100],
 ['gates500','Entre mundos','Cruza 500 puertas registradas',s=>s.endgame.stats.gates>=500],
 ['jumps100','Levitación','Realiza 100 saltos registrados',s=>s.endgame.stats.jumps>=100],
 ['pickups100','Chatarrero','Recoge 100 potenciadores registrados',s=>s.endgame.stats.pickups>=100],
 ['hour','Hora imposible','Acumula 3600 segundos de incursiones cerradas',s=>s.endgame.stats.seconds>=3600],
 ['bestiary','Naturalista','Registra los 30 tipos de enemigos derrotados',s=>s.endgame.enemies.length===Object.keys(ENEMIES).length],
 ['guardians','Anatomista','Derrota los 10 guardianes diferenciados',s=>s.endgame.guardians.length===10],
 ['master','Arsenal completo','Gana con las 12 armas',s=>Object.values(s.endgame.weapons).every(n=>n>=1)]
];
export const END_ACHIEVEMENTS=Object.freeze([...endRows,...DESCENT_WEAPONS.map(w=>['weapon-'+w.id,'Dominio · '+w.name,'Gana 5 incursiones con '+w.name,s=>s.endgame.weapons[w.id]>=5])].map(([id,name,detail,test])=>Object.freeze({id,name,detail,test})));
export function endgameSync(save){
 const r=endgameNormalize(save.endgame);
 if(save.chronicles?.ending&&!r.endings.includes(save.chronicles.ending))r.endings.push(save.chronicles.ending);
 const view={...save,endgame:r};for(const a of END_ACHIEVEMENTS)if(a.test(view)&&!r.achievements.includes(a.id))r.achievements.push(a.id);
 return endgameNormalize(r);
}
