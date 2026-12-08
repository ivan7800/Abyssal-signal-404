export const GRAPHICS = Object.freeze({low:.75,balanced:1,high:1.6});
export function graphicsScale(preset='balanced',dpr=1,software=false){
  const limit=Object.hasOwn(GRAPHICS,preset)?GRAPHICS[preset]:GRAPHICS.balanced;
  return Math.min(Number.isFinite(dpr)&&dpr>0?dpr:1,limit,software?1:Infinity);
}
export function activeGamepad(pads=[]){return Array.from(pads||[]).find(p=>p&&p.connected!==false)||null}
export function stickAxis(value,deadzone=.15){
  const n=Number.isFinite(value)?Math.max(-1,Math.min(1,value)):0;
  const d=Number.isFinite(deadzone)?Math.max(0,Math.min(.9,deadzone)):.15;
  return Math.abs(n)<=d?0:Math.sign(n)*(Math.abs(n)-d)/(1-d);
}
export function padInput(p,deadzone=.15,mapping=DEFAULT_MAPPING){
  const pressed=i=>!!p?.buttons?.[i]?.pressed;
  const dpad=Number(pressed(15))-Number(pressed(14));
  return {axis:dpad||stickAxis(p?.axes?.[0],deadzone),fire:pressed(mapping.fire)||(mapping.fire===0&&pressed(7)&&mapping.jump!==7&&mapping.pause!==7),jump:pressed(mapping.jump),start:pressed(mapping.pause),up:pressed(12),down:pressed(13)};
}
export function readPlatformPrefs(storage,reduce=false){
  const defaults={quality:'balanced',deadzone:.15,reduced:!!reduce,glow:true};
  try{const p=JSON.parse(storage?.getItem('hyper81-platform-r11')||'{}');
    return {quality:Object.hasOwn(GRAPHICS,p.quality)?p.quality:defaults.quality,deadzone:Number.isFinite(p.deadzone)?Math.max(.05,Math.min(.4,p.deadzone)):defaults.deadzone,reduced:typeof p.reduced==='boolean'?p.reduced:defaults.reduced,glow:typeof p.glow==='boolean'?p.glow:defaults.glow};
  }catch{return defaults}
}
export function savePlatformPrefs(storage,prefs){try{if(!storage)return false;storage.setItem('hyper81-platform-r11',JSON.stringify(prefs));return true}catch{return false}}

// Directional menu navigation must not skip disabled campaign levels.
export function nextEnabledOption(options,index,direction){
  const step=Math.sign(direction);if(!step)return index;
  for(let i=index+step;i>=0&&i<options.length;i+=step){if(!options[i].disabled)return i}
  return index;
}

export const DEFAULT_MAPPING=Object.freeze({fire:0,jump:1,pause:9});
export function normalizeMapping(value){
  const source=value&&typeof value==='object'?value:{};
  const result={};for(const k of Object.keys(DEFAULT_MAPPING)){const n=source[k];result[k]=Number.isInteger(n)&&n>=0&&n<=11?n:DEFAULT_MAPPING[k]}
  return new Set(Object.values(result)).size===3?result:{...DEFAULT_MAPPING};
}
export function normalizeUniversal(value){
  const p=value&&typeof value==='object'?value:{};
  return {touchMode:['auto','on','off'].includes(p.touchMode)?p.touchMode:'auto',touchSize:['small','medium','large'].includes(p.touchSize)?p.touchSize:'medium',mapping:normalizeMapping(p.mapping)};
}
export function readUniversal(storage){try{return normalizeUniversal(JSON.parse(storage?.getItem('hyper81-universal-r16')||'{}'))}catch{return normalizeUniversal(null)}}
export function saveUniversal(storage,value){try{if(!storage)return false;storage.setItem('hyper81-universal-r16',JSON.stringify(normalizeUniversal(value)));return true}catch{return false}}
export function touchVisible(mode,coarse){return mode==='on'||(mode!=='off'&&!!coarse)}
export function screenOrientation(width,height){return width>height?'landscape':'portrait'}
export class PointerActions{
  constructor(){this.active=new Map()}
  press(id,action){this.active.set(id,action)}
  release(id){this.active.delete(id)}
  has(action){for(const value of this.active.values())if(value===action)return true;return false}
  clear(){this.active.clear()}
}

// Fixed standard mapping for the optional RC12 flight actions; legacy padInput remains unchanged.
export function combatPadInput(p){const pressed=i=>!!p?.buttons?.[i]?.pressed;return {thrust:pressed(4),brake:pressed(6),evade:pressed(2),barrier:pressed(3),secondary:pressed(5),investigate:pressed(11)};}

// RC17: a separate validated controller map, preserving legacy helper contracts.
export const COMMAND_MAPPING=Object.freeze({fire:0,jump:1,pause:9,thrust:4,brake:6,evade:2,barrier:3,secondary:5,investigate:11});
export function commandPrefs(raw){
 const mapping={...COMMAND_MAPPING};for(const k of Object.keys(mapping)){const n=raw?.mapping?.[k];if(Number.isInteger(n)&&n>=0&&n<=11)mapping[k]=n;}
 const valid=new Set(Object.values(mapping)).size===Object.keys(mapping).length;
 return {theme:['lazaro','abyss','amber'].includes(raw?.theme)?raw.theme:'lazaro',deadzone:Number.isFinite(raw?.deadzone)?Math.max(.05,Math.min(.4,raw.deadzone)):.15,touch:['auto','on','off'].includes(raw?.touch)?raw.touch:'auto',mapping:valid?mapping:{...COMMAND_MAPPING}};
}
export function commandPadInput(p,prefs){
 const q=commandPrefs(prefs),m=q.mapping,pressed=i=>!!p?.buttons?.[i]?.pressed;
 const axis=Number(pressed(15))-Number(pressed(14))||stickAxis(p?.axes?.[0],q.deadzone);
 const fire=pressed(m.fire)||(m.fire===0&&!Object.values(m).includes(7)&&pressed(7));
 return {axis,fire,jump:pressed(m.jump),start:pressed(m.pause),thrust:pressed(m.thrust),brake:pressed(m.brake),evade:pressed(m.evade),barrier:pressed(m.barrier),secondary:pressed(m.secondary),investigate:pressed(m.investigate)};
}
export function commandMenuStep(p,prev={}){
 const b=i=>!!p?.buttons?.[i]?.pressed;
 const now={up:b(12),down:b(13),left:b(14),right:b(15),accept:b(0)};
 const action=Object.keys(now).find(k=>now[k]&&!prev[k])??null;
 return {now,action};
}
