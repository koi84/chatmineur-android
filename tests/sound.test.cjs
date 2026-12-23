const test=require('node:test');
const assert=require('node:assert/strict');
const ChatAudio=require('../app/src/main/assets/sound.js');
class AudioMock {
  constructor(){this.state='running';this.destination={};this.sources=[]}
  resume(){return Promise.resolve()}
  decodeAudioData(data){return Promise.resolve(data)}
  createGain(){return {gain:{value:0},connect(){}}}
  createBufferSource(){const source={buffer:null,onended:null,started:false,stopped:false,connect(){},start(){this.started=true},stop(){this.stopped=true}};this.sources.push(source);return source}
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('Playlist locale en boucle, arrêt à la défaite et pendant la pause, effets désactivables',async()=>{
 global.window={AudioContext:AudioMock};
 global.fetch=async name=>({ok:true,arrayBuffer:async()=>name});
 const player=new ChatAudio(true);
 player.unlock();
 player.setPlaying(true);await settle();
 assert.equal(player.music.buffer,'chill-1.mp3');
 assert(player.music.started);
 player.music.onended();await settle();
 assert.equal(player.music.buffer,'chill-2.mp3');
 player.music.onended();await settle();
 assert.equal(player.music.buffer,'chill-1.mp3');
 const prior=player.music;player.setPlaying(false);assert(prior.stopped);assert.equal(player.music,null);
 await player.loss();assert.equal([...player.effects][0].buffer,'cat-loss.mp3');
 player.reset();assert.equal(player.effects.size,0);
 player.setPlaying(true);await settle();player.setForeground(false);assert.equal(player.music,null);
 player.setForeground(true);await settle();assert(player.music.started);
 player.setEnabled(false);assert.equal(player.music,null);await player.loss();assert.equal(player.effects.size,0);
});
