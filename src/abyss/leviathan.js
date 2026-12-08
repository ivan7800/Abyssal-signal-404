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
