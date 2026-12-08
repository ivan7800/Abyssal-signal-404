import {cinemaWeapon,cinemaShip,cinemaBudget,cinemaAtmosphere,cinemaLights,cinemaLit,cinemaBurst,cinemaCollapse} from './cinematic.js';
import {Renderer,visualProfile} from '../engine/render.js';
import {enemyPose,isEnemy,lateralPosition} from '../engine/core.js';
import {AudioEngine} from '../engine/audio.js';
import {attackBands,LEVIATHANS,ABOMINATIONS,titanProfile,titanCollapse} from './leviathan.js';
import {perceptionIntensity,anomalyEnvelope} from './madness.js';
import {symphonyScene,symphonyArrangement,symphonyAmbience,spectralMix,spectralLayers,spectralEngine,spectralPan} from './symphony.js';
const palettes=[
 {name:'Óxido y acero',fog:[.021,.034,.045],floor:[.085,.115,.132],edge:[.25,.39,.43],accent:[.52,.83,.80],metal:[.19,.25,.28],tint:[.21,.57,.61]},
 {name:'Obsidiana y hueso',fog:[.035,.023,.052],floor:[.10,.075,.13],edge:[.30,.23,.39],accent:[.78,.65,.49],metal:[.23,.17,.30],tint:[.50,.28,.66]},
 {name:'Carne y ceniza',fog:[.055,.019,.024],floor:[.15,.06,.073],edge:[.43,.16,.20],accent:[.97,.41,.30],metal:[.33,.095,.13],tint:[.83,.18,.23]}
];
export const DARK_PALETTES=Object.freeze(palettes.map(p=>Object.freeze(Object.fromEntries(Object.entries(p).map(([k,v])=>[k,Array.isArray(v)?Object.freeze(v):v])))));
const scale=(c,k)=>c.map(v=>v*k),blend=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
const TAU=Math.PI*2;
export const darkPalette=g=>{const p=DARK_PALETTES[g.mission?.palette??g.level]||DARK_PALETTES[0];return g.mission?.lighting?{...p,...g.mission.lighting}:p;};
export function darkVisual(g,reduced=false,enabled=true){const v=visualProfile(g,reduced,enabled),p=darkPalette(g);return {...v,fogColor:p.fog,tint:p.tint,cosmic:1,glow:enabled?(reduced?.16:.38):0,motion:reduced?0:v.motion*.35,focal:reduced?1.48:1.45-v.motion*.10,phase:0};}
export function darkMaterial(style,j,row,p){const motif=['rails','diamond','triangles','cells','bands','circuit','chevrons','lattice'][style]||'rails';const v=.82+.17*((j+row)&1)+.09*Math.sin(row*.7+j*2);return {motif,fill:scale(p.floor,v),edge:scale(p.edge,j%3===0?.85:.48),detail:scale(p.accent,row%5===0?.48:.23)};}

// RC11: authored geometry, not just palette swaps. World positions are deterministic;
// the navigation corridor and simulation are untouched.
export const DARK_UNIVERSE=Object.freeze([
 ['Lázaro inundado','bulkhead',24],['Obsidiana','shards',31],
 ['Carne matemática','ribs',22],['Océano negro','vents',35],
 ['Ciudad invertida','towers',38],['Catedral del vacío','arches',27],
 ['Los que observan','ocelli',29],['Máquina de Dios','reactors',32],
 ['Universo muerto','wrecks',43],['El origen','membrane',30]
].map(([name,shape,spacing],id)=>Object.freeze({id,name,shape,spacing})));
export function universeProfile(g){const id=g.mission?.dimension;return Number.isInteger(id)&&id>=0&&id<DARK_UNIVERSE.length?DARK_UNIVERSE[id]:null;}
export function universeDetail(quality,reduced=false){return quality==='low'||reduced?0:quality==='balanced'?1:2;}

