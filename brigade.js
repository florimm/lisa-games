'use strict'
const $=id=>document.getElementById(id)
const roles=[
 ['Girl','Freeze scream',50,'Her scream freezes nearby monsters for 2 seconds every 8 seconds.'],
 ['Boy','Rapid throw',50,'He throws twice as fast for 4 seconds every 9 seconds.'],
 ['Mother','Healing',65,'She restores 25 health to every hurt defender every 5 seconds.'],
 ['Father','Extra coins',75,'He earns 10 extra coins every 6 seconds during a wave.']
]
const houses=[[155,189],[576,240],[484,425],[780,325],[684,524],[1053,380],[866,596],[1070,665],[1288,485],[305,88],[798,58],[1040,130]]
const villageHouses=houses.slice(),villagePlots=plots.slice()
let originalCount=houses.length
const path=[[-35,305],[90,332],[214,378],[258,389],[300,356],[346,299],[378,273],[420,294],[605,383],[784,463],[936,516],[1034,548],[1091,549],[1140,534],[1179,503],[1205,453],[1218,391],[1236,352],[1262,326],[1354,364],[1409,409],[1456,467],[1526,424],[1554,405]]
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const range=325,waves=10
function makeRoute(points){
 const lengths=[0]
 for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+dist(points[i],points[i-1]))
 return {points,lengths,end:lengths.at(-1)}
}
let middle=makeRoute(path)
let north=makeRoute([[451,-36],[463,22],[486,61],[546,84],[730,148],[968,224],[1155,286],...path.slice(-5)])
let south=makeRoute([...path.slice(0,4),[274,445],[329,496],[562,622],[794,747],[934,810],[1021,840],[1102,842],[1192,819],[1276,766],[1359,686],[1431,591],[1460,531],[1485,467],...path.slice(-2)])
let end=middle.end
const villageRoutes=[middle,north,south]
function waveRoutes(){
 if(wave===1)return [middle]
 if(wave===2)return [middle,north]
 return [middle,north,south]
}
function at(d,route=middle){
 const {points,lengths}=route
 const i=lengths.findIndex(n=>n>d)
 if(i<1)return points.at(-1)
 return points[i].map((n,k)=>n+(points[i-1][k]-n)*(lengths[i]-d)/(lengths[i]-lengths[i-1]))
}
function toShield(m){return (m.route??middle).end-m.d}
let coins,lives,wave,running,selected,people,enemies,apples,effects,remaining,spawn,hover,finished
let king,unlocked
const powers=[
 ['Frost echo','After the freeze, monsters move at half speed for 3 seconds.'],
 ['Twin apples','During rapid throws, he targets a second monster with an extra apple.']
]
function powerFor(k){return unlocked&&powers[k]}
const dialog=document.querySelector('dialog'),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const sheet=new Image()
sheet.src='family.png'
let audio, sound=true
const freezeLine=new Audio('lisa-freeze.wav')
let speaking=null
function stopVoice(){
 freezeLine.pause()
 speaking?.stop()
 speaking=null
}
function speakFreeze(clip){
 if(!sound||speaking||!freezeLine.paused)return
 if(!clip){
  freezeLine.currentTime=0
  freezeLine.play().catch(()=>ping(960))
  return
 }
 const source=audio.createBufferSource()
 source.buffer=clip
 source.connect(audio.destination)
 source.onended=()=>{if(speaking===source)speaking=null}
 speaking=source
 source.start(0,0,2)
}
function ping(hz){
 if(!audio||!sound)return
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=hz
 g.gain.value=.045
 g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.19)
 o.connect(g).connect(audio.destination)
 o.start();o.stop(audio.currentTime+.2)
}
document.addEventListener('click',()=>{if(window.AudioContext && sound)audio??=new AudioContext()},true)
function reset(){
 configureRealm();resetView();resetStore()
 if(realm)setOverview(true)
 stopVoice()
 king=null;unlocked=false
 houses.length=originalCount;resetPlots()
 homes=houses.map(newHome)
 coins=150+realm*25;lives=10;wave=1;running=finished=false;selected=hover=null
 people=Array(houses.length).fill(null);enemies=[];apples=[];effects=[]
 resetExpansion();renderRoofs();hud()
}
function face(k){return '<span class="face">'+portrait(initialLook(k))+'</span>'}
function cards(container,choose){
 container.replaceChildren()
 roles.forEach(([title,ability,cost,tip],k)=>{
  const b=document.createElement('button')
  b.className='card'
  b.innerHTML=face(k)+'<span><strong>'+title+'</strong><small>'+ability+'</small><span class="price"><i></i>'+cost+'</span></span>'
  updateCard(b,k)
  b.onclick=()=>choose(k);b.disabled=cost>coins
  container.append(b)
 })
}
function updateCard(b,k){
 const bonus=powerFor(k)
 b.querySelector('small').textContent=bonus?'★ '+bonus[0]:roles[k][1]
 b.title=roles[k][3]+(bonus?' '+bonus[1]:'')
}
cards($('team'),k=>{selected=selected===k?null:k;ping(480);hud()})
function hud(){
 $('village').classList.toggle('ready',rewardsReady())
 $('village').textContent=rewardsReady()?'Village •':'Village'
 ultimateHUD()
 $('cash').textContent=coins;$('life').textContent=lives;$('wave').textContent=wave+' / '+(endless?'∞':waves)
 Array.from($('team').children).forEach((b,k)=>{
  updateCard(b,k)
  b.disabled=coins<roles[k][2];b.classList.toggle('selected',selected===k)
 })
 $('roofs').classList.toggle('choosing',selected!==null)
 $('start').disabled=running
 $('start').textContent=running?'In battle':'Start wave'
 $('hint').classList.toggle('boss',!!king)
 $('hint').textContent=king?'♛ '+worlds[realm][3]+' · '+Math.max(0,king.hp)+' / '+king.max+' HP':
 selected!==null?'Tap a rooftop to add a '+roles[selected][0].toLowerCase():
 bossWave()?(running?(remaining+enemies.length)+' before the boss':worlds[realm][3]+' · '+bossSkills[realm][1]):
 running?(remaining+enemies.length)+' monsters left':wave===5?'Flyers incoming · Use boys, girls or Lookout roofs':people.some(Boolean)?(wave===2?'New route · North road':wave>3?'All three roads · Wave '+wave:'Ready for wave '+wave+'?'):'Choose a defender · Drag to explore'
}
function renderRoofs(){
 drawRoofs();drawPlots()
 $('roofs').replaceChildren()
 houses.forEach(([x,y],i)=>{
  const b=document.createElement('button'),p=people[i]
  b.style.left=x*100/worldW+'%';b.style.top=y*100/worldH+'%'
  b.className=p?'occupied':'slot'
  b.setAttribute('aria-label',p?p.name:'Add defender to house '+(i+1))
  if(p){
   b.innerHTML=portrait(p.look)+'<span class="tag"></span>'
   b.lastChild.textContent=p.name;p.el=b;health(p)
   if(p.level>1)b.insertAdjacentHTML('beforeend','<span class="rank">'+p.level+'</span>')
   if(p.item!=null)b.insertAdjacentHTML('beforeend',itemIcon(p.item))
  }
  if(homes[i].active){
   const [label,detail,,color,icon]=themes[homes[i].active]
   b.title=label+' · '+detail
   b.insertAdjacentHTML('beforeend','<span class="badge" style="background:'+color+'">'+icon+'</span>')
  }
  b.onmouseenter=()=>hover=i;b.onmouseleave=()=>hover=null
  b.onclick=()=>{
   hover=i
   if(p)person(i,p.k)
   else if(selected!==null)person(i,selected)
   else{
    show('<h2>Choose a defender</h2><p>'+(coins<50?'Earn more coins by defeating monsters.':'Everyone throws apples and has a special skill.')+'</p><div id="options"></div>')
    cards($('options'),k=>person(i,k))
    const guest=localCard()
    if(guest)guest.onclick=()=>person(i,resident().role,true)
   }
  }
  $('roofs').append(b)
 })
}
function health(p){p.el.style.setProperty('--hp',p.hp+'%')}
function show(html,required=false){
 stopPan()
 dialog.scrollTop=0;$('content').innerHTML=html;$('close').hidden=required
 $('close').style.display=required?'none':'grid'
 dialog.oncancel=e=>{if(required)e.preventDefault()}
 if(!dialog.open)dialog.showModal()
}
$('close').onclick=()=>dialog.close()
function person(i,k,guest=false){
 const [title,ability,cost,tip]=roles[k],old=people[i]
 const bonus=powerFor(k)
 show(`<div id="editor">
 <aside><h2>${guest?worlds[realm][5]:title}</h2><div id="model"></div><div id="base"></div><div class="price"><i></i> ${coins} available</div></aside>
 <section><div id="tabs"><button data-panel="profile" aria-pressed="true">Defender</button><button data-panel="wardrobe">Style</button><button data-panel="house">House</button>${old?'<button data-panel="skills">Skills</button>':''}</div><div id="skills" hidden></div>
 <div id="profile"><p>${tip}</p>${guest?'<p>★ Local champion · Hits flyers and can '+['freeze','burn','slow'][realm%3]+' every fifth hit.</p>':''}`+
 (bonus?'<p class="bonus">★ '+bonus[0]+' · '+bonus[1]+'</p>':'')+
 (old?'<p>Level '+old.level+' · Health '+old.hp+' / 100 · '+applePower(old)+' damage · '+old.points+' skill points</p><button id="gear">'+(old.item==null?'Give an item':goods[old.item].name+' · Change item')+'</button>':'')+
 '<div id="voice"></div>'+
 (old?'<button class="secondary" id="remove">Retire for '+Math.floor(cost/2)+' coins</button>':'')+
 `</div><div id="wardrobe" hidden></div>
 <div id="house" hidden><div id="shop"></div><small>One power per roof. Switch owned roofs for free. Upgrades stay with the house this game.</small></div>
 </section><form><label>Defender name<input maxlength="16" placeholder="${title}" autocomplete="off"></label><button class="go" id="save"></button></form></div>`)
 const draft=workshop(i,k,old,guest)
 const input=dialog.querySelector('form input')
 input.value=old?.name||(guest?worlds[realm][5]:'');input.focus();input.select()
 let clip=old?.clip
 if(k===0){
  const form=dialog.querySelector('form')
  $('voice').innerHTML='<button id="listen">Play voice</button> <button id="chooseClip">Choose recording</button><input type="file" id="clip" accept="audio/*" hidden><small id="clipInfo" role="status"></small>'
  const info=$('clipInfo'),picker=$('clip'),listen=$('listen')
  info.textContent=clip?'Custom voice · First 2 seconds':'Default voice · Lisa'
  listen.disabled=!sound
  if(!sound)listen.textContent='Sound off'
  listen.onclick=()=>{stopVoice();speakFreeze(clip)}
  $('chooseClip').onclick=()=>picker.click()
  picker.onchange=async()=>{
   const file=picker.files[0]
   if(!file)return
   try{
    if(file.size>5*1024*1024)throw Error()
    audio??=new AudioContext()
    form.querySelector('button').disabled=true
    clip=await audio.decodeAudioData(await file.arrayBuffer())
    info.textContent='Custom voice · First 2 seconds'
   }catch{
    info.textContent='Choose a playable audio file under 5 MB.'
   }finally{form.querySelector('button').disabled=false}
  }
 }
 function done(){selected=null;dialog.close();renderRoofs();hud()}
 dialog.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  if(!draft.commit())return
  const name=input.value.trim()||title
  if(old)old.name=name
  else{
   people[i]={name,k,i,pos:houses[i],hero:guest,hp:100,xp:0,ranks:[0,0,0],points:0,rest:1,hits:0,level:1,power:levels[0].power,item:null,boost:0,shot:0,skill:k===3?6:0,rapid:0}
   ping(750)
  }
  people[i].look=draft.look
  if(k===0)people[i].clip=clip
  done()
 }
 if(old){
  training(old)
  if(old.points)document.querySelector('[data-panel=skills]').classList.add('available')
  $('gear').onclick=()=>openStore(old)
  const next=levels[old.level]
  const upgrade=document.createElement('button')
  upgrade.id='upgrade';upgrade.className='go'
  upgrade.textContent=next?'Level '+(old.level+1)+' · '+next.power+' damage · '+next.cost+' coins':'Max level'
  upgrade.disabled=!next||coins<next.cost
  upgrade.onclick=()=>{
   if(!next||coins<next.cost)return
   coins-=next.cost;old.level++;old.power=next.power;ping(780);done()
  }
  $('remove').before(upgrade)
 }
 if(old)$('remove').onclick=()=>{coins+=Math.floor(cost/2);people[i]=null;done()}
}
function resumeMenu(help){
 show(help?'<h2>Protect the village</h2><p>Choose a defender and tap a + to place them. Name them, then start the wave. Apples and special skills fire automatically.</p><p>Stop monsters before they reach the shield. Each ordinary escape costs one life. Orange monsters hit back. Defenders recover between waves.</p><p>Tap a defender to level up their damage or equip a shop item. Fast blue monsters sprint past gaps in your defenses. Open House to buy a roof power with coins. Save to apply both. Survive all 10 waves!</p>':'<h2>Paused</h2><p>Wave '+wave+' of '+(endless?'∞':waves)+'</p>')
 if(help)$('content').insertAdjacentHTML('beforeend','<p>'+invaders[realm]+' '+worlds[realm][4]+' · '+['Moves faster','Has extra armor','Regenerates health'][realm%3]+'. '+worlds[realm][3]+' · '+bossSkills[realm][1]+'. Tap an empty roof to recruit '+worlds[realm][5]+'.</p>')
 if(help)$('content').insertAdjacentHTML('beforeend','<p>Pan with the arrow keys, WASD or by dragging. Press Home to reset the view. Tap the map button to see all roads. Arrows show the next wave’s routes. The north road opens in wave 2 and the lower loop in wave 3.</p>')
 if(help)$('content').insertAdjacentHTML('beforeend','<p>Buy a wooded plot for 40 coins. Once the worker clears it, build up to two houses for 30 coins each. Tap a roof to recruit a defender.</p>')
 if(help)$('content').insertAdjacentHTML('beforeend','<p class="bonus">Defeat the realm boss after wave 3 to unlock Frost echo for girls and Twin apples for boys. If he escapes, you lose 3 lives.</p>')
 if(help)$('content').insertAdjacentHTML('beforeend','<p>Open Skills on a defender to use XP points. Girls, boys, Lookout roofs and Range training hit flyers. Charge Golden rush with kills, then press ★ in battle for double damage. Group all four roles for healing, freeze and 30 coins too.</p><p>Open Village for permanent upgrades, companions and daily rewards. Night falls every fourth wave. Snow slows throws, rain weakens fire monsters and fog shortens range.</p>')
 $('content').insertAdjacentHTML('beforeend','<button id="back" class="go">Resume</button><button id="restart" class="secondary">Restart game</button>')
 $('back').onclick=()=>dialog.close()
 $('restart').onclick=()=>{show('<h2>Start over?</h2><p>Your team and wave progress will reset.</p><button class="go" id="yes">Restart</button>');$('yes').onclick=()=>{dialog.close();reset()}}
}
$('village').onclick=()=>villageMenu()
$('traps').onclick=trapMenu
$('burst').onclick=burst
$('pause').onclick=()=>resumeMenu(false)
$('realms').onclick=realmMenu
$('store').onclick=()=>openStore()
$('help').onclick=()=>resumeMenu(true)
$('sound').onclick=()=>{
 sound=!sound
 if(!sound)stopVoice()
 $('volume').setAttribute('d',sound?'M21 11Q26 16 21 21M25 6Q34 16 25 26':'M21 12L29 20M29 12L21 20')
 ping(440)
}
document.onkeydown=e=>{
 if(handleCameraKey(e))return
 if(e.key==='Escape'&&!dialog.open){
  if(selected!==null){selected=null;hud()}
  else {e.preventDefault();resumeMenu(false)}
 }
}
document.onvisibilitychange=()=>{if(document.hidden&&running&&!dialog.open)resumeMenu(false)}
$('start').onclick=()=>{
 if(!people.some(Boolean)&&coins<50){coins=50}
 if(!people.some(Boolean)){selected=0;hud();return}
 running=true;selected=null;remaining=waveSize();spawn=0;effects=[];ping(660);hud()
}
function waveSize(){return Math.min(100,6+wave*2)}
function bossWave(){return wave===3||endless&&wave>3&&(wave-3)%5===0}
function finish(won){
 saveBook()
 running=false;finished=true;hud()
 if(won)recordWin()
 const next=realms[realm+1]
 const title=won?realms[realm].name+' cleared!':'Village overrun'
 const message=won?(next?'You unlocked '+next.name+'! Start with a fresh team and '+(175+realm*25+(owns(5)?15:0))+' coins.':'You cleared all twelve realms!'):'You reached wave '+wave+'. Try guarding the bends.'
 show('<h2>'+title+'</h2><p>'+(won?'★'.repeat(1+Number(lives>=6)+Number(lives===10))+' · ':endless?'Endless best '+(book.best[realm]||0)+' · ':'')+message+'</p>'+
 (won&&next?'<button id="nextRealm" class="go">Enter '+next.name+'</button>':'')+
 '<button id="again" class="go">Replay '+realms[realm].name+'</button><button class="secondary" id="allRealms">View realms</button>',true)
 if(won&&next)$('nextRealm').onclick=()=>enterRealm(realm+1)
 $('allRealms').onclick=realmMenu
 $('again').onclick=()=>enterRealm(realm)
}
function effect(pos,text,color='#ffdf48'){effects.push({pos,text,color,t:1})}
function summonKing(){
 const hp=Math.ceil((400+65*realm)*(wave/3)**1.55)
 king={route:middle,d:0,pos:at(0),hp,max:hp,freeze:0,pending:0,attack:2}
 enemies.push(king)
 ping(95);hud()
}
function bossResult(){
 const reward=powers.map(([name,tip],k)=>
  '<div class="reward">'+face(k)+'<div><strong>'+roles[k][0]+' · '+name+'</strong><p>'+tip+'</p></div></div>').join('')
 show('<h2>'+(loot?worlds[realm][3]+' defeated!':'The boss escaped!')+'</h2>'+
 (loot?'<p>🎁 Chest · 3 gems and '+loot+'! Equip it in Shop.</p><p>Your team and future recruits gain these powers for the rest of this game.</p>'+reward:
 '<p>You lost 3 lives. Keep defending the village.</p>')+
 '<button id="continue" class="go">Prepare for wave '+(wave+1)+'</button>')
 $('continue').onclick=()=>dialog.close()
}
function applePower(p){
 return (p.power+3*p.ranks[0]+(owns(7)?2:0)+(p.k===1&&family(p).has(3)?2:0))*(frenzy>0?2:1)
}
function defend(p,dt){
 if(p.silence>0)return
 p.shot-=dt;p.skill-=dt;p.rapid-=dt;p.boost-=dt
 const near=enemies.filter(m=>m.hp>0&&(!m.fly||p.k<2||p.ranks[1]||p.hero||homes[p.i].active===1||p.item===0)&&dist(m.pos,p.pos)<reach(p.i)).sort((a,b)=>toShield(a)-toShield(b))
 useItem(p,near)
 if(p.skill<=0){
  if(p.k===0&&near.some(m=>m.freeze<=0)){
   for(const m of near){m.freeze=2+p.ranks[2]*.4+(family(p).has(2)?.5:0);if(unlocked)m.chill=3}
   p.skill=8;effect(p.pos,unlocked?'Frost echo!':'Freeze!','#91f8ff');speakFreeze(p.clip)
  }
  if(p.k===1&&near.length){
   p.rapid=4+p.ranks[2];p.skill=9;effect(p.pos,unlocked?'Twin apples!':'2× speed!')
  }
  if(p.k===2&&people.some(q=>q&&q.hp<100)){
   for(const q of people)if(q&&q.hp<100){
    q.hp=Math.min(100,q.hp+25+p.ranks[2]*8);health(q);effect(q.pos,'Heal!','#82ff99')
   }
   p.skill=5
  }
  if(p.k===3){const gain=10+p.ranks[2]*3;coins+=gain;p.skill=6;effect(p.pos,'+'+gain);hud();ping(880)}
 }
 if(p.shot>0)return
 const twin=unlocked&&p.k===1&&p.rapid>0
 const targets=near.filter(m=>m.hp>m.pending).slice(0,twin?2:1)
 if(targets.length){
  p.shot=(weather===1?1.15:1)*(p.boost>0?.5:1)*(p.rapid>0?.4:.8)*(homes[p.i].active===2?.75:1)
  for(const target of targets){
   const power=applePower(p)
   target.pending+=power
   apples.push({ember:homes[p.i].active===3,power,burn:p.hot>0,champ:++p.hits%5===0&&p.hero,from:[p.pos[0],p.pos[1]-46],target,t:0,gold:frenzy>0||target!==targets[0]})
  }
  p.el.animate?.([{scale:'1'},{scale:'1.15',rotate:'-7deg'},{scale:'1'}],220)
 }
}
function hurtDefender(p,amount,source){
 if(p.mirror>0&&source){hitMonster(source,amount);return}
 if(people.some(q=>q?.bear>0&&dist(q.pos,p.pos)<440))return
 if(owns(2))amount=Math.max(0,amount-3)
 const guarded=homes[p.i].active===4
 const damage=guarded?Math.floor(amount/2):amount
 p.hp=Math.max(0,p.hp-damage);health(p)
 effect(p.pos,p.hp?(guarded?'Block ':'')+'−'+damage:'Resting',guarded?'#7affd3':'#ff8888')
}
function hitMonster(m,amount){
 if(m.hp<=0)return
 m.hp-=amount
 if(m===king){if(m.hp<=0){unlocked=true;chest()}hud()}
 if(m.hp<=0){
  countStat('kills');charge=Math.min(100,charge+5)
  const reward=m===king?30:m.big?6:3
  coins+=reward;effect(m.pos,'+'+reward);ping(540)
 }else ping(310)
}
function tick(dt){
 for(const stock of inventory)stock.timer=Math.max(0,stock.timer-dt)
 spawn-=dt
 if(remaining&&spawn<=0){
  const big=wave>=2&&remaining%4===1
  const runner=wave>=3&&!big&&remaining%5===2
  const fly=wave>=5&&!big&&remaining%6===0
  const native=wave>=2&&!fly&&remaining%5===0
  const fire=realm===3||realm===9||big
  const hp=Math.ceil((20+wave*6+1.05*wave*wave)*(1+realm*.055+Math.max(0,realm-3)*.09)*(big?1.8:runner||fly?.68:1)*(weather===2&&fire?.75:1)*(native?1.18:1))
  const routes=waveRoutes()
  const route=routes[(waveSize()-remaining)%routes.length]
  enemies.push({route,d:0,pos:at(0,route),hp,max:hp,big,runner,fly,native,freeze:0,pending:0,attack:1.6})
  remaining--;spawn=Math.max(.27,1.28-wave*.065)
 }
 extraTick(dt)
 for(const m of enemies){
  if(m.hp<=0)continue
  ailments(m,dt)
  if(m.hp<=0)continue
  m.freeze-=dt
  if(m.freeze>0)continue
  let speed=m===king?76:(90+wave*7)*(m.big?.8:m.runner?1.48:1)
  if(m.chill>0){speed*=.5;m.chill-=dt}
  if(m.haste>0){m.haste-=dt;speed*=1.5}
  if(m.native){
   if(realm%3===0)speed*=1.25
   if(realm%3===1&&!m.shell){m.shell=true;m.hp+=15;m.max+=15}
   if(realm%3===2&&m.hp<m.max&&(m.regen=(m.regen||0)-dt)<=0){m.hp=Math.min(m.max,m.hp+4);m.regen=1}
  }
  m.d+=dt*speed
  m.pos=at(m.d,m.route)
  if(toShield(m)<=0){m.hp=0;lives=Math.max(0,lives-(m===king?3:1));ping(120);if(!lives)return finish(false);continue}
  if(m===king&&!(m.hypno>0)&&(m.attack-=dt)<=0){
   bossMove(m);ping(105);m.attack=3
   for(const p of people)if(p&&p.hp>0&&dist(p.pos,m.pos)<260){
    hurtDefender(p,30,m)
   }
  }
  if(m.big&&!(m.hypno>0)&&(m.attack-=dt)<=0){
   const q=people.filter(p=>p&&p.hp>0&&dist(p.pos,m.pos)<220).sort((a,b)=>dist(a.pos,m.pos)-dist(b.pos,m.pos))[0]
   if(q){hurtDefender(q,25,m);m.attack=2}
  }
 }
 for(const p of people)if(p&&p.hp>0)defend(p,dt)
 for(const a of apples){
  a.t+=dt*3.5
  if(a.t<1||a.target.hp<=0)continue
  const m=a.target
  m.pending-=a.power
  hitMonster(m,a.power)
  if(a.burn||a.champ&&realm%3===1)m.burn=3
  if(a.champ&&realm%3===0)m.freeze=1
  if(a.champ&&realm%3===2)m.chill=2
  if(a.ember){
   for(const other of enemies)if(other!==m&&dist(m.pos,other.pos)<125)hitMonster(other,5)
   effects.push({pos:m.pos,blast:true,t:.32})
  }
 }
 apples=apples.filter(a=>a.t<1&&a.target.hp>0)
 const count=enemies.length
 enemies=enemies.filter(m=>m.hp>0)
 if(count!==enemies.length)hud()
 if(!remaining&&!enemies.length){
  if(bossWave()&&!king){loot='';return summonKing()}
  waveRewards()
  if(king){king=null;bossResult()}
  if(!endless&&wave===waves)return finish(true)
  running=false;coins+=20;wave++;forecast()
  for(const p of people)if(p){p.hp=100;p.silence=p.bear=p.mirror=p.hot=0;p.shot=p.rapid=p.boost=0;p.skill=p.k===3?6:0;health(p)}
  hud();ping(1040)
 }
}
function drawSprite(k,[x,y],size){
 if(sheet.naturalWidth)ctx.drawImage(sheet,k%3*512,k>=3?512:0,512,512,x-size/2,y-size/2,size,size)
}
function circle(x,y,r,fill,stroke){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()
 if(stroke){ctx.lineWidth=4;ctx.strokeStyle=stroke;ctx.stroke()}
}
function drawKing(x,y){
 ctx.save();ctx.translate(x,y)
 ctx.save()
 ctx.filter='hue-rotate('+realm*31+'deg)'
 drawSprite(4,[0,0],150)
 ctx.restore()
 ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#4c2139'
 ctx.beginPath()
 for(const [a,b] of [[-32,-52],[-41,-91],[-16,-75],[0,-106],[16,-75],[41,-91],[32,-52]])ctx.lineTo(a,b)
 ctx.closePath();ctx.fillStyle='#ffcb28';ctx.fill();ctx.stroke()
 circle(0,-69,8,'#ff4960','#982b4a')
 if(realm){ctx.font='39px system-ui';ctx.textAlign='center';ctx.fillText(invaders[realm],0,-56)}
 ctx.restore()
}
function draw(time,dt){
 ctx.clearRect(0,0,worldW,worldH)
 realmWeather(time)
 drawWoodland();expansionDraw(time,dt)
 if(hover!==null)circle(...houses[hover],reach(hover),'#fffaaf39','#fff9c8bf')
 if(!running&&!finished){
  for(const route of waveRoutes())for(let d=!realm&&route===south?420:160;d<route.end-(!realm&&route===north?420:125);d+=240){
   const [x,y]=at(d,route),[a,b]=at(d+14,route)
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b-y,a-x))
   ctx.lineJoin='round';ctx.lineCap='round'
   ctx.beginPath();ctx.moveTo(-5,-9);ctx.lineTo(5,0);ctx.lineTo(-5,9)
   ctx.lineWidth=7;ctx.strokeStyle='#916c4466';ctx.stroke()
   ctx.lineWidth=4;ctx.strokeStyle='#fff9ea';ctx.stroke();ctx.restore()
  }
  if(realm){
   for(const route of waveRoutes()){
    const [x,y]=at(155,route)
    if(bossWave()&&route===middle)drawKing(x,y)
    else drawSprite(4,[x,y+4*Math.sin(time*4)],82)
   }
  }else{
  if(wave>=2)drawSprite(4,[470,46+4*Math.sin(time*4)],76)
  if(bossWave())drawKing(153,345)
  else drawSprite(4,[127,336+4*Math.sin(time*4)],90)
  }
 }
 ctx.save();ctx.translate(...at(end))
 ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(37,-29);ctx.quadraticCurveTo(39,20,0,43);ctx.quadraticCurveTo(-39,20,-37,-29);ctx.closePath()
 ctx.lineWidth=13;ctx.strokeStyle='#382537';ctx.stroke();ctx.lineWidth=6;ctx.strokeStyle='#ffdf68';ctx.stroke();ctx.fillStyle='#3875ce';ctx.fill()
 ctx.fillStyle='white';ctx.font='900 43px system-ui';ctx.textAlign='center';ctx.fillText('♥',0,14);ctx.restore()
 for(const m of enemies){
  const [x,y]=m.pos,s=m===king?150:m.big?86:66
  if(m.freeze>0)circle(x,y-13,s*.57,'#66eaffb0','#ddffff')
  else if(m.chill>0)circle(x,y-13,s*.55,'#55bcff60','#80edff')
  if(m===king){
   drawKing(x,y-12-6*Math.abs(Math.sin(m.d/22)))
   ctx.fillStyle='#361937';ctx.fillRect(x-65,y+57,130,14)
   ctx.fillStyle='#ff465c';ctx.fillRect(x-62,y+60,124*m.hp/m.max,8)
   continue
  }
  if(m.fly||m.native||m.hypno>0||m.burn>0){
   ctx.save();ctx.font='36px system-ui';ctx.textAlign='center'
   if(m.fly)ctx.fillText('🪽',x-30,y-18)
   ctx.fillText(m.hypno>0?'💫':m.burn>0?'🔥':m.fly?'🪽':invaders[realm],x+35,y-18);ctx.restore()
  }
  if(m.runner||realm){ctx.save();ctx.filter='hue-rotate('+(m.runner?-80:[0,-45,155,65,95,180,290,22,215,55,130,240][realm])+'deg)'}
  drawSprite(m.big?5:4,[x,y-12-(m.freeze>0?0:Math.abs(Math.sin(m.d/15))*8)],s)
  if(m.runner||realm)ctx.restore()
  ctx.fillStyle='#361937';ctx.fillRect(x-25,y-s*.5-29,50,9)
  ctx.fillStyle=m.freeze>0?'cyan':'#fc465c';ctx.fillRect(x-23,y-s*.5-27,46*m.hp/m.max,5)
 }
 for(const a of apples){
  const [x,y]=a.from,t=a.t
  ctx.save();ctx.translate(x+(a.target.pos[0]-x)*t,y+(a.target.pos[1]-y)*t-240*t*(1-t));ctx.rotate(t*5)
  circle(0,0,13,a.gold?'#ffcd30':a.ember?'#ff8324':'#ff3035','#742030');circle(-5,-5,3,'white')
  ctx.fillStyle='#40880b';ctx.fillRect(0,-20,11,7);ctx.restore()
 }
 ctx.font='900 28px system-ui';ctx.textAlign='center';ctx.lineWidth=6;ctx.strokeStyle='#30233b'
 for(const f of effects){
  const [x,y]=f.pos
  if(f.blast){circle(x,y,125*(1-f.t/.32),'#ff812236','#ffda5c');continue}
  ctx.fillStyle=f.color;ctx.strokeText(f.text,x,y-115+45*f.t);ctx.fillText(f.text,x,y-115+45*f.t)
 }
}
let last=performance.now(),time=0
function frame(now){
 const dt=Math.min(.06,(now-last)/1000);last=now
 if(!dialog.open){
  updateCamera(dt)
  time+=dt
  if(!finished)updatePlots(dt)
  if(running)tick(dt)
  effects=effects.filter(f=>(f.t-=dt)>0)
  draw(time,dt)
 }
 requestAnimationFrame(frame)
}
reset()
requestAnimationFrame(frame)
