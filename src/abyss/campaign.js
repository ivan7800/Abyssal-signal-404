// Authored vertical slice. Geometry styles are inherited; routes and encounters are new.
const sectors=[
 {name:'I · La señal',subtitle:'Estación Lázaro / 1981',length:1320,boss:'El receptor',hp:18,colors:[.53,.61,.96],styles:[0,2,7],curves:[0,.035,0],messages:['MARA VIDAL: Ada, te recibo. Cruza las puertas para recuperar los registros de la estación.','DRA. VEGA: Salvat activó el emisor antes de mi autorización. La señal procede de debajo.','ADA RÍOS: Mara, alguien ha contestado con mi voz. Voy hacia el receptor.']},
 {name:'II · El corredor',subtitle:'Umbral / coordenadas imposibles',length:1570,boss:'El testigo',hp:24,colors:[.77,.91,.06],styles:[3,4,6],curves:[.015,.1,-.025],messages:['MARA: seis personas siguen en el módulo. El corredor no figura en ningún plano.','VEGA: cada puerta guarda parte de una frecuencia inversa. No pierdas los registros.','SALVAT: aquí están los muertos, Ada. No cierres el umbral todavía.']},
 {name:'III · La carne matemática',subtitle:'Núcleo / frecuencia 0',length:1780,boss:'La boca de Lázaro',hp:32,colors:[.95,.04,.79],styles:[1,5,7],curves:[-.035,-.1,0],messages:['ADA: la estación no abrió una puerta al espacio. Abrió una copia de sí misma.','VEGA: si reúnes seis fragmentos, podrás intentar separar las memorias del emisor.','MARA: destruye el núcleo. Después tendrás que decidir qué hacer con la señal.']}
];
export const MISSIONS=Object.freeze(sectors.map((m,i)=>{
 const zones=m.styles.map((style,j)=>({name:['Umbral','Interferencia','Núcleo'][j],start:j===0?0:j===1?m.length*.31:m.length*.68,style,k:m.curves[j],amp:j===1?.4:0,hue:m.colors[j],ring:j===1&&i>0}));
 const objects=[];const add=(kind,x,z,phase)=>objects.push({kind,x,z,...(phase===undefined?{}:{phase})});
 const enemies=[['orb','anchor','dart','spire','manta','helix'],['lotus','vortex','needle','crown','prism','orb'],['eclipse','tetra','crystal','zenith','manta','helix']][i];
 for(let j=0;100+j*100<m.length-225;j++){
  const z=100+j*100,x=j===0?0:Math.round(6*Math.sin(j*.83+i));
  add('gate',x,z);for(let n=1;n<=3;n++)add('dot',x,z-n*9);
  if(j===0)add('shield',0,z+25);
  else{add(enemies[j%enemies.length],x,z+34,j*.6);if(j%2===0)add(enemies[(j+1)%enemies.length],-x,z+49,j*.7);if(j%3===0)add('rock',-x,z+68);if(j%4===2)add('repair',x,z+72);if(j%4===1)add('wide',x,z+70);}
 }
 return Object.freeze({...m,zones:Object.freeze(zones.map(Object.freeze)),objects:Object.freeze(objects.map(Object.freeze))});
}));
export const ABYSS_TRACKS=Object.freeze([
 {name:'Station below',bpm:78,key:33,style:'synth',chords:[0,1,6,0],bass:[0,0,0,7,0,1,0,6],lead:[0,1,6,7,0,6,1,0]},
 {name:'The geometry listens',bpm:88,key:30,style:'synth',chords:[0,6,1,0],bass:[0,6,0,1,0,7,0,6],lead:[1,6,0,13,6,1,7,0]},
 {name:'A voice tomorrow',bpm:96,key:28,style:'synth',chords:[0,1,0,6],bass:[0,0,6,0,1,0,6,0],lead:[0,13,6,1,12,6,1,0]}
]);
