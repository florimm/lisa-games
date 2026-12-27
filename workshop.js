'use strict'
const themes=[
 ['Village','Original roof · No bonus',0,'#bf7247','⌂'],
 ['Lookout','Reach monsters 110 units farther',30,'#3078e7','◎'],
 ['Lightning','25% less time between throws',45,'#974ad9','ϟ'],
 ['Ember','Each hit deals 5 damage to nearby monsters',55,'#e44424','✹'],
 ['Guardian','Take half damage from attacks',35,'#0b9977','♥']
]
const roofShapes=[
 '81,206 109,156 205,189 180,238','527,206 637,251 608,297 565,281',
 '409,424 439,381 551,431 524,475','730,297 853,335 821,392 757,373',
 '636,480 744,523 709,573 663,554','995,334 1133,373 1100,429 1037,407',
 '787,619 820,563 928,602 898,658','1026,640 1135,633 1159,694 1063,698',
 '1221,504 1257,443 1344,482 1303,544',
 '226,89 264,42 366,74 332,123','722,63 756,17 856,46 822,96',
 '960,131 995,88 1109,118 1075,166'
]
let homes
function drawRoofs(){
 $('tiles').innerHTML=homes.map(({active},i)=>{
  if(!active)return ''
  const [x,y]=houses[i]
  const transform=!realm&&roofShapes[i]?'':'translate('+x+' '+y+') scale(.25) translate(-256 -184)'
  if(realm)return '<ellipse cx="'+x+'" cy="'+y+'" rx="49" ry="24" fill="'+themes[active][3]+'" opacity=".55"/>'
  return '<polygon transform="'+transform+'" points="'+(roofShapes[i]||'138,83 421,160 329,331 246,304 166,182 79,259 42,239')+'" fill="'+themes[active][3]+'" fill-opacity=".48" stroke="none" stroke-linejoin="round"/>'
 }).join('')
}
function reach(i){return range+(homes[i].active===1?110:0)+(people[i]?.ranks[1]||0)*45+(owns(6)?40:0)-(weather===3?35:0)}
const colors={
 hair:['#ad4521','#623223','#271e29','#ebae49','#b7b7cc','#e95494','#7351bf','#218893'],
 eyes:['#74412a','#34293e','#2986d6','#49a466','#978054','#9d59cc','#428d97','#718197'],
 skin:['#ffe1c1','#ffcb94','#eaa672','#cc855c','#ac6445','#86452e','#633324','#452624'],
 shirt:['#f34789','#307aed','#a051d4','#49a442','#f24b33','#f6ad24','#20afae','#33304b']
}
function initialLook(k){
 return {role:k,hair:k===0?0:1,eyes:0,shirt:k,skin:1,style:k,outfit:0,glasses:0}
}
function wardrobe(look,refresh){
 const panel=$('wardrobe')
 panel.replaceChildren()
 function row(key,label,choices){
  const group=document.createElement('div')
  group.innerHTML='<strong>'+label+'</strong>'
  choices.forEach((value,n)=>{
   const b=document.createElement('button')
   b.type='button';b.setAttribute('aria-pressed',look[key]===n)
   if(colors[key]){
    b.style.background=value;b.className='swatch';b.setAttribute('aria-label',label+' '+(n+1))
   }else b.textContent=value
   b.onclick=()=>{look[key]=n;wardrobe(look,refresh);refresh()}
   group.append(b)
  })
  panel.append(group)
 }
 row('style','Hair',['Bows','Cap','Bun','Beard','Long','Curls'])
 row('hair','Hair color',colors.hair)
 row('eyes','Eyes',colors.eyes)
 row('skin','Skin',colors.skin)
 row('shirt','Clothes',colors.shirt)
 row('outfit','Top',['Plain','Stripes','Star','Collar'])
 row('glasses','Glasses',['Off','On'])
}
function workshop(i,k,old,guest=false){
 const home=homes[i],look={...(old?.look||(guest?resident():initialLook(k)))}
 let choice=home.active
 const cost=()=> (old?0:roles[k][2]+(guest?60:0))+(home.owned.has(choice)?0:themes[choice][2])
 function refresh(){
  const [title,detail,,color,icon]=themes[choice]
  $('model').innerHTML=portrait(look)
  $('base').style.background=color
  $('base').textContent=icon+' '+title
  $('base').title=detail
  $('save').innerHTML=(old?'Save':'Recruit')+(cost()?' · <i></i> '+cost():'')
  $('save').disabled=cost()>coins
  for(const [n,b] of Array.from($('shop').children).entries())b.setAttribute('aria-pressed',choice===n)
 }
 themes.forEach(([title,detail,price,color,icon],n)=>{
  const b=document.createElement('button')
  b.type='button'
  b.innerHTML='<span class="crest" style="background:'+color+'">'+icon+'</span><span>'+title+'<small>'+detail+'</small></span><span class="price">'+(home.owned.has(n)?n===home.active?'Active':'Owned':'<i></i>'+price)+'</span>'
  b.disabled=!home.owned.has(n)&&price+(old?0:roles[k][2]+(guest?60:0))>coins
  b.onclick=()=>{choice=n;refresh()}
  $('shop').append(b)
 })
 wardrobe(look,refresh);refresh()
 for(const b of $('tabs').children)b.onclick=()=>{
  for(const tab of $('tabs').children){
   $(tab.dataset.panel).hidden=tab!==b
   tab.setAttribute('aria-pressed',tab===b)
  }
 }
 return {look,commit(){
  if(cost()>coins)return false
  coins-=cost();home.owned.add(choice);home.active=choice
  return true
 }}
}
