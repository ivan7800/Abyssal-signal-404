// Authored encounter profiles: telegraphs are shared between simulation and renderer.
export const LEVIATHANS=Object.freeze([
 Object.freeze({id:'receptor',name:'El receptor',parts:6,first:1.6,cadence:3.5,amp:3.1,rate:.73}),
 Object.freeze({id:'witness',name:'El testigo',parts:4,first:1.4,cadence:3.4,amp:4.7,rate:.64}),
 Object.freeze({id:'maw',name:'La boca de Lázaro',parts:8,first:1.3,cadence:3.2,amp:3.8,rate:.81})
]);
const bound=x=>Math.max(-8,Math.min(8,x));
export function leviathanAttack(level,phase,number,playerX,variant){
 const lane=(x,width)=>({x:bound(x),width});let bands,label,type;
 if(level===0){type='beam';label='HAZ DEL RECEPTOR · SAL DE LA FRANJA';bands=[lane(playerX,phase===2?3.5:2.8)];}
 else if(level===1){type=number%2===0?'mirrors':'iris';label=type==='mirrors'?'ESPEJOS · BUSCA EL CENTRO':'IRIS · BUSCA UN LATERAL';bands=type==='mirrors'?[lane(-7,3),lane(7,3)]:[lane(0,phase===2?5:3.8)];}
 else {type=number%2===0?'jaw':'tendrils';label=type==='jaw'?'MANDÍBULA · SAL DEL CENTRO':'TENTÁCULOS · BUSCA UN HUECO';bands=type==='jaw'?[lane(0,phase===2?5.8:4.5)]:[lane(-5,2.4),lane(5,2.4)];}
 if(Number.isInteger(variant)&&variant>=3&&number%3===2){
  const pattern=variant%3;type='rift-'+pattern;label=pattern===0?'GRIETA · BUSCA EL CENTRO':pattern===1?'RESONANCIA · SAL DEL CENTRO':'PULSO · CAMBIA DE LADO';bands=pattern===0?[lane(-7,3.2),lane(7,3.2)]:pattern===1?[lane(0,4.2)]:[lane(playerX,3.1)];
 }
 const duration=phase===2?1.35:level===0?1.55:1.7;
 return {type,label,bands,x:bands[0].x,remaining:duration,duration};
}
export function attackBands(attack){return attack?.bands??(attack?[{x:attack.x,width:2.8}]:[]);}
export function leviathanParts(level,hp,maxHp){const n=LEVIATHANS[level].parts;return Math.max(1,Math.ceil(n*Math.max(0,hp)/maxHp));}
export function leviathanPosition(level,phase,clock){const p=LEVIATHANS[level];return phase===1&&level===0?0:Math.sin(clock*p.rate)*(phase===2?p.amp:p.amp*.45);}

