'use strict';
// Web Audio plays packaged assets locally. The first gesture unlocks the context;
// the playlist loops automatically and stops outside an active game.
class ChatAudio {
  constructor(enabled=true){
    this.enabled=enabled;this.playing=false;this.foreground=true;
    this.ctx=null;this.cache=new Map();this.tracks=['chill-1.mp3','chill-2.mp3'];
    this.track=0;this.music=null;this.pending=false;this.epoch=0;this.lossEpoch=0;this.effects=new Set();
  }
  unlock(){
    if(!this.enabled||!this.foreground)return;
    try{
      this.ctx ||= new (window.AudioContext||window.webkitAudioContext)();
      if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
      this.load('cat-loss.mp3').catch(()=>{});
      this.sync();
    }catch{}
  }
  load(name){
    if(!this.cache.has(name)){
      const p=fetch(name).then(r=>{if(!r.ok)throw Error('Missing audio');return r.arrayBuffer()})
        .then(b=>this.ctx.decodeAudioData(b)).catch(error=>{this.cache.delete(name);throw error});
      this.cache.set(name,p);
    }
    return this.cache.get(name);
  }
  setPlaying(value){
    this.playing=value;
    if(!value)this.stopMusic();else this.sync();
  }
  setEnabled(value){
    this.enabled=value;
    if(!value){this.stopMusic();this.stopEffects()}
    else this.unlock();
  }
  setForeground(value){
    this.foreground=value;
    if(!value){this.stopMusic();this.stopEffects()}
    else if(this.ctx){this.unlock();this.sync()}
  }
  reset(){this.setPlaying(false);this.stopEffects()}
  stopMusic(){
    this.epoch++;this.pending=false;
    const source=this.music;this.music=null;
    if(source){source.onended=null;try{source.stop()}catch{}}
  }
  stopEffects(){
    this.lossEpoch++;
    this.effects.forEach(source=>{try{source.stop()}catch{}});
    this.effects.clear();
  }
  async sync(){
    if(!this.enabled||!this.playing||!this.foreground||!this.ctx||this.music||this.pending)return;
    this.pending=true;const epoch=this.epoch;
    try{
      const buffer=await this.load(this.tracks[this.track]);
      if(epoch!==this.epoch||!this.enabled||!this.playing||!this.foreground)return;
      const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
      source.buffer=buffer;source.connect(gain);gain.connect(this.ctx.destination);
      gain.gain.value=.42;this.music=source;
      source.onended=()=>{
        if(this.music!==source)return;
        this.music=null;this.track=(this.track+1)%this.tracks.length;this.sync();
      };
      source.start();
      if(this.tracks.length>1)this.load(this.tracks[(this.track+1)%this.tracks.length]).catch(()=>{});
    }catch{}finally{if(epoch===this.epoch)this.pending=false}
  }
  async loss(){
    if(!this.enabled||!this.foreground||!this.ctx)return;
    const epoch=this.lossEpoch;
    try{
      const buffer=await this.load('cat-loss.mp3');
      if(epoch!==this.lossEpoch||!this.enabled||!this.foreground)return;
      const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
      source.buffer=buffer;source.connect(gain);gain.connect(this.ctx.destination);gain.gain.value=.72;
      this.effects.add(source);source.onended=()=>this.effects.delete(source);source.start();
    }catch{}
  }
}
if(typeof module!=='undefined')module.exports=ChatAudio;
