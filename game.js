'use strict'
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d'), main=document.querySelector('main')
const ink='#291a3e', cream='#fff8d7', yellow='#ffdc49', pink='#ff5361', touch=matchMedia('(pointer:coarse)').matches
const {sin,cos,floor,abs,max,min}=Math
let level=0,palette=null
function r(x,y,w,h,color){c.fillStyle=palette?.[color]??color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function box(x,y,w,h,b,col){r(x+b,y,w-2*b,h,col);r(x,y+b,w,h-2*b,col);if(b>1)r(x+1,y+1,w-2,h-2,col)}
function oval(x,y,w,h,col){for(let j=-h;j<=h;j++){let i=Math.round(w*Math.sqrt(1-j*j/(h*h)));r(x-i,y+j,i*2+1,1,col)}}
let seed=17
function rand(n){seed=(seed*16807)%2147483647;return floor(seed/2147483647*n)}
const font={}
'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!\'/-+:?.<>'.split('').forEach((a,i)=>font[a]=[
'0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f','1f10101e101010','0f10101711110f','1111111f111111','1f04040404041f','0702020212120c','11121418141211','1010101010101f','111b1515111111','11191915131311','0e11111111110e','1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404','1111111111110e','11111111110a04','1111111515150a','11110a040a1111','11110a04040404','1f01020408101f',
'0e11111315110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e','04040404040004','06060408000000','01010204081010','0000001f000000','0004041f040400','00040000000400','0e110102040004','00000000000606','02040810080402','08040201020408'][i]?.match(/../g).map(v=>parseInt(v,16)))
function label(str,x,y,s=1,col=cream,b=0,title=false){
 let start=Math.round(x-(str.length*6-1)*s/2)
 function pass(dy,pad,color){
 for(let i=0;i<str.length;i++)font[str[i]]?.forEach((bits,j)=>{for(let k=0;k<5;k++)if(bits&(16>>k)){
 let a=start+(i*6+k)*s, z=y+j*s+dy
 r(a-pad,z-pad,s+2*pad,s+2*pad,color||col)
 if(!color&&title){if(j>=5)r(a,z,s,s,col===yellow?'#ffab29':'#ffce87')
 if(!j||!(font[str[i]][j-1]&(16>>k)))r(a,z,s,1,col===yellow?'#fff994':'#fff')}
 }})}
 if(b){pass(title?6:1,b,ink);pass(0,b,ink);if(title)pass(4,1,'#ae3552')}
 pass(0,0,null)
}
function sprite(data,x,y,s,pal,flip=false){
 data.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(pal[row[i]])r(x+(flip?-i:i)*s,y+j*s,s,s,pal[row[i]])})
}
const girl=[
'      #####   ####',
'    ##rrror###rrrr#',
'   #rooooorpp#roor#',
'  #rooyyoorrpp#roo#',
'  #rooooooorrr#rrr#',
' #rooroorrrrrrr###r#',
' #rorrorrsrrsrr#  ##',
' #rrrrrsfffffsr#',
' #rrrsfw##ffw##',
'  #rrsfw##ffw##',
'  #rsfsfccffff#',
'   #rrssfffff#',
'  ##pppppppp#',
' #phppphhhp#',
' #pp#pffffp#',
'  ##b#ssf#bb#',
'   #bb###bbb#',
'  #bbblbbbbbb#',
'  ############']
function hero(x,y,s,dir,run,air){
 let step=air?2:run?Math.floor(t*10)%3:0
 let bob=!air&&((run&&step===1)||(!run&&sin(t*4)>0))?1:0
 const pal={'#':ink,r:'#9c3334',o:'#ed5b25',y:'#ffae39',f:'#ffda9a',s:'#ef9764',c:'#ff8874',w:'white',p:'#eb2356',h:'#ff7493',b:'#28469c',l:'#499aec'}
 let feet=[['    #ff# #ff#','   #ppp# #ppp#','   #www# #www#','   ##### #####'],['      #ff##','     #pppp#','     #wwww#','     ######'],['  #ppff#  #ffpp#','  #wwp#    #pww#','   ###      ###']][step]
 sprite(feet,x-dir*10*s,y-4*s,s,pal,dir<0)
 sprite(girl,x-dir*10*s,y-(23-bob)*s,s,pal,dir<0)
}
function beast(x,y,s,hit=false){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s)
 const dark='#48205e',purple=hit?'#f84d61':'#8736ae',light=hit?'#ff916a':'#bc55d3'
 let bob=Math.round(sin(t*3))
 for(let i of [-1,1]){
 c.save();c.scale(i,1)
 box(4,-8,12,8,2,ink);box(5,-7,10,6,2,dark)
 for(let j=0;j<3;j++)box(6+j*3,-3,2,2,0,cream)
 c.restore()}
 c.translate(0,bob)
 oval(0,-17,17,15,ink);oval(0,-17,16,14,purple)
 for(let i of [-1,1]){
 c.save();c.scale(i,1)
 for(let j=0;j<6;j++)r(13+j,-23+j*2,5,6,ink)
 oval(19,-10,6,6,ink);oval(19,-10,5,5,dark)
 for(let j=0;j<5;j++)r(13+j,-22+j*2,5,5,purple)
 oval(19,-12,4,3,light)
 for(let j=0;j<3;j++)r(16+j*3,-9,2,3,'#eec584')
 for(let j=0;j<10;j++)r(9+floor(j*.9),-27-j,10-floor(j*.8),5,ink)
 for(let j=0;j<9;j++)r(10+floor(j*.9),-26-j,8-floor(j*.8),4,j<4?'#e7a54a':cream)
 c.restore()}
 oval(-1,-22,15,12,ink);oval(-1,-22,14,11,light);oval(-1,-20,14,10,purple)
 for(let j=0;j<3;j++){r(-7+j*5,-34+j%2,3,4,ink);r(-6+j*5,-33+j%2,2,4,light)}
 for(let i of [-1,1]){
 c.save();c.translate(-2,0);c.scale(i,1)
 oval(6,-23,5,5,ink);oval(6,-23,4,4,yellow);r(i===1?3:6,-25,3,5,ink);r(i===1?3:6,-25,1,1,'white')
 for(let j=0;j<12;j++)r(j,-26-floor(j/3),1,3,ink)
 c.restore()}
 box(-12,-17,21,10,3,ink);box(-8,-11,13,3,1,'#d63463')
 for(let j of [-10,-6,1,5]){r(j,-16,3,2,cream);r(j+1,-14,1,2,cream)}
 r(-4,-19,2,1,ink);r(0,-19,2,1,ink)
 r(10,-19,2,2,dark);r(12,-21,1,1,dark)
 c.restore()
}
const foods=[
['      ## ###','     #b##gg#','     #b#gg#','  ####b###',' #rrrpprrr#','#rwwrrrrrrr#','#rwrrrrrrrd#','#rrrrrrrrrd#','#rrrrrrrrdd#',' #rrrrrrdd#','  #rddddd#','   ######'],
['       ## ##','      #gg#g#','      #gng#','    ###ngg##','   #ooo##nn#','  #oyyoo###','  #ooyoo#',' #oyyoo#',' #ofoo#','#oyo##','#fo#','###'],
['    ##  ##','   #gg##g#','    #gnn#','  ####b###',' #vvwvvvvv#','#vlwvvvvvvv#','#vlvvvuuuvv#','#vvvuuvvvvv#','#vvvvvvvvvu#',' #vvvvvvuu#','  #uuuuuu#','   ######']]
function food(x,y,k,s=1){sprite(foods[k],x-6*s,y-6*s,s,{'#':ink,g:'#a0e73d',n:'#33a642',b:'#80402e',r:'#ff343d',p:'#ff7765',d:'#bb1b46',w:'white',o:'#ff8425',y:'#ffdf52',f:'#ec4824',v:'#655afb',l:'#a5bcff',u:'#37269c'})}
function shine(x,y,s=1){r(x-s*2,y,4*s+1,1,cream);r(x,y-s*3,1,6*s+1,cream);r(x-s,y-s,2*s+1,2*s+1,yellow);r(x,y,1,1,'white')}
function pine(x,y,h,col){
 r(x-1,y-h,3,h,col)
 for(let i=0;i<4;i++){let size=floor(h*(.16+i*.032))
 for(let j=0;j<size;j++){let w=floor(j*.77);r(x-w,y-h+floor(h*i*.19)+j,w*2+1,2,col)}}
}
function grove(x,y,size,a,b,d){
 oval(x,y,size,floor(size*.72),d)
 for(let i=0;i<11;i++){let u=x+rand(size*2)-size,v=y-rand(floor(size*.6)),w=3+rand(floor(size*.42))
 oval(u,v,w,w,b);oval(u,v-2,w,w-2,a)
 for(let j=0;j<4;j++)r(u+rand(w)-floor(w/2),v-rand(w),3,2,b)}
}
function scene(cam){
 seed=123
 let grad=c.createLinearGradient(0,0,0,180)
 const sky=levels[level].sky
 grad.addColorStop(0,sky[0]);grad.addColorStop(.85,sky[1]);grad.addColorStop(1,sky[2])
 r(0,0,480,270,grad)
 if(level===3){
   for(let i=0;i<72;i++)r(rand(480),rand(110),1,1,cream)
   oval(331,68,21,21,cream);oval(325,62,4,4,'#ffe1b4');oval(337,77,6,6,'#ffe1b4')
 }
 for(let i=0;i<(level===3?2:7);i++){
 let x=((i*107+60+floor(t*3)-floor(cam*.1)+750)%750)-100,y=44+rand(84)
 for(let j=0;j<6;j++){let h=5+rand(16);oval(x+j*12,y-h,19,h,'#fffada')}
 r(x-26,y,106,3,'#fffada');r(x+6,y+5,84,2,'#fffada')}
 for(let i=0;i<2;i++){
 for(let j=-1;j<7;j++){
 let x=j*110-(cam*(.12+i*.1)%110),y=120+i*30+rand(30)
 for(let k=0;k<110;k++){let w=floor(k*.96+sin(k*.15)*2);r(x-w,y+k,w*2+1,1,i?'#57bbbd':'#79d2d7');r(x-w,y+k,w,1,i?'#68cebf':'#93e4da')}
 }}
 for(let i=0;i<2;i++)for(let j=-1;j<28;j++)pine(j*19-(cam*(.28+i*.1)%19),210,35+rand(46)-i*13,i?'#319797':'#42b5aa')
 for(let j=-1;j<17;j++)grove(j*32-(cam*.45%32),207,23,'#72cc58','#3db65e','#238969')
 for(let j=-1;j<8;j++){
 let x=j*160+22-(cam*.62%480)
 if(j%3===1)continue
 if(j%3===2)x+=114
 seed=11+j%3
 for(let k=0;k<223;k++){
 let w=12+floor((k/55-1.6)**2*2),u=x+floor(sin(k*.045)*3)
 r(u-w,k,2*w,1,'#342044');r(u-w+3,k,w+7,1,'#573052');r(u+4,k,w-6,1,'#824055')
 if(k%11<9)r(u+8,k,3,1,'#ad5551')
 if(k<79){r(x+78-k,k,18,1,'#402349');r(x-93+k,k,17,1,'#402349')}}
 for(let k=-1;k<=1;k++){grove(x+k*43,22-abs(k)*15,44,'#278d68','#166763','#184860');grove(x+k*43,-6-abs(k)*15,43,'#84d944','#4cb749','#289461')}
 grove(x,193,35,'#329555','#186459','#183d50')
 }
 seed=367
 for(let i=-1;i<23;i++)grove(i*23-cam*.8%23,218,14,'#53b938','#288347','#165154')
}
function weather(){
 if(!level)return
 for(let i=0;i<50;i++){
   const x=(i*173+4800-cam*.8+sin(t+i)*13)%480
   const y=(i*73+t*[0,26,34,10][level])%222
   if(level===1){r(x,y,4,2,'#ffb136');r(x+2,y-1,2,1,'#fa6622')}
   if(level===2)r(x,y,2,2,'white')
   if(level===3&&sin(i+t*2)>.4)r(x,y,2,2,yellow)
 }
}
function ground(x,y,w,h){
 r(x,y,w,h,'#593046');r(x,y+12,w,h-12,'#8e4640')
 seed=23
 for(let i=0;i<w;i+=16){
 let a=x+i
 for(let j=15;j<h-5;j+=9){let u=a+rand(10);r(u,y+j,6,4,'#713644');r(u+1,y+j,4,2,'#b96443');r(u+8,y+j+2,2,2,'#593046')}
 let drop=rand(6)
 box(a,y+4,16,10+drop,3,'#502541');box(a,y+2,16,10+drop,3,'#22723d');box(a,y+2,16,7+drop,3,'#61ba28')
 r(a,y,16,6,'#93e62f');r(a,y,16,2,'#e1ff66')
 r(a+3,y+5,4,3,'#85db27');r(a+9,y+3,4,2,'#c7fd48')
 if(rand(4)===1){r(a+7,y-7,1,7,'#19744d');r(a+5,y-5,2,2,'#84dc33');let col=rand(2)?'#fffbe9':'#ff7192';r(a+5,y-9,5,3,col);r(a+6,y-10,3,5,col);r(a+7,y-8,1,1,yellow)}
 else{r(a+3,y-3,2,4,'#a8ed36');r(a+5,y-1,2,2,'#caff49')}
 }}
