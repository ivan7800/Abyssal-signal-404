// Original score: each cue has an authored tempo, key, chord progression, bass and lead motif.
const raw=[
['First Contact',132,45,'trance',[0,5,7,3],[0,0,12,0,7,0,10,7],[12,19,15,17,12,10,7,10]],
['Glass Accelerator',138,42,'techno',[0,0,3,5],[0,12,0,7,0,3,0,10],[12,15,19,22,17,15,12,7]],
['Prismatic Run',136,48,'acid',[0,3,5,7],[0,7,12,3,0,10,7,12],[19,12,17,15,22,19,15,12]],
['Electric Horizon',124,40,'synth',[0,8,3,10],[0,0,7,12,0,7,3,7],[12,15,19,24,22,19,15,10]],
['Chromatic Drift',140,43,'trance',[0,10,5,3],[0,12,7,0,3,7,12,10],[19,22,24,22,17,19,15,12]],
['Pressure Circuit',142,41,'techno',[0,1,0,5],[0,0,1,12,0,7,1,0],[12,13,19,20,13,12,7,8]],
['Liquid Geometry',128,46,'acid',[0,5,3,10],[0,3,7,10,12,7,3,0],[12,17,15,22,19,15,10,7]],
['Blue Meridian',130,44,'synth',[0,5,8,3],[0,7,0,12,3,0,7,10],[24,22,19,17,15,19,12,10]],
['Orbital Relay',144,45,'trance',[0,3,8,7],[0,12,0,7,0,10,12,7],[12,19,24,27,24,19,17,15]],
['Acid Parallax',137,38,'acid',[0,0,5,6],[0,12,6,0,3,7,10,6],[12,18,15,22,18,12,7,6]],
['Photon Engine',145,43,'techno',[0,3,0,10],[0,0,12,7,0,3,10,12],[12,15,12,19,22,15,10,12]],
['Violet Current',126,47,'synth',[0,8,10,5],[0,7,12,7,0,3,7,12],[15,19,22,24,19,17,12,15]],
['Mirror Velocity',146,42,'trance',[0,5,3,7],[0,12,7,12,0,3,7,10],[12,17,24,19,15,22,19,12]],
['Signal Reactor',140,39,'acid',[0,1,5,3],[0,1,12,7,3,0,10,7],[13,12,19,17,15,22,17,12]],
['Neon Tachyon',148,45,'techno',[0,0,7,5],[0,12,0,0,7,12,3,0],[19,12,15,19,24,22,19,15]],
['Infinite Refraction',134,48,'trance',[0,8,5,10],[0,7,12,0,10,7,12,3],[24,19,22,17,15,19,12,10]],
['Zero Gravity',120,40,'synth',[0,3,10,8],[0,0,12,7,3,0,10,7],[12,15,17,19,22,24,19,15]],
['Spectrum Fever',147,46,'acid',[0,3,6,7],[0,6,12,7,0,3,10,6],[18,19,22,24,19,15,12,18]],
['Outer Frequency',150,41,'techno',[0,5,0,3],[0,12,0,5,0,7,3,12],[12,17,19,12,15,22,19,10]],
['Radiant Tunnel',143,44,'trance',[0,10,8,5],[0,7,12,7,0,10,3,12],[19,24,22,19,17,15,12,17]],
['Event Horizon',128,36,'synth',[0,1,8,5],[0,12,7,1,0,3,8,7],[12,13,19,20,17,15,12,8]],
['Hyperphase',152,43,'acid',[0,5,6,3],[0,6,0,12,5,7,3,10],[12,18,19,24,22,18,15,12]],
['Terminal Light',149,47,'techno',[0,3,5,10],[0,0,7,12,3,0,10,12],[15,12,19,22,17,19,12,7]],
['Final Spectrum',154,45,'trance',[0,8,10,7],[0,12,7,10,0,3,12,7],[24,27,31,29,24,22,19,24]],
['Beyond Velocity',156,42,'trance',[0,5,8,10],[0,7,12,0,3,10,7,12],[12,19,24,29,27,24,22,19]]];
export const TRACKS=Object.freeze(raw.map(([name,bpm,key,style,chords,bass,lead])=>Object.freeze({name,bpm,key,style,chords:Object.freeze(chords),bass:Object.freeze(bass),lead:Object.freeze(lead)})));
export const trackForLevel=level=>TRACKS[Math.max(0,Math.min(24,Math.floor((Number.isFinite(level)?level:0)/2)))];
const hz=n=>440*2**((n-69)/12),unit=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
export function arrangement(track,step,speed){const intensity=unit((speed-49)/106),beat=60/track.bpm,s=step%16,root=track.key+track.chords[Math.floor(step/16)%4],notes=[];const add=(m,d,v,type,kind='tone',to)=>notes.push({f:hz(m),d:d*beat,v,type,kind,to});
 if(s%4===0)add(36,.46,.32,'sine','kick',42);if(s%4===2||intensity>.65&&s%2===1)add(99,.12,.045,'triangle','hat');if(s===4||s===12)add(54,.22,.11,'triangle','snare');
 if(s%2===0||track.style==='acid')add(root+track.bass[s%8],track.style==='acid'?.21:.39,.12,'sawtooth');
 if(s===0||s===8)for(const m of [12,15,19])add(root+m,1.8,.028,'triangle');
 if(s%2===1||intensity>.55)add(root+12+track.lead[(s+Math.floor(step/64))%8],.20,.025+intensity*.025,track.style==='synth'?'triangle':'sine');
 if(intensity>.72&&s%4===3)add(root+36+track.lead[s%8],.11,.018,'sine');return notes;}
