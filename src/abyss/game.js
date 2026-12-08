import {RailGame} from '../engine/rail.js';
import {clamp,lateralDelta} from '../engine/core.js';
import {LEVIATHANS,leviathanAttack,attackBands,leviathanParts,leviathanPosition} from './leviathan.js';
import {createMadness,updateMadness} from './madness.js';
import {descentFireProfile} from './descent.js';
import {MISSIONS} from './campaign.js';
export class AbyssGame extends RailGame{
 constructor(index=0,difficulty='balanced',customMission=null,loadout=null){super();this.begin(index,difficulty,customMission,loadout);}
 begin(index=0,difficulty='balanced',customMission=null,loadout=null){
  const mission=customMission??MISSIONS[index];if(!mission)throw new RangeError('Sector inválido');this.loadCourse(mission,index,difficulty);this.mission=mission;this.bossType=mission.bossType??index;this.weaponProfile=descentFireProfile(loadout);this.routeLength=mission.length;this.sanity=100;this.madness=createMadness();this.scanCount=0;this.messageIndex=-1;this.radio=[];this.boss=null;this.attack=null;this.bossClock=0;this.attackNumber=0;this.bossPhase=0;this.nextAttack=0;this.bossHitAt=-Infinity;this.phaseLock=0;this.bossDebris=[];this.strike=null;this.ship=loadout?.ship??null;const u=loadout?.upgrades??{};this.sanityDrain=1-(u.focus??0)*.10;if(this.ship){this.difficulty.steer*=this.ship.steer*(1+(u.motor??0)*.04);this.difficulty.inv*=this.ship.inv*(1+(u.armor??0)*.08);for(const k of ['base','cruise','max'])this.difficulty[k]*=this.ship.speed;this.speed=this.difficulty.base;if(this.weaponProfile)this.weaponProfile.cadence*=1-(u.cooling??0)*.04;}this.steerBase=this.difficulty.steer;return this;
 }
 get progress(){if(this.mission.bossEncounter===false)return Math.min(1,this.z/this.routeLength);return this.status==='won'?1:this.boss?.done?1:this.boss?.hp!==undefined ? .9+.1*(1-this.boss.hp/this.mission.hp):Math.min(.9,this.z/(this.routeLength-150)*.9);}
 get objective(){if(this.mission.bossEncounter===false)return 'Atraviesa las puertas y alcanza la salida';return this.boss?'Destruye el núcleo luminoso · evita las franjas':'Atraviesa las puertas y alcanza el núcleo';}
 startBoss(){
  this.boss={id:999,kind:'anchor',boss:true,x:0,z:this.z+48,hp:this.mission.hp,done:false,parts:LEVIATHANS[this.bossType].parts};this.objects=[this.boss];this.cursor=0;this.bullets=[];this.length=1e9;this.bossClock=0;this.attack=null;this.bossPhase=1;this.nextAttack=LEVIATHANS[this.bossType].first;this.bossHitAt=-Infinity;this.phaseLock=0;this.bossDebris=[];this.strike=null;this.shields=Math.min(5,this.shields+1+(this.ship?.repair??0));this.radio.push('ENTIDAD DETECTADA · apunta al núcleo. Evita las franjas; saltar no protege.');
 }
 damageEnemy(o,pose,damage=1){
  if(!o.boss)return super.damageEnemy(o,pose,damage);
  if(this.phaseLock>0||this.time-this.bossHitAt<.20)return;
  this.bossHitAt=this.time;const prev=o.parts;super.damageEnemy(o,pose,damage);
  o.parts=leviathanParts(this.bossType,o.hp,this.mission.hp);
  if(o.parts<prev){for(let i=o.parts;i<prev;i++)this.bossDebris.push({x:o.x,z:o.z,t:0,part:i});this.emit('boss-break');}
 }
 step(dt,input={}){
  if(this.status!=='playing'||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);
  const beforeGates=this.gates,beforeShields=this.shields;
  if(!this.boss){const next=Math.min(2,Math.floor(this.z/this.routeLength*3.4));if(next>this.messageIndex){this.messageIndex=next;this.radio.push(this.mission.messages[next]);}if(this.mission.bossEncounter!==false&&this.z>=this.routeLength-150)this.startBoss();}
  if(this.boss){
   if(this.strike&&(this.strike.remaining-=dt)<=0)this.strike=null;
   this.bossClock+=dt;this.phaseLock=Math.max(0,this.phaseLock-dt);
   const phase=this.boss.hp<=this.mission.hp/2?2:1;
   if(phase!==this.bossPhase){this.bossPhase=phase;this.phaseLock=.55;this.emit('boss-phase');this.radio.push('FASE II · LA ENTIDAD SE TRANSFORMA');}
   this.boss.z=this.z+48;this.boss.x=leviathanPosition(this.bossType,this.bossPhase,this.bossClock);
   if(!this.attack&&this.bossClock>=this.nextAttack){this.attack=leviathanAttack(this.bossType,this.bossPhase,this.attackNumber++,this.x,this.mission.bossVariant);this.nextAttack=this.bossClock+LEVIATHANS[this.bossType].cadence-(this.bossPhase===2?.35:0);this.emit('boss-warning');this.radio.push(this.attack.label);}
   if(this.attack){this.attack.remaining-=dt;if(this.attack.remaining<=0){if(attackBands(this.attack).some(b=>Math.abs(lateralDelta(this.x,b.x,this.z,this.zones))<b.width))this.hit();this.emit('boss-strike');this.strike={bands:attackBands(this.attack),remaining:.28};this.attack=null;}}
   this.bossDebris=this.bossDebris.filter(d=>(d.t+=dt)<.85);
  }
  this.difficulty.steer=this.steerBase*(.85+.15*this.sanity/100);
  super.step(dt,input);
  if(this.gates>beforeGates){this.scanCount+=this.gates-beforeGates;this.sanity=clamp(this.sanity+7,0,100);}
  if(this.shields<beforeShields)this.sanity=clamp(this.sanity-16*(beforeShields-this.shields),0,100);
  if(this.z>this.routeLength*.31)this.sanity=clamp(this.sanity-dt*(this.boss?1.1:.35)*this.sanityDrain,0,100);
  if(this.boss?.done&&this.boss.hp<=0&&this.status==='playing'){this.status='won';this.attack=null;this.strike=null;this.emit('win');this.radio.push('FRECUENCIA SELLADA.');}
  updateMadness(this,dt);
  // Pulse does not grant victory: a boss must lose its HP to the weapon.
  if(this.boss?.done&&this.boss.hp>0)this.boss.done=false;
 }
 activate(kind){if(kind==='pulse'&&this.boss)return;super.activate(kind);}
}
