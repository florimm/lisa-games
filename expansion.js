'use strict'
const bookKey='apple-brigade.village.v1'
const book={stars:[],best:[],gems:8,gear:[],pets:[0],pet:0,buildings:[],kills:0,bosses:0,rounds:0,bursts:0,claimed:[],daily:{}}
try{Object.assign(book,JSON.parse(localStorage.getItem(bookKey)))}catch{canSave=false}
function saveBook(){
 try{localStorage.setItem(bookKey,JSON.stringify(book))}catch{canSave=false}
}
const tiers=['Common','Rare','Epic','Legendary','Mythic']
const furniture=[
 ['🧹','Broom',6,'Sweep the first three enemies 120 steps back.'],
 ['🧊','Freezer',9,'Freeze the whole group for 2 seconds.'],
 ['🍳','Frying pan',5,'Stun the leader for 2 seconds and deal 35 damage.'],
 ['🧲','Magnet',7,'Pull the pack back to the last monster on each road.'],
 ['🌀','Washing machine',7,'Spin the group for 30 damage and slow it down.'],
 ['📺','Television',8,'Hypnotize a monster to strike its neighbors for 4 seconds.'],
 ['🌶️','Hot sauce',8,'Throw burning apples for 5 seconds.'],
 ['🧸','Teddy bear',10,'Summon a giant bear to protect nearby defenders for 5 seconds.'],
 ['🪞','Mirror',9,'Reflect attacks for 5 seconds.'],
 ['🧼','Soap',5,'Slide one monster back 220 steps.']
]
function iconArt(icon){return '<text x="24" y="35" text-anchor="middle" font-size="31" stroke="none">'+icon+'</text>'}
for(const [icon,name,cool,tip] of furniture)goods.push({name,cool,price:55,art:iconArt(icon),color:'#deedf1',tip})
const relicIcons=['🍎','🔔','🌿','🔥','⌛','⚓','🏮','🍭','🪐','🥁','⚔️','🎵']
worlds.forEach((w,i)=>goods.push({name:w[6],cool:7,price:65,color:w[2],art:iconArt(relicIcons[i]),tip:'Strike up to '+(2+i%3)+' targets for '+(45-i%3*10)+' damage and '+['stun','slow','burn'][i%3]+' them.',region:i}))
function pushBack(m,d){
 m.d=Math.max(0,m.d-d*(m===king?.2:1));m.pos=at(m.d,m.route)
}
function cast(p,near,id){
 const lead=near[0]
 switch(id){
 case 4:near.slice(0,3).forEach(m=>pushBack(m,120));break
 case 5:near.forEach(m=>m.freeze=Math.max(m.freeze,2));break
 case 6:lead.freeze=2;hitMonster(lead,35);break
 case 7:for(const m of near)pushBack(m,m.d-Math.min(...near.filter(n=>n.route===m.route).map(n=>n.d)));break
 case 8:for(const m of near){hitMonster(m,30);m.chill=2;effects.push({pos:m.pos,blast:true,t:.32})}break
 case 9:lead.hypno=4;break
 case 10:p.hot=5;break
 case 11:p.bear=5;break
 case 12:p.mirror=5;break
 case 13:pushBack(lead,220);break
 default:{
  const mode=goods[id].region%3
  for(const m of near.slice(0,2+mode)){
   hitMonster(m,45-mode*10)
   if(mode===0)m.freeze=1
   if(mode===1)m.chill=3
   if(mode===2)m.burn=3
  }
 }
 }
 effect(p.pos,goods[id].name,'#ffeca3')
}
const projects=[
 ['🏡','Family HQ','Unlock the lab and advanced traps',4],
 ['🌳','Apple garden','Grow a crop worth 10 coins per wave',3],
 ['🪵','Oak fence','Reduce incoming hits by 3',3],
 ['🏊','Pool','Recover 2 health per second',6],
 ['🛝','Playground','Earn 5 more XP each wave',5],
 ['🌷','Flower beds','Begin with 15 extra coins',2],
 ['🔭','Optics lab','All defenders gain 40 range',6],
 ['⚙️','Apple forge','Add 2 damage to every apple',8],
 ['⛲','Fountain','Begin with 25% ultimate charge',4]
]
const pals=[['🐶','Pip','Bite the closest threat to the shield for 12 damage',0],['🦉','Scout','Dive for 28 damage, prioritizing flyers',4],['🐢','Moss','Slow the leading enemy for 2 seconds',5],['🦊','Ember','Set the leading monster on fire',6],['🐉','Cloud','Blast the first three enemies for 20 damage',9]]
const badges=[['First harvest','kills',25],['Monster hunter','kills',500],['Crown collector','bosses',3],['Unstoppable','rounds',50],['Golden family','bursts',5]]
function daily(){
 const now=new Date(),date=now.toDateString()
 if(book.daily.date!==date)book.daily={date,kills:0,rounds:0,bursts:0,claimed:[]}
 return book.daily
}
function countStat(key){
 book[key]++
 const d=daily()
 if(key in d)d[key]++
}
function owns(i){return book.buildings.includes(i)}
function reward(id){
 book.gear[id]=Math.min(4,(book.gear[id]||0)+1)
 return tiers[book.gear[id]]+' '+goods[id].name
}
function chest(){
 countStat('bosses');book.gems+=3
 const id=Math.random()<.4?14+realm:Math.floor(Math.random()*14)
 inventory[id].owned=true
 loot=reward(id);saveBook()
}
function villageMenu(tab=0){
 const d=daily()
 const scroll=dialog.open&&$('hub')?dialog.scrollTop:0
 show('<section id="hub"><h2>Home village</h2><p>◆ '+book.gems+' gems · '+book.rounds+' waves · '+book.kills+' monsters</p><div class="switches">'+
 ['Village','Pets','Challenges','Badges'].map((name,i)=>'<button aria-pressed="'+(i===tab)+'">'+name+'</button>').join('')+'</div><div id="panel"></div><small>'+(canSave?'Saved in this browser across runs.':'Storage unavailable. Progress lasts for this tab.')+'</small></section>')
 const panel=$('panel')
 ;[...dialog.querySelectorAll('.switches button')].forEach((b,i)=>b.onclick=()=>villageMenu(i))
 function row(icon,title,info,label,disabled,action){
  const b=document.createElement('button')
  b.className='task';b.innerHTML='<em>'+icon+'</em><span>'+title+'<small>'+info+'</small></span><b>'+label+'</b>'
  b.disabled=disabled
  b.onclick=()=>{action();saveBook();hud();villageMenu(tab)}
  panel.append(b)
 }
 if(tab===0){
  arrangeVillage(panel)
  projects.forEach(([icon,name,tip,price],i)=>{
   const lock=i>=6&&!owns(0)
   row(icon,name,tip,owns(i)?'Built':lock?'HQ first':'◆ '+price,owns(i)||lock||price>book.gems,()=>{
    book.gems-=price;book.buildings.push(i)
    if(i===5)coins+=15
    if(i===8)charge=Math.min(100,charge+25)
   })
  })
 }else if(tab===1){
  panel.innerHTML='<p>One companion fights every 3 seconds.</p>'
  pals.forEach(([icon,name,tip,price],i)=>{
   const owned=book.pets.includes(i)
   row(icon,name,tip,book.pet===i?'Active':owned?'Select':'◆ '+price,book.pet===i||!owned&&price>book.gems,()=>{
    if(!owned){book.gems-=price;book.pets.push(i)}
    book.pet=i
   })
  })
 }else{
  const today=tab===2,stats=today?d:book
  const missions=today?[['Stop monsters','kills',20],['Clear waves','rounds',3],['Use your ultimate','bursts',2]]:badges
  panel.innerHTML='<p>'+(today?'Resets at local midnight. Each goal gives 20 coins, 2 gems and an item upgrade.':'Collect a badge and 3 gems for each milestone.')+'</p><strong id="prize"></strong>'
  missions.forEach(([name,key,goal],i)=>{
   const done=stats.claimed.includes(i),ready=stats[key]>=goal
   row(done?'🏅':today?'🎁':'🏆',name,Math.min(goal,stats[key])+' / '+goal+' '+key,done?'Earned':ready?'Claim':'In progress',done||!ready,()=>{
    if(today&&d!==daily())return
    stats.claimed.push(i);book.gems+=today?2:3
    if(today){
     coins+=20
     const id=(special()+i+1)%14
     inventory[id].owned=true;d.last=reward(id)
    }
   })
  })
  if(today&&d.last)$('prize').textContent='Latest reward · '+d.last
 }
 dialog.scrollTop=scroll
}
const trapTypes=[
 ['🍌','Banana peel',15,'Push one enemy back 180 steps'],
 ['💦','Sprinkler',25,'Slow the group for 4 seconds'],
 ['🧴','Glue',30,'Hold the group for 2 seconds'],
 ['⚡','Electric fence',40,'Shock the group for 55 damage, including flyers']
]
let traps,builders,endless=false,charge,frenzy,loot,petTime,petSpot,petJump,weather,night
function trapMenu(){
 show('<h2>Road traps</h2><p>'+coins+' coins · Choose a road and position. Each trap resets after 8 seconds.</p><div id="placement"><select id="roadChoice">'+['Middle','North','South'].map(x=>'<option>'+x+'</option>').join('')+'</select><select id="distance">'+['Entrance','First bend','Halfway','Last bend','Shield'].map(x=>'<option>'+x+'</option>').join('')+'</select></div><div id="trapList"></div><small>Build Family HQ in Village for glue and electric fences.</small>')
 function choices(){
  const route=[middle,north,south][$('roadChoice').selectedIndex]
  const pos=at(route.end*[.12,.3,.5,.7,.9][$('distance').selectedIndex],route)
  const old=traps.find(t=>dist(t.pos,pos)<55)
  $('trapList').replaceChildren()
  trapTypes.forEach(([icon,name,cost,tip],i)=>{
   const b=document.createElement('button'),locked=i>=2&&!owns(0)
   b.className='task'
   b.innerHTML='<em>'+icon+'</em><span>'+name+'<small>'+tip+'</small></span><b>'+(old?(old.kind===i?'Placed':'Occupied'):locked?'HQ first':cost+' coins')+'</b>'
   b.disabled=!!old||locked||coins<cost
   b.onclick=()=>{
    coins-=cost;traps.push({pos,kind:i,wait:0});selected=null;hud();dialog.close()
    setOverview(true);effect(pos,name)
   }
   $('trapList').append(b)
  })
 }
 $('distance').onchange=$('roadChoice').onchange=choices;choices()
}
function resetExpansion(){
 traps=[];builders=[];charge=owns(8)?25:0;frenzy=petJump=0;petTime=3;loot=''
 if(owns(5))coins+=15
 forecast()
}
function forecast(){
 weather=wave===1?0:(wave+realm)%4;night=wave%4===0
 $('forecast').textContent=(night?'☾ Night':'☀ Day')+' · '+['Clear','Snow · slower throws','Rain · weakens fire','Fog · less range'][weather]
 board.classList.toggle('night',night)
}
function family(p){
 const group=people.filter(q=>q&&q.hp>0&&dist(q.pos,p.pos)<480)
 return new Set(group.map(q=>q.k))
}
function hasFamily(){return people.some(p=>p&&p.hp>0&&family(p).size===4)}
function rewardsReady(){
 const d=daily()
 return [20,3,2].some((goal,i)=>d[['kills','rounds','bursts'][i]]>=goal&&!d.claimed.includes(i))||
 badges.some(([,key,goal],i)=>book[key]>=goal&&!book.claimed.includes(i))
}
function ultimateHUD(){
 const b=$('burst')
 b.title='Earn 5% per kill. Activate at 100% for double damage. Group four roles for Family Frenzy.'
 b.disabled=!running||charge<100||frenzy>0
 b.textContent=frenzy>0?'Golden · '+Math.ceil(frenzy)+'s':charge<100?'★ '+charge+'%':hasFamily()?'Family Frenzy':'Golden rush'
 b.style.setProperty('--charge',charge+'%')
}
function burst(){
 if(!running||charge<100||frenzy>0)return
 const full=hasFamily()
 charge=0;frenzy=full?8:5
 countStat('bursts');saveBook()
 if(full){
  coins+=30
  for(const p of people)if(p){p.hp=100;p.skill=0;health(p)}
  for(const m of enemies)m.freeze=2
 }
 for(const p of people)if(p)effect(p.pos,full?'Frenzy!':'Golden!')
 hud()
}
function train(p){
 p.xp+=20+(owns(4)?5:0)
 while(p.xp>=40&&p.points+p.ranks.reduce((a,b)=>a+b,0)<9){p.xp-=40;p.points++}
}
function training(p){
 const panel=$('skills'),group=family(p)
 const used=p.ranks.reduce((a,b)=>a+b,0)
 panel.innerHTML='<p>Mastery '+(1+used+p.points)+' · '+(used+p.points===9?'Max':p.xp+' / 40 XP')+' · '+p.points+' points</p><small>Earn XP each wave. Spend points immediately.</small>'
 const names=['Frost','Sprint','Remedy','Payday']
 ;[['💥','Power','+3 damage'],['🎯','Range','+45 range and target flyers'],['✨',names[p.k],['+0.4s freeze','+1s rapid throw','+8 healing','+3 coins'][p.k]]].forEach(([icon,name,detail],i)=>{
  const b=document.createElement('button')
  b.className='task';b.innerHTML='<em>'+icon+'</em><span>'+name+'<small>'+detail+'</small></span><b>'+p.ranks[i]+' / 3</b>'
  b.disabled=!p.points||p.ranks[i]===3
  b.onclick=()=>{p.ranks[i]++;p.points--;training(p)}
  panel.append(b)
 })
 panel.insertAdjacentHTML('beforeend','<p>Nearby roles · '+group.size+'/4</p><small>Mother + girl adds frost. Father + boy adds damage. Group all four within 480 steps for Family Frenzy.</small>')
 if(!people.some(q=>q?.hero)){
  const b=document.createElement('button')
  b.className='task';b.innerHTML='<em>'+relicIcons[realm]+'</em><span>Train with '+worlds[realm][5]+'<small>Become the local champion. Hit flyers and '+['freeze','burn','slow'][realm%3]+' every fifth hit.</small></span><b>60 coins</b>'
  b.disabled=coins<60
  b.onclick=()=>{coins-=60;p.hero=true;renderRoofs();hud();dialog.close()}
  panel.append(b)
 }else if(p.hero)panel.insertAdjacentHTML('beforeend','<p>★ Champion of '+realms[realm].name+'</p>')
}
function extraTick(dt){
 if(frenzy>0){frenzy-=dt;ultimateHUD()}
 for(const t of traps){
  t.wait-=dt
  if(t.wait>0||!enemies.some(m=>m.hp>0&&(!m.fly||t.kind===3)&&dist(m.pos,t.pos)<50))continue
  t.wait=8;effect(t.pos,trapTypes[t.kind][1])
  for(const m of enemies)if(m.hp>0&&dist(m.pos,t.pos)<135&&(!m.fly||t.kind===3)){
   if(!t.kind){pushBack(m,180);break}
   if(t.kind===1)m.chill=4
   if(t.kind===2)m.freeze=2
   if(t.kind===3)hitMonster(m,55)
  }
 }
 petTime-=dt;petJump-=dt
 if(petTime<=0&&enemies.length){
  const targets=enemies.filter(m=>m.hp>0).sort((a,b)=>toShield(a)-toShield(b))
  const m=(book.pet===1&&targets.find(n=>n.fly))||targets[0]
  if(m){
   petTime=3;petJump=.9;petSpot=m.pos
   if(book.pet===4)targets.slice(0,3).forEach(n=>hitMonster(n,20))
   else if(book.pet===3)m.burn=3
   else if(book.pet===2)m.chill=2
   else hitMonster(m,book.pet?28:12)
  }
 }
 for(const p of people)if(p){
  for(const key of ['mirror','hot','bear','silence'])if(p[key]>0)p[key]-=dt
  if(owns(3)&&p.hp<100&&(p.rest-=dt)<=0){p.rest=1;p.hp=Math.min(100,p.hp+2);health(p)}
 }
}
function ailments(m,dt){
 if(m.burn>0||m.hypno>0){
  m.dot=(m.dot||0)-dt
  if(m.dot<=0){
   m.dot=.5
   if(m.burn>0)hitMonster(m,6)
   if(m.hypno>0)for(const n of enemies)if(n!==m&&dist(m.pos,n.pos)<220)hitMonster(n,12)
  }
  m.burn=(m.burn||0)-dt;m.hypno=(m.hypno||0)-dt
 }
 if(m===king&&m.hp>0){
  if(!m.phase&&m.hp<=m.max*.72){
   m.phase=1;effect(m.pos,'Reinforcements!')
   for(let i=0;i<2+realm%3;i++){
    const route=[middle,north,south][i%3],d=m.d/m.route.end*route.end
    const hp=30+wave*3
    enemies.push({route,d,pos:at(d,route),hp,max:hp,freeze:0,pending:0,runner:true,attack:2})
   }
  }else if(m.phase===1&&m.hp<=m.max*.36){
   m.phase=2
   const next=realm?[north,south][realm%2]:middle
   m.d=m.d/m.route.end*next.end;m.route=next;m.pos=at(m.d,next)
   effect(m.pos,'Ambush!','#ff9966')
   const nearest=people.filter(Boolean).sort((a,b)=>dist(a.pos,m.pos)-dist(b.pos,m.pos))
   for(const p of nearest.slice(0,1+realm%2)){p.silence=2+realm%3;effect(p.pos,'Disabled!')}
  }
 }
}
function waveRewards(){
 countStat('rounds')
 if(endless)book.best[realm]=Math.max(wave,book.best[realm]||0)
 for(const p of people)if(p){train(p);if(p.points)effect(p.pos,'Skill ready','#fff6a6')}
 if(owns(1)){coins+=10;effect(houses[0],'Harvest +10')}
 if(!endless&&wave===waves){
  const stars=1+Number(lives>=6)+Number(lives===10)
  book.gems+=Math.max(0,stars-(book.stars[realm]||0))*2
  book.stars[realm]=Math.max(book.stars[realm]||0,stars)
 }
 saveBook()
}
function expansionDraw(t,dt){
 ctx.save();ctx.textAlign='center'
 function icon(str,x,y,size=42){ctx.font=size+'px system-ui';ctx.fillText(str,x,y)}
 if(weather){
  ctx.fillStyle=['','#ffffffbf','#a5eaffb0','#eef6ff26'][weather]
  if(weather===3)ctx.fillRect(0,0,worldW,worldH)
  else for(let i=0;i<140;i++)ctx.fillRect(i*329%worldW,(i*193+t*(weather===1?70:460))%worldH,4,weather===1?4:18)
 }
 for(const b of builders){b.age+=dt;worker(b.site[0]-58,b.site[1]+75,b.age%1.4)}
 builders=builders.filter(b=>b.age<4)
 for(const trap of traps){
  ctx.globalAlpha=trap.wait>0?.5:1
  circle(...trap.pos,29,'#332541','#fff4bf');icon(trapTypes[trap.kind][0],trap.pos[0],trap.pos[1]+13,35)
 }
 ctx.globalAlpha=1
 if(petJump>0)icon(pals[book.pet][0],petSpot[0]+36,petSpot[1]-40*Math.sin(petJump*3),65)
 else icon(pals[book.pet][0],at(end)[0]-48,at(end)[1]+66)
 for(const p of people)if(p){
  const [x,y]=p.pos
  if(p.bear>0)icon('🧸',x-60,y+70,96)
  if(p.silence>0||p.mirror>0||p.hero)icon(p.silence>0?'💤':p.mirror>0?'🪞':relicIcons[realm],x+50,y-32)
  if(!running&&p.points)icon('✨',x-45,y-28,32)
 }
 if(owns(1)){
  const [x,y]=houses[0]
  icon('🌳',x+72,y+85,69)
  for(let i=0;i<(running?Math.min(4,Math.floor(charge/25)):4);i++)icon('🍎',x+62+i%2*19,y+40+Math.floor(i/2)*17,16)
 }
 if(!running){
  const team=people.filter(Boolean)
  for(let i=0;i<Math.min(3,team.length-1);i++){
   const a=team[i],b=team[i+1],u=.5-.5*Math.cos(t*.8+i)
   const x=a.pos[0]+(b.pos[0]-a.pos[0])*u,y=a.pos[1]+(b.pos[1]-a.pos[1])*u+75
   for(const side of [-1,1])circle(x+side*5,y+side*Math.sin(t*12)*4,5,'#49332e')
   circle(x,y-12,10,colors.shirt[a.look.shirt]);drawSprite(a.k,[x,y-29],35)
  }
 }
 ctx.restore()
}

