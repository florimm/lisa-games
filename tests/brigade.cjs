// Run with Node and playwright-core on a machine with Chrome installed.
const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const assert = require('node:assert/strict')
async function check(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.click('#realms')
  assert.equal(await page.locator('.realmCard:disabled').count(),11)
  await page.click('#close')
  const mapPosition=()=>page.locator('#board').boundingBox()
  const initial=await mapPosition()
  await page.mouse.move(640,350)
  await page.mouse.down()
  await page.mouse.move(510,240,{steps:8})
  await page.mouse.up()
  const dragged=await mapPosition()
  assert.ok(Math.abs(initial.x-dragged.x-130)<2&&Math.abs(initial.y-dragged.y-110)<2)
  assert.equal(await page.locator('dialog').isVisible(),false)
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('s')
  const moved=await mapPosition()
  assert.ok(moved.x<initial.x&&moved.y<initial.y)
  await page.keyboard.press('Home')
  assert.deepEqual(await mapPosition(),initial)
  await page.keyboard.press('m')
  assert.ok((await mapPosition()).width<initial.width)
  await page.click('#overview')
  for(const index of [9,10,11]){
   await page.click('#team button')
   await page.locator('.slot').nth(index).click()
   await page.fill('form input','WASD')
   assert.deepEqual(await mapPosition(),initial)
   await page.click('#close')
   await page.keyboard.press('Escape')
  }
  await page.click('#team button')
  await page.click('.slot')
  await page.click('#listen')
  await page.waitForFunction(()=>freezeLine.currentTime>0)
  await page.waitForFunction(()=>freezeLine.ended)
  assert.ok(await page.evaluate(()=>freezeLine.currentSrc.endsWith('/lisa-freeze.wav')&&freezeLine.currentTime>2.65))
  await page.fill('form input','Lisa')
  await page.press('form input','Enter')
  await page.click('#start')
  await page.waitForFunction(()=>people[0].skill>0&&!freezeLine.paused)
  await page.waitForFunction(()=>freezeLine.ended)
  await page.reload()
  await page.click('#team button')
  await page.click('.slot')
  await page.setInputFiles('#clip',path.resolve(__dirname,'../freeze.wav'))
  await page.waitForFunction(()=>$('clipInfo').textContent.startsWith('Custom'))
  await page.click('#listen')
  assert.ok(await page.evaluate(()=>speaking!==null))
  await page.waitForFunction(()=>speaking===null)
  await page.fill('form input','Lisa')
  await page.press('form input','Enter')
  assert.equal(await page.textContent('.tag'),'Lisa')
  await page.click('#start')
  await page.waitForFunction(()=>people[0].skill>0&&speaking!==null)
  await page.click('#sound')
  assert.ok(await page.evaluate(()=>!sound&&!speaking&&freezeLine.paused))
  await page.click('#pause')
  assert.equal(await page.textContent('h2'),'Paused')
  await page.click('#back')
  await page.evaluate(()=>{
   sound=false
   const check=(condition,msg)=>{if(!condition)throw Error(msg)}
   const recruit=(i,k)=>{
    person(i,k)
    dialog.querySelector('form').requestSubmit()
   }
   reset()
   const base=houses.length
   recruit(0,0);recruit(1,1)
   coins=500
   for(let n=2;n<=4;n++){
    person(0,0);$('upgrade').click()
    check(people[0].level===n&&people[0].power===levels[n-1].power,'upgrade '+n)
   }
   person(0,0)
   check(coins===305&&$('upgrade').disabled,'level cap and charges')
   dialog.close()
   const equip=(member,id)=>{
    openStore(member);$('shelves').children[id].click();dialog.close()
   }
   const [first,second]=people
   check(special(new Date(2026,1,1))!==special(new Date(2026,1,2)),'daily rotation')
   equip(first,special())
   check(coins===305&&first.item===special(),'free daily item')
   const target={route:north,d:340,pos:at(340,north),hp:120,pending:0}
   equip(first,0)
   useItem(first,[target])
   check(target.d===180&&dist(target.pos,at(180,north))===0,'fan follows route')
   const balance=coins
   equip(second,0);useItem(second,[target])
   check(first.item===null&&second.item===0&&coins===balance&&target.d===180,'free transfer keeps cooldown')
   equip(second,1);useItem(second,[target])
   check(target.hp===98,'toast damage')
   equip(second,2);useItem(second,[target])
   check(second.boost===3,'clock')
   first.hp=10;equip(second,3);useItem(second,[])
   check(first.hp===50,'first aid')
   reset()
   check(inventory.every(s=>!s.owned&&!s.timer),'shop resets')
   for(const route of [middle,north,south]){
    check(dist(at(route.end,route),at(end))===0,'all roads reach shield')
   }
   check(houses.every(h=>[middle,north,south].some(route=>route.points.some(point=>dist(h,point)<range))),'every starting house covers a road')
   recruit(10,1)
   wave=4;$('start').click()
   for(let i=0;i<3;i++){spawn=0;tick(.01)}
   check(new Set(enemies.map(m=>m.route)).size===3,'simultaneous routes')
   enemies=[north,south].map(route=>({route,d:route.end-1,hp:100,freeze:0,pending:0}))
   tick(.03)
   check(lives===8,'different road lengths and escape damage')
   reset()
   check(base===12&&$('plots').childElementCount===5,'starting plots')
   $('plots').firstChild.click();$('close').click()
   check(coins===150&&houses.length===base,'cancel land purchase')
   coins=39
   $('plots').firstChild.click()
   check($('buyPlot').disabled,'unaffordable land')
   $('close').click()
   coins=1030
   for(const plot of plots){
    const balance=coins,count=houses.length
    const purchase=()=>{offerPlot(plot);$('buyPlot').click()}
    purchase()
    check(coins===balance-40&&plot.state==='clearing'&&houses.length===count,'land only')
    updatePlots(clearTime-.1)
    offerPlot(plot,0)
    check(!dialog.open&&plot.state==='clearing','cannot build during clearing')
    updatePlots(.15)
    check(plot.state==='ready'&&houses.length===count,'cleared land stays empty')
    for(let n=0;n<2;n++){
     offerPlot(plot,n)
     $('buyPlot').click()
     const index=plot.built[n]
     check(houses.length===count+n+1&&people[index]===null,'one empty house per purchase')
     offerPlot(plot,n)
     check(!dialog.open,'cannot buy site twice')
     recruit(index,1)
     const defender=people[index]
     const pos=[...path,...north.points,...south.points].find(point=>dist(point,defender.pos)<range)
     check(pos,'road within reach')
     enemies=[{pos,d:0,hp:100,pending:0,freeze:0}]
     defend(defender,.01)
     check(apples.at(-1)?.target===enemies[0],'plot defender attacks')
    }
    check(coins===balance-200,'one plot, two houses and two recruits')
   }
   check(houses.length===22&&$('cottages').childElementCount===10&&!$('plots').childElementCount,'all plots built')
   person(14,1);$('shop').children[1].click();$('save').click()
   check(reach(14)===435&&coins===0,'new roof upgrades')
   reset()
   offerPlot(plots[0]);$('buyPlot').click()
   reset();updatePlots(10)
   check(houses.length===base&&!$('cottages').childElementCount&&$('plots').childElementCount===5,'reset plots')
   person(0,1)
   document.querySelector('[data-panel="wardrobe"]').click()
   document.querySelector('[aria-label="Skin 5"]').click()
   const chooseRoof=n=>$('shop').children[n].click()
   chooseRoof(1)
   $('save').click()
   check(coins===70&&reach(0)===435&&people[0].look.skin===4,'style and lookout price')
   person(0,1);chooseRoof(2);$('close').click()
   check(coins===70&&homes[0].active===1,'cancel purchase')
   person(0,1);chooseRoof(2);$('save').click()
   check(coins===25&&people[0].look.skin===4,'roof changes preserve style')
   enemies=[{pos:at(0),d:0,hp:100,pending:0,freeze:0}]
   defend(people[0],.01)
   check(Math.abs(people[0].shot-.3)<.001,'lightning rapid throws')
   person(0,1)
   check($('shop').children[3].disabled,'insufficient coins')
   chooseRoof(1);$('save').click()
   check(coins===25&&reach(0)===435,'free switch')
   person(0,1);$('remove').click();recruit(0,0)
   check(reach(people[0].i)===435&&coins===0,'replacement inherits roof')
   coins=90
   person(0,0);chooseRoof(4);$('save').click()
   hurtDefender(people[0],30)
   check(people[0].hp===85,'guardian halves damage')
   person(0,0);chooseRoof(3);$('save').click()
   enemies=[0,50,800].map(d=>({d,pos:at(d),hp:100,pending:0,freeze:0}))
   apples=[];remaining=0
   for(let j=0;j<20;j++)tick(1/60)
   check(enemies[0].hp===95&&enemies[1].hp===90&&enemies[2].hp===100,'ember splash radius')
   reset()
   check(homes.every(h=>h.active===0&&h.owned.size===1),'new game clears roofs')
   recruit(0,0);recruit(1,1)
   enemies=[{pos:[355,255],hp:100,pending:0,freeze:0,d:1}]
   const [girl,boy]=people
   defend(girl,.01);defend(boy,.01)
   check(enemies[0].freeze===2,'scream')
   check(boy.shot===.4&&girl.shot===.8,'rapid throws')
   defend(boy,4.1)
   check(boy.shot===.8,'normal pace resumes')
   coins=140;recruit(2,2);recruit(3,3)
   girl.hp=50;defend(people[2],.01);defend(people[3],6)
   check(girl.hp===75&&coins===10,'healing and coins')
   reset()
   wave=3;recruit(0,0);$('start').click()
   remaining=0;tick(1/60)
   check(king&&running&&!unlocked&&wave===3,'boss arrives before wave four')
   king.d=end-1
   tick(.03)
   check(!unlocked&&lives===7&&wave===4&&!king,'escape costs three lives and grants no powers')
   $('continue').click()
   reset()
   recruit(0,0);recruit(2,1)
   for(let round=1;round<=10;round++){
    for(const [i,k] of [[1,1],[3,2],[5,0],[4,3],[6,1],[7,1],[8,1],[9,1],[10,0],[11,1]]){
     if(people[i])continue
     if(coins<roles[k][2])break
     recruit(i,k)
    }
    if(people.slice(0,12).every(Boolean))for(const i of [2,1,6,5,0,3,4,7,8,9,10,11]){
     if(people[i].level<4&&coins>=levels[people[i].level].cost){
      person(i,people[i].k)
      document.querySelector('#upgrade').click()
     }
    }
    $('start').click()
    let sawBoss=false
    for(let j=0;j<6000&&running;j++){
     tick(1/60)
     if(king){sawBoss=true;check(round===3&&!remaining,'boss timing')}
    }
    if(round===3){
     check(sawBoss&&unlocked&&wave===4&&dialog.open,'boss rewards '+[sawBoss,unlocked,wave,dialog.open,lives,loot])
     $('continue').click()
     const targets=[1,2].map(d=>({d,pos:[355,255],hp:100,pending:0,freeze:0}))
     enemies=targets
     defend(people[0],.01);defend(people[1],.01)
     check(targets.every(m=>m.chill===3&&m.freeze>=2),'frost echo')
     check(apples.length===3&&apples[2].gold&&apples[1].target!==apples[2].target,'twin apples')
     enemies=[];apples=[]
     for(const p of people)if(p)p.shot=p.skill=p.rapid=0
    }
    check(!running&&lives>0,'wave '+round)
   }
   check(finished,'victory')
   $('again').click()
   check(wave===1&&coins===150&&!people.some(Boolean)&&!unlocked&&!king,'replay')
   recruit(7,3);people[7].hp=0;lives=1;$('start').click()
   for(let j=0;j<6000&&running;j++)tick(1/60)
   check(finished&&!lives,'defeat')
  })
  await page.reload()
  await page.click('#realms')
  assert.equal(await page.locator('.realmCard:disabled').count(),10)
  await page.locator('.realmCard').nth(1).click()
  const snowOverview=await mapPosition()
  await page.mouse.move(620,310)
  await page.mouse.down()
  await page.mouse.move(540,280,{steps:6})
  await page.mouse.up()
  assert.ok((await mapPosition()).width>snowOverview.width)
  assert.equal(await page.locator("dialog").isVisible(),false)
  await page.evaluate(()=>{
   sound=false
   let width=1672,height=941
   for(let id=1;id<=11;id++){
    if(realm!==id||cleared!==id||worldW<=width||worldH<=height)throw Error('realm progression')
    width=worldW;height=worldH
    if(houses.length!==12+2*id||plots.length!==5+id)throw Error('land growth')
    const roads=[...middle.points,...north.points,...south.points]
    for(const site of [...houses,...plots.flatMap(p=>p.sites)]){
     if(!roads.some(pt=>dist(pt,site)<range))throw Error('unreachable road')
    }
    for(let round=1;round<=10;round++){
     for(const [i,k] of [[0,0],[1,1],[2,1],[4,1],[3,3],[5,0],[6,2],[7,1],[8,1],[9,0],[10,1],[11,1],[12,0],[13,1],[14,1],[15,1],[16,1],[17,1],...houses.slice(18).map((_,i)=>[i+18,i%4?1:0])].slice(0,originalCount)){
      if(people[i])continue
      if(coins<roles[k][2])break
      person(i,k);$('save').click()
     }
     for(const p of people)if(p?.points){
      person(p.i,p.k)
      document.querySelectorAll('#skills button')[p.ranks[0]<3?0:1].click()
      dialog.close()
     }
     if(people.every(Boolean))for(const p of people){
      if(p.level<4&&coins>=levels[p.level].cost){person(p.i,p.k);$('upgrade').click()}
     }
     $('start').click()
     for(let step=0;step<12000&&running;step++){if(charge===100)burst();tick(1/60)}
     if(running||!lives)throw Error('realm '+id+' wave '+round+' lives '+lives+' enemies '+enemies.length)
     if(round===3)$('continue').click()
     if(round<10&&cleared!==id)throw Error('early unlock')
    }
    if(!finished||cleared!==id+1)throw Error('win')
    if(id<11)$('nextRealm').click()
   }
  })
  await page.reload()
  await page.click('#realms')
  assert.equal(await page.locator('.realmCard:disabled').count(),0)
  assert.equal(await page.getByText('Completed',{exact:true}).count(),12)
  assert.deepEqual(errors,[])
  console.log('All 120 waves, realm locks and persistence, camera, upgrades, items, voice, plots, bosses and replay passed')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
