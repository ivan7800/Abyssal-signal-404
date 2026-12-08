// Perception layer only: no ghost is inserted into the physics object list.
import {clamp} from '../engine/core.js';
const entries=[
 [['echo','LÁZARO: esa nave ya regresó. Tú no estabas dentro.'],['breath','La estructura respira. Los sensores no registran movimiento.'],['watcher','Recuerdo no registrado: alguien te observa desde el otro lado.']],
 [['ghost','Eco de una nave desaparecida. No figura en el radar.'],['fold','La distancia entre dos puntos acaba de cambiar.'],['watcher','La estación asegura que nunca despegaste.']],
 [['breath','Pulso biológico detectado en una estructura inerte.'],['ghost','Ves tu propia nave, con las luces apagadas.'],['watcher','La voz de mañana dice que ya has cerrado la señal.']]
];
export const MADNESS_EVENTS=Object.freeze(entries.map(row=>Object.freeze(row.map(([kind,text],i)=>Object.freeze({kind,text,at:[.18,.43,.70][i],duration:[4.8,5.8,6][i]})))));
export function sanityTier(s){return s>75?'ESTABLE':s>45?'INTERFERENCIA':s>20?'FRACTURA':'DISOCIACIÓN';}
export function perceptionIntensity(s){return clamp((75-s)/75,0,1);}
export function createMadness(){return {cursor:0,active:null,encounters:0,cooldown:8,sequence:0};}
export function updateMadness(g,dt){
 const m=g.madness;if(!m)return;
 if(g.status!=='playing'||g.boss){m.active=null;return;}
 m.cooldown=Math.max(0,m.cooldown-dt);
 if(m.active){m.active.age+=dt;if(m.active.age>=m.active.duration)m.active=null;else return;}
 const script=g.mission?.anomalies??MADNESS_EVENTS[g.level]??MADNESS_EVENTS[0];let event=null;
 if(m.cursor<script.length&&g.z/g.routeLength>=script[m.cursor].at)event=script[m.cursor++];
 else if(g.sanity<=45&&m.cooldown===0&&g.z/g.routeLength>.24){const kinds=['ghost','fold','echo'];const kind=kinds[m.sequence%kinds.length];event={kind,text:['Eco: no hay nadie más en este canal.','Las coordenadas no coinciden con tus recuerdos.','LÁZARO: no escuches la segunda voz.'][m.sequence%3],duration:4.5};}
 if(event){m.active={...event,age:0,side:(m.sequence++%2===0?1:-1)};m.encounters++;m.cooldown=event.duration+10;g.emit('madness-'+event.kind);}
}
export function anomalyEnvelope(event){if(!event)return 0;return clamp(Math.min(event.age/.8,(event.duration-event.age)/1.1),0,1);}
