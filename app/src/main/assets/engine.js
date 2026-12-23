(function(root){
  class MineGame {
    constructor(size, mines, random=Math.random){
      this.size=size;this.mines=mines;this.random=random;this.state='ready';this.opened=0;this.flags=0;this.hit=-1;
      this.cells=Array.from({length:size*size},()=>({mine:false,n:0,open:false,flag:false}));
    }
    neighbors(index){
      const x=index%this.size,y=Math.floor(index/this.size),out=[];
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if((dx||dy)&&x+dx>=0&&x+dx<this.size&&y+dy>=0&&y+dy<this.size)out.push((y+dy)*this.size+x+dx);
      }return out;
    }
    place(first){
      const safe=new Set([first,...this.neighbors(first)]);
      const candidates=this.cells.map((_,i)=>i).filter(i=>!safe.has(i));
      for(let i=0;i<this.mines;i++){let j=i+Math.floor(this.random()*(candidates.length-i));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];this.cells[candidates[i]].mine=true;}
      this.cells.forEach((c,i)=>c.n=this.neighbors(i).filter(j=>this.cells[j].mine).length);
      this.state='playing';
    }
    mark(index){
      if(this.state==='won'||this.state==='lost')return false;
      const c=this.cells[index];if(!c||c.open)return false;
      c.flag=!c.flag;this.flags+=c.flag?1:-1;return true;
    }
    reveal(index){
      if(this.state==='won'||this.state==='lost')return false;
      const c=this.cells[index];if(!c||c.flag)return false;
      if(c.open){
        const ns=this.neighbors(index);
        if(c.n&&ns.filter(j=>this.cells[j].flag).length===c.n){
          for(const j of ns)if(!this.cells[j].flag&&!this.cells[j].open){this.flood(j);if(this.state==='lost')break;}
        }else return false;
      }else{
        if(this.state==='ready')this.place(index);
        this.flood(index);
      }
      if(this.state!=='lost'&&this.opened===this.cells.length-this.mines){this.state='won';this.cells.forEach(c=>{if(c.mine)c.flag=true});this.flags=this.mines;}
      return true;
    }
    flood(index){
      const pending=[index];
      while(pending.length){
        const i=pending.pop(),c=this.cells[i];if(c.open||c.flag)continue;
        c.open=true;if(c.mine){this.hit=i;this.state='lost';return;}
        this.opened++;if(!c.n)pending.push(...this.neighbors(i));
      }
    }
  }
  // Increase density and dimensions gradually; continue generating new boards
  // forever once a playable maximum difficulty has been reached.
  MineGame.infiniteConfig=function(stage){
    stage=Math.max(1,Math.floor(stage)||1);
    const size=Math.min(16,9+Math.floor((stage-1)/2));
    const mines=Math.min(Math.floor(size*size*.30),10+3*(stage-1));
    return {size,mines};
  };
  root.MineGame=MineGame;if(typeof module!=='undefined')module.exports=MineGame;
})(typeof globalThis!=='undefined'?globalThis:this);
