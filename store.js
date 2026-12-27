'use strict'
const levels=[
 {power:10,cost:0},{power:14,cost:40},{power:19,cost:65},{power:25,cost:90}
]
const goods=[
 {name:'Desk fan',price:55,cool:8,color:'#bcecf4',tip:'Push nearby monsters back down their roads. The King resists most of the gust.',
 art:'<path fill="#4587a8" d="M21 30h6v10h8v4H13v-4h8z"/><circle cx="24" cy="20" r="17" fill="#eaffff"/>'+[0,120,240].map(a=>'<path transform="rotate('+a+' 24 20)" fill="#3db0cb" d="M24 20Q13 6 25 7Q37 8 24 20"/>').join('')+'<circle cx="24" cy="20" r="3" fill="white"/>'},
 {name:'Toaster',price:45,cool:6,color:'#ffdfac',tip:'Fire hot toast at up to three monsters for 22 damage each.',
 art:'<path fill="#ffca69" d="M12 23V13Q6 3 20 4Q33 3 29 13V23Z"/><rect x="5" y="17" width="35" height="24" rx="7" fill="#ff7450"/><path d="M12 23H29M40 25h5M12 41v3M33 41v3"/><circle cx="31" cy="33" r="3" fill="#ffedcf"/>'},
 {name:'Alarm clock',price:50,cool:10,color:'#e7d9ff',tip:'Ring to double this defender’s throwing speed for 3 seconds. Combines with rapid throws.',
 art:'<path d="M10 44l5-7M38 44l-5-7M24 8V4"/><circle cx="12" cy="11" r="8" fill="#9871d7"/><circle cx="36" cy="11" r="8" fill="#9871d7"/><circle cx="24" cy="25" r="17" fill="#fff9ed"/><path d="M24 14v12l8 4"/>'},
 {name:'First aid kit',price:35,cool:7,color:'#ccefd6',tip:'Restore 40 health to the most injured teammate, even on another roof.',
 art:'<rect x="16" y="6" width="16" height="13" rx="4" fill="none"/><rect x="4" y="13" width="40" height="28" rx="6" fill="#fffdf4"/><path fill="#e44755" stroke="none" d="M20 17h8v6h6v8h-6v6h-8v-6h-6v-8h6z"/>'}
]
function itemIcon(id){
 return '<span class="itemIcon" style="background:'+goods[id].color+'"><svg viewBox="0 0 48 48" stroke="#293043" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+goods[id].art+'</svg></span>'
}
function special(date=new Date()){
 return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)%14
}
let inventory
function resetStore(){
 inventory=goods.map(()=>({owned:false,timer:0}))
}
function holder(id){return people.find(p=>p?.item===id)}
function openStore(member=people.find(Boolean)){
 const scroll=dialog.open&&$('shelves')?dialog.scrollTop:0
 show('<h2>Home shop</h2><div class="wallet"><i></i> '+coins+' coins</div>'+
 '<p>One free item each day. The offer changes at local midnight. Items last one run. Each rarity rank permanently cuts cooldown by 10%.</p>'+
 '<label>Give to <select id="recipient"></select></label><div id="shelves"></div>'+
 '<small>One item per defender. Items activate automatically. Swap owned items for free.</small><button class="go" id="shopBack">Done</button>')
 const select=$('recipient')
 for(const p of people)if(p)select.add(new Option(p.name+' · '+roles[p.k][0]+' · Roof '+(p.i+1),p.i))
 if(!member){
  select.add(new Option('Recruit a defender first',''));select.disabled=true
 }else select.value=member.i
 select.onchange=()=>openStore(people[+select.value])
 $('shopBack').onclick=()=>dialog.close()
 goods.forEach(({name,price,tip,cool},id)=>{
  if(goods[id].region!=null&&goods[id].region!==realm)return
  const stock=inventory[id],owner=holder(id)
  const free=id===special(),cost=stock.owned||free?0:price
  const button=document.createElement('button')
  button.className='merch'
  button.innerHTML=itemIcon(id)+'<span><strong>'+name+'</strong> · '+coolTime(id)+'s<small>'+tip+'</small><small class="owner"></small></span><b></b>'
  if(owner)button.querySelector('.owner').textContent='Held by '+owner.name
  button.querySelector("strong").textContent+=" · "+tiers[book.gear[id]||0]
  button.querySelector('b').innerHTML=owner&&owner===member?'Unequip':stock.owned?'Equip':free?'Free today':'<i></i> '+price
  button.disabled=!member||cost>coins
  button.onclick=()=>{
   if(!member||cost>coins||free!==(id===special()))return openStore(member)
   coins-=cost;stock.owned=true
   if(owner)owner.item=null
   if(owner!==member)member.item=id
   if(selected!==null&&coins<roles[selected][2])selected=null
   ping(780);renderRoofs();hud();openStore(member)
  }
  $('shelves').append(button)
 })
 dialog.scrollTop=scroll
}
function useItem(p,near){
 const id=p.item
 if(id==null||inventory[id].timer>0)return
 if(id===3){
  const hurt=people.filter(q=>q&&q.hp<100).sort((a,b)=>a.hp-b.hp)[0]
  if(!hurt)return
  hurt.hp=Math.min(100,hurt.hp+40);health(hurt);effect(hurt.pos,'First aid','#9affae')
 }else{
  if(!near.length)return
  if(id===0){
   if(!near.some(m=>m.d>100))return
   for(const m of near){
    m.d=Math.max(0,m.d-(m===king?45:160))
    m.pos=at(m.d,m.route)
    effect(m.pos,'≋','#baffff')
   }
   near.sort((a,b)=>toShield(a)-toShield(b))
  }
  if(id===1)for(const m of near.slice(0,3))hitMonster(m,22)
  if(id===2)p.boost=3
  if(id>=4)cast(p,near,id)
  else effect(p.pos,['Gust!','Toast!','Ring!'][id],'#fff4ab')
 }
 inventory[id].timer=coolTime(id)
}
function coolTime(id){return Math.round(goods[id].cool*(1-.1*(book.gear[id]||0))*10)/10}