export class AbyssRenderer extends Renderer{
 get customScenery(){return true;}
 sceneProfile(g,reduced,enabled){const atmos=cinemaAtmosphere(g,this.quality,reduced),v={...darkVisual(g,reduced,enabled),fogDensity:atmos.density,atmosphere:atmos.nebula,phase:atmos.phase};if(reduced||this.anomalies===false||g.boss||g.status!=='playing')return v;const e=g.madness?.active,k=perceptionIntensity(g.sanity),a=anomalyEnvelope(e);return {...v,focal:v.focal*(1+.025*k*Math.sin(g.time*.8)+((e?.kind==='fold')?.035*a*Math.sin(g.time*.65):0)),tint:blend(v.tint,[.65,.18,.28],Math.min(.3,k*.22+a*.08))};}
 material(style,j,row,h,reduced,g){const m=darkMaterial(style,j,row,darkPalette(g)),lights=this.cinemaLights??[];if(!lights.length)return m;const x=j*2.5+1.25,z=row*5;return {...m,fill:cinemaLit(m.fill,x,z,lights),edge:cinemaLit(m.edge,x,z,lights)};}
 // Sculpted closed cross-section with faceted lighting; all decoration is non-colliding.
 beam(a,p,q,r,c,sides=6){const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],len=Math.hypot(dx,dy,dz);if(len<1e-6)return;const d=[dx/len,dy/len,dz/len],ref=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];let u=cross(d,ref);u=scale(u,1/Math.hypot(...u));const v=cross(d,u);const at=(p,t)=>p.map((x,i)=>x+r*(u[i]*Math.cos(t)+v[i]*Math.sin(t)));for(let i=0;i<sides;i++){const t=i*TAU/sides,n=(i+1)*TAU/sides;this.quad(a,at(p,t),at(p,n),at(q,n),at(q,t),scale(c,.48+.48*(.5+.5*Math.cos(t-1))));}}
 eye(a,l,x,y,z,r,accent){this.diamond(a,x,y,z,r,[.21,.095,.10]);this.diamond(a,x,y,z-r*.76,r*.48,accent);this.diamond(a,x,y,z-r*1.08,r*.20,[.98,.83,.64]);}
 enemy(a,l,o,g,z){const p=darkPalette(g),red=[.96,.14,.12],bone=[.70,.57,.43],black=[.22,.13,.19];
 if(o.bossPart){const c=g.guardian?.color??red;this.beam(a,[g.boss.x,1.4,z+.9],[o.x,1.4,z],.17,p.metal,6);this.ring(a,l,o.x,1.4,z,.94,.13,c,0);this.eye(a,l,o.x,1.4,z-.15,.72,[.34,.96,.91]);for(let i=0;i<o.hp;i++)this.diamond(a,o.x+(i-(o.hp-1)/2)*.34,2.48,z,.12,c);return;}
 if(!o.boss){if(o.elite){this.ring(a,l,o.x,1.4,z,1.9,.12,[1,.65,.16],0);}const ai=a.length,li=l.length;super.enemy(a,l,o,g,z);for(const [buf,start] of [[a,ai],[l,li]])for(let i=start;i<buf.length;i+=6){const lum=Math.max(buf[i+3],buf[i+4],buf[i+5]);const c=blend(black,p.accent,lum*.55);buf[i+3]=c[0];buf[i+4]=c[1];buf[i+5]=c[2];}const pose=enemyPose(o,g.z,g.zones);this.eye(a,l,pose.x,pose.y,z-.65,.4,red);return;}
 this.leviathan(a,l,o,g,z);
 }
 leviathan(a,l,o,g,z){
  if(g.guardian?.variant>=3){this.abomination(a,l,o,g,z);this.titanAnatomy(a,l,o,g,z);return;}
  const level=g.bossType??g.level,x=o.x,y=1.4,t=this.stable?0:g.bossClock,phase=g.bossPhase||1;
  const count=o.parts??LEVIATHANS[level].parts,red=[.99,.19,.12],ivory=[.68,.56,.43],metal=[.22,.31,.34],flesh=[.36,.10,.14],violet=[.30,.16,.38];
  const glow=g.phaseLock>0?[.98,.78,.42]:g.attack?[1,.34,.15]:red;
  const point=(dx,dy,dz)=>[x+dx,y+dy,z+dz];
  const joint=(p,q,r,c)=>{this.beam(a,p,q,r,c);this.line(l,p,q,scale(glow,.35));};
  // The target stays centered on the inherited anchor hitbox; decorative anatomy is non-colliding.
  if(level===0){
   this.box(a,x,y,z,1.35,1.35,1.15,metal);this.ring(a,l,x,y,z-1.0,2.1,.22,ivory,t*.5);
   for(let i=0;i<count;i++){const angle=i*TAU/6+t*.36,cs=Math.cos(angle),sn=Math.sin(angle),spread=phase===2?1.25:1;
    const p=point(cs*1.35,sn*1.35,0),q=point(cs*2.7*spread,sn*2.25*spread,.8),r=point(cs*3.65*spread,sn*2.8*spread,-.2);joint(p,q,.32,metal);joint(q,r,.20,ivory);this.box(a,...r,.28,.28,.55,metal);this.diamond(a,r[0],r[1],r[2]-.65,.24,glow);
   }
  }else if(level===1){
   this.diamond(a,x,y,z,2.05,violet);this.ring(a,l,x,y,z-.75,2.5,.18,ivory,-t*.65);
   for(let i=0;i<count;i++){const angle=i*TAU/4+t*.6,rad=3.0+(phase===2?.75:0)+.20*Math.sin(t*2+i),p=point(Math.cos(angle)*rad,Math.sin(angle)*rad*.77,Math.sin(t+i)*.6);this.diamond(a,...p,.9,violet);this.eye(a,l,p[0],p[1],p[2]-.6,.46,glow);joint(point(0,0,.4),p,.11,ivory);}
   for(let i=0;i<8;i++){const angle=i*TAU/8-t*.25;this.diamond(a,...point(Math.cos(angle)*2.1,Math.sin(angle)*1.8,1.2),.24,ivory);}
  }else{
   this.diamond(a,x,y,z+1,2.15,flesh);const gape=(phase===2?1.3:.85)+(g.attack?.type==='jaw'?.6:0)+.16*Math.sin(t*2);
   for(const side of [-1,1]){let p=point(-2.2,side*.4,0);for(let i=0;i<9;i++){const a0=Math.PI*i/8,q=point(-2.2*Math.cos(a0),side*(.4+gape*Math.sin(a0)),0);joint(p,q,.36,flesh);this.beam(a,q,point(-2.2*Math.cos(a0),side*(.15+.55*gape*Math.sin(a0)),-.5),.17,ivory,4);p=q;}}
   for(let i=0;i<count;i++){const angle=i*TAU/8;let p=point(Math.cos(angle)*1.45,Math.sin(angle)*1.15,.5);for(let j=1;j<=6;j++){const k=j/6,th=angle+.42*k+.30*Math.sin(t*2-k*4+i),radius=1.45+(phase===2?4.3:3.4)*k,q=point(Math.cos(th)*radius,Math.sin(th)*radius*.72,1.4*k+Math.sin(t*1.8-k*5+i)*.7);joint(p,q,.42*(1-.82*k),flesh);p=q;}this.diamond(a,...p,.19,ivory);}
  }
  if(g.mission?.bossVariant>=3){const v=g.mission.bossVariant,pal=darkPalette(g);for(let i=0;i<2+v%5;i++){const angle=i*TAU/(2+v%5)+t*.13;this.diamond(a,...point(Math.cos(angle)*(4.1+v*.09),Math.sin(angle)*3.1,1.8),.32+v*.025,pal.accent);}this.ring(a,l,x,y,z+1,3.4+v*.11,.12,pal.edge,t*.2);}
  this.eye(a,l,x,y,z-1.35,1.12,glow);
  // Visible pupil leans toward the player without shifting the actual target.
  const look=Math.max(-.25,Math.min(.25,(g.x-x)*.04));this.diamond(a,x+look,y,z-2.7,.22,[1,.86,.61]);
  if(g.guardian)this.titanAnatomy(a,l,o,g,z);

 }
 titanAnatomy(a,l,o,g,z){
  const q=titanProfile(g.guardian);if(!q)return;
  const detail=this.quality==='low'||this.stable?0:this.quality==='balanced'?1:2;
  const phase=g.bossPhase||1,t=this.stable?0:g.bossClock,health=Math.max(0,Math.min(1,o.hp/g.mission.hp)),c=g.guardian.color,dark=scale(c,.33),rim=scale(c,.74),hot=g.attack?[1,.54,.22]:scale(c,.9);
  const x=o.x,y=1.4,pt=(dx,dy,dz)=>[x+dx,y+dy,z+dz];
  const beam=(u,v,r,col=dark,n=5)=>this.beam(a,pt(...u),pt(...v),r,col,n);
  const gem=(dx,dy,dz,r,col=rim)=>this.diamond(a,...pt(dx,dy,dz),r,col);
  const n=Math.min(q.limbs,Math.max(2,Math.ceil(q.limbs*(.42+.58*health))));
  const live=s=>!g.weakPoints?.some(p=>p.side===s&&p.done);
  for(let i=0;i<n;i++){
   const angle=i*TAU/n+q.id*.17,side=Math.cos(angle)<0?-1:1;
   if(!live(side))continue;
   const wave=Math.sin(t*(.7+q.id*.06)+i*.8)*.26,spread=(3.1+phase*.28)*q.scale;
   const dx=Math.cos(angle)*spread,dy=Math.sin(angle)*spread*.72,dz=2.6+i%3*.55;
   if(q.shape==='reactor'||q.shape==='machine'){
    beam([dx*.46,dy*.46,1.9],[dx,dy,dz],.35);this.box(a,...pt(dx,dy,dz),.38,.38,.72,rim);gem(dx,dy,dz-.65,.24,hot);
   }else if(q.shape==='orbital'||q.shape==='eclipse'){
    gem(dx,dy+wave,dz,.37+detail*.07,dark);this.ring(a,l,...pt(dx,dy+wave,dz),.62,.08,rim,0);
   }else if(q.shape==='monolith'||q.shape==='cathedral'){
    beam([dx*.65,dy*.45,2],[dx,dy+2.2,dz+1],.38,rim,4);gem(dx,dy+2.2,dz+1,.32,hot);
   }else if(q.shape==='ocelli'){
    this.eye(a,l,...pt(dx,dy,dz),.53,hot);beam([dx*.5,dy*.5,2],[dx,dy,dz],.17);
   }else{
    let prev=[dx*.37,dy*.37,1.7];for(let j=1;j<=3+detail;j++){const k=j/(3+detail),a0=angle+.35*k+wave*k,r=spread*(.37+k*.8),next=[Math.cos(a0)*r,Math.sin(a0)*r*.72,dz+k*2];beam(prev,next,.39*(1-.76*k),j%2?dark:rim,5);prev=next;}
    gem(...prev,.16,hot);
   }
  }
  if(detail&&health>.35)this.ring(a,l,x,y,z+3.4,2.6+phase*.22,.08,rim,t*.12);
  if(g.attack?.type?.startsWith('titan-')){const charge=Math.max(0,Math.min(1,1-g.attack.remaining/g.attack.duration));this.ring(a,l,x,y,z+1.6,2.3+charge*1.1,.09,hot,0);}
 }
 abomination(a,l,o,g,z){
  const q=g.guardian,x=o.x,y=1.4,t=this.stable?0:g.bossClock,phase=g.bossPhase||1,c=q.color,p=darkPalette(g);
  const dark=scale(c,.27),light=scale(c,.8),pt=(dx,dy,dz)=>[x+dx,y+dy,z+dz];
  const beam=(u,v,r,col=dark)=>this.beam(a,pt(...u),pt(...v),r,col,6);
  const ring=(r,dz,rot)=>this.ring(a,l,x,y,z+dz,r,.15,c,rot);
  const diamond=(dx,dy,dz,r,col=dark)=>this.diamond(a,...pt(dx,dy,dz),r,col);
  if(q.shape==='leviathan'){
   for(let i=0;i<9;i++){const k=i/8,dz=i*1.35;diamond(Math.sin(t*.6+i*.5)*k,Math.sin(i*.7)*.8,dz,2.7-k*1.75,dark);for(const s of [-1,1])beam([0,.2,dz],[s*(3.3-k),1.2+Math.sin(t+i)*.3,dz+1],.35*(1-k*.6),light);}
  }else if(q.shape==='monolith'){
   for(const s of [-1,1])for(let i=0;i<4;i++){const dx=s*(1.9+i*.65);this.box(a,x+dx,y+1.6+i*.55,z+i*.45,.45,2.2+i*.55,.6,dark);beam([dx,3.7+i*.85,i*.45],[s*.7,6.6,2],.14,light);}
   diamond(0,0,0,1.6,light);
  }else if(q.shape==='cathedral'){
   for(let j=0;j<4;j++)for(const s of [-1,1]){beam([s*3.4,-1,j*1.6],[s*3.1,3.1,j*1.6],.33);beam([s*3.1,3.1,j*1.6],[0,6.0,j*1.6],.30,light);}
   for(let i=0;i<6;i++)diamond((i-2.5)*.8,3.5+Math.sin(i+t)*.22,0,.26,c);
  }else if(q.shape==='ocelli'){
   for(let i=0;i<12;i++){const ang=i*TAU/12+t*.3,rad=3.0+(i%2)*.65;const pp=pt(Math.cos(ang)*rad,Math.sin(ang)*rad*.74,1+i%3*.45);this.eye(a,l,...pp,.52,c);beam([0,0,1],[pp[0]-x,pp[1]-y,pp[2]-z],.15);}
   ring(2.4,1,-t*.2);
  }else if(q.shape==='machine'){
   this.box(a,x,y,z+1,1.5,1.6,1.2,dark);
   for(const s of [-1,1])for(let i=0;i<3;i++){const dy=i*1.15-.9;beam([s*1.2,dy,0],[s*3.3,dy+.5,1.8],.38,light);this.box(a,x+s*3.3,y+dy+.5,z+1.8,.47,.42,.8,dark);}
   ring(2.8,2,t*.5);
  }else if(q.shape==='eclipse'){
   diamond(0,0,2,2.75,[.045,.055,.09]);
   for(let i=0;i<3;i++)ring(3.3+i*.55,i*.75,(i%2?1:-1)*t*.55);
   for(let i=0;i<14;i++){const ang=i*TAU/14+t*.25;diamond(Math.cos(ang)*4.4,Math.sin(ang)*3.1,1,.28+i%3*.08,light);}
  }else{
   diamond(0,0,2,2.3,dark);
   for(let i=0;i<7;i++){const ang=i*TAU/7;let prev=[Math.cos(ang),Math.sin(ang),0];for(let j=1;j<=6;j++){const k=j/6,th=ang+Math.sin(t*.8+j*.8+i)*.3*k,r=1+4*k;const next=[Math.cos(th)*r,Math.sin(th)*r*.8,j*.9];beam(prev,next,.48*(1-.79*k),j%2?dark:light);prev=next;}}
  }
  for(let i=1;i<phase;i++)ring(1.7+i*.35,-.65+i*.3,t*.25*i);
  this.eye(a,l,x,y,z-1.6,1.1,g.phaseLock>0?[1,.8,.42]:[1,.18,.13]);
 }
 gate(a,l,x,z){const c=[.40,.85,.82],metal=[.25,.38,.42];for(const side of [-1,1]){this.box(a,x+side*2.15,.28,z,.53,.28,.65,metal);let prev=[x+side*2.15,.3,z];for(const pt of [[x+side*2.3,2.6,z],[x+side*1.65,4.0,z],[x+side*.6,4.45,z]]){this.beam(a,prev,pt,.19,metal);this.line(l,[prev[0],prev[1],prev[2]-.22],[pt[0],pt[1],pt[2]-.22],c);prev=pt;}this.diamond(a,...prev,.19,c);}this.line(l,[x-1.6,.13,z],[x+1.6,.13,z],c);}
 customProjectile(a,l,b,g,z,reduced){
 const q=cinemaWeapon(b.profile?.id),x=b.x,y=b.y??1,c=q.color,w=q.radius,len=q.length;
 this.line(l,[x,y,z-len],[x,y,z+len*.35],c);
 const core=[.98,.97,.88];
 switch(q.shape){
 case 'orb':case 'void':this.diamond(a,x,y,z,w*2.5,q.shape==='void'?[.09,.04,.16]:c);this.ring(a,l,x,y,z,w*3.1,.035,c,0);break;
 case 'missile':this.box(a,x,y,z,w,w,.42,c);this.tri(a,[x,y+.16,z-.35],[x-w*2,y,z-.65],[x,y,z-.85],c);this.tri(a,[x,y+.16,z-.35],[x+w*2,y,z-.65],[x,y,z-.85],c);break;
 case 'arc':for(let i=0;i<4;i++){const k=i%2?1:-1;this.line(l,[x+k*w*2,y,z-i*.5],[x-k*w*2,y+.09,z-(i+1)*.5],c);}this.diamond(a,x,y,z,w,core);break;
 case 'clock':this.ring(a,l,x,y,z,w*2.5,.04,c,0);this.diamond(a,x,y,z,w,core);break;
 case 'lance':case 'shard':case 'spear':this.diamond(a,x,y,z,w*1.6,c);this.tri(a,[x-w,y,z],[x+w,y,z],[x,y,z-len],c);break;
 case 'beam':this.box(a,x,y,z,w*.65,w*.65,len*.52,core);this.line(l,[x+w,y,z-len],[x+w,y,z+len*.52],c);break;
 default:this.box(a,x,y,z,w,w,q.shape==='needle'?1.5:.65,c);
 }
 if(!reduced&&this.quality!=='low')this.line(l,[x,y+.04,z-len*.72],[x,y+.04,z+.2],core);
 }
 customShip(a,l,g,p,reduced){
 if(g.combat?.barrier>0){const center=p(0,.35,0);this.ring(a,l,...center,2.1,.07,[.3,.85,.95],0);}
 const q=cinemaShip(g.ship?.id),steel=q.color,dark=scale(steel,.45),light=blend(steel,[.82,.89,.92],.48),cyan=[.28,.86,.81],nose=p(0,.23,q.nose),ridge=p(0,q.canopy,-.35),tail=p(0,.24,q.tail);
 for(const side of [-1,1]){
 const wing=p(side*q.span,.06,q.sweep),root=p(side*.43,.24,.68),rear=p(side*.48,.10,q.tail),tip=p(side*q.span*.76,.23,q.tail-.16);
 this.tri(a,nose,root,ridge,steel);this.tri(a,root,wing,ridge,light);this.tri(a,wing,rear,ridge,dark);this.tri(a,rear,tail,ridge,steel);this.tri(a,wing,tip,rear,steel);
 this.tri(a,nose,p(side*.23,.37,.45),p(side*.32,q.canopy*.82,-.38),[.14,.36,.38]);this.line(l,wing,root,cyan);this.line(l,wing,tip,light);
 if(q.id==='seraphim'||q.id==='omega'){this.tri(a,wing,p(side*q.span*.62,.58,.7),root,light);}
 if(q.id==='leviathan'||q.id==='revenant'){this.beam(a,p(side*.95,.18,.36),p(side*.95,.18,q.tail),.19,dark,4);}
 }
 for(let i=0;i<q.engines;i++){const x=(i-(q.engines-1)/2)*.46,z=q.tail-.07;this.quad(a,p(x-.14,.03,z),p(x+.14,.03,z),p(x+.14,.31,z),p(x-.14,.31,z),cyan);if(!reduced)this.tri(a,p(x-.12,.15,z),p(x+.12,.15,z),p(x,.15,z-1.1-Math.max(0,g.speed-49)*.012),cyan);}
 }
 draw(g,reduced=false,enabled=true){this.stable=reduced;this.cinemaLights=enabled?cinemaLights(g,cinemaBudget(this.quality,reduced)):[];return super.draw(g,reduced,enabled)}

 dimensionScenery(a,l,g,p,world,z,side,q,reduced){
  const detail=universeDetail(this.quality,reduced),stage=g.mission?.stage??0;
  const phase=world*.037+stage*.73,variant=.5+.5*Math.sin(phase),x=side*16;
  const dark=scale(p.metal,.67),rim=blend(p.edge,p.accent,.32),light=scale(p.accent,.83);
  const pt=(dx,y,dz=0)=>[side*(16+dx),y,z+dz];
  const beam=(u,v,r,c=dark,n=4)=>this.beam(a,pt(...u),pt(...v),r,c,n);
  const box=(dx,y,dz,wx,hy,wz,c=dark)=>this.box(a,...pt(dx,y,dz),wx,hy,wz,c);
  const gem=(dx,y,dz,r,c=rim)=>this.diamond(a,...pt(dx,y,dz),r,c);
  const line=(u,v,c=light)=>this.line(l,pt(...u),pt(...v),c);
  const ring=(dx,y,dz,r,c=rim)=>this.ring(a,l,...pt(dx,y,dz),r,.13,c,0);
  switch(q.shape){
   case 'bulkhead':
    box(0,4,0,1.3,4,2.1);box(1.7,2.3,3,1.1,2.3,2.5);
    beam([0,8,0],[-5,12,0],.58);beam([-5,12,0],[-15,12,0],.45);
    line([-1.32,1,-1.7],[-1.32,6.8,-1.7]);
    if(detail){for(let k=0;k<3+detail;k++)box(-1.36,1.3+k*1.1,-.8,.05,.22,.85,rim);beam([1,7,0],[1,7,q.spacing],.22,p.edge);}
    break;
   case 'shards':
    for(let k=0;k<2+detail;k++){const h=5+variant*6+k*1.1,dz=k*5;beam([1+k*1.2,0,dz],[-1.5+k*.8,h,dz+2],1.2-k*.16,dark,5);gem(-1.5+k*.8,h,dz+2,.5,rim);line([1+k*1.2,0,dz],[-1.5+k*.8,h,dz+2]);}
    if(detail===2)ring(1,8,8,2.1);break;
   case 'ribs':
    for(let k=0;k<2+detail;k++){const dz=k*4;beam([2,0,dz],[.6,4,dz],.9,dark,6);beam([.6,4,dz],[-2,8,dz+1],.72,p.metal,6);beam([-2,8,dz+1],[-6,11,dz+2],.42,rim,5);}
    this.eye(a,l,...pt(0,4.2,-1),.85,[.92,.23,.17]);break;
   case 'vents':
    for(let k=0;k<2+detail;k++){const h=3+variant*4+k*.85,dz=k*5;beam([2,0,dz],[1,h,dz],1.15-k*.13,dark,6);ring(1,h,dz,.85,light);gem(1,h+1.6,dz,.26,light);}
    if(detail)for(let k=0;k<detail*3;k++)gem(1+Math.sin(k*2)*.7,8+k*.85,3+k*.8,.11,scale(light,.62));break;
   case 'towers':
    for(let k=0;k<2+detail;k++){const dz=k*7,h=4+variant*4+k;box(2+k*.7,15+h*.5,dz,1.15,h*.5,2);gem(2+k*.7,14.4,dz,.65,rim);line([.8+k*.7,16,dz-1.6],[.8+k*.7,15+h,dz-1.6]);}
    beam([0,14,0],[-15,14,0],.35,p.edge);break;
   case 'arches':
    for(let k=0;k<1+detail;k++){const dz=k*6;beam([1,0,dz],[1,6,dz],.72,p.metal,6);beam([1,6,dz],[-3,11,dz],.55,rim,5);beam([-3,11,dz],[-16,15,dz],.32,p.metal,5);gem(-3,11,dz,.45,light);}
    ring(1,7,-1,1.6,light);break;
   case 'ocelli':
    box(2,5,0,1.8,5,3);for(let k=0;k<2+detail;k++){const y=2.2+k*2.15,dz=(k%2)*2;this.eye(a,l,...pt(.12,y,dz-2.8),.75+k*.12,[.94,.34,.52]);beam([2,y,dz],[4,y+1,dz+4],.24,rim,5);}
    break;
   case 'reactors':
    box(2,3.8,0,1.6,3.8,3);ring(2,4,-3.1,1.4,light);
    beam([1,7,0],[1,9,0],.65,p.metal,6);beam([1,9,0],[1,9,q.spacing],.5,p.edge,6);
    for(let k=0;k<2+detail;k++){box(.35,1.5+k*1.2,-2.5,.1,.23,.36,light);beam([3,1+k*1.2,1],[5,1+k*1.2,5],.24,rim,4);}
    break;
   case 'wrecks':
    beam([2,2,-4],[5,6,6],1.35,dark,5);beam([5,6,6],[9,9,10],.55,p.metal,5);
    for(let k=0;k<2+detail;k++){const dz=k*4;gem(2+k*1.1,4+variant*3+k*.8,dz,.8,p.metal);line([2,2,dz],[5,5,dz+2],rim);}
    if(detail)box(4,8,10,1.2,.2,2.5,p.edge);break;
   case 'membrane':
    for(let k=0;k<2+detail;k++){const dz=k*5,h=6+variant*4;beam([3,0,dz],[1,h*.5,dz+1],.85,dark,6);beam([1,h*.5,dz+1],[-2,h,dz+2],.52,rim,6);gem(-2,h,dz+2,.42,light);}
    ring(2,6,3,2.1,p.edge);if(detail)ring(2,6,3.5,1.4,light);break;
  }
  // Persistent route-edge markers; scenery has no collision or interaction.
  line([-2.2,.10,-1],[-2.2,.10,2],scale(p.accent,.7));
 }

 decorate(a,l,g,reduced){const p=darkPalette(g),level=g.mission?.artType??g.level??0;const universe=universeProfile(g),span=universe?.spacing??(level===0?25:level===1?32:22),base=Math.floor(g.z/span);const detail=this.quality==='low'?0:1;
 const budget=cinemaBudget(this.quality,reduced);
 for(let i=0;i<budget.dust;i++){const world=(Math.floor(g.z/4)+i)*4,z=world-g.z,side=i%2?1:-1,x=side*(11.7+Math.sin(world*.137)*3.2),y=2+5*(.5+.5*Math.sin(world*.197));this.diamond(a,x,y,z,.055+i%3*.018,scale(p.tint,.45));}
 if(g.status==='playing')for(const f of (g.fx??[]).filter(f=>['kill','armor','hit'].includes(f.kind)).slice(-budget.bursts)){for(const s of cinemaBurst(f,budget)){const z=s.z-g.z;if(z<-8||z>155)continue;this.diamond(a,s.x,s.y,z,s.size,scale([1,.60,.25],s.fade));if(!reduced)this.line(l,[s.x,s.y,z],[s.x-.3,s.y-.15,z-.8],scale(p.accent,s.fade));}}
 if(g.boss?.done&&g.status==='won'){const parts=g.guardian?titanCollapse(g.guardian,this.presentationAge??0,budget.collapse,reduced):cinemaCollapse(this.presentationAge??0,budget);for(const s of parts){this.diamond(a,g.boss.x+s.x,s.y,g.boss.z-g.z+s.z,s.size,scale(g.guardian?.color??[1,.65,.34],s.fade));}}
 // Structures sit on the lateral margins, with open overhead silhouettes.
 const anomaly=this.anomalies===false||g.boss?null:g.madness?.active;
 const pulse=!reduced&&anomaly?.kind==='breath'?anomalyEnvelope(anomaly)*Math.sin(g.time*1.35):0;
 for(let i=0;i<8;i++){const world=(base+i)*span,z=world-g.z;if(z<-8||z>180)continue;
 for(const side of [-1,1]){
  const x=side*(13.8+pulse*.65);
  if(universe){this.dimensionScenery(a,l,g,p,world,z,side,universe,reduced);continue;}
  if(level===0){this.box(a,x,3.8,z,.8,3.8,.85,p.metal);this.box(a,x-side*.86,3.5,z,.08,2.5,.4,p.accent);this.beam(a,[x,7.6,z],[side*9.5,10.5,z],.55,p.metal,4);this.beam(a,[side*9.5,10.5,z],[side*.1,10.5,z],.38,p.metal,4);if(detail){for(let k=0;k<3;k++)this.box(a,x-side*.94,1.2+k*.65,z,.06,.12,.43,scale(p.accent,.6));this.beam(a,[x,7.3,z],[x,7.3,z+span],.17,p.edge,4);this.beam(a,[x,6.6,z],[x,6.6,z+span],.10,p.accent,4);for(let n=0;n<3;n++)this.box(a,x+side*.8,.9+n*.4,z+.9,.27,.15,.25,p.edge);}}
  if(level===1){const tip=[side*10.8,8.5+Math.sin(world*.07),z+1];this.beam(a,[x,0,z],tip,1.05,p.metal,5);this.beam(a,tip,[side*5,12,z+3],.48,p.metal,5);this.diamond(a,side*13,4,z-2,.7,p.accent);if(detail)this.beam(a,[x,0,z+6],[side*11,5,z+4],.38,p.edge,5);}
  if(level===2){let prev=[x,0,z];for(let k=1;k<=5;k++){const pt=[side*(13.8-k*.75+Math.sin(world*.11+k)*.45),k*1.55,z+Math.sin(k*.8)*2];this.beam(a,prev,pt,.83-k*.095,p.metal);this.line(l,prev,pt,p.edge);prev=pt;}this.eye(a,l,side*12.6,3.8,z-.7,.74,[.98,.19,.12]);if(detail)this.beam(a,[x,0,z+5],[side*11,4.4,z+3],.4,p.metal);}
  for(let n=0;n<3;n++)this.quad(a,[x-side*1.1,.065,z+n*1.2],[x-side*1.45,.065,z+n*1.2],[x-side*1.45,.065,z+n*1.2+.65],[x-side*1.1,.065,z+n*1.2+.65],scale(p.accent,.75));
 }
 }
 if(!reduced&&detail){for(let i=0;i<38;i++){const world=(Math.floor(g.z/5)+i)*5,z=world-g.z;const side=i%2?1:-1;const x=side*(11.9+1.2*Math.sin(world*.127));const y=1.1+3.2*(.5+.5*Math.sin(world*.31));this.diamond(a,x,y,z,.045+.045*(i%3),scale(p.accent,.55));}}
 if(anomaly)this.drawAnomaly(a,l,g,anomaly,reduced);
 if(!g.boss&&this.anomalies!==false&&g.horror?.active)this.drawHorror(a,l,g.horror.active,reduced);
 if(g.unknown&&!g.boss){for(const s of g.unknown.sites){const z=s.z-g.z;if(s.done||z<0||z>155)continue;const x=lateralPosition(s.x,s.z,g.zones),c=s.kind==='mimic'?[.93,.35,.21]:s.kind==='artifact'?[.92,.76,.35]:[.30,.9,.82];this.ring(a,l,x,1.3,z,1.15,.12,c,0);this.diamond(a,x,1.3,z,.52,c);this.line(l,[x-1.6,.12,z],[x+1.6,.12,z],c);if(s.kind==='mimic'){this.eye(a,l,x,1.35,z-.55,.4,[1,.12,.1]);}}
 const e=g.unknown.event;if(e&&this.anomalies!==false){const x=e.side*17,z=68,y=e.kind==='observer'?12:5,c=p.accent;if(e.kind==='observer'){this.diamond(a,x,y,z,5.8,p.metal);this.eye(a,l,x,y,z-4,2.4,c);}else if(e.kind==='derelict'){this.box(a,x,y,z,2.3,.85,5.4,p.metal);for(const s of [-1,1])this.beam(a,[x,y,z-2],[x+s*4,y-.6,z+3],.38,p.edge);}else{this.ring(a,l,x,y,z,2.3,.15,c,0);this.diamond(a,x,y,z,.9,c);}}}
 if(g.attack){const c=[1,.14,.11];for(const {x,width} of attackBands(g.attack))for(let z=-2;z<80;z+=5){this.line(l,[x-width,.12,z],[x-width,.12,z+4],c);this.line(l,[x+width,.12,z],[x+width,.12,z+4],c);this.line(l,[x-width,.12,z],[x+width,.12,z],c);this.quad(a,[x-width,.075,z],[x+width,.075,z],[x+width,.075,z+.75],[x-width,.075,z+.75],[.56,.045,.045]);}}
 if(g.strike){for(const {x,width} of g.strike.bands){const c=scale([.96,.28,.12],reduced?.45:.65*g.strike.remaining/.28);for(let z=0;z<65;z+=7){this.quad(a,[x-width,.09,z],[x+width,.09,z],[x+width,.09,z+5],[x-width,.09,z+5],c);if(!reduced)this.line(l,[x,.14,z],[x,2.4,z+3],c);}}}
 for(const d of g.bossDebris??[]){const z=d.z-g.z;if(z<-5||z>100)continue;for(let i=0;i<(reduced?3:12);i++){const angle=d.part*2.4+i*2.4,dist=d.t*(3+i%4*2);this.diamond(a,d.x+Math.cos(angle)*dist,1.4+Math.sin(angle)*dist*.8,z+Math.sin(angle*2)*dist,.12*(1-d.t/.9),scale([.95,.36,.15],1-d.t/.9));}}

 }
 drawHorror(a,l,e,reduced){
  const k=reduced?.7:anomalyEnvelope(e);if(k<=0)return;
  const t=reduced?0:e.age,s=e.side,x=s*19,y=9,z=78;
  const c=scale([.68,.37,.52],.45+.45*k),dark=scale([.16,.19,.28],.5+.5*k),light=scale([.56,.78,.85],.4+.6*k);
  const pt=(dx,dy,dz)=>[x+dx,y+dy,z+dz];
  const beam=(p,q,r,col=dark)=>this.beam(a,pt(...p),pt(...q),r,col,5);
  const gem=(dx,dy,dz,r,col=dark)=>this.diamond(a,...pt(dx,dy,dz),r,col);
  const ring=(dx,dy,dz,r,col=c)=>this.ring(a,l,...pt(dx,dy,dz),r,.12,col,reduced?0:t*.12);
  switch(e.kind){
   case 'derelict':gem(0,0,0,2.4);for(const q of [-1,1]){beam([0,0,-4],[q*5,-1,2],.55);beam([q*5,-1,2],[q*3,0,6],.28,c);}ring(0,0,-4,1.3,light);break;
   case 'fracture':for(let i=0;i<5;i++){gem((i-2)*1.5,i%2*2,i*4,1.3,c);ring((i-2)*1.5,i%2*2,i*4,2.2,light);}break;
   case 'parasite':gem(0,0,0,2.6);for(let i=0;i<6;i++){const a0=i*TAU/6;beam([0,0,0],[Math.cos(a0)*4,Math.sin(a0)*3,2],.42,c);beam([Math.cos(a0)*4,Math.sin(a0)*3,2],[Math.cos(a0+.35)*6,Math.sin(a0+.35)*4,5],.19);}this.eye(a,l,...pt(0,0,-2.2),1.1,c);break;
   case 'drowned':gem(0,-2,0,2.5);beam([0,-2,0],[0,4,4],.75);for(let i=0;i<5;i++)ring(0,-4+i*2,i*2,.7+i*.42,light);break;
   case 'loop':for(let i=0;i<6;i++){ring(0,0,i*5,2.1+i*.36);gem(0,3,i*5,.35,light);}break;
   case 'choir':for(let i=0;i<5;i++){const dx=(i-2)*1.7;beam([dx,-3,i],[dx,3,i],.4);gem(dx,3,i,.6,c);ring(dx,0,i,1.2,light);}break;
   case 'gaze':for(let i=0;i<7;i++){const angle=i*TAU/7;this.eye(a,l,...pt(Math.cos(angle)*4,Math.sin(angle)*3,i%2*2),1.05,c);}this.eye(a,l,...pt(0,0,-1),1.9,light);break;
   case 'memory':for(let i=0;i<4;i++){const dx=(i-1.5)*2;this.box(a,...pt(dx,i%2,3*i),.6,2.3,.24,dark);ring(dx,i%2,3*i-.3,.65,light);}break;
   case 'eclipse':gem(0,2,12,7,[.06,.07,.10]);ring(0,2,10,7.6,c);ring(0,2,9,8.5,light);break;
   case 'root':for(let i=0;i<7;i++){const angle=i*TAU/7;beam([0,0,3],[Math.cos(angle)*6,Math.sin(angle)*4,8],.85);beam([Math.cos(angle)*6,Math.sin(angle)*4,8],[Math.cos(angle+.2)*8,Math.sin(angle+.2)*6,16],.35,c);}gem(0,0,2,3.8);this.eye(a,l,...pt(0,0,-1),1.6,c);break;
  }
 }
 drawAnomaly(a,l,g,e,reduced){
  const envelope=reduced?.7:anomalyEnvelope(e),t=reduced?0:e.age,side=e.side;
  if(envelope<=0)return;
  const c=scale([.32,.68,.77],.25+.65*envelope),dark=scale([.16,.20,.28],.4+.6*envelope);
  if(e.kind==='ghost'){
   // Wireframe ghost ship, high above the navigable surface; not a target.
   const x=side*(10.8+.55*Math.sin(t)),y=5.4,z=46-1.6*t;
   const pt=(dx,dy,dz)=>[x+dx,y+dy,z+dz];const nose=pt(0,0,3),tail=pt(0,0,-2),ridge=pt(0,1,-.4);
   for(const sign of [-1,1]){const wing=pt(sign*3,0,-1.7);for(const [p,q] of [[nose,wing],[wing,tail],[wing,ridge],[ridge,nose]])this.line(l,p,q,c);this.tri(a,nose,wing,ridge,dark);}
  }else if(e.kind==='watcher'){
   const x=side*9.5,y=17,z=84;this.diamond(a,x,y,z,6.5,dark);this.ring(a,l,x,y,z-4,5.5,.20,c,t*.12);this.eye(a,l,x,y,z-6,3.8,scale([.62,.26,.68],envelope));
   for(let i=0;i<6;i++){const angle=i*TAU/6+t*.08,p=[x+Math.cos(angle)*5,y+Math.sin(angle)*4,z],q=[x+Math.cos(angle+.2)*10,y+Math.sin(angle+.2)*8,z+5];this.beam(a,p,q,.45,dark,5);}
  }else if(e.kind==='fold'||e.kind==='echo'){
   for(let i=0;i<5;i++){const x=side*(14+i*.7),y=4+i*.9,z=36+i*12;this.ring(a,l,x,y,z,1.3+i*.3,.08,c,t*.09+i*.4);}
  }else if(e.kind==='breath'){
   for(let i=0;i<6;i++){const x=side*14,y=7+(reduced?0:Math.sin(t*1.35+i*.4)),z=25+i*18;this.eye(a,l,x,y,z,1.1,scale([.56,.30,.57],envelope));}
  }
 }
}
export class AbyssAudio extends AudioEngine{
 event(e){if(e.startsWith('titan-defeat-')){const q=ABOMINATIONS[Number(e.slice(13))];if(q){this.tone({f:q.tone*1.8,to:Math.max(24,q.tone*.31),d:1.2,type:'triangle',v:.055},this.ctx?.currentTime,'effects');return;}}if(e.startsWith('horror-')){if(this.anomalies===false&&e!=='horror-scan')return;const f=e==='horror-scan'?440:46+(e.length%9)*9;this.tone({f,to:e==='horror-scan'?660:f*.63,d:e==='horror-scan'?.25:1.15,type:'sine',v:.045},this.ctx?.currentTime,'effects');return;}if(e.startsWith('combat-')){const cue={'combat-dash':[220,440,.17],'combat-barrier':[440,660,.30],'combat-block':[135,65,.14],'combat-missile':[95,55,.24]}[e];if(cue)this.tone({f:cue[0],to:cue[1],d:cue[2],type:'triangle',v:.05},this.ctx?.currentTime,'effects');return;}if(e.startsWith('unknown-')){const f=e==='unknown-found'?540:e==='unknown-mimic'?110:78;this.tone({f,to:f*.7,d:.55,type:'triangle',v:.05},this.ctx?.currentTime,'effects');return;}if(e.startsWith('guardian-')){const q=ABOMINATIONS[Number(e.slice(9))];if(q){this.tone({f:q.tone,to:q.tone*.62,d:.48,type:'triangle',v:.05},this.ctx?.currentTime,'effects');return;}}if(e.startsWith('weapon-')){const spec={standard:[320,175,.10,'triangle'],scatter:[240,95,.15,'sawtooth'],rapid:[520,310,.06,'square'],pierce:[410,190,.16,'triangle'],missile:[95,55,.24,'sawtooth'],plasma:[160,65,.19,'triangle'],laser:[910,320,.09,'sine'],chain:[680,145,.13,'square'],time:[250,72,.25,'sine'],singularity:[72,28,.32,'triangle'],entropy:[260,66,.19,'sawtooth'],antimatter:[52,110,.38,'triangle']}[e.slice(7)];if(!spec)return super.event('fire');const [f,to,d,type]=spec;this.tone({f,to,d,type,v:.04},this.ctx?.currentTime,'effects');return;}if(e.startsWith('madness-')){if(this.anomalies===false)return;const m={'madness-echo':[220,166,.9],'madness-breath':[54,42,1.5],'madness-ghost':[330,210,1.1],'madness-fold':[135,91,1.2],'madness-watcher':[65,37,1.6]}[e];if(m){const [f,to,d]=m,t=this.ctx?.currentTime;this.tone({f,to,d,type:'sine',v:.055},t,'effects');this.tone({f:f*1.013,to:to*1.02,d,type:'triangle',v:.024},t,'effects');}return;}const spec={'boss-warning':[150,440,.30,'triangle'],'boss-strike':[110,38,.44,'sawtooth'],'boss-phase':[75,310,.65,'triangle'],'boss-break':[220,44,.32,'square']}[e];if(!spec)return super.event(e);const [f,to,d,type]=spec;this.tone({f,to,d,type,v:.10},this.ctx?.currentTime,'effects');}

