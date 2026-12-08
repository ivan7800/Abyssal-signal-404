import {AbyssGame} from './game.js';
import {DESCENT_MISSIONS} from './descent.js';
import {ENEMIES,clamp} from '../engine/core.js';
// Thirty relics: ten families, three magnitudes. Stacks are bounded and each effect is applied to simulation.
const rogueFamilies=[
 ['cadence','Refrigeración','reduce el intervalo de disparo',.09],
 ['damage','Potencia','aumenta el daño por proyectil',.35],
 ['steer','Maniobra','aumenta la velocidad lateral',.10],
 ['armor','Blindaje','prolonga la invulnerabilidad tras impacto',.12],
 ['focus','Cordura','reduce el desgaste mental',.10],
 ['gate','Resonancia','recupera cordura adicional en puertas',3],
 ['repair','Restauración','recupera integridad al iniciar una ruta',1],
 ['score','Eco','multiplica puntos obtenidos',.12],
 ['range','Velocidad de proyectil','acelera los proyectiles',.12],
 ['salvage','Absorción','recupera cordura al destruir enemigos',2]
];
export const ROGUE_RELICS=Object.freeze(rogueFamilies.flatMap(([family,name,detail,value],i)=>[1,2,3].map(tier=>Object.freeze({id:'r'+i+'-'+tier,family,tier,name:name+' '+['I','II','III'][tier-1],detail,value:value*tier}))));
export const ROGUE_PATHS=Object.freeze([{id:'pilot',name:'Piloto',detail:'Maniobra y protección'},{id:'gunner',name:'Artillero',detail:'Cadencia y daño'},{id:'scholar',name:'Investigador',detail:'Cordura y puntuación'}].map(Object.freeze));
const rogueDiff=['relaxed','balanced','classic'];
const rogueModes=['rogue','daily','bossrush'];
const rogueInt=(v,max)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0;
export function rogueDay(date=new Date()){return date.toISOString().slice(0,10);}
export function rogueSeed(text){let n=2166136261;for(const c of String(text))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n;}
function rogueRandom(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function rogueNormalize(raw){
 const out={best:{},rush:{},daily:{},path:ROGUE_PATHS.some(p=>p.id===raw?.path)?raw.path:'pilot'};
 const record=r=>({depth:rogueInt(r?.depth,1000000),score:rogueInt(r?.score,1e9)});
 for(const d of rogueDiff){out.best[d]=record(raw?.best?.[d]);out.rush[d]=record(raw?.rush?.[d]);}
 const days=Object.keys(raw?.daily??{}).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-30);
 for(const d of days)out.daily[d]=record(raw.daily[d]);
 return out;
}
export function rogueRank(raw){return Math.min(3,Math.floor(Math.max(...Object.values(rogueNormalize(raw).best).map(r=>r.depth))/3));}
export function rogueStart(mode,difficulty,seed,raw,day=rogueDay(),starter=null){
 if(!rogueModes.includes(mode))throw new RangeError('Modo inválido');
 const d=mode==='daily'?'balanced':rogueDiff.includes(difficulty)?difficulty:'balanced',meta=rogueNormalize(raw);
 const relics=mode==='rogue'&&ROGUE_RELICS.some(r=>r.id===starter&&r.tier===1)?[starter]:[];
 return {mode,difficulty:d,seed:mode==='daily'?rogueSeed(day):seed>>>0,day:mode==='daily'?day:'',depth:0,score:0,shields:5,sanity:100,relics,path:meta.path,rank:mode==='rogue'?rogueRank(meta):0,offers:[],ended:false,won:false};
}
export function rogueOffers(run){
 const rng=rogueRandom(rogueSeed(run.seed+':offer:'+run.depth)),pool=ROGUE_RELICS.filter(r=>!run.relics.includes(r.id)),out=[];
 while(pool.length&&out.length<3){const i=Math.floor(rng()*pool.length);out.push(pool.splice(i,1)[0].id);}
 return out;
}
export function rogueChoose(run,id){if(run.ended||!run.offers.includes(id)||run.relics.includes(id))return run;return {...run,relics:[...run.relics,id],offers:[]};}
export function rogueEffects(run){
 const e={cadence:0,damage:0,steer:0,armor:0,focus:0,gate:0,repair:0,score:0,range:0,salvage:0};
 for(const r of ROGUE_RELICS)if(run.relics.includes(r.id))e[r.family]+=r.value;
 const rank=run.rank||0;if(run.path==='pilot'){e.steer+=rank*.07;e.armor+=rank*.08;}if(run.path==='gunner'){e.cadence+=rank*.04;e.damage+=rank*.15;}if(run.path==='scholar'){e.focus+=rank*.06;e.score+=rank*.06;}
 return {...e,cadence:Math.min(.55,e.cadence),focus:Math.min(.8,e.focus),repair:Math.min(2,e.repair),gate:Math.min(12,e.gate),salvage:Math.min(10,e.salvage)};
}
export function rogueMission(run){
 const rng=rogueRandom(rogueSeed(run.seed+':route:'+run.depth)),rush=run.mode==='bossrush',dim=rush?run.depth%10:Math.floor(rng()*10);
 const boss=rush||run.depth%3===2,base=DESCENT_MISSIONS[dim*3+(boss?2:0)],length=rush?520:1050+Math.floor(rng()*400)+Math.min(500,run.depth*15);
 const modifier=rush?'Arena':['Normal','Élite','Fractura','Recursos escasos'][Math.floor(rng()*4)];
 const objects=[],add=(kind,x,z,extra={})=>objects.push({kind,x,z,phase:0,...extra});
 const kinds=Object.keys(ENEMIES);
 for(let z=100,j=0;z<length-(boss?220:90);z+=110,j++){
  const x=j===0?0:Math.round((rng()-.5)*8);add('gate',x,z);
  if(!rush&&j>0){add(kinds[Math.floor(rng()*kinds.length)],-x,z+34,{elite:modifier==='Élite'&&j%2===0});if(j%3===1)add('rock',x>0?-9:9,z+60);}
  if(!rush&&modifier!=='Recursos escasos'&&j%4===0)add('repair',x,z+22);
 }
 const zones=[{...base.zones[0],start:0,k:0,amp:0,ring:false}];
 if(!rush&&modifier==='Fractura')zones.push({...base.zones[1],start:Math.floor(length*.45),k:.035,amp:.3,ring:false});
 return {...base,name:(rush?'BOSS RUSH':'EXPEDICIÓN')+' · '+(run.depth+1)+' · '+base.name,subtitle:modifier,length,zones,objects,bossEncounter:boss,hp:base.hp+Math.min(18,Math.floor(run.depth/3)*2),messages:['MARA: sector '+(run.depth+1)+' · '+modifier,'VEGA: conserva recursos para el siguiente umbral.','ADA: aproximación al punto de extracción.'],anomalies:[]};
}
export class RogueGame extends AbyssGame{
 constructor(run){
  if(run.ended||run.offers.length)throw new Error('Elige una mejora antes de continuar');
  const m=rogueMission(run);super(m.dimension*3+(m.bossEncounter?2:0),run.difficulty,m,{id:'standard',tier:1});
  this.rogueRun=run;this.relicEffects=rogueEffects(run);const e=this.relicEffects;
  this.shields=Math.min(5,run.shields+e.repair);this.sanity=run.sanity;this.difficulty.recovery=0;
  this.steerBase*=1+e.steer;this.difficulty.inv*=1+e.armor;this.sanityDrain*=1-e.focus;
  this.weaponProfile.cadence*=1-e.cadence;this.weaponProfile.damage=1+e.damage;this.weaponProfile.speed=180*(1+e.range);
  for(const o of this.objects)if(o.elite&&ENEMIES[o.kind])o.hp+=2;
 }
 award(points){super.award(points*(1+(this.relicEffects?.score??0)));}
 damageEnemy(o,pose,damage=1){const before=o.done;super.damageEnemy(o,pose,damage);if(!before&&o.done&&this.relicEffects)this.sanity=clamp(this.sanity+this.relicEffects.salvage,0,100);}
 step(dt,input={}){const gates=this.gates;super.step(dt,input);if(this.gates>gates)this.sanity=clamp(this.sanity+(this.gates-gates)*this.relicEffects.gate,0,100);}
}
export function rogueAdvance(run,g){
 if(run.ended||run.offers.length||!['won','lost'].includes(g.status)||g.rogueRun!==run)return run;
 const depth=run.depth+Number(g.status==='won'),limit=run.mode==='daily'?3:run.mode==='bossrush'?10:1000000;
 const ended=g.status==='lost'||depth>=limit;
 const next={...run,depth,score:Math.min(1e9,run.score+Math.round(g.score)),shields:clamp(g.shields,0,5),sanity:clamp(g.sanity,0,100),ended,won:ended&&g.status==='won',offers:[]};
 if(!ended&&g.status==='won')next.offers=rogueOffers(next);return next;
}
export function rogueRecord(raw,run){
 const out=rogueNormalize(raw),next={depth:rogueInt(run.depth,1000000),score:rogueInt(run.score,1e9)};
 const map=run.mode==='daily'?out.daily:run.mode==='bossrush'?out.rush:out.best,key=run.mode==='daily'?run.day:run.difficulty;
 if(!rogueModes.includes(run.mode)||!key)return out;
 const prev=map[key];if(!prev||next.depth>prev.depth||next.depth===prev.depth&&next.score>prev.score)map[key]=next;
 return rogueNormalize(out);
}
