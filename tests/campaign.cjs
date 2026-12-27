// Run with node tests/campaign.cjs. Exercise the game simulation without a browser.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const canvas = {getContext:()=>({}), classList:{add(){},remove(){}}}
const context = vm.createContext({
  assert, console, performance, requestAnimationFrame(){},
  matchMedia:()=>({matches:false}),
  document:{querySelector:()=>canvas,querySelectorAll:()=>[]},
  onkeydown:null,onkeyup:null,onblur:null
})
for(const file of ['levels.js','bosses.js','game.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context,{filename:file})
}
vm.runInContext(`
function step(n){
  for(let i=0;i<n&&mode==='play';i++)update(1/120)
}
action()
for(let n=0;n<levels.length;n++){
  assert.equal(level,n)
  assert.equal(powers.size,n)
  keys.ArrowRight=true
  step(80)
  assert.ok(powers.has(n))
  let goal=arena+160,lastWarning
  keys.KeyX=true
  for(let i=0;i<16000&&mode==='play';i++){
    if(!boss.active){
      if(thorns.some(([x,w])=>x-p.x<29&&x+w>p.x)&&p.grace>0)jump=.13
      if(powers.has(1)&&p.air&&p.vy>135&&thorns.some(([x,w])=>p.x>x-35&&p.x<x+w))jump=.13
    }else{
      const aimed=boss.attack&&['ice','beam'].includes(boss.attack.kind)
      if(aimed){
        const target=boss.attack.targets.reduce((x,y)=>Math.abs(x-p.x)<Math.abs(y-p.x)?x:y)
        if(lastWarning!==boss.attack)goal=target+(target>arena+165?-42:42)
        lastWarning=boss.attack
      }else if(boss.down)goal=arena+185
      keys.ArrowRight=p.x<goal-4
      keys.ArrowLeft=p.x>goal+4
      if(boss.down&&!keys.ArrowLeft&&p.dir<0)keys.ArrowRight=true
      const danger=hazards.some(a=>a.vx&&(p.x-a.x)/a.vx>0&&(p.x-a.x)/a.vx<.34)
      if((danger||(boss.charge&&boss.charge<1.26&&boss.x-p.x<105))&&p.grace>0)jump=.13
    }
    step(1)
  }
  assert.equal(mode,n===levels.length-1?'won':'clear',levels[n].name)
  assert.equal(boss.hp,0)
  console.log(levels[n].name+' cleared')
  action()
}
assert.equal(level,0)
assert.equal(powers.size,0)
level=3
start()
keys.ArrowRight=true
step(200)
assert.equal(powers.size,4)
keys.ArrowRight=false
throwStar()
assert.equal(stars.length,3)
jump=.13
step(40)
jump=.13
step(1)
assert.ok(!p.air&&p.vy<0)
start()
const hp=p.hp
hurt(-1)
assert.equal(p.hp,hp)
assert.equal(p.shield,8)
step(961)
assert.equal(p.shield,0)
start()
p.x=arena+155
step(1)
assert.ok(boss.active)
while(mode==='play'){p.inv=0;hurt(-1)}
action()
assert.equal(level,3)
assert.equal(powers.size,4)
assert.ok(boss.active&&p.hp>0)
console.log('Replay, abilities and boss retry passed')
for(level=0;level<4;level++){
  powers.clear()
  for(let id=0;id<=level;id++)powers.add(id)
  start()
  p.x=arena+155
  p.hp=3+items.filter(a=>a.k===0).length
  keys.KeyX=true
  step(120*120)
  assert.equal(mode,'lost','Throwing without dodging should fail against '+encounters[level].name)
  start(true)
  hitBoss(false)
  assert.equal(boss.hp,encounters[level].hp)
  boss.down=2
  p.x=boss.x-10;p.y=177;p.vy=160
  step(1)
  assert.equal(boss.hp,encounters[level].hp-2)
  assert.ok(p.vy<0)
}
console.log('Guard, stomp and stationary throw checks passed')
`,context)
