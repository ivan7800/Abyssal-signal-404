import {UnknownGame,unknownMission} from './unknown.js';
import {DESCENT_MISSIONS} from './descent.js';
// CHRONICLES continues the Lázaro incident; TRANSMISSION remains independently replayable.
const chronicleChapters=[
 ['El receptor','Una copia de la estación','Los registros del reactor','El contacto imposible','Mara descubre un segundo transmisor que emite desde una Lázaro abandonada.','Vega identifica al receptor: una máquina construida para registrar recuerdos, no para recibirlos.','Ada destruye la antena que está copiando a los pilotos.','La primera grabación contiene el pulso cardiaco de Ada antes de nacer.','Un técnico dejó una lista de personas que no debían ser copiadas. Ada figura dos veces.','El receptor registra el silencio como una voz más.','Salvat ocultó el segundo transmisor bajo el laboratorio.','Mara escucha su propia petición de ayuda con veinticuatro horas de adelanto.'],
 ['El testigo','La salida que no existe','Geometría de la ausencia','El ojo del corredor','Los mapas cambian cuando Ada aparta la vista. Mara le pide que conserve una referencia.','Vega descubre que cada observación fija una versión distinta del corredor.','El testigo intenta conservar a Ada como parte de su mapa.','Una fotografía del corredor incluye una puerta dibujada por alguien que nunca entró.','El mapa de retorno exige un punto que no pueda observarse.','Los espejos conservan versiones descartadas de los viajeros.','Salvat ordenó retirar los espejos del laboratorio tras el primer accidente.','La sombra de Ada permanece en la grabación después de abandonar el plano.'],
 ['La boca de Lázaro','La estación respira','El tejido de los ausentes','La mandíbula','El casco reconoce el ritmo respiratorio de los desaparecidos.','Vega admite que el primer cultivo experimental procedía de una copia de tejido humano.','La boca intenta reconstruir la estación a partir de sus víctimas.','Las células contienen matrículas de naves en lugar de cadenas genéticas.','El cultivo se detuvo al reproducir una despedida de Mara.','La mandíbula protege una memoria colectiva incapaz de dormir.','La orden de destruir las muestras lleva una firma falsificada.','Un fragmento pronuncia el nombre de una persona aún viva en la estación.'],
 ['El abisal','Una fosa sin agua','La llamada de Nerea','La marea negra','La presión aumenta aunque los instrumentos no detecten líquido.','Ada recibe una llamada de Nerea; la nave desapareció antes del proyecto Lázaro.','El abisal mantiene hundidas las rutas de quienes intentaron regresar.','El registro de presión mide años transcurridos, no profundidad.','Nerea transmitió un mensaje de rescate con la voz del futuro piloto.','El abisal es un mecanismo de contención de los recuerdos que buscan salida.','Una brújula recuperada marca el último lugar donde Nerea fue real.','Mara reconoce una canción familiar dentro de la interferencia de la fosa.'],
 ['El arquitecto','La ciudad construida al revés','La calle de las ruinas','El plano definitivo','La ciudad tiene edificios que se construyen a partir de sus propias ruinas.','Ada encuentra el plano de una vivienda que compartió con alguien a quien no recuerda.','El arquitecto elimina toda ruta que no encaje con su diseño.','Las viviendas se numeran según la fecha de demolición.','Un proyecto urbanístico contiene la planta exacta de Lázaro.','El arquitecto ordena las versiones posibles de una civilización desaparecida.','Salvat buscaba una ciudad en la que su familia hubiera sobrevivido.','Una ventana muestra la estación desde un lugar que no existe.'],
 ['El cantor','El templo sin fieles','El salmo de las voces','La última resonancia','Las paredes repiten una oración compuesta de números de serie.','Vega escucha diez versiones de su propia voz discutiendo cómo cerrar el umbral.','El cantor mantiene unidas las memorias mediante una resonancia destructiva.','Las frecuencias del templo corresponden a nombres de desaparecidos.','Una campana muda altera el orden temporal de las grabaciones.','El cantor nació como un intento de sincronizar recuerdos incompatibles.','Vega admite que conocía el riesgo de confundir una copia con una persona.','La primera voz que pide silencio pertenece a una grabación sin micrófono.'],
 ['El coro de ojos','La fotografía imposible','Los ojos minerales','El tribunal de la mirada','Ada aparece en fotografías tomadas antes de 1981.','Mara advierte que la presencia no hostil está aprendiendo a reconocer sus decisiones.','El coro intenta elegir una única versión de Ada y borrar las demás.','Cada ojo conserva una versión diferente de la misma escena.','Una fotografía muestra a Mara a bordo de la nave, aunque sigue en Lázaro.','El coro clasifica los recuerdos según su consistencia, no según su autenticidad.','Un informe de Vega distingue por primera vez memoria y conciencia.','Ada encuentra una imagen de sí misma que decide no destruir.'],
 ['El demiurgo','La fábrica de causas','La orden anterior','La prensa del mundo','Las máquinas fabrican sus propias órdenes de trabajo.','Salvat transmite desde una sala que todavía no ha sido construida.','El demiurgo reconstruye el experimento sin permitir que nadie lo detenga.','La primera pieza lleva el número de serie de la última.','El engranaje causal gira antes de recibir alimentación.','El demiurgo fue diseñado para reparar acontecimientos, no objetos.','Salvat admite que activó el emisor para revertir una pérdida personal.','Una cinta demuestra que su intento provocó el accidente que quería impedir.'],
 ['El último sol','El cielo apagado','La estación extinguida','La sombra de la estrella','Las estrellas de esta región han desaparecido, pero su luz continúa llegando.','Ada recibe la señal original desde una estación muerta hace millones de años.','El último sol conserva una última copia de un universo condenado.','Los sensores registran luz sin encontrar ninguna fuente.','El mensaje de la estación contiene una lista de sus últimos habitantes.','El guardián intenta impedir que se extinga el archivo del universo muerto.','Vega descubre que la frecuencia es un método de conservación de realidades.','Mara pide preservar los nombres aunque no sea posible recuperar los cuerpos.'],
 ['La raíz','Antes del primer latido','El umbral de las decisiones','La elección de Ada','La frecuencia carece de origen local: cada dimensión es una rama del mismo archivo.','Ada distingue las memorias humanas de los mecanismos que las conservan.','La raíz intenta absorber todas las rutas para crear una única realidad.','La semilla primordial contiene versiones descartadas del comienzo del universo.','El protocolo inverso separa recuerdos sin garantizar la recuperación física.','La raíz no es una divinidad: conserva universos a costa de impedir su final.','Salvat ofrece quedarse en el archivo si Ada conserva el enlace.','Mara pide una última decisión libre de la influencia de la señal.']
];
export const CHRONICLE_CHAPTERS=Object.freeze(chronicleChapters.map((row,i)=>Object.freeze({dimension:i,boss:row[0],titles:Object.freeze(row.slice(1,4)),briefs:Object.freeze(row.slice(4,7)),documents:Object.freeze(row.slice(7).map((text,j)=>Object.freeze({id:'c'+i+'-'+j,title:['Registro de entrada','Informe científico','Anatomía del guardián','Expediente clasificado','Testimonio recuperado'][j]+' · '+row[0],text,stage:[0,0,1,1,2][j],threshold:[2,5,2,5,5][j]})))})));
export const CHRONICLE_FILES=Object.freeze(CHRONICLE_CHAPTERS.flatMap(c=>c.documents));
export const CHRONICLE_CHOICES=Object.freeze([{id:'protect',label:'Proteger a los supervivientes',detail:'Dos suministros defensivos en el próximo umbral.'},{id:'investigate',label:'Investigar la resonancia',detail:'Geometría invertida, un enemigo adicional y fuego rápido en el próximo umbral.'}].map(Object.freeze));
export const CHRONICLE_ENDINGS=Object.freeze({
 seal:{title:'I · El silencio de Lázaro',text:'Ada destruye el enlace. Las copias dejan de propagarse. Mara archiva los nombres y la estación queda clausurada.'},
 transmit:{title:'II · El mundo escucha',text:'Los registros llegan al exterior. La verdad sale a la luz, pero un receptor desconectado repite la última frase de Ada.'},
 return:{title:'III · Los nombres recuperados',text:'Vega ejecuta el pulso inverso. Las memorias se separan de la raíz. No regresan los cuerpos, pero ninguna voz vuelve a perderse en el ruido.'},
 exile:{title:'IV · La guardiana del umbral',text:'Ada se queda al otro lado con Salvat y corta las rutas de expansión. Mara conserva una comunicación breve, sin posibilidad de retorno.'},
 dawn:{title:'V · El amanecer imposible',text:'Ada preserva los testimonios, libera las memorias y desactiva la copia de Lázaro. Mara escucha el último mensaje sin eco. Por primera vez la señal acepta terminar.'}
});
export function chronicleNormalize(raw){
 const r=raw&&typeof raw==='object'?raw:{},cleared=Number.isInteger(r.cleared)?Math.max(0,Math.min(30,r.cleared)):0;
 const docs=Array.isArray(r.docs)?r.docs:[],choices=Array.isArray(r.choices)?r.choices:[],out={cleared,docs:CHRONICLE_FILES.filter(d=>docs.includes(d.id)&&Number(d.id.slice(1).split('-')[0])*3+d.stage<cleared).map(d=>d.id),choices:[],ending:null};
 for(let i=0;i<Math.min(9,Math.floor(cleared/3));i++){const id=choices[i];if(!CHRONICLE_CHOICES.some(c=>c.id===id))break;out.choices.push(id);}
 if(cleared===30&&out.choices.length===9&&Object.hasOwn(CHRONICLE_ENDINGS,r.ending)&&chronicleEndingAvailable(out,r.ending))out.ending=r.ending;
 return out;
}
export function chroniclePending(r){return r.choices.length<Math.min(9,Math.floor(r.cleared/3));}
export function chronicleEndingAvailable(r,id){
 if(r.cleared!==30||r.choices.length!==9||!Object.hasOwn(CHRONICLE_ENDINGS,id))return false;
 const protect=r.choices.filter(c=>c==='protect').length;
 return id==='seal'||id==='transmit'||id==='return'&&r.docs.length>=30||id==='exile'&&protect<=3||id==='dawn'&&r.docs.length>=45&&protect>=4&&protect<=7;
}
export function chronicleChoose(raw,id){
 const r=chronicleNormalize(raw);
 if(chroniclePending(r)&&CHRONICLE_CHOICES.some(c=>c.id===id))return {...r,choices:[...r.choices,id]};
 if(!r.ending&&chronicleEndingAvailable(r,id))return {...r,ending:id};
 return r;
}
export function chronicleComplete(raw,index,g){
 const r=chronicleNormalize(raw);
 if(!g||g.status!=='won'||g.level!==index||!Number.isInteger(index)||index<0||index>=30||index>r.cleared||index===r.cleared&&chroniclePending(r))return r;
 const c=CHRONICLE_CHAPTERS[Math.floor(index/3)],stage=index%3,docs=c.documents.filter(d=>d.stage===stage&&g.scanCount>=d.threshold).map(d=>d.id);
 return chronicleNormalize({...r,cleared:Math.max(r.cleared,index+1),docs:[...r.docs,...docs]});
}
export function chronicleMission(index,raw){
 const m=unknownMission(index),r=chronicleNormalize(raw),dim=Math.floor(index/3),stage=index%3,c=CHRONICLE_CHAPTERS[dim],choice=r.choices[dim-1];
 const messages=['MARA: '+c.briefs[stage],stage===2?'VEGA: '+c.documents[2].text:'VEGA: '+c.documents[stage===0?0:3].text,'ADA: '+c.documents[4].text];
 let objects=m.objects.map(o=>({...o})),zones=m.zones.map(z=>({...z})),sites=m.unknownSites.map(s=>({...s})),routeLabel='';
 if(stage===0&&choice){
  const gates=objects.filter(o=>o.kind==='gate');
  if(choice==='protect'){objects.push({kind:'repair',x:gates[1].x,z:gates[1].z+12},{kind:'guard',x:gates[3].x,z:gates[3].z+12});routeLabel='CANAL PROTEGIDO';}
  else {objects=objects.map(o=>({...o,x:-o.x}));zones=zones.map((z,i)=>({...z,k:-z.k,style:i===0?z.style:(z.style+2)%8}));sites=sites.map(s=>({...s,x:-s.x}));objects.push({kind:'rapid',x:-gates[1].x,z:gates[1].z+12},{kind:'orb',x:7,z:190,phase:0});routeLabel='CANAL DE RESONANCIA';}
 }
 return {...m,subtitle:c.titles[stage],chronicleTitle:c.titles[stage],chronicleBrief:c.briefs[stage],messages,objects:objects.sort((a,b)=>a.z-b.z),zones,unknownSites:sites,routeLabel};
}
export class ChronicleGame extends UnknownGame{
 constructor(index,difficulty,loadout,raw){
  // UnknownGame accepts an authored mission override, avoiding a second initialization.
  super(index,difficulty,loadout,null,null,chronicleMission(index,raw));
 }
}
