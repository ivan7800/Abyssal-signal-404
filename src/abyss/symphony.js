// Original procedural score, authored motifs in semitones. No external audio assets.
const symphonyRows=[
 ['lazaro','Estación bajo el agua',68,35,'industrial',[0,1,6,0],[0,7,0,1],[12,13,19,18]],
 ['corridor','La geometría escucha',74,32,'glass',[0,6,1,0],[0,6,1,7],[18,13,12,25]],
 ['flesh','Una voz de mañana',82,30,'organic',[0,3,1,6],[0,1,6,0],[13,24,18,12]],
 ['d0','Óxido en la frecuencia',72,34,'industrial',[0,5,1,0],[0,0,7,1],[12,19,13,17]],
 ['d1','Ángulos sin nombre',76,31,'glass',[0,6,3,1],[0,6,0,3],[18,15,13,24]],
 ['d2','El tejido recuerda',83,29,'organic',[0,1,4,0],[0,1,0,6],[13,16,24,18]],
 ['d3','Fosa sin mareas',58,28,'water',[0,8,1,5],[0,7,0,8],[24,22,13,19]],
 ['d4','Torres hacia abajo',88,36,'glass',[0,3,8,6],[0,3,7,6],[19,24,15,20]],
 ['d5','Salmo del vacío',64,33,'choir',[0,5,3,1],[0,7,3,0],[15,19,17,13]],
 ['d6','Mil párpados',92,37,'organic',[0,2,6,1],[0,2,6,7],[14,18,25,13]],
 ['d7','La máquina sueña',100,32,'industrial',[0,1,7,3],[0,12,1,7],[19,13,15,24]],
 ['d8','Ceniza de las estrellas',56,30,'water',[0,10,8,1],[0,0,10,7],[24,22,20,13]],
 ['d9','Antes del primer latido',67,27,'choir',[0,1,6,3],[0,6,1,0],[13,18,15,24]],
 ['b0','El receptor despierta',102,34,'industrial',[0,1,0,6],[0,12,0,1],[13,19,18,12]],
 ['b1','Órbitas del testigo',108,31,'glass',[0,6,1,3],[0,6,12,1],[18,25,13,15]],
 ['b2','Mandíbula de Lázaro',112,29,'organic',[0,1,6,0],[0,1,7,6],[12,18,13,24]],
 ['b3','Presión abisal',86,28,'water',[0,3,1,8],[0,7,3,1],[15,13,20,24]],
 ['b4','El arquitecto rompe el cielo',116,36,'glass',[0,8,6,1],[0,8,12,6],[20,18,13,27]],
 ['b5','El último salmo',94,33,'choir',[0,1,5,3],[0,7,1,5],[17,15,13,24]],
 ['b6','El coro de ojos',120,37,'organic',[0,2,1,6],[0,2,12,6],[14,13,18,26]],
 ['b7','Demiurgo de cobre',124,32,'industrial',[0,1,3,7],[0,12,3,1],[19,15,13,24]],
 ['b8','La muerte del sol',90,30,'water',[0,8,10,6],[0,10,8,6],[22,20,18,24]],
 ['b9','La raíz del mundo',118,27,'choir',[0,6,1,0],[0,6,1,12],[18,13,24,12]],
 ['finalStory','La boca habla con tu voz',126,29,'organic',[0,6,1,3],[0,12,6,1],[25,18,13,15]],
 ['finalDescent','El universo abre los ojos',132,27,'choir',[0,1,6,0],[0,6,12,1],[24,25,30,18]]
];
export const SYMPHONY_TRACKS=Object.freeze(symphonyRows.map(([id,name,bpm,key,timbre,chords,bass,lead])=>Object.freeze({id,name,bpm,key,timbre,chords:Object.freeze(chords),bass:Object.freeze(bass),lead:Object.freeze(lead)})));
const symphonyById=new Map(SYMPHONY_TRACKS.map(t=>[t.id,t]));
const symphonyUnit=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
const symphonyHz=n=>440*2**((n-69)/12);
export function symphonyScene(g={}){
 const deep=Number.isInteger(g.mission?.dimension)&&g.mission.dimension>=0&&g.mission.dimension<10;
 const index=deep?g.mission.dimension:Math.max(0,Math.min(2,Number.isInteger(g.level)?g.level:0));
 const boss=!!g.boss,phase=boss&&g.bossPhase>=2,stage=deep?Math.max(0,Math.min(2,g.mission.stage||0)):0;
 const id=boss?(phase&&deep&&index===9?'finalDescent':phase&&!deep&&index===2?'finalStory':`b${index}`):deep?`d${index}`:['lazaro','corridor','flesh'][index];
 const fear=symphonyUnit(1-(Number.isFinite(g.sanity)?g.sanity:100)/100),speed=symphonyUnit(((g.speed||49)-49)/106);
 return {track:symphonyById.get(id),dimension:index,deep,stage,boss,phase,fear,intensity:symphonyUnit(.15+speed*.32+stage*.08+(boss?.28:0)+(phase?.22:0)+(g.attack?.1:0))};
}
export function symphonyArrangement(track,step,scene){
 const beat=60/track.bpm,s=step%16,root=track.key+track.chords[Math.floor(step/16)%4],intensity=symphonyUnit(scene.intensity),fear=symphonyUnit(scene.fear),notes=[];
 const add=(m,d,v,type='sine',extra={})=>notes.push({f:symphonyHz(m),d:d*beat,v,type,...extra});
 const bassType=track.timbre==='industrial'?'triangle':'sine',leadType=track.timbre==='glass'?'sine':'triangle';
 if(s===0||s===8){add(root,1.9,.082,bassType);if(track.timbre==='choir'||track.timbre==='water')for(const interval of [12,15,19])add(root+interval,1.85,.024,'sine');else{add(root+12,1.7,.035,'triangle');add(root+18,1.5,.018,'sine')}}
 if(s%4===0)add(root+track.bass[Math.floor(s/4)],.58,.073+intensity*.025,bassType);
 if(s===3||s===11||intensity>.52&&s%2===1)add(root+track.lead[Math.floor(s/4)],.32,.025+intensity*.02,leadType);
 if(intensity>.48&&s%4===0)add(36,.31,.16,'sine',{kind:'kick',to:38});
 if(intensity>.7&&s%4===2)add(84,.09,.028,'triangle');
 if(scene.phase&&s%4===3)add(root+24+track.lead[Math.floor(s/4)],.18,.023,'triangle');
 if(fear>.5&&s===6)add(root+19+fear*.18,.9,.018,'sine');
 return notes;
}
export function symphonyAmbience(scene,pulse){
 const root=scene.track.key,base=symphonyHz(root-5),fear=scene.fear,dim=scene.dimension;
 const swell=1.6+(dim%3)*.35;
 const notes=[{f:base,d:swell,v:.045,type:'sine',attack:.35,to:base*(.91+fear*.04)},{f:base*(1.008+fear*.025),d:swell*.92,v:.022,type:'triangle',attack:.45}];
 if(pulse%3===0)notes.push({f:base*(2+dim*.13),to:base*(1.5+dim*.09),d:.8+fear*.65,v:.025,type:dim%2?'triangle':'sine',attack:.22});
 if(fear>.6&&pulse%2===0)notes.push({f:base*3.1,to:base*2.7,d:.7,v:.022,type:'triangle',attack:.12});
 return notes;
}

