const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.click('#village')
  await page.locator('#panel .task').first().click()
  await page.locator('#estate button').first().click()
  await page.locator('#estate button').last().click()
  await page.getByText('Pets',{exact:true}).click()
  await page.locator('#panel .task').nth(1).click()
  await page.reload()
  assert.deepEqual(await page.evaluate(()=>[book.gems,book.layout.at(-1),owns(0),book.pet]),[0,0,true,1])
  await page.click('.slot')
  await page.locator('#options button').last().click()
  await page.click('#save')
  assert.deepEqual(await page.evaluate(()=>[people[0].hero,people[0].name,coins]),[true,'Pip',40])
  await page.click('#traps')
  await page.locator('#trapList button').last().click()
  await page.evaluate(()=>{
   sound=false
   const check=(v,msg)=>{if(!v)throw Error(msg)}
   const enemy=d=>({d,pos:at(d),hp:100,max:100,freeze:0,pending:0,route:middle})
   enemies=[enemy(.12*middle.end)]
   extraTick(.02)
   check(enemies[0].hp===45&&coins===0,'fence')
   const p=people[0]
   for(let id=4;id<goods.length;id++){
    const a=enemy(300),b=enemy(220)
    enemies=[a,b];p.item=id;useItem(p,enemies)
    check(inventory[id].timer>0,'cooldown '+id)
    const checks=[a.d===180,a.freeze===2,a.hp===65,a.d===220,a.hp===70,a.hypno===4,p.hot===5,p.bear===5,p.mirror===5,a.d===80]
    check(id>=14?a.hp<100:checks[id-4],'item '+id)
   }
   for(let i=0;i<5;i++)reward(4)
   check(book.gear[4]===4&&coolTime(4)===3.6,'mythic')
   reset();coins=500
   for(const [i,k] of [[1,0],[2,1],[3,2],[4,3]]){person(i,k);$('save').click()}
   check(hasFamily(),'combo')
   $('start').click();charge=100
   const before=coins
   burst()
   check(frenzy===8&&coins===before+30,'frenzy')
   for(let i=0;i<25;i++)hitMonster(enemy(100),100)
   villageMenu(2);document.querySelector('#panel .task').click()
   check(book.gems===2&&daily().claimed.length===1,'daily')
   villageMenu(3);document.querySelector('#panel .task').click()
   check(book.gems===5&&book.claimed.length===1,'badge')
   dialog.close()
   realmMenu();$('survival').click();$('survive').click()
   check(endless&&wave===1,'endless')
   wave=10;running=true;remaining=0;tick(.02)
   check(wave===11&&!finished&&cleared===0&&book.best[0]===10,'endless record')
   wave=13;running=true;remaining=0;tick(.02)
   check(king&&king.hp>400,'recurring boss')
  })
  await page.reload()
  assert.deepEqual(await page.evaluate(()=>[book.best[0],book.gear[4],book.gems,cleared]),[10,4,5,0])
  assert.deepEqual(errors,[])
  console.log('Village, pets, champions, traps, equipment, frenzy, daily goals, badges and endless passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
