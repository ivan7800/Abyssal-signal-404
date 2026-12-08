export const HALF=12, LENGTH=3400, BASE=49, MAX=155;
export const CRUISE_MAX=105;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Shared course topology: the renderer and simulation use identical coordinates.
export const ZONES=[{name:'NEON PLAINS',start:0,k:0,amp:0,hue:.69},{name:'FRACTAL ROAD',start:380,k:0,amp:.65,hue:.80},{name:'PRISM VALLEY',start:720,k:.075,amp:.3,hue:.86},{name:'SPECTRUM VOID',start:1120,k:.018,amp:.8,hue:.56},{name:'INNER ORBIT',start:1510,k:.10,amp:0,hue:.49,ring:true},{name:'OUTER ORBIT',start:2100,k:-.10,amp:0,hue:.92,ring:true},{name:'HYPER WAVE',start:2690,k:-.048,amp:1.55,hue:.12},{name:'INFINITE RUSH',start:3060,k:.038,amp:.75,hue:.30}];
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const RING_HALF=Math.PI/.1;
export function zoneAt(z,zones=ZONES){let i=0;while(i+1<zones.length&&z>=zones[i+1].start)i++;return zones[i]}
export function profile(z,zones=ZONES){const b=zoneAt(z,zones),i=zones.indexOf(b),a=zones[Math.max(0,i-1)],t=i?smooth((z-b.start)/180):1;const end=zones[i+1]?.start??zones.at(-1).end??LENGTH;const tube=b.ring?Math.min(smooth((z-b.start)/180),smooth((end-z)/180)):0;return {k:a.k+(b.k-a.k)*t,amp:a.amp+(b.amp-a.amp)*t,hue:a.hue+(b.hue-a.hue)*t,tube}}
export const lateralLimit=(z,zones)=>11+(RING_HALF-11)*profile(z,zones).tube;
export const circular=(z,zones)=>profile(z,zones).tube>=1-1e-9;
export function lateralDelta(a,b,z,zones){const d=a-b;return circular(z,zones)?((d+RING_HALF)%(2*RING_HALF)+2*RING_HALF)%(2*RING_HALF)-RING_HALF:d}
export function lateralPosition(x,z,zones){return circular(z,zones)?lateralDelta(x,0,z,zones):clamp(x,-lateralLimit(z,zones),lateralLimit(z,zones))}
export const POWERS={boost:4,rapid:7,slow:5,guard:6,repair:2,double:8,magnet:9,pierce:7,wide:7,drift:8,overclock:5,pulse:2};
export const POWER_NAMES={boost:'BOOST',rapid:'RAPID',slow:'SLOW',guard:'GUARD',repair:'REPAIR',double:'DOUBLE',magnet:'MAGNET',pierce:'PIERCE',wide:'WIDE',drift:'DRIFT',overclock:'OVERCLOCK',pulse:'PULSE'};
// Original enemy archetypes. Motion is anchored to course progress, so slowing time
// slows enemies consistently, and replays are deterministic.
export const ENEMIES=Object.freeze({
 orb:{hp:1,r:1.05,y:1.05,score:100,amp:0,rate:.03},
 dart:{hp:1,r:1.05,y:1.05,score:120,amp:1.4,rate:.05},
 cube:{hp:2,r:1.15,y:1.05,score:180,amp:.5,rate:.025},
 helix:{hp:1,r:1.05,y:1.05,score:140,amp:2.4,rate:.044},
 manta:{hp:1,r:1.4,y:2.25,score:170,amp:1.7,rate:.032},
 prism:{hp:2,r:1.15,y:1.05,score:210,amp:.8,rate:.06},
 wheel:{hp:1,r:1.2,y:1.05,score:150,amp:2.8,rate:.027},
 swarm:{hp:1,r:.95,y:1.05,score:130,amp:1.6,rate:.065},
 spire:{hp:3,r:1.05,y:1.35,score:300,amp:0,rate:.02},
 // The new silhouettes and trajectories are parameterized independently.
 comet:{hp:1,r:.8,y:1.1,score:160,amp:3.1,rate:.06,motion:'saw',mesh:0},
 lotus:{hp:2,r:1.2,y:1.3,score:250,amp:1.6,rate:.035,motion:'float',mesh:1},
 razor:{hp:1,r:.9,y:1.05,score:180,amp:3.6,rate:.075,motion:'triangle',mesh:2},
 anchor:{hp:3,r:1.2,y:1.4,score:350,amp:0,rate:.03,motion:'fixed',mesh:3},
 kite:{hp:1,r:1.15,y:2.5,score:220,amp:2.6,rate:.04,motion:'float',mesh:4},
 atom:{hp:2,r:1.3,y:1.2,score:260,amp:2.1,rate:.05,motion:'orbit',mesh:5},
 trident:{hp:2,r:1.25,y:1.1,score:240,amp:1.7,rate:.055,motion:'triangle',mesh:6},
 crown:{hp:3,r:1.35,y:1.4,score:380,amp:.8,rate:.02,motion:'float',mesh:7},
 relay:{hp:1,r:.85,y:1.05,score:170,amp:2.9,rate:.065,motion:'step',mesh:8},
 vortex:{hp:2,r:1.1,y:1.5,score:280,amp:3.4,rate:.05,motion:'orbit',mesh:9},
 needle:{hp:1,r:.7,y:1.05,score:190,amp:4.1,rate:.07,motion:'saw',mesh:10},
 beacon:{hp:3,r:1.1,y:1.6,score:390,amp:0,rate:.025,motion:'fixed',mesh:11},
 butterfly:{hp:1,r:1.3,y:2.1,score:230,amp:2.4,rate:.06,motion:'float',mesh:12},
 crystal:{hp:2,r:1.2,y:1.1,score:270,amp:1.2,rate:.09,motion:'step',mesh:13},
 turbine:{hp:2,r:1.3,y:1.25,score:290,amp:3.8,rate:.045,motion:'triangle',mesh:14},
 satellite:{hp:1,r:.85,y:2.4,score:210,amp:3.0,rate:.055,motion:'orbit',mesh:15},
 hammer:{hp:3,r:1.4,y:1.3,score:410,amp:1.3,rate:.035,motion:'triangle',mesh:16},
 pulselet:{hp:1,r:.9,y:1.1,score:200,amp:3.2,rate:.08,motion:'step',mesh:17},
 eclipse:{hp:2,r:1.25,y:1.6,score:310,amp:2.7,rate:.035,motion:'orbit',mesh:18},
 tetra:{hp:2,r:1.05,y:1.2,score:300,amp:2.0,rate:.065,motion:'saw',mesh:19},
 zenith:{hp:3,r:1.4,y:2.0,score:450,amp:1.6,rate:.055,motion:'float',mesh:20}
});
export const isEnemy=k=>Object.hasOwn(ENEMIES,k);
export function enemyPose(o,z,zones){const e=ENEMIES[o.kind];if(!e)return {x:o.x,y:1.05};const d=z-o.z,phase=(o.phase??0)+d*e.rate;let x=o.x,y=e.y;if(o.phase!==undefined){let w=Math.sin(phase);if(e.motion==='triangle')w=2*Math.asin(w)/Math.PI;if(e.motion==='saw')w=Math.sin(phase)*.7+Math.sin(phase*2)*.3;if(e.motion==='step')w=Math.tanh(3*w);if(e.motion==='orbit')y+=.48*Math.cos(phase);if(e.motion==='float')y+=.4*Math.sin(phase*1.5);if(o.kind==='manta')y+=.35*Math.cos(phase);if(o.kind==='helix')y+=.28*Math.sin(phase*1.5);x+=e.amp*w; x=zones?lateralPosition(x,o.z,zones):clamp(x,-10.5,10.5)}return {x,y}}
export function obstacleX(o,z,zones){return o.kind==='sweeper'?(zones?lateralPosition(o.x+2.6*Math.sin((z-o.z)*.045+(o.phase??0)),o.z,zones):clamp(o.x+2.6*Math.sin((z-o.z)*.045+(o.phase??0)),-10.5,10.5)):o.x}
const FORMATIONS=[['orb','dart','cube'],['helix','manta','helix'],['wheel','prism','wheel'],['swarm','swarm','swarm'],['dart','spire','dart'],['manta','orb','manta'],['prism','wheel','cube'],['helix','spire','swarm']];
export function course(){
 const out=[];let id=0;const put=(kind,x,z,phase)=>out.push({id:id++,kind,x,z,done:false,...(phase===undefined?{}:{phase}),...(isEnemy(kind)?{hp:ENEMIES[kind].hp}:{})});
 for(let i=0;i<32;i++){
  const z=100+i*100,x=Math.round(7*Math.sin(i*.68)+2*Math.sin(i*1.7));
  put('gate',x,z);for(let j=1;j<=4;j++)put('dot',x,z-10*j);
  const formation=FORMATIONS[i%FORMATIONS.length];for(let j=0;j<3;j++)put(formation[j],clamp(x+(j-1)*5,-10,10),z+33+j*9,(i%4)*.7+j*.85);
  if(i%3===1)put(i%2?'sweeper':'rock',-x,z+68,i*.5);if(i%7===4)put('shield',x,z+73);
  if(i%2===0)put('pad',x,z+58);
  if(i%4===0)put(['boost','rapid','slow','guard'][Math.floor(i/4)%4],x,z-49);
 }
 return out.sort((a,b)=>a.z-b.z)
}

