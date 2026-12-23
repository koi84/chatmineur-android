const test = require('node:test');
const assert = require('node:assert/strict');
const Game = require('../app/src/main/assets/engine.js');

test('Les trois modes classiques et 100 grilles infinies peuvent être terminés',()=>{
  const sizes=[[9,10],[12,25],[16,50],...Array.from({length:100},(_,i)=>{const c=Game.infiniteConfig(i+1);return [c.size,c.mines]})];
  for(const [size,mines] of sizes){
    const game=new Game(size,mines);
    game.reveal(0);
    assert.equal(game.cells[0].n,0);
    assert.equal(game.cells.filter(c=>c.mine).length,mines);
    for(let i=0;i<game.cells.length;i++) if(!game.cells[i].mine)game.reveal(i);
    assert.equal(game.state,'won');
  }
});
test('Les marqueurs protègent une case et une erreur termine la partie',()=>{
  const game=new Game(9,10);game.reveal(0);
  const mine=game.cells.findIndex(c=>c.mine);
  game.mark(mine);assert.equal(game.reveal(mine),false);
  game.mark(mine);game.reveal(mine);assert.equal(game.state,'lost');
});
