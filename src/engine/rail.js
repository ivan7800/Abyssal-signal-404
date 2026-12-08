// Course injection: the legacy simulation remains independently testable.
import {Game, ENEMIES, POWERS, lateralPosition} from './core.js';
export function validateCourse(spec){
 if(!Number.isFinite(spec?.length)||spec.length<100)throw new RangeError('Longitud inválida');
 if(!Array.isArray(spec.zones)||!spec.zones.length||spec.zones[0].start!==0)throw new RangeError('Zonas inválidas');
 let prev=-1;for(const z of spec.zones){if(![z.start,z.k,z.amp,z.hue].every(Number.isFinite)||z.start<=prev||z.start>=spec.length||Math.abs(z.k)>.1||!Number.isInteger(z.style)||z.style<0||z.style>7)throw new RangeError('Zona fuera de rango');prev=z.start;}
 const kinds=new Set(['gate','dot','shield','pad','rock','sweeper',...Object.keys(ENEMIES),...Object.keys(POWERS)]);
 if(!Array.isArray(spec.objects))throw new TypeError('Objetos inválidos');
 for(const o of spec.objects)if(!kinds.has(o.kind)||![o.x,o.z].every(Number.isFinite)||o.z<0||o.z>=spec.length||!Number.isFinite(o.phase??0))throw new RangeError('Objeto inválido');
 return spec;
}
export class RailGame extends Game{
 loadCourse(spec,index=0,difficulty='balanced'){
  validateCourse(spec);super.reset(index,difficulty);this.length=spec.length;this.zones=spec.zones.map(z=>({...z,end:spec.length}));this.objects=spec.objects.map((o,id)=>({...o,id,x:lateralPosition(o.x,o.z,this.zones),done:false,...(ENEMIES[o.kind]?{hp:ENEMIES[o.kind].hp}:{})})).sort((a,b)=>a.z-b.z);return this;
 }
}