// Design cards: each entry specifies an ordered geometry route, eight gate phrases, formation offset, hazard spacing and pad spacing. No random level generation.
export const LEVELS=Object.freeze(`First Contact|01234567|01234567|0|4|2
Glass Slalom|02136475|12121235|1|5|3
Prism Steps|22306071|23402345|2|4|2
Amber Relay|13027364|33014526|3|5|4
Violet Causeway|11627035|40514236|4|4|3
Ring Entry|02441673|56012547|5|5|3
Luminous Bend|26431075|21653407|6|4|2
Silver Current|63027154|60712035|7|4|4
Inner Circuit|44106237|72345016|0|4|3
Outer Circuit|55136024|17402536|1|4|2
Split Horizon|03216754|20361745|2|4|3
Pulse Lattice|17326041|34250617|3|4|2
Cobalt Ramp|60231475|46027513|4|4|2
Helix Channel|24315670|51603724|5|4|3
Manta Crossing|32657104|67432105|6|4|3
Chromatic Fork|71503624|70162453|7|4|2
Glass Cathedral|11263745|13570642|0|3|3
Orbital Weave|44550267|24703561|1|3|2
Spiral Causeway|55441603|35417026|2|4|2
Spectrum Relay|33716245|46520731|3|3|3
Rapid Current|66127503|57034612|4|3|2
Fracture Bridge|17246153|60245137|5|3|3
Neon Torrent|06735214|71356420|6|4|2
Inversion Run|45071263|02471635|7|3|2
Crown of Glass|13572460|13720564|0|3|2
Binary Orbit|45456217|24156370|1|3|3
Delta Rush|70261534|35602471|2|3|2
Crystal Furnace|12365740|47163502|3|3|2
Mirrored Valley|22643571|50724613|4|3|3
Dark Spectrum|33170564|61235704|5|3|2
Wave Reactor|66725431|72543016|6|3|2
Prismatic Storm|27613045|03615247|7|3|2
Outer Spiral|55546217|15740632|0|3|2
Inner Spiral|44453762|26357104|1|3|2
Lattice Collapse|11763045|37420651|2|3|3
Chromatic Surge|73721456|40573162|3|3|2
Velocity Lab|06254371|51624703|4|3|2
Radiant Fault|61572034|62735014|5|3|2
Double Helix|24543167|73046125|6|3|2
Event Horizon|34557621|04152763|7|3|2
Spectrum Engine|73162450|15264037|0|2|2
Hyper Meridian|61742503|26375041|1|2|2
Triple Orbit|45450762|37406152|2|3|2
Quartz Tempest|12765340|40517263|3|2|2
Fractal Zenith|17726453|51620374|4|2|2
Infinite Circuit|74563421|62731405|5|2|2
Singularity|44557630|73042516|6|2|2
Prism Overload|26714530|04153627|7|2|2
Beyond the Spectrum|35764421|15264730|0|2|2
Final Frequency|02456731|26375014|1|2|2`.split('\n').map((line,i)=>{const [name,route,phrases,formation,hazard,pad]=line.split('|');return Object.freeze({id:i+1,name,route,phrases,formation:+formation,hazard:+hazard,pad:+pad})}));
export function levelLength(level=0){return level?3400+200*Math.floor(level/7)+100*(level%3):LENGTH}
export function levelZones(level=0){if(!level)return ZONES;const card=LEVELS[level];if(!card)throw RangeError('Nivel inválido');return [...card.route].map((k,i)=>({...ZONES[+k],start:i*levelLength(level)/8,end:levelLength(level),style:+k}));}
const PHRASES=[[0,0,3,3],[0,-4,0,4],[-6,-2,2,6],[6,2,-2,-6],[-4,4,4,-4],[0,6,0,-6],[-7,-3,-5,1],[5,1,-1,-5]];
const NEW_FORMATIONS=[['comet','lotus','razor'],['anchor','kite','atom'],['trident','crown','relay'],['vortex','needle','beacon'],['butterfly','crystal','turbine'],['satellite','hammer','pulselet'],['eclipse','tetra','zenith']];
export function levelCourse(level=0){if(!level)return course();const card=LEVELS[level],zones=levelZones(level),out=[],length=levelLength(level),scale=length/LENGTH;let id=0;const put=(kind,x,z,phase)=>out.push({id:id++,kind,x:lateralPosition(x,z,zones),z,done:false,...(phase===undefined?{}:{phase}),...(isEnemy(kind)?{hp:ENEMIES[kind].hp}:{})});
 for(let i=0;i<32;i++){const section=Math.floor(i/4),z=(100+i*100)*scale,phrase=PHRASES[+card.phrases[section]],base=phrase[i%4],lim=lateralLimit(z,zones),offset=(section%2?1:-1)*Math.min(16,Math.max(0,lim-13)*.75),x=clamp(base+offset,-lim+3,lim-3);put('gate',x,z);if(level===26&&[8,16,24].includes(i))put('repair',x,z-10);for(let j=1;j<=4;j++)put('dot',x,z-j*10);const f=level<3||i%3===0?FORMATIONS[(card.formation+section+i%4)%FORMATIONS.length]:NEW_FORMATIONS[(section+i+level)%NEW_FORMATIONS.length];for(let j=0;j<3;j++){const spread=level>19?5.7:4.5;put(f[j],x+(j-1)*spread,z+28+j*10,section*.71+j*.9)}if(i%card.hazard===1)put(i%2?'sweeper':'rock',-x,z+68,section*.6);if(i%5===3)put('shield',x,z+73);if(i%card.pad===0)put('pad',x,z+58);if(i%4===0)put(Object.keys(POWERS)[(section+card.formation+level)%12],x,z-49);}
 return out.sort((a,b)=>a.z-b.z);}