// RC16: authored soundscapes and optional adaptive layers, no external samples.
export const SPECTRAL_SOUND=Object.freeze([
 ['Metal inundado',48,1.52,'triangle',.82],['Cristal imposible',67,2.71,'sine',1.25],
 ['Pulso orgánico',34,1.08,'triangle',.70],['Presión abisal',29,1.31,'sine',1.42],
 ['Ciudad invertida',61,2.19,'triangle',.92],['Coro mineral',46,1.498,'sine',1.56],
 ['Párpados',39,2.04,'triangle',.64],['Forja causal',54,1.73,'sawtooth',.76],
 ['Ceniza estelar',31,2.93,'sine',1.66],['Membrana primordial',26,1.414,'triangle',1.30]
].map(([name,base,ratio,type,decay],id)=>Object.freeze({id,name,base,ratio,type,decay})));
export const SPECTRAL_MIXES=Object.freeze({
 classic:Object.freeze({layers:0,engine:0,space:0,duck:0}),
 cinematic:Object.freeze({layers:1,engine:1,space:1,duck:.35}),
 ambient:Object.freeze({layers:1.15,engine:.65,space:.8,duck:.22}),
 focused:Object.freeze({layers:.45,engine:.4,space:.65,duck:.48})
});
export function spectralMix(id){return Object.hasOwn(SPECTRAL_MIXES,id)?SPECTRAL_MIXES[id]:SPECTRAL_MIXES.cinematic;}
export function spectralPan(x,origin=0){return Math.max(-1,Math.min(1,((Number.isFinite(x)?x:0)-(Number.isFinite(origin)?origin:0))/15));}
export function spectralLayers(scene,pulse,game={},mix=spectralMix('cinematic')){
 if(!mix.layers)return [];
 const dim=Number.isInteger(scene.dimension)&&scene.dimension>=0&&scene.dimension<10?scene.dimension:0,q=SPECTRAL_SOUND[dim];
 const fear=symphonyUnit(scene.fear),intensity=symphonyUnit(scene.intensity),p=Math.max(0,Math.floor(pulse)||0),side=p%2?1:-1;
 const note=(f,to,d,v,type,pan=0,attack=.16)=>({f,to,d,v:Math.min(.075,v*mix.layers),type,pan:pan*mix.space,attack});
 const out=[note(q.base,q.base*(.87+.08*fear),q.decay,.035,q.type,side*.35,.27)];
 if(p%2===0)out.push(note(q.base*q.ratio,q.base*q.ratio*(1.025+fear*.02),q.decay*.85,.018,'sine',-side*.62,.32));
 if(scene.boss&&p%2===0)out.push(note(q.base*2.1,q.base*.78,.54,.045,'triangle',spectralPan(game.boss?.x,game.x),.08));
 if(fear>.5&&p%3===0)out.push(note(q.base*4.4,q.base*2.7,.88,.018,'sine',side*.75,.25));
 if(scene.deep&&dim===5&&p%2===0)out.push(note(q.base*3,q.base*2.99,1.7,.012,'sine',0,.45));
 if(intensity>.7&&p%3===1)out.push(note(q.base*5,q.base*1.6,.24,.018,'triangle',side*.3,.03));
 return out;
}
export function spectralEngine(game={},mix=spectralMix('cinematic')){
 if(!mix.engine)return [];
 const speed=symphonyUnit(((Number.isFinite(game.speed)?game.speed:49)-40)/140),boost=!!game.combat?.thrust,base=35+speed*40+(boost?19:0),pan=spectralPan(game.x,0)*mix.space*.28;
 return [{f:base,to:base*(boost?1.18:.97),d:.62,v:(boost?.043:.022)*mix.engine,type:'triangle',pan,attack:.16},
 {f:base*2.01,to:base*1.95,d:.5,v:.009*mix.engine,type:'sine',pan:-pan,attack:.12}];
}