// The local champion is a named defender who inherits one family role.
function resident(){
 const role=[0,2,1,3,0,1,2,0,2,1,3,0][realm]
 return {...initialLook(role),skin:[1,0,4,3,5,2,1,3,6,2,4,0][realm],hair:(realm+3)%8,
  shirt:(realm+4)%8,style:realm%6,glasses:realm%3===0?1:0,outfit:2}
}
function localCard(){
 if(people.some(p=>p?.hero))return
 const look=resident(),b=document.createElement('button')
 b.className='card'
 b.disabled=coins<roles[look.role][2]+60
 b.innerHTML='<span class="face">'+portrait(look)+'</span><span><strong>'+worlds[realm][5]+' · '+roles[look.role][0]+'</strong><small>★ Local champion</small><span class="price"><i></i>'+(roles[look.role][2]+60)+'</span></span>'
 $('options').append(b)
 return b
}
const bossSkills=[
 ['Thorns','Hits every defender close to the boss'],
 ['Blizzard','Slows nearby throwers'],
 ['Vine snare','Silences the closest roof'],
 ['Eruption','Burns the three nearest roofs'],
 ['Sandstorm','Blows apples off course'],
 ['Plunder','Steals up to 5 coins'],
 ['Possession','Locks a distant roof'],
 ['Sugar rush','Speeds up the whole pack'],
 ['Warp','Leaps forward'],
 ['Dragon breath','Scorches roofs ahead'],
 ['Armor','Repairs damaged armor'],
 ['Thunder','Strikes the busiest roof']
]
function bossMove(m){
 const group=people.filter(p=>p?.hp>0).sort((a,b)=>dist(a.pos,m.pos)-dist(b.pos,m.pos))
 const first=group[0]
 if(!first)return
 effect(m.pos,bossSkills[realm][0],'#ff9966')
 switch(realm){
 case 0:break
 case 1:for(const p of group.slice(0,3))p.shot+=.55;break
 case 2:first.silence=1.2;break
 case 3:for(const p of group.slice(0,3))hurtDefender(p,12,m);break
 case 4:for(const a of apples.splice(0,2))a.target.pending-=a.power;break
 case 5:coins=Math.max(0,coins-5);hud();break
 case 6:group.at(-1).silence=2;break
 case 7:for(const n of enemies)n.haste=1.5;break
 case 8:m.d+=64;break
 case 9:for(const p of group)if(p.pos[0]>m.pos[0]&&dist(p.pos,m.pos)<500)hurtDefender(p,20,m);break
 case 10:m.hp=Math.min(m.max,m.hp+20);hud();break
 case 11:hurtDefender(group.sort((a,b)=>b.hits-a.hits)[0],40,m);break
 }
}
const invaders=['🌵','🐻‍❄️','🐍','👹','🦂','🏴‍☠️','👻','🍬','👽','🐲','🛡️','🌪️']
function arrangeVillage(panel){
 book.layout??=projects.map((_,i)=>i)
 const estate=document.createElement('div')
 estate.id='estate'
 const info=document.createElement('small')
 info.textContent='Select a building, then a spot to move it.'
 let picked=null
 function render(){
  estate.replaceChildren()
  book.layout.forEach((id,slot)=>{
   const b=document.createElement('button')
   b.textContent=owns(id)?projects[id][0]:'＋'
   b.setAttribute('aria-label',owns(id)?projects[id][1]:'Space '+(slot+1))
   b.setAttribute('aria-pressed',slot===picked)
   b.onclick=()=>{
    if(picked===null){
     if(!owns(id)){info.textContent='Build a village improvement below.';return}
     picked=slot;info.textContent=projects[id][1]+' · Choose another spot to swap.'
    }else{
     book.layout[slot]=book.layout[picked];book.layout[picked]=id
     picked=null;saveBook();info.textContent='Layout saved.'
    }
    render()
   }
   estate.append(b)
  })
 }
 panel.append(estate,info);render()
}