/* ABOMINATION: independent DESCENT encounter profiles. Legacy story profiles remain unchanged. */
const guardianCards=[
 ['receptor','El receptor','reactor',2,4.2,0.65,4.1,3,'beam',[.38,.73,.81],150],
 ['witness','El testigo','orbital',3,4.5,0.60,4.15,3,'mirrors',[.78,.53,.91],220],
 ['maw','La boca de Lázaro','jaw',3,4.3,0.72,4.0,3,'jaw',[.89,.23,.27],92],
 ['abyssal','El abisal','leviathan',3,4.9,0.48,4.3,4,'gravity',[.24,.67,.91],56],
 ['architect','El arquitecto','monolith',2,4.4,0.51,4.2,3,'lattice',[.92,.68,.27],340],
 ['cantor','El cantor','cathedral',3,4.8,0.44,4.3,3,'resonance',[.83,.77,.55],180],
 ['choir','El coro de ojos','ocelli',4,4.6,0.69,4.1,4,'gaze',[.87,.35,.68],260],
 ['demiurge','El demiurgo','machine',3,4.6,0.55,4.2,4,'forge',[.98,.49,.21],130],
 ['sun','El último sol','eclipse',3,4.9,0.47,4.3,4,'eclipse',[.53,.68,.99],78],
 ['root','La raíz','root',4,4.9,0.52,4.4,4,'fracture',[.89,.22,.46],46]
];
export const ABOMINATIONS=Object.freeze(guardianCards.map(([id,name,shape,phases,span,rate,cadence,partHp,attack,color,tone],variant)=>Object.freeze({id,name,shape,phases,span,rate,cadence,partHp,attack,color:Object.freeze(color),tone,variant})));
export function guardianPhase(profile,hp,maxHp){
 const cut=Math.max(0,Math.min(maxHp,hp));
 let phase=1;for(let p=1;p<profile.phases;p++)if(cut<=Math.floor(maxHp*(1-p/profile.phases)))phase=p+1;
 return phase;
}
export function guardianDamageLimit(profile,phase,hp,maxHp,damage){
 if(phase>=profile.phases)return damage;
 return Math.min(damage,Math.max(0,hp-Math.floor(maxHp*(1-phase/profile.phases))));
}
export function guardianPosition(profile,phase,clock){
 if(profile.variant===0&&phase===1)return 0;
 const amplitude=Math.min(3.2,1.15+phase*.47);
 return Math.sin(clock*profile.rate)*amplitude;
}
export function guardianWeakPoints(profile){
 return [-1,1].map((side,i)=>({id:1000+i,kind:'anchor',bossPart:true,side,x:side*profile.span,z:0,hp:profile.partHp,maxHp:profile.partHp,done:false}));
}
export function guardianAttack(profile,phase,number,playerX,broken=0){
 const lane=(x,width)=>({x:bound(x),width});let bands,label,type=profile.attack;
 const alternate=number%2===1,wide=Math.min(.55,(phase-1)*.18),side=number%4<2?-1:1;
 switch(type){
 case 'beam': bands=[lane(playerX,2.4+wide)];label='HAZ DEL RECEPTOR · CAMBIA DE CARRIL';break;
 case 'mirrors':bands=alternate?[lane(0,3.8+wide)]:[lane(-7,2.7),lane(7,2.7)];label=alternate?'IRIS · SAL DEL CENTRO':'ESPEJOS · BUSCA EL CENTRO';break;
 case 'jaw':bands=alternate?[lane(-5,2.1),lane(5,2.1)]:[lane(0,4.2+wide)];label=alternate?'TENTÁCULOS · BUSCA UN HUECO':'MANDÍBULA · SAL DEL CENTRO';break;
 case 'gravity':bands=[lane(alternate?0:playerX,3.1+wide)];label='MAREA GRAVITATORIA · ABANDONA LA ZONA';break;
 case 'lattice':bands=[lane(side*5,2.5+wide),lane(-side*1,1.65)];label='MUROS INVERTIDOS · CRUZA EL HUECO';break;
 case 'resonance':bands=alternate?[lane(-7,2.9),lane(7,2.9)]:[lane(0,3.9+wide)];label='SALMO DESTRUCTIVO · EVITA LAS ONDAS';break;
 case 'gaze':bands=[lane(playerX,2.3+wide),lane(side*7,1.5)];label='MIRADA DEL CORO · ROMPE EL CONTACTO';break;
 case 'forge':bands=[lane(side*5.5,3.2+wide)];label='PRENSA DEL DEMIURGO · CAMBIA DE LADO';break;
 case 'eclipse':bands=alternate?[lane(-6,2.7),lane(6,2.7)]:[lane(0,4.0+wide)];label='ECLIPSE · HUYE DE LA SOMBRA';break;
 default:bands=alternate?[lane(-6.5,2.5),lane(6.5,2.5)]:[lane(playerX,2.8+wide)];label='FRACTURA PRIMORDIAL · BUSCA UNA SALIDA';
 }
 const duration=1.85+broken*.15;
 return {type,label,bands,x:bands[0].x,remaining:duration,duration};
}