function panel(x,y,w,h,color=ink){box(x,y,w,h,4,ink);box(x+2,y+2,w-4,h-4,3,color)}
function button(txt){
 panel(185,133,110,33,'#ac2249');box(187,135,106,25,3,pink);r(190,135,100,2,'#ffb083')
 for(let i=0;i<7;i++)r(200+i,142+i,2,13-2*i,cream)
 label(txt,248,142,2,cream,1)
}
function intro(){
 scene(0);ground(0,218,480,52)
 oval(81,218,21,3,'#55992e');oval(397,218,39,4,'#55992e')
 hero(82,218,2,1,false,false);beast(397,218,2)
 for(let i=0;i<3;i++){let x=189+i*51,y=193+sin(t*3+i)*3;food(x,y,i,2);shine(x+15,y-10)}
 label("LISA'S",240,23,5,cream,3,true);label('WILD RUN',240,70,6,yellow,4,true)
 for(let [x,y] of [[121,40],[350,49],[76,121],[390,87],[145,133],[326,143]])shine(x,y,sin(t*4+x)>0?2:1)
 panel(83,234,314,23,'#382442')
 if(touch)label('TAP PLAY TO START',240,242)
 else{
 for(let [x,k] of [[95,'<'],[112,'>'],[172,'SPACE'],[252,'X'],[319,'ESC']]){
 let w=k.length*6+8;box(x,239,w,13,2,cream);label(k,x+w/2,242,1,ink)}
 label('MOVE',145,242);label('JUMP',229,242);label('THROW',287,242);label('PAUSE',367,242)}
 button('PLAY')
}
let t=0
let mode='menu',p,cam,items,hazards,boss,keys={},jump=0,fx=[],message='',ttl=0,audio,sound=true,checkpoint=null
let stars,bats,flightTime
const recharge=1.35
const bossTip='DODGE FOR MORE TIME TO ATTACK!'
let end,arena,ledges,thorns,pickups,relics
const powers=new Set()
function buildCourse(){
 const stage=levels[level]
 end=stage.length;arena=end-480
 if(!level){
   ledges=firstLedges;thorns=firstThorns;pickups=firstPickups
   return
 }
 ledges=[];thorns=[];pickups=[[190,203,1]]
 for(const [x,w,h,k] of stage.route){
   thorns.push([x,w])
   const width=96-16*(level-1)
   if(h)ledges.push([x+w+8,218-h,width])
   pickups.push([x+w+8+width/2,201-h,k])
 }
}