 constructor(factory){super(factory);this.scene=null;this.ambientNext=0;this.pulse=0;this.mixId='classic';this.engineNext=0;this.duckUntil=0;this.ducked=false;}
 configure(options={}){super.configure(options);if(this.ctx){const mix=spectralMix(this.mixId),duck=this.enabled&&this.ctx.currentTime<this.duckUntil&&mix.duck>0;this.music.gain.setTargetAtTime(this.enabled?this.musicVolume*(duck?1-mix.duck:1):0,this.ctx.currentTime,.04);this.ducked=duck;}}
 setMix(id){this.mixId=['classic','cinematic','ambient','focused'].includes(id)?id:'cinematic';if(this.ctx)this.configure();}
 select(level){this.engineNext=0;this.duckUntil=0;this.ducked=false;if(this.ctx)this.music.gain.setTargetAtTime(this.enabled?this.musicVolume:0,this.ctx.currentTime,.04);this.level=level;this.scene=null;this.clear('music');this.clear('ambient');this.step=0;this.next=0;this.ambientNext=0;this.pulse=0;}
 pause(){super.pause();this.ambientNext=0;this.engineNext=0;this.duckUntil=0;if(this.ctx)this.music.gain.setTargetAtTime(this.enabled?this.musicVolume:0,this.ctx.currentTime,.04);this.ducked=false;}
 tickGame(game){const scene=symphonyScene(game),changed=this.scene?.track.id!==scene.track.id;this.scene=scene;this.track=scene.track;const c=this.ctx;if(!c||!this.active||!this.enabled||c.state!=='running')return;const t=c.currentTime,mix=spectralMix(this.mixId);
  const duck=t<this.duckUntil&&mix.duck>0;if(duck!==this.ducked){this.music.gain.setTargetAtTime(this.musicVolume*(duck?1-mix.duck:1),t,.08);this.ducked=duck;}
  if(changed){this.clear('music',.12);this.clear('ambient',.12);this.step=0;this.next=t+.12;this.ambientNext=t+.14;this.pulse=0;}
  if(this.next<t-.18||this.next===0)this.next=t+.02;let count=0;
  while(this.next<t+.12&&count++<8){for(const note of symphonyArrangement(this.track,this.step++,this.anomalies===false?{...scene,fear:0}:scene))this.tone(note,this.next);this.next+=60/this.track.bpm/4;}
  if(this.ambientNext<t-.18||this.ambientNext===0)this.ambientNext=t+.03;
  if(this.ambientNext<t+.12){const layerScene=this.anomalies===false?{...scene,fear:0}:scene;for(const note of spectralLayers(layerScene,this.pulse,game,mix))this.tone(note,this.ambientNext,'ambient');for(const note of symphonyAmbience(this.anomalies===false?{...scene,fear:0}:scene,this.pulse++))this.tone(note,this.ambientNext,'ambient');const nearby=game.boss||game.objects?.slice(game.cursor??0,(game.cursor??0)+30).find(o=>!o.done&&isEnemy(o.kind)&&o.z-game.z>0&&o.z-game.z<65);if(nearby&&this.pulse%2===1){const f=42+scene.dimension*4;this.tone({f,to:f*.71,d:.85,v:.035,type:'triangle',attack:.18},this.ambientNext,'ambient');}this.ambientNext+=1.55;}
  if(this.engineNext<t-.18||this.engineNext===0)this.engineNext=t+.03;if(this.engineNext<t+.12){for(const note of spectralEngine(game,mix))this.tone(note,this.engineNext,'ambient');this.engineNext+=.48;}
 }
 radio(message){if(!/^(ADA|MARA|VEGA|SALVAT):/.test(message)||!this.ctx||!this.active||!this.enabled)return;const t=this.ctx.currentTime;if(t-(this.lastFx.radio??-Infinity)<1.2)return;this.lastFx.radio=t;this.duckUntil=t+2.2;this.tone({f:810,to:420,d:.12,v:.035,type:'triangle'},t,'effects');this.tone({f:190,to:240,d:.25,v:.024,type:'sawtooth'},t+.14,'effects');}
}
