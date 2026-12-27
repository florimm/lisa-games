'use strict'
const plots=[
 {name:'Orchard Gate',sites:[[76,439],[230,530]],tip:'Cover the start of the road.'},
 {name:'Pine Hollow',sites:[[1222,158],[1382,211]],tip:'Cover the bend near the shield.'},
 {name:'Maple End',sites:[[1445,668],[1580,567]],tip:'Catch monsters near the finish.'},
 {name:'Sunny Bank',sites:[[315,675],[475,777]],tip:'Defend the first stretch of the lower loop.'},
 {name:'Willow Hill',sites:[[1340,845],[1510,790]],tip:'Cover the climb from the lower loop.'}
]
const plotPrice=40,buildPrice=30,clearTime=4.8
const models=new Image()
models.src='orchard-models.png'
function newHome(){return {active:0,owned:new Set([0])}}
function resetPlots(){
 for(const plot of plots){
  plot.state='wooded'
  plot.elapsed=0
  plot.built=[]
 }
}
function siteElement(tag,style,[x,y]){
 const el=document.createElement(tag)
 el.className=style
 el.style.left=x*100/worldW+'%';el.style.top=y*100/worldH+'%'
 return el
}
function drawPlots(){
 $('cottages').replaceChildren()
 $('plots').replaceChildren()
 if(realm)for(const site of houses.slice(0,originalCount))$('cottages').append(siteElement('div','cottage',site))
 for(const plot of plots){
  const [a,b]=plot.sites
  if(plot.state==='wooded'){
   const button=siteElement('button','plot',[(a[0]+b[0])/2,(a[1]+b[1])/2])
   button.innerHTML='Plot <i></i> '+plotPrice
   button.setAttribute('aria-label','Buy '+plot.name+' for '+plotPrice+' coins')
   button.onclick=()=>offerPlot(plot)
   $('plots').append(button)
  }
  if(plot.state==='ready')plot.sites.forEach((site,n)=>{
   if(plot.built[n]!==undefined){
    $('cottages').append(siteElement('div','cottage',site))
    return
   }
   const button=siteElement('button','plot build',site)
   button.innerHTML='Build <i></i> '+buildPrice
   button.setAttribute('aria-label','Build house '+(n+1)+' in '+plot.name)
   button.onclick=()=>offerPlot(plot,n)
   $('plots').append(button)
  })
 }
}
function offerPlot(plot,n){
 const land=n===undefined,price=land?plotPrice:buildPrice
 const valid=()=>land?plot.state==='wooded':plot.state==='ready'&&plot.built[n]===undefined
 if(!valid())return
 const tip=land?'A worker will clear the trees. Build up to two houses here for '+buildPrice+' coins each.':
 'Build one house on this site. Recruit a rooftop defender separately from 50 coins.'
 const after=coins-price
 show('<div class="lotPreview '+(land?'appleTree':'cottage')+'"></div><h2>'+plot.name+'</h2><p>'+plot.tip+' '+tip+'</p><p class="balance">'+
 (after<0?'You need '+(-after)+' more coins.':after+' coins left after purchase')+'</p>'+
 '<button id="buyPlot" class="go">'+(land?'Buy & clear':'Build house')+' · <i></i> '+price+'</button>')
 $('buyPlot').disabled=after<0
 $('buyPlot').onclick=()=>{
  if(coins<price||!valid())return
  coins-=price
  if(land){
   plot.state='clearing'
  }else{
   builders.push({site:plot.sites[n],age:0});plot.built[n]=houses.length
   houses.push(plot.sites[n]);people.push(null);homes.push(newHome())
  }
  if(selected!==null&&coins<roles[selected][2])selected=null
  dialog.close();renderRoofs();hud();ping(land?380:720)
 }
}
function updatePlots(dt){
 for(const plot of plots){
  if(plot.state!=='clearing')continue
  const old=plot.elapsed
  plot.elapsed+=dt
  for(const beat of [.65,1.1,3.05,3.5])if(old<beat&&plot.elapsed>=beat)ping(145)
  if(plot.elapsed>=clearTime){
   plot.state='ready';drawPlots();ping(790)
  }
 }
}
// The worker approaches each trunk, makes two strokes, then moves to the next site.
function worker(x,y,t){
 ctx.save();ctx.translate(x,y)
 const stride=t<.42?Math.sin(17*t)*6:0
 const swing=Math.sin((t-.53)*Math.PI*2/.45)
 const chop=t<.42||t>1.3?0:swing
 function limb(color,w,...points){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round'
  ctx.beginPath()
  for(const [u,v] of points)ctx.lineTo(u,v)
  ctx.stroke()
 }
 ctx.fillStyle='#19281755';ctx.beginPath();ctx.ellipse(-10,1,25,6,0,0,7);ctx.fill()
 for(const side of [-1,1]){
  const foot=side*(10+stride)
  limb('#344554',10,[0,-32],[side*6+3,-16],[foot,-4])
  limb('#422e24',7,[foot,-3],[foot+6,-3])
 }
 ctx.rotate(.1+chop*.18)
 limb('#9d4426',20,[0,-33],[0,-51])
 limb('#d86c34',10,[4,-35],[4,-50])
 circle(1,-64,10,'#db9966');circle(-2,-68,11,'#ebae35')
 limb('#ffc548',5,[-10,-65],[14,-65])
 const hand=[16+chop*3,-43+chop*4]
 const angle=-.67+chop*.97
 const tip=[hand[0]+26*Math.cos(angle),hand[1]+26*Math.sin(angle)]
 limb('#623b25',5,[hand[0]-6,hand[1]+5],tip)
 ctx.save();ctx.translate(...tip);ctx.rotate(angle)
 ctx.fillStyle='#536067';ctx.fillRect(-6,-6,10,16)
 ctx.fillStyle='#deddd2';ctx.fillRect(-7,8,13,4);ctx.restore()
 limb('#e08248',8,[0,-50],[6,-36],hand);circle(...hand,4,'#e5b081')
 ctx.restore()
}
function drawWoodland(){
 if(!models.naturalWidth)return
 for(const plot of plots){
  if(plot.state==='ready')continue
  const working=plot.state==='clearing'
  const section=clearTime/2
  for(const [n,[x,y]] of plot.sites.entries()){
   const t=plot.elapsed-n*section
   const fall=Math.min(1,Math.max(0,(t-1.12)/.78))
   if(fall<1){
    ctx.save();ctx.translate(x,y+41)
    ctx.globalAlpha=1-fall**4
    ctx.fillStyle='#26331740';ctx.beginPath();ctx.ellipse(-38,-6,59,19,.14,0,7);ctx.fill()
    ctx.rotate((n===0?-1:1)*fall**2*1.52)
    ctx.drawImage(models,realm?((realm-1)%3)*512:512,512,512,512,-73,-141,146,146)
    ctx.restore()
   }
   if(working&&t>=0&&t<section){
    const from=n?plot.sites[0]:[x-30,y]
    const move=Math.min(1,t/.42)
    worker(from[0]+(x-from[0])*move-43,from[1]+(y-from[1])*move+46,t)
   }
  }
 }
}
// Portrait regions are measured on the four 512px cells of the model sheet.
const features=[
 ['0 0,100% 0,100% 100%,70% 100%,68% 68%,75% 59%,80% 54%,78% 47%,73% 47%,72% 41%,64% 30%,55% 20%,38% 36%,31% 45%,32% 56%,27% 50%,23% 53%,25% 63%,36% 68%,35% 100%,0 100%', '25% 92%,33% 79%,44% 75%,47% 81%,56% 84%,61% 81%,62% 76%,72% 79%,80% 92%,69% 97%,41% 99%',221,320,244,234],
 ['0 37%,21% 31%,40% 24%,53% 22%,68% 24%,83% 34%,100% 42%,100% 57%,77% 55%,74% 40%,66% 30%,59% 37%,48% 39%,49% 35%,37% 36%,30% 43%,29% 59%,22% 53%,0 60%','0 87%,41% 77%,43% 83%,54% 86%,62% 83%,61% 77%,100% 87%,100% 100%,0 100%',213,315,258,247],
 ['0 0,100% 0,100% 77%,65% 77%,73% 60%,77% 55%,73% 42%,64% 30%,57% 28%,48% 28%,40% 33%,33% 47%,34% 56%,28% 52%,28% 63%,35% 74%,33% 78%,0 78%','0 86%,44% 76%,42% 81%,53% 87%,64% 84%,62% 76%,100% 87%,100% 100%,0 100%',225,318,258,247],
 ['0 0,100% 0,100% 43%,76% 43%,73% 49%,71% 28%,67% 23%,58% 19%,48% 20%,39% 27%,35% 27%,33% 46%,31% 42%,0 43%','0 80%,39% 68%,40% 74%,51% 84%,57% 94%,62% 83%,69% 74%,69% 68%,100% 81%,100% 100%,0 100%',231,320,206,201]
]
function portrait(a){
 const k=a.role
 const [hair,shirt,l,r,y,ry]=features[k]
 const tone=[1.11,1,.92,.82,.71,.6,.51,.42][a.skin]
 const tint=['sepia(.7) saturate(2.4)','brightness(.67)','saturate(.25) brightness(.46)','brightness(1.7) saturate(1.3) hue-rotate(15deg)','saturate(.1) brightness(1.65)','hue-rotate(300deg) saturate(2)','grayscale(1) sepia(1) saturate(4) hue-rotate(219deg)','grayscale(1) sepia(1) saturate(4) hue-rotate(130deg)'][a.hair]
 const palette=[338,215,275,116,8,39,180,254]
 const fabric='hue-rotate('+(palette[a.shirt]-palette[k])+'deg) saturate('+(a.shirt===7?.2:1.45)+') brightness('+(a.shirt===7?.5:1)+')'
 const overlay=(shape,filter)=>'<span class="layer" style="clip-path:polygon('+shape+');filter:'+filter+'"></span>'
 const iris=[l,r].map((x,i)=>'<span class="iris" style="left:'+x/5.12+'%;top:'+(i?ry:y)/5.12+'%;background:'+colors.eyes[a.eyes]+'"></span>').join('')
 const beard=k===3?overlay('31% 44%,39% 54%,42% 49%,59% 49%,69% 52%,73% 45%,78% 58%,68% 72%,40% 72%,28% 60%',a.hair===1?'none':tint):''
 const accessory=a.style===k?'':[
  '<path d="M127 215l-42 -24v56l42 -15 34 15v-53zM380 215l-42 -24v56l42 -15 34 15v-53z"/>',
  '<path d="M107 154Q139 -36 318 17Q400 40 400 163Q220 104 107 154"/><path d="M94 162Q214 67 402 150L425 178Q254 129 94 162" fill="#24344e"/>',
  '<ellipse cx="255" cy="47" rx="76" ry="46" fill="'+colors.hair[a.hair]+'"/>',
  '<path d="M150 232Q185 315 222 301Q258 321 296 301Q341 311 368 235Q353 374 258 370Q163 361 150 232" fill="'+colors.hair[a.hair]+'"/>',
  '', ''
 ][a.style]
 const extraHair=a.style>=4?'<span class="extraHair '+(a.style===5?'curly':'')+'" style="background:'+colors.hair[a.hair]+'"></span>':''
 const outfit=['','<path d="M0 465H512M0 488H512" stroke="white" opacity=".65" stroke-width="10"/>','<path fill="#fff3ba" d="M259 451l7 15 16 1-13 12 4 15-14-8-15 8 3-16-12-10 17-3z"/>','<path fill="#fff4e3" d="M170 388L245 448L187 465ZM345 388L271 448L323 465Z"/>'][a.outfit]
 const glasses=a.glasses?'<g fill="none" stroke="#382d2a" stroke-width="7"><ellipse cx="'+l+'" cy="'+y+'" rx="43" ry="38"/><ellipse cx="'+r+'" cy="'+ry+'" rx="43" ry="38"/><path d="M'+(l+39)+' '+y+'L'+(r-40)+' '+ry+'"/></g>':''
 return '<span class="portrait" style="--cell:'+k%3*50+'% '+(k===3?100:0)+'%">'+extraHair+
 '<span class="layer" style="filter:brightness('+tone+')"></span>'+overlay(hair,a.hair===initialLook(k).hair?'none':tint)+
 beard+overlay(shirt,fabric)+iris+'<svg viewBox="0 0 512 512" fill="'+colors.shirt[a.shirt]+'">'+accessory+glasses+outfit+'</svg></span>'
}