const firstLedges=[[330,167,96],[595,158,96],[850,174,80],[977,128,112],[1280,165,112],[1540,152,112],[1710,113,80],[1880,166,96],[2120,163,112]]
const firstThorns=[[259,32],[487,48],[740,48],[958,80],[1200,48],[1450,64],[1690,64],[1840,32],[2040,48],[2280,64]]
const firstPickups=[[194,203,0],[275,153,1],[375,149,2],[510,152,0],[639,140,1],[769,150,2],[890,155,0],[1030,110,1],[1132,201,2],[1332,145,0],[1480,145,2],[1600,134,1],[1750,95,0],[1920,147,2],[2064,150,1],[2175,145,0],[2310,151,0]]
function beep(hz,to,d=.12,delay=0){
 if(!audio||!sound)return
 let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime+delay
 o.type='square';o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(to,a+d)
 g.gain.setValueAtTime(.035,a);g.gain.exponentialRampToValueAtTime(.0001,a+d)
 o.connect(g).connect(audio.destination);o.start(a);o.stop(a+d)
}
function say(str,d=1.6){message=str;ttl=d}
function start(retry=false){
 if(!retry)checkpoint=null
 buildCourse()
 relics=Array.from({length:level+1},(_,id)=>id).filter(id=>!powers.has(id))
   .reverse().map((id,i)=>({id,x:117+i*42,y:197}))
 mode='play';keys={};jump=0;fx=[];hazards=[];cam=checkpoint?arena:0
 stars=[];flightTime=0
 bats=levels[level].bats.map((home,i)=>({home,x:home,y:145,phase:i*2.7}))
 p={air:true,shield:0,cool:0,x:cam+65,y:218,v:0,vy:0,dir:1,hp:3,speed:0,lift:0,count:0,inv:0,grace:.1,...checkpoint}
 items=pickups.map(([x,y,k])=>({x,y,k,taken:!!checkpoint}))
 boss=createBoss(!!checkpoint)
 main.classList.add('active')
 say(checkpoint?bossTip:relics.length?'PICK UP THE '+levels[relics[0].id].ability+'!':'JUMP OVER THORNS AND DODGE BATS!',2.6)
 beep(330,660);beep(660,880,.16,.12)
}
function burst(x,y,col){
 for(let i=0;i<15;i++)fx.push({x,y,v:Math.random()*134-67,w:-Math.random()*130,col:i%2?col:cream,life:.5})
}
function hurt(dir){
 if(p.inv>0||mode!=='play')return
 if(powers.has(3)&&p.shield<=0){
   p.shield=8;p.inv=1.2;burst(p.x,p.y-12,'#69efff');beep(980,320,.24)
   say('SHIELD RECHARGING!')
   return
 }
 if(boss.active&&!boss.down)boss.hitsTaken++
 p.hp--;p.inv=1.45;p.v=dir*145;p.vy=-190;p.grace=0
 beep(230,55,.3);burst(p.x,p.y-12,pink)
 if(p.hp<=0){mode='lost';main.classList.remove('active')}
}
function hitBoss(stomp){
 const b=boss
 if(!b.down||b.flash>0)return
 b.hp=max(0,b.hp-(stomp?2:1));b.flash=.78
 if(stomp){p.vy=-315;p.v=-265;p.inv=1.95;p.grace=0}
 burst(b.x-15,stomp?184:194,yellow);beep(170,680,.25)
 if(!b.hp){mode=level===levels.length-1?'won':'clear';main.classList.remove('active');[392,494,587,784].forEach((f,i)=>beep(f,f,.32,i*.14))}
}
function throwStar(){
 if(mode!=='play'||p.cool>0)return
 for(const vy of powers.has(2)?[-104,-195,-28]:[-104]){
   stars.push({x:p.x+p.dir*9,y:p.y-14,v:p.dir*295,vy})
 }
 p.cool=recharge
 beep(1040,380,.16)
}
function updateFlight(dt){
 flightTime+=dt*(1+.16*level)
 p.cool=max(0,p.cool-dt)
 if(keys.KeyX)throwStar()
 for(const a of bats){
   a.x=a.home+sin(flightTime*2+a.phase)*34
   a.y=146+sin(flightTime*2.8+a.phase)*(37+level*4)
 }
 for(const s of stars){
   s.x+=s.v*dt;s.vy+=184*dt;s.y+=s.vy*dt
   if(s.y>=212){s.y=212;s.vy=-94}
   const bat=bats.find(a=>!a.gone&&Math.hypot(s.x-a.x,s.y-a.y)<15)
   if(bat){
     bat.gone=s.gone=true
     burst(bat.x,bat.y,yellow);beep(540,1150)
   }else if(boss.active&&abs(s.x-boss.x)<(boss.down>0?34:50)&&s.y>(boss.down>0?177:137)){
     s.gone=true
     if(!boss.down)burst(s.x,s.y,'#6cefff')
     else {hitBoss(false);if(!boss.hp)return}
   }
 }
 stars=stars.filter(s=>!s.gone&&s.x>cam-8&&s.x<cam+488)
 bats=bats.filter(a=>!a.gone)
 for(const a of bats)if(Math.hypot(p.x-a.x,p.y-12-a.y)<16)hurt(-1)
}
function update(dt){
 let old=p.y
 p.shield=max(0,p.shield-dt);p.inv-=dt;p.grace-=dt;jump-=dt;ttl-=dt
 const move=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft)
 if(move)p.dir=move
 if(p.inv<1.27)p.v+=(move*(132+p.speed*11)-p.v)*min(1,dt*19)
 if(jump>0&&p.grace>0){p.vy=-337-p.lift*14;p.grace=jump=0;beep(255,730,.18)}
 else if(jump>0&&powers.has(1)&&p.air){
   p.air=false;jump=0;p.vy=-297
   burst(p.x,p.y,'#6cefff');beep(530,1060,.18)
 }
 p.x=min(end-10,max(cam+9,p.x+p.v*dt))
 p.vy+=780*dt;p.y+=p.vy*dt
 if(p.y<30){p.y=30;p.vy=0}
 for(let [x,y,w] of [[0,218,end],...ledges]){
 if(p.x>x-6&&p.x<x+w+6&&old<=y&&p.y>=y&&p.vy>=0){p.y=y;p.vy=0;p.grace=.095;p.air=true}}
 cam=min(arena,max(cam,p.x-155))
 for(const a of relics){
   if(a.x<cam-12)a.x=p.x+100
   if(abs(a.x-p.x)<18&&abs(a.y-p.y+12)<23){
     powers.add(a.id);burst(a.x,a.y,'#6cefff')
     say(levels[a.id].ability+' - '+levels[a.id].tip,3)
     ;[440,660,880,1320].forEach((n,i)=>beep(n,n,.25,i*.09))
   }
 }
 relics=relics.filter(a=>!powers.has(a.id))
 for(let a of items){
 if(!a.taken&&powers.has(0)){
   const dx=p.x-a.x,dy=p.y-12-a.y,d=Math.hypot(dx,dy)
   if(d<53&&d>0){const step=min(1,360*dt/d);a.x+=dx*step;a.y+=dy*step}
 }
 if(!a.taken&&abs(a.x-p.x)<15&&abs(a.y-p.y+12)<20){
 a.taken=true;p.count++
 if(a.k===0)p.hp++
 if(a.k===1)p.speed++
 if(a.k===2)p.lift++
 if(ttl<=0||!message.includes(' - '))say(['+1 HEART','SPEED UP!','HIGHER JUMP!'][a.k],1.1)
 burst(a.x,a.y,yellow);beep(625,780);beep(940,1220,.18,.09)
 }}
 for(let [x,w] of thorns)if(p.x>x-3&&p.x<x+w+3&&p.y>207)hurt(-1)
 if(cam===arena&&!boss.active){
 boss.active=true;checkpoint={hp:p.hp,lift:p.lift,speed:p.speed,count:p.count}
 say(bossTip,2.4)
 }
 updateFlight(dt)
 if(mode!=='play')return
 if(boss.active)updateBoss(dt,old)
 for(let f of fx){f.x+=f.v*dt;f.w+=300*dt;f.y+=f.w*dt;f.life-=dt}
 fx=fx.filter(f=>f.life>0)
}
function star(x,y){
 sprite(['     #     ','    #y#    ','    #y#    ','####ywy####','#yywwwyyyy#',' #yyyyyoo#','  #yyooo#','  #yy#oo#',' #yo# #oo#',' ###   ###'],x-5,y-5,1,{'#':ink,y:yellow,w:cream,o:'#ff9217'})
}
function batSprite(a){
 const {x,y}=a
 const flap=Math.round(5*sin(flightTime*20+a.phase))
 for(const d of [-1,1]){
   for(let i=4;i<16;i++){
     const top=y-6+Math.round(flap*(i-4)/10)+floor(abs(i-12)/2)
     const h=12-floor(i/2)-floor(i%4)
     r(x+i*d,top,1,h,ink)
     if(i<15)r(x+i*d,top+2,1,h-4,'#bc407e')
   }
   r(x+d*5-1,y-9,3,7,ink)
 }
 oval(x,y,7,7,ink);oval(x,y,5,5,'#71309c')
 r(x-5,y-2,4,3,yellow);r(x+2,y-2,4,3,yellow)
 r(x-2,y+3,1,3,cream);r(x+2,y+3,1,3,cream)
}
function rock(x,y){
 oval(x,y,9,9,ink);oval(x,y,7,7,'#645674');oval(x-1,y-2,6,5,'#9689a4')
 r(x-4,y-5,4,3,'#e3d8d1');r(x+1,y,3,3,'#645674')
}
function heart(x,y){sprite([' rr rr ','rrrrrrr','rwrrrrr',' rrrrr ','  rrr  ','   r   '],x,y,1,{r:pink,w:cream})}
function drawGame(){
 let offset=Math.round(cam)
 palette=level?palettes[level]:null
 scene(offset);weather();c.save();c.translate(-offset,0)
 ground(offset-offset%16,218,512,52)
 for(let [x,y,w] of ledges)if(x+w>=cam&&x<=cam+480){ground(x,y,w,21);r(x,y+21,w,2,ink)}
 palette=null
 for(let [x,w] of thorns){
 for(let i=x;i<x+w;i+=16){
 for(let j=0;j<16;j++){let a=floor(j*.46);r(i+8-a,202+j,1+2*a,1,ink);if(a>0)r(i+9-a,202+j,a*2-1,1,'#d63460');if(a>1)r(i+9-a,202+j,a-1,1,'#ff9671')}}
 r(x,217,w,2,ink)}
 for(let a of items)if(!a.taken){let y=a.y+sin(t*4+a.x)*2;food(a.x,y,a.k,2);if(sin(t*4+a.x)>.1)shine(a.x+10,y-9)}
 for(const a of relics){
   const y=a.y+sin(t*4)*3
   oval(a.x,y,15,15,ink);oval(a.x,y,14,14,yellow);oval(a.x,y,12,12,'#493166')
   powerIcon(a.id,a.x,y,2);shine(a.x+12,y-11)
 }
 let b=boss
 drawEncounter()
 for(const a of bats)if(abs(a.x-cam-240)<260)batSprite(a)
 for(const s of stars){
   for(let i=1;i<=3;i++)r(s.x-Math.sign(s.v)*i*5,s.y-i*s.vy/60,4-i,4-i,i===1?cream:yellow)
   star(s.x,s.y)
 }
 if(powers.has(3)&&!p.shield){
   for(let i=0;i<48;i++)r(p.x+16*cos(i*.131),p.y-12+16*sin(i*.131),2,2,i%4?'#6cefff':'white')
 }
 if(p.inv<=0||floor(t*13)%2)hero(p.x,p.y,1,p.dir,abs(p.v)>20,p.vy!==0)
 for(let f of fx)r(f.x,f.y,3,3,f.col)
 c.restore()
 panel(9,9,145,22,'#382442');heart(17,17);label(''+p.hp,33,17)
 food(53,20,1);label('+'+p.speed,69,17);food(91,20,2);label('+'+p.lift,106,17)
 label(''+p.count+'/'+items.length,134,17,1,yellow)
 if(b.active)bossMeter()
 else{
 panel(160,9,146,22,'#382442')
 label('LV '+(level+1)+'/'+levels.length+'  '+levels[level].name,233,13,1,cream)
 r(165,24,136,3,ink);r(165,24,floor(136*(b.active?1:cam/arena)),3,yellow)
 }
 for(const id of powers){
   const x=9+id*22
   panel(x,35,20,20,'#382442');powerIcon(id,x+10,44)
   if(id===3&&p.shield>0)r(x+2,51,floor(16*(1-p.shield/8)),2,'#6cefff')
 }
 panel(312,9,70,22,'#382442')
 star(322,20)
 label(touch?'THROW':'X THROW',354,14,1,p.cool>0?cream:yellow)
 r(333,24,42,2,ink);r(333,24,floor(42*(1-p.cool/recharge)),2,yellow)
 if(ttl>0&&mode==='play')label(message,243,45,1,cream,2)
 if(mode!=='play'){
 r(0,0,480,270,'#20113388')
 label(mode==='clear'?'LEVEL '+(level+1)+' CLEAR!':mode==='won'?'YOU WIN!':mode==='lost'?'TRY AGAIN!':'PAUSED',240,76,4,yellow,3,true)
 if(mode==='clear'){
   const next=levels[level+1]
   label('NEXT - '+next.name,240,114,1,cream,1)
   panel(144,205,192,36,'#382442');powerIcon(level+1,163,223,2)
   label(next.ability,253,213,1,yellow);label(next.tip,253,226)
 }else label('FOOD '+p.count+'/'+items.length,240,116,1,cream,1)
 button(mode==='clear'?'NEXT':mode==='won'?'AGAIN':mode==='lost'?'RETRY':'RESUME')
 panel(211,179,58,18);label('MENU',240,184)
 }
}
function controls(){
 for(let x of mode==='play'?[389,418,447]:[418,447])panel(x,9,23,22,'#382442')
 if(mode==='play'){r(396,15,3,10,cream);r(402,15,3,10,cream)}
 r(423,18,4,5,cream);for(let i=0;i<5;i++)r(425+i,18-i,1,5+i*2,cream)
 if(sound){r(432,18,1,5,cream);r(435,16,1,9,cream)}
 else for(let j=0;j<5;j++){r(432+j,18+j,1,1,pink);r(436-j,18+j,1,1,pink)}
 for(let x of [452,463])for(let y of [14,24]){r(x,y,5,2,cream);r(x===452?x:x+3,y===14?y:y-3,2,5,cream)}
}
function unlock(){if(window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}}
function pause(){
 if(mode==='play'||mode==='pause'){
 mode=mode==='play'?'pause':'play';keys={};jump=0;main.classList.toggle('active',mode==='play')}
}
function action(){
 if(mode==='pause')return pause()
 if(mode==='play'){jump=.13;return}
 if(mode==='clear')level++
 else if(mode!=='lost'){level=0;powers.clear()}
 start(mode==='lost')
}
function key(k,on){
 k=({KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyW:'Space',ArrowUp:'Space'})[k]||k
 keys[k]=on
 if(!on)return
 unlock()
 if(k==='KeyP'||k==='Escape')pause()
 if(k==='Space'||k==='Enter')action()
 if(k==='KeyX')throwStar()
 if(k==='KeyM')sound=!sound
}
onkeydown=e=>{if(!e.repeat)key(e.code,true)}
onkeyup=e=>key(e.code,false)
onblur=()=>{if(mode==='play')pause()}
for(let btn of document.querySelectorAll('button')){
 btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);key(btn.dataset.k,true)}
 btn.onlostpointercapture=()=>key(btn.dataset.k,false)
}
function pointer(e){let q=canvas.getBoundingClientRect();return [(e.clientX-q.left)*480/q.width,(e.clientY-q.top)*270/q.height]}
canvas.onpointerdown=e=>{
 unlock()
 let [x,y]=pointer(e)
 if(y<34&&x>416){
 if(x<445)sound=!sound
 else if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen?.().catch(()=>{})
 }else if(mode==='play'){if(x>385&&y<34)pause();else if(x>=312&&y<34)throwStar();else action()}
 else if(mode!=='menu'&&y>=177&&y<201&&x>205&&x<275){mode='menu';level=0;powers.clear()}
 else if(x>182&&x<299&&y>130&&y<169)action()
}
canvas.onpointermove=e=>{let [x,y]=pointer(e);canvas.style.cursor=(y<34&&x>312||mode!=='play'&&x>182&&x<299&&y>130&&y<201)?'pointer':'default'}
let last=performance.now()
function frame(now){
 let d=min(.06,(now-last)/1000);last=now
 if(mode!=='pause')t+=d
 while(d>0&&mode==='play'){let step=min(1/120,d);update(step);d-=step}
 if(mode==='menu')intro();else drawGame()
 controls()
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
