import {RailGame} from '../engine/rail.js';
import {clamp,lateralDelta} from '../engine/core.js';
import {LEVIATHANS,leviathanAttack,attackBands,leviathanParts,leviathanPosition,ABOMINATIONS,guardianPhase,guardianDamageLimit,guardianPosition,guardianWeakPoints,guardianAttack} from './leviathan.js';
import {createMadness,updateMadness} from './madness.js';
import {descentFireProfile} from './descent.js';
import {MISSIONS} from './campaign.js';
export class AbyssGame extends RailGame{
 constructor(index=0,difficulty='balanced',customMission=null,loadout=null){super();this.begin(index,difficulty,customMission,loadout);}
 begin(index=0,difficulty='balanced',customMission=null,loadout=null){
  const mission=customMission??MISSIONS[index];if(!mission)throw new RangeError('Sector inválido');this.loadCourse(mission,index,difficulty);this.mission=mission;this.bossType=mission.bossType??index;this.weaponProfile=descentFireProfile(loadout);this.routeLength=mission.length;this.sanity=100;this.madness=createMadness();this.scanCount=0;this.messageIndex=-1;this.radio=[];this.boss=null;this.guardian=mission.bossEncounter!==false&&Number.isInteger(mission.bossVariant)?ABOMINATIONS[mission.bossVariant]??null:null;this.weakPoints=[];this.attack=null;this.bossClock=0;this.attackNumber=0;this.bossPhase=0;this.nextAttack=0;this.bossHitAt=-Infinity;this.phaseLock=0;this.bossDebris=[];this.strike=null;this.ship=loadout?.ship??null;const u=loadout?.upgrades??{};this.sanityDrain=1-(u.focus??0)*.10;if(this.ship){this.difficulty.steer*=this.ship.steer*(1+(u.motor??0)*.04);this.difficulty.inv*=this.ship.inv*(1+(u.armor??0)*.08);for(const k of ['base','cruise','max'])this.difficulty[k]*=this.ship.speed;this.speed=this.difficulty.base;if(this.weaponProfile)this.weaponProfile.cadence*=1-(u.cooling??0)*.04;}this.steerBase=this.difficulty.steer;return this;
 }
 get progress(){if(this.mission.bossEncounter===false)return Math.min(1,this.z/this.routeLength);return this.status==='won'?1:this.boss?.done?1:this.boss?.hp!==undefined ? .9+.1*(1-this.boss.hp/this.mission.hp):Math.min(.9,this.z/(this.routeLength-150)*.9);}
 get objective(){if(this.mission.bossEncounter===false)return 'Atraviesa las puertas y alcanza la salida';return this.boss?(this.guardian?'Núcleo o módulos laterales · evita las franjas':'Destruye el núcleo luminoso · evita las franjas'):'Atraviesa las puertas y alcanza el núcleo';}
 startBoss(){
  this.boss={id:999,kind:'anchor',boss:true,x:0,z:this.z+48,hp:this.mission.hp,done:false,parts:LEVIATHANS[this.bossType].parts};this.weakPoints=this.guardian?guardianWeakPoints(this.guardian):[];for(const p of this.weakPoints){p.x=this.boss.x+p.side*this.guardian.span;p.z=this.boss.z;}this.objects=[this.boss,...this.weakPoints];this.cursor=0;this.bullets=[];this.length=1e9;this.bossClock=0;this.attack=null;this.bossPhase=1;this.nextAttack=LEVIATHANS[this.bossType].first;this.bossHitAt=-Infinity;this.phaseLock=0;this.bossDebris=[];this.strike=null;this.shields=Math.min(5,this.shields+1+(this.ship?.repair??0));this.radio.push(this.guardian?'GUARDIÁN · núcleo vulnerable. Destruye los módulos laterales para ralentizar sus ataques.':'ENTIDAD DETECTADA · apunta al núcleo. Evita las franjas; saltar no protege.');
 }
 damageEnemy(o,pose,damage=1){
  if(o.bossPart){if(o.done)return;super.damageEnemy(o,pose,damage);if(o.done){this.bossDebris.push({x:o.x,z:o.z,t:0,part:o.id-1000});this.emit('boss-break');this.radio.push('MÓDULO DESTRUIDO · cadencia enemiga reducida.');}return;}
  if(!o.boss)return super.damageEnemy(o,pose,damage);
  if(this.phaseLock>0||this.time-this.bossHitAt<.20)return;
  if(this.guardian)damage=guardianDamageLimit(this.guardian,this.bossPhase,o.hp,this.mission.hp,damage);if(damage<=0)return;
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
   const phase=this.guardian?guardianPhase(this.guardian,this.boss.hp,this.mission.hp):this.boss.hp<=this.mission.hp/2?2:1;
   if(phase!==this.bossPhase){this.bossPhase=phase;this.phaseLock=.55;this.emit('boss-phase');this.radio.push('FASE '+phase+' · LA ENTIDAD SE TRANSFORMA');}
   this.boss.z=this.z+48;this.boss.x=this.guardian?guardianPosition(this.guardian,this.bossPhase,this.bossClock):leviathanPosition(this.bossType,this.bossPhase,this.bossClock);
   for(const p of this.weakPoints){p.x=this.boss.x+p.side*this.guardian.span;p.z=this.boss.z;}
   if(!this.attack&&this.bossClock>=this.nextAttack){const broken=this.weakPoints.filter(p=>p.done).length;this.attack=this.guardian?guardianAttack(this.guardian,this.bossPhase,this.attackNumber++,this.x,broken):leviathanAttack(this.bossType,this.bossPhase,this.attackNumber++,this.x,this.mission.bossVariant);this.nextAttack=this.bossClock+(this.guardian?this.guardian.cadence-.16*(this.bossPhase-1)+broken*.55:LEVIATHANS[this.bossType].cadence-(this.bossPhase===2?.35:0));this.emit('boss-warning');if(this.guardian)this.emit('guardian-'+this.guardian.variant);this.radio.push(this.attack.label);}
   if(this.attack){this.attack.remaining-=dt;if(this.attack.remaining<=0){if(attackBands(this.attack).some(b=>Math.abs(lateralDelta(this.x,b.x,this.z,this.zones))<b.width)){const shield=this.shields;this.hit();if(this.shields<shield&&this.guardian){if(this.attack.type==='gravity'){this.vx+=(this.boss.x-this.x)*.65;this.powers.slow=Math.max(this.powers.slow,.6);}if(['gaze','fracture','resonance'].includes(this.attack.type))this.sanity=clamp(this.sanity-8,0,100);}}this.emit('boss-strike');this.strike={bands:attackBands(this.attack),remaining:.28};this.attack=null;}}
   this.bossDebris=this.bossDebris.filter(d=>(d.t+=dt)<.85);
  }
  this.difficulty.steer=this.steerBase*(.85+.15*this.sanity/100);
  super.step(dt,input);
  if(this.gates>beforeGates){this.scanCount+=this.gates-beforeGates;this.sanity=clamp(this.sanity+7,0,100);}
  if(this.shields<beforeShields)this.sanity=clamp(this.sanity-16*(beforeShields-this.shields),0,100);
  if(this.z>this.routeLength*.31)this.sanity=clamp(this.sanity-dt*(this.boss?1.1:.35)*this.sanityDrain,0,100);
  if(this.boss?.done&&this.boss.hp<=0&&this.status==='playing'){this.status='won';for(const p of this.weakPoints)p.done=true;this.attack=null;this.strike=null;this.emit('win');this.radio.push('FRECUENCIA SELLADA.');}
  updateMadness(this,dt);
  // Pulse does not grant victory: a boss must lose its HP to the weapon.
  if(this.boss?.done&&this.boss.hp>0)this.boss.done=false;
 }
 activate(kind){if(kind==='pulse'&&this.boss)return;super.activate(kind);}
}
