'use strict'
// Elevations of the three roads, expressed in hundredths of the map height.
const realms=[
 {name:'Apple Village',scale:1},
 {name:'Snow Realm',scale:1.2,road:['#679ec8','#97d5f1','#b6e6fa'],lanes:[
  [24,28,22,17,21,28,27,22],
  [51,56,50,42,47,57,53,46],
  [78,82,76,68,73,83,79,72]]},
 {name:'Jungle Realm',scale:1.4,road:['#6e922f','#cf9049','#ffd279'],lanes:[
  [21,19,28,24,16,19,28,23,19],
  [46,41,48,56,46,40,49,56,48],
  [73,66,70,81,78,68,71,82,75]]},
 {name:'Lava Realm',scale:1.6,road:['#ff723c','#663b43','#98625a'],lanes:[
  [26,18,16,25,30,21,15,22,28,21],
  [52,45,41,50,57,48,39,43,55,49],
  [75,79,66,72,83,77,64,69,81,74]]}
]
const worlds=[
 // Name, landscape, road, guardian, invader, resident, heirloom
 ['Apple Village','#8dbc52','#ffd58d','Bramble King','Thorn','Pip','Apple press'],
 ['Snow Realm','#acddfb','#c2edff','Frost Queen','Yeti','Neve','Ice bell'],
 ['Jungle Realm','#65ac59','#ffdc83','Vine Chief','Viper','Fern','Vine whip'],
 ['Lava Realm','#71373c','#ff9857','Cinder Lord','Imp','Ash','Fire poker'],
 ['Desert Kingdom','#efba69','#ffe4a5','Dune Pharaoh','Scorpion','Zara','Sandglass'],
 ['Pirate Island','#32abae','#eeb779','Captain Tide','Corsair','Finn','Anchor'],
 ['Haunted Village','#534371','#aa8cc4','Night Baron','Ghost','Luna','Spirit lamp'],
 ['Candy Kingdom','#ee91b5','#fff0c2','Candy Duke','Gummy','Bonnie','Sugar whisk'],
 ['Space Colony','#252952','#87aeec','Orbit Prime','Alien','Nova','Gravity coil'],
 ['Dragon Valley','#a13832','#edbd65','Ember Dragon','Drake','Jin','Dragon gong'],
 ['Medieval Kingdom','#729458','#d8c6b1','Iron Knight','Squire','Arthur','Silver lance'],
 ['Sky Islands','#7acaf2','#fff6cc','Storm Titan','Wisp','Skye','Thunder harp']
]
for(let id=4;id<worlds.length;id++){
 const [name,,color]=worlds[id]
 const lanes=[23,50,77].map((base,row)=>Array.from({length:7+id},(_,i)=>
  base+Math.round(5*Math.sin(i*(1+id*.07)+id)+2*Math.cos(i+row*2))))
 realms.push({name,scale:1.6+.12*(id-3),road:['#482a4777','#fff3ca',color],lanes})
}
function palette(el,id){
 const ground=worlds[id][1]
 el.classList.toggle('kingdom',id>=4)
 el.style.setProperty('--ground',ground)
 el.style.setProperty('--sx',((id-4)%4)*100/3+'%')
 el.style.setProperty('--sy',id>=8?'100%':'0%')
 el.style.setProperty('--terrainY',Math.max(0,(id-1)%3)*50+'%')
 el.style.setProperty('--cellX',Math.max(0,(id-1)%3)*50+'%')
}
let realm=0,worldW=1672,worldH=941,cleared=0,canSave=true
const progressKey='apple-brigade.realms.v1'
try{
 const count=Number(localStorage.getItem(progressKey))
 if(Number.isInteger(count)&&count>0&&count<=realms.length)cleared=count
}catch{canSave=false}
function recordWin(){
 cleared=Math.max(cleared,realm+1)
 try{localStorage.setItem(progressKey,String(cleared))}catch{canSave=false}
}
function realmMenu(){
 const ended=finished
 show('<h2>Realms</h2><p>Clear 10 waves. Earn a second star with 6 lives and a third with all 10.</p>'+
 '<button id="survival" class="secondary">∞ Endless · '+realms[realm].name+' · Best '+(book.best[realm]||0)+'</button><div id="realmList"></div><small>'+(canSave?'Unlocks are saved in this browser.':'Browser storage unavailable. Unlocks last until this tab closes.')+'</small>'+
 (ended?'<button class="go" id="replay">Replay current realm</button>':''),ended)
 $('survival').onclick=()=>{
  show('<h2>Endless survival</h2><p>Start over on this map with a fresh team. Bosses return every five waves after wave 3. Survival records are separate from campaign stars.</p><button class="go" id="survive">Start endless</button><button class="secondary" id="cancelEnd">Back</button>',ended)
  $('survive').onclick=()=>enterRealm(realm,true)
  $('cancelEnd').onclick=realmMenu
 }
 if(ended)$('replay').onclick=()=>enterRealm(realm)
 realms.forEach(({name,scale},id)=>{
  const card=document.createElement('button')
  card.className='realmCard'
  card.disabled=id>cleared
  const status=card.disabled?'Locked · Clear '+realms[id-1].name:id<cleared?'Completed':'Unlocked'
  card.innerHTML='<span class="realmPic"><span></span></span><span><strong>'+(id+1)+'. '+name+'</strong><small>'+(12+id*2)+' houses · '+(5+id)+' plots</small><b>'+status+'</b></span>'
  palette(card,id)
  const stars=book.stars[id]||Number(id<cleared)
  card.querySelector('.realmPic').insertAdjacentHTML('beforeend','<em>'+('★'.repeat(stars)+'☆'.repeat(3-stars))+'</em>')
  card.title=worlds[id][3]+' · '+worlds[id][4]+' · Recruit '+worlds[id][5]

  if(id===realm)card.classList.add('current')
  card.onclick=()=>{
   if(id===realm&&!finished&&!endless){dialog.close();return}
   if(finished||(!people.some(Boolean)&&wave===1&&!plots.some(p=>p.state!=='wooded')))return enterRealm(id)
   show('<h2>Enter '+name+'?</h2><p>This ends your current run. You’ll start wave 1 with a new team and fresh coins. Realm unlocks stay saved.</p><button class="go" id="travel">Enter realm</button><button class="secondary" id="stay">Back</button>')
   $('travel').onclick=()=>enterRealm(id)
   $('stay').onclick=realmMenu
  }
  $('realmList').append(card)
 })
}
function enterRealm(id,survival=false){
 if(!realms[id]||id>cleared)return
 dialog.close();realm=id;endless=survival;reset()
}
function configureRealm(){
 const data=realms[realm],s=data.scale
 worldW=Math.round(1672*s);worldH=Math.round(941*s)
 canvas.width=worldW;canvas.height=worldH
 $('tiles').setAttribute('viewBox','0 0 '+worldW+' '+worldH)
 $('roads').setAttribute('viewBox','0 0 '+worldW+' '+worldH)
 $('roads').replaceChildren()
 board.classList.toggle('themed',realm>0)
 $('realmName').textContent=data.name
 palette(board,realm);palette(dialog,realm)
 board.parentElement.style.setProperty('--sky',worlds[realm][1])

 board.style.setProperty('--scale',s)
 document.querySelector('main').dataset.realm=realm
 $('realms').title=data.name+' · Change realm'
 models.src=realm?'realm-models.png':'orchard-models.png'
 if(!realm){
  houses.splice(0,houses.length,...villageHouses)
  plots.splice(0,plots.length,...villagePlots)
  ;[middle,north,south]=villageRoutes
 }else{
  buildLandscape(data)
 }
 originalCount=houses.length
 end=middle.end
}
function buildLandscape({lanes,road}){
 const columns=lanes[0].length-1
 const x=t=>worldW*.84*t/columns
 // Smooth the bends once so scenery and movement use the very same samples.
 function y(lane,t){
  const i=Math.min(columns-1,Math.floor(t)),u=t-i
  return worldH*(lane[i]+(lane[i+1]-lane[i])*u*u*(3-2*u))/100
 }
 const routes=lanes.map(lane=>{
  const points=[[-40,y(lane,0)]]
  for(let j=0;j<=columns*14;j++)points.push([x(j/14),y(lane,j/14)])
  // Ease all three lanes into a shared approach to the shield.
  for(let j=1;j<=18;j++){
   const u=j/18
   points.push([worldW*(.84+.11*u),y(lane,columns)+(worldH*.5-y(lane,columns))*u*u*(3-2*u)])
  }
  points.push([worldW*.963,worldH*.5])
  return makeRoute(points)
 })
 // Switch lanes in the gaps between columns of houses.
 function cross(a,b,column){
  const index=column*14+1
  const first=routes[a].points,second=routes[b].points
  routes[a]=makeRoute([...first.slice(0,index+1),...second.slice(index)])
  routes[b]=makeRoute([...second.slice(0,index+1),...first.slice(index)])
 }
 if(realm>=4)for(let i=columns-2;i>=2;i-=3){
  const a=(i+realm)%2
  cross(a,a+1,i)
 }
 if(realm===2)cross(0,1,4)
 if(realm===3){
  cross(1,2,6)
  cross(0,1,3)
 }
 ;[north,middle,south]=routes
 const lines=routes.map(r=>'M'+r.points.join('L')).join('')
 $('roads').innerHTML=road.map((color,i)=>'<path d="'+lines+'" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="'+color+'" stroke-width="'+[69,63,54][i]+'"/>').join('')
 houses.length=plots.length=0
 for(let i=0;i<columns;i++){
  const t=i+.52
  for(let row=0;row<2;row++)houses.push([x(t),(y(lanes[row],t)+y(lanes[row+1],t))/2-16])
 }
 for(let i=0;i<columns-1;i++){
  const bottom=i%2===1
  const lane=lanes[bottom?2:0]
  const sites=[i+.72,i+1.38].map(t=>[x(t),bottom?Math.min(worldH-90,y(lane,t)+125):Math.max(103,y(lane,t)-154)])
  plots.push({name:realms[realm].name+' · Plot '+(i+1),sites,tip:bottom?'Guard the southern road.':'Guard the northern road.'})
 }
}
function realmWeather(t){
 if(!realm||realm>3)return
 ctx.fillStyle=['','#ffffffca','#f9ff9fbb','#ffbd65cc'][realm]
 for(let i=0;i<65;i++){
  const x=(i*593+Math.sin(t+i)*14+worldW)%worldW
  const y=(i*167+t*[0,42,12,-30][realm]%worldH+worldH)%worldH
  ctx.beginPath();ctx.arc(x,y,1+i%3,0,Math.PI*2);ctx.fill()
 }
}