const FX={gate:[620,1240,.19,'sine'],kill:[350,85,.16,'triangle'],armor:[145,90,.08,'square'],hit:[105,38,.27,'triangle'],shield:[440,880,.22,'sine'],fire:[220,100,.045,'triangle'],win:[440,1320,.48,'sine'],jump:[330,660,.14,'sine'],pad:[260,1040,.24,'triangle'],boost:[180,1080,.4,'sawtooth'],rapid:[550,1100,.22,'square'],slow:[440,110,.38,'sine'],guard:[620,920,.28,'triangle'],repair:[490,980,.22,'sine'],double:[750,1500,.21,'sine'],magnet:[360,540,.24,'triangle'],pierce:[560,1120,.2,'triangle'],wide:[320,960,.23,'sine'],drift:[430,860,.19,'triangle'],overclock:[210,1260,.4,'sawtooth'],pulse:[240,55,.35,'triangle']};
export class AudioEngine{
 constructor(factory=()=>new AudioContext()){this.factory=factory;this.ctx=null;this.active=false;this.enabled=true;this.musicVolume=.25;this.effectsVolume=.45;this.ambientVolume=.3;this.voices=new Set();this.next=0;this.step=0;this.track=TRACKS[0];this.level=-1;this.epoch=0;this.lastFx={};}
 configure({enabled=this.enabled,music=this.musicVolume,effects=this.effectsVolume,ambient=this.ambientVolume}={}){this.enabled=!!enabled;this.musicVolume=unit(music);this.effectsVolume=unit(effects);this.ambientVolume=unit(ambient);if(this.ctx){const t=this.ctx.currentTime;this.music.gain.setTargetAtTime(this.enabled?this.musicVolume:0,t,.025);this.effects.gain.setTargetAtTime(this.enabled?this.effectsVolume:0,t,.025);this.ambient.gain.setTargetAtTime(this.enabled?this.ambientVolume:0,t,.025);}if(!this.enabled){this.clear();this.next=0;}}
 async init(){const epoch=++this.epoch;this.active=true;try{if(!this.ctx){const c=this.ctx=this.factory();this.music=c.createGain();this.effects=c.createGain();this.ambient=c.createGain();this.master=c.createGain();const limiter=c.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=8;this.master.gain.value=.7;this.music.connect(this.master);this.effects.connect(this.master);this.ambient.connect(this.master);this.master.connect(limiter);limiter.connect(c.destination);this.configure();}if(this.ctx.state!=='running')await this.ctx.resume();if(epoch===this.epoch&&this.active)this.next=this.ctx.currentTime+.035;}catch{if(epoch===this.epoch)this.active=false;}}
 select(level){if(level===this.level)return;this.clear('music',.08);this.level=level;this.track=trackForLevel(level);this.step=0;this.next=this.ctx?this.ctx.currentTime+.09:0;}
 pause(){this.active=false;this.epoch++;this.clear();this.next=0;}
 clear(bus,fade=.025){if(!this.ctx)return;const t=this.ctx.currentTime;for(const voice of [...this.voices])if(!bus||voice.bus===bus){try{voice.a.gain.cancelScheduledValues(t);voice.a.gain.setTargetAtTime(.0001,t,.008);voice.o.stop(t+fade);}catch{}this.voices.delete(voice);}}
 tone({f,d,v,type='sine',kind='tone',to,attack=.012,pan},at,bus='music'){const c=this.ctx;if(!c||!this.enabled||!this.active||c.state!=='running'||this.voices.size>=64)return;const t=Math.max(c.currentTime,at??c.currentTime),o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(kind==='kick'?110:f,t);if(kind==='kick'||to)o.frequency.exponentialRampToValueAtTime(to||42,t+Math.max(.02,d*.7));a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+Math.min(attack,d/3));a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);const dest=bus==='music'?this.music:bus==='ambient'?this.ambient:this.effects;let stereo=null;if(Number.isFinite(pan)&&typeof c.createStereoPanner==='function'){try{stereo=c.createStereoPanner();stereo.pan.setValueAtTime(Math.max(-1,Math.min(1,pan)),t);a.connect(stereo);stereo.connect(dest);}catch{stereo?.disconnect();stereo=null;a.connect(dest);}}else a.connect(dest);const voice={o,a,bus};this.voices.add(voice);o.onended=()=>{this.voices.delete(voice);o.disconnect();a.disconnect();stereo?.disconnect()};o.start(t);o.stop(t+d+.02);}
 tick(speed,level=this.level){if(level!==this.level)this.select(level);const c=this.ctx;if(!c||!this.active||!this.enabled||c.state!=='running')return;const t=c.currentTime;if(this.next<t-.18||this.next===0)this.next=t+.02;let count=0;while(this.next<t+.12&&count++<8){for(const note of arrangement(this.track,this.step++,speed))this.tone(note,this.next);this.next+=60/this.track.bpm/4;}}
 event(e){const spec=FX[e],c=this.ctx;if(!spec||!c||!this.active||!this.enabled)return;const t=c.currentTime;if(t-(this.lastFx[e]??-Infinity)<(e==='fire'?.055:.035))return;this.lastFx[e]=t;const [f,to,d,type]=spec;this.tone({f,to,d,type,v:e==='fire'?.034:.15},t,'effects');}
}
