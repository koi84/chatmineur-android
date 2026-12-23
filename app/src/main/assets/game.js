'use strict';
const $=id=>document.getElementById(id);
const levels={easy:{name:'Chaton',size:9,mines:10},medium:{name:'Matou',size:12,mines:25},hard:{name:'Félin expert',size:16,mines:50},infinite:{name:'Infini'}};
let level='easy',game,mode='reveal',started=0,ended=0,timer=null,sound=true,hold=null,suppressClick=false,stage=1,streak=0,advanceTimer=null,advanceCountdown=null;
const board=$('board');
const audio=new ChatAudio(true);
function read(key,fallback){try{return JSON.parse(localStorage.getItem('chatmineur:'+key))??fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem('chatmineur:'+key,JSON.stringify(value))}catch{}}
function format(seconds){return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
function seconds(){return started?Math.floor(((ended||Date.now())-started)/1000):0}
function clock(){$('time').textContent=format(seconds())}
function gridCount(n){return n+' grille'+(n>1?'s':'')+' réussie'+(n>1?'s':'')}
function best(){
  const infinite=level==='infinite',record=read('best:'+level,null);
  $('record-title').textContent=infinite?'Meilleure série':'Meilleur temps';
  $('best').textContent=record===null?'—':infinite?gridCount(record):format(record);
  $('best-label').textContent=infinite?'Mode Infini':'Niveau '+levels[level].name;
}
function stopAdvance(){clearTimeout(advanceTimer);clearInterval(advanceCountdown);advanceTimer=null;advanceCountdown=null;$('countdown').hidden=true}
function nextStage(){
  if(level!=='infinite'||game.state!=='won')return;
  stage++;newGame(true);board.children[0]?.focus({preventScroll:true});
}
function selectMode(next){mode=next;for(const m of ['reveal','flag']){$(m).classList.toggle('active',m===next);$(m).setAttribute('aria-pressed',String(m===next))}}
function newGame(continuing=false){
  audio.reset();stopAdvance();if(continuing!==true){stage=1;streak=0}
  clearInterval(timer);clearTimeout(hold);hold=null;started=0;ended=0;suppressClick=false;
  const infinite=level==='infinite',config=infinite?MineGame.infiniteConfig(stage):levels[level];
  game=new MineGame(config.size,config.mines);
  $('run-info').hidden=!infinite;$('stage').textContent='Grille '+stage;
  $('streak').textContent=gridCount(streak);$('again').textContent='Rejouer';$('see-board').hidden=false;
  $('restart').innerHTML=infinite?'<span aria-hidden="true">↻</span> Nouvelle série':'<span aria-hidden="true">↻</span> Nouvelle partie';
  $('result').hidden=true;$('mascot').textContent='😺';$('subtitle').textContent=config.size**2+' cases · '+config.mines+' chats cachés';
  $('status').textContent='À toi de jouer !';selectMode('reveal');clock();best();
  board.style.setProperty('--cols',config.size);board.classList.toggle('dense',config.size>9);board.replaceChildren();
  const frag=document.createDocumentFragment();
  game.cells.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='cell';b.dataset.index=i;b.setAttribute('aria-label',label(i,c));frag.appendChild(b)});
  board.appendChild(frag);render();
}
function label(i,c){let base='Ligne '+(Math.floor(i/game.size)+1)+', colonne '+(i%game.size+1)+' : ';if(game.state==='lost'&&c.mine)return base+'chat';if(c.flag)return base+'marquée';if(c.open)return base+(c.mine?'chat':c.n?c.n+' chat(s) voisin(s)':'vide');return base+'cachée'}
function render(){
  const done=game.state==='won'||game.state==='lost';
  game.cells.forEach((c,i)=>{
    const b=board.children[i];const showMine=game.state==='lost'&&c.mine,wrong=game.state==='lost'&&c.flag&&!c.mine;
    b.className='cell'+(c.open||showMine?' open':'')+(c.flag&&!showMine?' marked':'')+(showMine?' mine':'')+(i===game.hit?' hit':'')+(wrong?' wrong':'');
    b.dataset.n=c.open&&!c.mine?c.n:'';
    b.textContent=wrong?'✕':showMine?(i===game.hit?'🙀':'😿'):c.flag?'🚩':c.open&&c.n?c.n:'';
    b.setAttribute('aria-label',label(i,c));b.setAttribute('aria-disabled',String(done));
  });
  const pct=Math.floor(game.opened/(game.cells.length-game.mines)*100);
  $('remaining').textContent=game.mines-game.flags;$('progress').style.width=pct+'%';$('percent').textContent=pct+' %';
}
function tone(type){
  if(!sound||!audio.ctx||!audio.foreground)return;
  try{const audioCtx=audio.ctx;let now=audioCtx.currentTime;const notes=type==='win'?[392,494,587,784]:type==='lost'?[440,330,220]:type==='flag'?[620]:[480,580];notes.forEach((f,i)=>{let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,now+i*.09);g.gain.exponentialRampToValueAtTime(.022,now+i*.09+.02);g.gain.exponentialRampToValueAtTime(.0001,now+i*.09+.14);o.connect(g);g.connect(audioCtx.destination);o.start(now+i*.09);o.stop(now+i*.09+.15)})}catch{}
}
function act(i,action){
  audio.unlock();const before=game.state;
  const changed=action==='flag'?game.mark(i):game.reveal(i);
  if(!changed)return;
  if(before==='ready'&&game.state!=='ready'&&!started){started=Date.now();timer=setInterval(clock,250)}
  render();
  if(game.state==='won'||game.state==='lost'){finish();return}
  audio.setPlaying(game.state==='playing');
  if(action==='flag'){$('status').textContent=game.cells[i].flag?'Un chat se cache peut-être ici…':'Marqueur retiré.';tone('flag')}
  else{$('status').textContent='Continue comme ça !';tone('reveal')}
}
function finish(){
  audio.setPlaying(false);ended=Date.now();clearInterval(timer);clock();const win=game.state==='won';let record=false;
  if(level==='infinite'){
    if(win){
      streak++;$('streak').textContent=gridCount(streak);
      const previous=read('best:infinite',0);if(streak>previous){write('best:infinite',streak);record=true;best()}
    }
  }else if(win){let previous=read('best:'+level,null);if(previous===null||seconds()<previous){write('best:'+level,seconds());record=true;best()}}
  $('mascot').textContent=win?'😻':'🙀';$('result-icon').textContent=win?'😻':'🙀';
  $('result-title').textContent=win?'Chat alors, bravo !':'Oh miaou !';
  $('result-text').textContent=win?'Tous les chats dorment paisiblement. Temps : '+format(seconds())+(record?' · Nouveau record !':'')+'.':'Tu as réveillé un petit chat. Essaie encore, tu vas y arriver !';
  $('status').textContent=win?'Partie gagnée !':'Partie terminée.';if(win)tone('win');else audio.loss();$('result').hidden=false;
  if(level==='infinite'){
    if(win){
      $('result-title').textContent='Grille '+stage+' réussie !';
      $('result-text').textContent=gridCount(streak)+' dans ta série.'+(record?' Nouveau record !':'');
      $('again').textContent='Grille suivante';$('see-board').hidden=true;
      $('status').textContent='On continue !';
      let remaining=4;$('countdown').hidden=false;$('countdown').textContent='Prochaine grille dans '+remaining+' s';
      advanceCountdown=setInterval(()=>{$('countdown').textContent='Prochaine grille dans '+Math.max(1,--remaining)+' s'},1000);
      advanceTimer=setTimeout(nextStage,4000);
    }else{
      $('result-title').textContent='Fin de la série !';
      $('result-text').textContent='Tu as réussi '+streak+' grille'+(streak>1?'s':'')+' avant de réveiller un chat. Record : '+gridCount(read('best:infinite',0))+'.';
      $('again').textContent='Nouvelle série';
    }
  }
}
function cellFrom(e){return e.target.closest('.cell')}
board.addEventListener('click',e=>{let b=cellFrom(e);if(!b)return;if(suppressClick){suppressClick=false;return}act(Number(b.dataset.index),mode)});
board.addEventListener('contextmenu',e=>{let b=cellFrom(e);if(!b)return;e.preventDefault();if(!suppressClick)act(Number(b.dataset.index),'flag')});
board.addEventListener('pointerdown',e=>{let b=cellFrom(e);if(!b||e.pointerType==='mouse')return;clearTimeout(hold);suppressClick=false;const x=e.clientX,y=e.clientY;hold=setTimeout(()=>{suppressClick=true;act(Number(b.dataset.index),'flag');if(navigator.vibrate)navigator.vibrate(25)},420);board.dataset.startX=x;board.dataset.startY=y});
board.addEventListener('pointermove',e=>{if(Math.abs(e.clientX-Number(board.dataset.startX))>12||Math.abs(e.clientY-Number(board.dataset.startY))>12)clearTimeout(hold)});
for(const type of ['pointerup','pointercancel','pointerleave'])board.addEventListener(type,()=>{clearTimeout(hold);hold=null});
board.addEventListener('keydown',e=>{let b=cellFrom(e);if(!b)return;const i=Number(b.dataset.index),s=game.size;let next=i;switch(e.key){case 'ArrowLeft':if(i%s)next--;break;case 'ArrowRight':if(i%s<s-1)next++;break;case 'ArrowUp':next-=s;break;case 'ArrowDown':next+=s;break;case 'f':case 'F':e.preventDefault();act(i,'flag');return;default:return}e.preventDefault();if(next>=0&&next<game.cells.length)board.children[next].focus()});
document.querySelectorAll('.level').forEach(button=>button.addEventListener('click',()=>{if(level===button.dataset.level)return;level=button.dataset.level;document.querySelectorAll('.level').forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',String(b===button))});newGame()}));
$('reveal').onclick=()=>selectMode('reveal');$('flag').onclick=()=>selectMode('flag');$('restart').onclick=()=>newGame();$('again').onclick=()=>{if(level==='infinite'&&game.state==='won')nextStage();else newGame()};$('see-board').onclick=()=>{$('result').hidden=true;$('restart').focus()};
$('help').onclick=()=>$('instructions').showModal();$('instructions').addEventListener('click',e=>{if(e.target===$('instructions')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
sound=read('sound-v2',true);audio.enabled=sound;function soundUI(){$('sound').textContent=sound?'🔊':'🔇';$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'Désactiver le son':'Activer le son')}
$('sound').onclick=()=>{sound=!sound;write('sound-v2',sound);audio.setEnabled(sound);soundUI()};soundUI();newGame();

document.addEventListener('visibilitychange',()=>audio.setForeground(!document.hidden));
window.chatmineurAudioPause=()=>audio.setForeground(false);
window.chatmineurAudioResume=()=>audio.setForeground(!document.hidden);
