import {AbyssGame} from './game.js';
import {DESCENT_MISSIONS} from './descent.js';
import {enemyPose,lateralDelta} from '../engine/core.js';

const tacticalCards=[
 ['assault','Asalto','Destruye tres núcleos hostiles',3,'kill'],
 ['escape','Huida','Cruza cuatro umbrales para romper la persecución',4,'gate'],
 ['rescue','Rescate','Recoge tres cápsulas de supervivientes',3,'pickup'],
 ['stealth','Infiltración','Cruza tres sensores sin disparar ni recibir daño',3,'gate'],
 ['research','Investigación','Escanea cuatro anomalías y conserva 40% de cordura',4,'gate'],
 ['escort','Escolta','Mantén la formación en cuatro balizas (mínimo tres)',3,'gate'],
 ['deadline','Contrarreloj','Cruza dos balizas y alcanza la salida antes del colapso',2,'gate'],
 ['sabotage','Sabotaje','Destruye cuatro reactores protegidos',4,'kill'],
 ['pursuit','Persecución','Intercepta dos entidades móviles antes de que escapen',2,'kill'],
 ['ambush','Emboscada','Destruye cinco atacantes y recibe como máximo tres impactos',5,'kill'],
 ['relic','Recolección','Recupera cuatro reliquias de energía',4,'pickup'],
 ['leviathan','Leviatán','Cruza tres umbrales internos y destruye el guardián',3,'gate']
];
export const TACTICAL_MISSIONS=Object.freeze(tacticalCards.map(([id,title,brief,required,kind],i)=>{
 const base=DESCENT_MISSIONS[(i%10)*3+(id==='leviathan'?2:0)];
 const count=id==='escort'?4:required,length=1100+(id==='leviathan'?400:0),objects=[];
 const add=(kind,x,z,role)=>objects.push({kind,x,z,phase:0,...(role?{tacticalRole:role}:{})});
 const lanes=[0,-3,3,0,-3];
 for(let j=0;j<count;j++){
  const z=155+j*160,x=lanes[j];
  if(kind==='kill')add(id==='pursuit'?'comet':id==='ambush'?'orb':'anchor',x,z,'primary');
  else if(kind==='pickup')add('repair',x,z,'primary');
  else add('gate',x,z,'primary');
  if(['sabotage','ambush'].includes(id))add('orb',x===0?5:-x,z+48);
  if(['stealth','escape','escort','deadline'].includes(id))add('rock',j%2===0?9:-9,z+55);
 }
 add('gate',0,80,'secondary');add('gate',0,length-(id==='leviathan'?240:125),'secondary');
 if(id==='deadline'){for(const z of [290,610,820])add('boost',0,z);}
 if(id==='research')add('shield',0,880);
 const tactical=Object.freeze({id,title,brief,required,kind,count});
 return Object.freeze({...base,name:'TACTICAL '+String(i+1).padStart(2,'0')+' · '+title,subtitle:brief,length,bossEncounter:id==='leviathan',zones:[{name:title,start:0,style:base.zones[0].style,k:0,amp:0,hue:base.zones[0].hue,ring:false}],objects:objects.sort((a,b)=>a.z-b.z),messages:['MARA: '+brief,'VEGA: comprueba las balizas y el objetivo del HUD.','ADA: aproximación al punto de extracción.'],anomalies:[],tactical});
}));
const rankValue={C:1,B:2,A:3,S:4};
export function tacticalNormalize(raw){
 const out={};
 for(const d of ['relaxed','balanced','classic']){
  const rows=raw?.[d];out[d]=TACTICAL_MISSIONS.map((_,i)=>{
   const r=rows?.[i];return r&&Object.hasOwn(rankValue,r.rank)&&Number.isSafeInteger(r.score)&&r.score>=0?{rank:r.rank,score:Math.min(1e9,r.score)}:null;
  });
 }
 return out;
}
export function tacticalRecord(raw,difficulty,index,result){
 const out=tacticalNormalize(raw);
 if(!Object.hasOwn(out,difficulty)||!Number.isInteger(index)||index<0||index>=TACTICAL_MISSIONS.length||!result||!Object.hasOwn(rankValue,result.rank)||!Number.isSafeInteger(result.score)||result.score<0)return out;
 const prev=out[difficulty][index],next={rank:result.rank,score:Math.min(1e9,result.score)};
 if(!prev||rankValue[next.rank]>rankValue[prev.rank]||next.rank===prev.rank&&next.score>prev.score)out[difficulty][index]=next;
 return out;
}
export class TacticalGame extends AbyssGame{
 constructor(index,difficulty,loadout){
  const m=TACTICAL_MISSIONS[index];if(!m)throw new RangeError('Contrato inválido');
  super(index,difficulty,m,loadout);
  this.contract=m.tactical;this.contractTargets=this.objects.filter(o=>o.tacticalRole);
  this.completedTargets=new Set();this.hits=0;this.escortHull=3;this.pressure=0;this.detected=false;this.contractFailure='';this.contractResult=null;
  this.deadline=m.length/this.difficulty.base*1.03;
  if(this.contract.id==='stealth')this.difficulty.autofire=false;
 }
 mark(o){if(o&&o.tacticalRole)this.completedTargets.add(o.id);}
 get primary(){return this.contractTargets?.filter(o=>o.tacticalRole==='primary'&&this.completedTargets.has(o.id)).length??0;}
 get secondary(){return this.contractTargets?.filter(o=>o.tacticalRole==='secondary'&&this.completedTargets.has(o.id)).length??0;}
 emit(kind,x=this.x,z=this.z){
  super.emit(kind,x,z);
  if(!this.contract)return;
  if(kind==='gate')this.mark(this.contractTargets.find(o=>o.kind==='gate'&&o.z===z));
  if(kind==='hit'){this.hits++;if(this.contract.id==='stealth')this.detected=true;}
  if(kind==='fire'&&this.contract.id==='stealth')this.detected=true;
 }
 damageEnemy(o,pose,damage=1){super.damageEnemy(o,pose,damage);if(this.contract&&o.done&&o.hp===0)this.mark(o);}
 activate(kind){super.activate(kind);if(this.contract&&kind==='repair')this.mark(this.contractTargets.find(o=>o.kind===kind&&o.done&&o.z<=this.z&&this.z-o.z<10&&!this.completedTargets.has(o.id)));}
 fail(reason){this.contractFailure=reason;this.status='lost';this.events=this.events.filter(e=>e!=='win');}
 get objective(){
  if(!this.contract)return super.objective;
  if(this.contractFailure)return this.contractFailure;
  const c=this.contract,extra=c.id==='deadline'?' · '+Math.max(0,this.deadline-this.time).toFixed(1)+' s':c.id==='escort'?' · Escolta '+this.escortHull+'/3':c.id==='escape'?' · Amenaza '+this.pressure+'/3':c.id==='stealth'?' · SILENCIO':c.id==='ambush'?' · Impactos '+this.hits+'/3':'';
  return c.title.toUpperCase()+' · '+this.primary+'/'+c.required+extra+(this.boss?' · núcleo del guardián':'');
 }
 get guidance(){
  if(!this.contract||this.boss)return '';
  const o=this.contractTargets.find(o=>!o.done&&o.z>this.z);
  if(!o)return 'EXTRACCIÓN →';
  const x=o.tacticalRole==='primary'&&this.contract.kind==='kill'?enemyPose(o,this.z,this.zones).x:o.x,d=lateralDelta(x,this.x,this.z,this.zones);
  return (d<-1?'←':d>1?'→':'◆')+' '+Math.round(Math.max(0,o.z-this.z))+' m · '+(o.tacticalRole==='secondary'?'BONUS · CRUZA':this.contract.kind==='kill'?'DISPARA':this.contract.kind==='pickup'?'RECOGE':'CRUZA');
 }
 step(dt,input={}){
  if(this.status!=='playing')return;
  const prev=this.z;super.step(dt,input);const c=this.contract;
  if(this.status==='lost')return;
  for(const o of this.contractTargets){
   if(o.tacticalRole!=='primary'||o.z<=prev||o.z>this.z||this.completedTargets.has(o.id))continue;
   if(c.id==='escort')this.escortHull--;
   if(c.id==='escape'){this.pressure++;if(this.pressure>=3){this.fail('La entidad ha alcanzado la nave.');return;}}
  }
  if(this.detected){this.fail('Infiltración fallida: detectado.');return;}
  if(c.id==='escort'&&this.escortHull<=0){this.fail('Escolta perdida.');return;}
  if(c.id==='deadline'&&this.time>this.deadline){this.fail('El túnel ha colapsado.');return;}
  if(c.id==='ambush'&&this.hits>3){this.fail('Demasiados impactos.');return;}
  if(this.status!=='won')return;
  if(this.primary<c.required||(c.id==='research'&&this.sanity<40)){this.fail('Extracción sin completar el objetivo.');return;}
  const rank=this.hits===0&&this.secondary===2?'S':this.hits<=1&&this.secondary>=1?'A':this.hits<=2?'B':'C';
  const bonus=({S:3000,A:2000,B:1000,C:500})[rank];this.score+=bonus;
  this.contractResult={rank,score:this.score,bonus,primary:this.primary,secondary:this.secondary};
 }
}
