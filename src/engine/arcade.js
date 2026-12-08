import {Game,LEVELS,clamp} from './core.js';

export const MODE_INFO=Object.freeze({
  normal:{name:'Normal',description:'Selecciona un sector desbloqueado. Recupera los escudos al empezar cada sector.'},
  pure:{name:'Pure',description:'Desde el sector 01. Puntuación y escudos acumulados hasta completar los 50 sectores o perder la partida.'},
  endurance:{name:'Endurance',description:'Desde el sector 01 con tres escudos. No hay escudos de recuperación ni reparaciones.'}
});
export const ARCADE_KEY='hyper81-arcade-r10';
export const ACHIEVEMENTS=Object.freeze({
  first:'Primer sector',score:'100.000 puntos',gates:'32 puertas en un sector',kills:'100 enemigos en una partida',complete:'Sector 50 completado'
});
const validMode=m=>Object.hasOwn(MODE_INFO,m)?m:'normal';
const count=n=>Number.isFinite(n)&&n>=0?Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n)):0;
export function readArcadeStats(storage,legacyBest=0){
  let saved={};try{saved=JSON.parse(storage?.getItem(ARCADE_KEY)||'{}')||{}}catch{}
  const result={};
  for(const name of Object.keys(MODE_INFO)){
    const row=saved[name]||{};result[name]={};
    for(const key of ['started','finished','best','sectors','gates','kills','seconds'])result[name][key]=count(row[key]);
    result[name].achievements=Array.isArray(row.achievements)?[...new Set(row.achievements.filter(k=>Object.hasOwn(ACHIEVEMENTS,k)))]:[];
  }
  result.normal.best=Math.max(result.normal.best,count(legacyBest));return result;
}
export function saveArcadeStats(storage,stats){try{storage?.setItem(ARCADE_KEY,JSON.stringify(stats));return true}catch{return false}}

export class ArcadeRun{
  constructor(game=new Game()){this.game=game;this.cancel()}
  cancel(){this.kind='normal';this.total=0;this.kills=0;this.gates=0;this.seconds=0;this.completed=0;this.result=null;this.active=false}
  begin(kind='normal',selected=0,difficulty='classic'){
    this.cancel();this.kind=validMode(kind);this.active=true;
    const level=this.kind==='normal'?clamp(Math.trunc(Number(selected)||0),0,LEVELS.length-1):0;
    this.game.reset(level,this.kind==='normal'?difficulty:'classic');if(this.kind==='endurance'){this.game.shields=3;this.removeRecovery()}return this.game;
  }
  removeRecovery(){this.game.objects=this.game.objects.filter(o=>o.kind!=='shield'&&o.kind!=='repair')}
  get score(){return this.active?this.total+(this.result?0:this.game.score):0}
  get pending(){return this.active&&this.kind!=='normal'&&this.result?.status==='won'&&this.result.level<LEVELS.length-1}
  finish(){
    if(!this.active||this.result||!['won','lost'].includes(this.game.status))return null;
    const g=this.game;this.total+=g.score;this.kills+=g.kills;this.gates+=g.gates;this.seconds+=g.time;
    if(g.status==='won')this.completed++;
    this.result=Object.freeze({kind:this.kind,level:g.level,status:g.status,stageScore:g.score,stageKills:g.kills,stageGates:g.gates,stageSeconds:g.time,total:this.total,kills:this.kills,gates:this.gates,seconds:this.seconds,completed:this.completed,shields:g.shields,terminal:this.kind==='normal'||g.status==='lost'||g.level===LEVELS.length-1});
    return this.result;
  }
  advance(){
    if(!this.pending)return false;
    const next=this.result.level+1,shields=this.result.shields;
    this.game.reset(next);this.game.shields=shields;if(this.kind==='endurance')this.removeRecovery();this.result=null;return true;
  }
}
export function recordArcadeStage(stats,result){
  if(!result)return [];
  const row=stats[result.kind];row.best=Math.max(row.best,count(result.total));row.kills+=count(result.stageKills);row.gates+=count(result.stageGates);row.seconds+=count(result.stageSeconds);
  if(result.status==='won')row.sectors++;if(result.terminal)row.finished++;
  const earned=[];const unlock=(k,ok)=>{if(ok&&!row.achievements.includes(k)){row.achievements.push(k);earned.push(k)}};
  unlock('first',result.completed>0);unlock('score',result.total>=100000);unlock('gates',result.stageGates>=32);unlock('kills',result.kills>=100);unlock('complete',result.status==='won'&&result.level===LEVELS.length-1);return earned;
}