// Normal difficulty presets. Classic preserves the original arcade rules.
export const DIFFICULTIES=Object.freeze({
 relaxed:'Relajado',balanced:'Equilibrado',classic:'Clásico'
});
export function difficultyProfile(id='classic',level=0){
 const t=clamp(level/49,0,1);
 if(id==='relaxed')return {id,base:43+t*8,cruise:79+t*12,max:113+t*19,steer:28,gate:2.55,gateEdge:0,inv:3.3,pickup:2.6,hazard:.8,enemy:.72,recovery:2,autofire:true};
 if(id==='balanced')return {id,base:45+t*12,cruise:88+t*17,max:129+t*26,steer:26-t*2,gate:2.2-t*.25,gateEdge:level<10?0:2.75,inv:2.6-t*.7,pickup:2.3-t*.35,hazard:1.0+t*.15,enemy:.82+t*.13,recovery:1,autofire:false};
 return {id:'classic',base:BASE+Math.floor(level/10)*3,cruise:CRUISE_MAX,max:MAX,steer:22,gate:1.65,gateEdge:3.25,inv:1.35,pickup:1.6,hazard:1.35,enemy:1,recovery:0,autofire:false};
}
export class Game{
 constructor(level=0,difficulty='classic'){this.reset(level,difficulty)}
 reset(level=0,difficulty='classic'){this.difficulty=difficultyProfile(difficulty,level);this.recoveryStage=0;this.level=level;this.length=levelLength(level);this.zones=levelZones(level);this.x=0;this.vx=0;this.z=0;this.speed=this.difficulty.base;this.shields=5;this.score=0;this.combo=1;this.gates=0;this.kills=0;this.defeatedKinds=new Set();this.time=0;this.inv=0;this.cool=0;this.status='playing';this.objects=levelCourse(level);this.bullets=[];this.events=[];this.fx=[];this.cursor=0;this.height=0;this.vy=0;this.jumpHeld=false;this.powers=Object.fromEntries(Object.keys(POWERS).map(k=>[k,0]));this.pickups=0;this.jumps=0;this.gateStreak=0;this.bestStreak=0}
 emit(kind,x=this.x,z=this.z){this.events.push(kind);if(['gate','hit','kill','armor','shield','jump','pad','boost','rapid','slow','guard',...Object.keys(POWERS)].includes(kind))this.fx.push({kind,x,z,t:0})}
 activate(kind){if(this.status!=='playing'||!Object.hasOwn(POWERS,kind))return;this.powers[kind]=POWERS[kind];this.pickups++;if(kind==='boost')this.speed=Math.min(this.difficulty.max,this.speed+30);if(kind==='repair')this.shields=Math.min(5,this.shields+1);if(kind==='pulse'){for(const o of this.objects){if(!o.done&&isEnemy(o.kind)&&o.z>=this.z&&o.z<this.z+65){o.done=true;this.kills++;if(!o.boss&&!o.bossPart)this.defeatedKinds.add(o.kind);this.award(ENEMIES[o.kind].score);this.emit('kill',o.x,o.z)}}}this.award(100);this.emit(kind)}
 award(points){this.score+=Math.round(points*this.combo*(this.powers.double>0?2:1))}
 jump(pad=false){if(this.status!=='playing'||(!pad&&(this.height>.001||this.vy>0)))return false;this.vy=pad?12:9;this.jumps++;this.emit(pad?'pad':'jump');if(pad)this.speed=Math.min(this.difficulty.max,this.speed+9);return true}
 hit(){if(this.status!=='playing'||this.inv>0||this.powers.guard>0)return;this.shields--;this.inv=this.difficulty.inv;this.speed=Math.max(this.difficulty.id==='classic'?BASE:this.difficulty.base,this.speed-20);this.combo=1;this.gateStreak=0;this.powers.boost=0;this.emit('hit');if(!this.shields)this.status='lost'}
 damageEnemy(o,pose,damage=1){const e=ENEMIES[o.kind];o.hp=Math.max(0,(o.hp??e.hp)-damage);if(o.hp<=0){o.done=true;this.kills++;if(!o.boss&&!o.bossPart)this.defeatedKinds.add(o.kind);this.award(e.score);this.emit('kill',pose.x,o.z)}else this.emit('armor',pose.x,o.z);}
 step(dt,input={}){
  if(this.status!=='playing'||!Number.isFinite(dt)||dt<=0)return;dt=clamp(dt,0,.05);input=input&&typeof input==='object'?input:{};this.time+=dt;this.inv=Math.max(0,this.inv-dt);this.cool-=dt;
  for(const k of Object.keys(this.powers))this.powers[k]=Math.max(0,this.powers[k]-dt);
  if(input.jump&&!this.jumpHeld)this.jump();this.jumpHeld=!!input.jump;
  if(this.height>0||this.vy>0){this.height+=this.vy*dt;this.vy-=24*dt;if(this.height<=0){this.height=0;this.vy=0}}
  let dir=Number.isFinite(input.axis)?clamp(input.axis,-1,1):0;if(Number.isFinite(input.target))dir=clamp(lateralDelta(input.target,this.x,this.z,this.zones)*.6,-1,1);this.vx+=(dir*(this.powers.drift>0?32:this.difficulty.steer)-this.vx)*Math.min(1,dt*14);this.x=lateralPosition(this.x+this.vx*dt,this.z,this.zones);
  const prev=this.z,worldDt=dt*(this.powers.slow>0?.55:1),cap=this.powers.boost>0||this.powers.overclock>0?this.difficulty.max:this.difficulty.cruise;
  this.speed=Math.max(this.difficulty.base,this.speed-dt*(this.speed>cap?30:1.8));if(this.powers.boost>0||this.powers.overclock>0)this.speed=Math.min(this.difficulty.max,this.speed+dt*18);this.z+=this.speed*worldDt;this.x=lateralPosition(this.x,this.z,this.zones);
  if((input.fire||this.difficulty.autofire)&&this.cool<=0){const rapid=this.powers.rapid>0,wp=this.weaponProfile;this.cool=rapid?.055:wp?wp.cadence*(1-(wp.tier-1)*.10):.115;if(wp?.sanityCost&&Number.isFinite(this.sanity))this.sanity=Math.max(0,this.sanity-wp.sanityCost);const offsets=this.powers.wide>0?[-1.3,-.65,0,.65,1.3]:rapid?[-.82,-.34,.34,.82]:wp?.offsets??[-.34,.34];for(const off of offsets)this.bullets.push({x:this.x+off,z:this.z+2,y:1+this.height,vx:rapid||this.powers.wide>0?off*6:off*(wp?.spread??0),pierce:this.powers.pierce>0||wp?.pierce===true,profile:wp,seen:new Set()});this.emit('fire')}
  for(const b of this.bullets){let old=b.z,oldX=b.x;const p=b.profile;if(p?.homing){const target=this.objects.slice(this.cursor).find(o=>!o.done&&isEnemy(o.kind)&&o.z>=b.z&&o.z<b.z+75);if(target){const pose=enemyPose(target,this.z,this.zones);b.vx=clamp(lateralDelta(pose.x,b.x,target.z,this.zones)*5,-p.homing,p.homing);b.y+=(pose.y-b.y)*Math.min(1,dt*6);}}b.z+=worldDt*(p?.speed??180);b.x+=(b.vx||0)*worldDt;for(let i=this.cursor;i<this.objects.length;i++){const o=this.objects[i];if(o.z>b.z+2)break;const t=clamp((o.z-old)/Math.max(.001,b.z-old),0,1);if(o.done||!isEnemy(o.kind)||o.z<old-2||b.seen?.has(o))continue;const e=ENEMIES[o.kind],pose=enemyPose(o,prev+(this.z-prev)*t,this.zones);if(Math.abs(lateralDelta(pose.x,oldX+(b.x-oldX)*t,o.z,this.zones))>e.r||Math.abs((b.y??1)-pose.y)>1.05)continue;b.dead=!b.pierce;if(b.pierce)(b.seen??=new Set()).add(o);this.damageEnemy(o,pose,p?.damage??1);if(p?.slow)this.powers.slow=Math.max(this.powers.slow,p.slow);if(p?.splash||p?.chain||p?.pull){let remaining=p.chain??Infinity;for(const q of this.objects){if(q===o||q.done||q.boss||!isEnemy(q.kind)||Math.abs(q.z-o.z)>14||Math.abs(lateralDelta(q.x,o.x,q.z,this.zones))>(p.splash??p.pull??6))continue;if(p.pull)q.x=lateralPosition(q.x+lateralDelta(o.x,q.x,q.z,this.zones)*.65,q.z,this.zones);else if(remaining-->0)this.damageEnemy(q,enemyPose(q,this.z,this.zones),1);}}if(!b.pierce)break}}
  this.bullets=this.bullets.filter(b=>!b.dead&&b.z<this.z+160&&b.z>this.z-10);
  for(let i=this.cursor;i<this.objects.length;i++){
   const o=this.objects[i];if(o.z>this.z)break;if(o.done)continue;o.done=true;if(o.z<prev)continue;
   const pose=isEnemy(o.kind)?enemyPose(o,o.z,this.zones):{x:obstacleX(o,o.z,this.zones),y:1.05},d=Math.abs(lateralDelta(pose.x,this.x,o.z,this.zones)),ground=this.height<.8;
   switch(o.kind){
    case 'gate':if(d<this.difficulty.gate){this.gates++;this.gateStreak++;this.bestStreak=Math.max(this.bestStreak,this.gateStreak);this.speed=Math.min(this.difficulty.max,Math.max(this.speed,Math.min(cap,this.speed+12)));this.combo=Math.min(12,this.combo+.5);this.award(250);this.emit('gate',o.x,o.z)}else{this.gateStreak=0;if(d<this.difficulty.gateEdge)this.hit()}break;
    case 'dot':if(d<(this.powers.magnet>0?5:1.2)&&ground)this.award(15);break;
    case 'shield':if(d<(this.difficulty.id==='classic'?1.5:this.difficulty.pickup)&&this.height<1.4){this.shields=Math.min(5,this.shields+1);this.emit('shield')}break;
    case 'pad':if(d<1.65&&ground)this.jump(true);break;
    case 'boost':case 'rapid':case 'slow':case 'guard':case 'repair':case 'double':case 'magnet':case 'pierce':case 'wide':case 'drift':case 'overclock':case 'pulse':if(d<this.difficulty.pickup&&this.height<1.4)this.activate(o.kind);break;
    case 'rock':case 'sweeper':if(d<this.difficulty.hazard&&this.height<2)this.hit();break;
    default:if(isEnemy(o.kind)&&d<(ENEMIES[o.kind].r+.3)*this.difficulty.enemy&&Math.abs(1+this.height-pose.y)<1.35)this.hit();
   }
   if(this.status==='lost')break;
  }
  if(this.status==='playing'&&this.difficulty.recovery>0){const checkpoint=Math.min(3,Math.floor(this.z/this.length*4));while(this.recoveryStage<checkpoint){this.recoveryStage++;const before=this.shields;this.shields=Math.min(5,this.shields+this.difficulty.recovery);if(this.shields>before)this.emit('shield')}}
  while(this.cursor<this.objects.length&&this.objects[this.cursor].z<this.z-5)this.cursor++;this.fx=this.fx.filter(f=>(f.t+=dt)<.65);if(this.z>=this.length&&this.status==='playing'){this.status='won';this.emit('win')}
 }
}
