'use strict'
// Each attack begins with a warning. A completed pattern leaves the boss exposed.
const encounters = [
  {name:'GRUMBLE',hp:4,opening:3.6,patterns:[['rock','rock'],['rock','bounce','rock']]},
  {name:'CINDER CLAW',hp:5,opening:3.3,patterns:[['flame','charge'],['charge','flame','flame']]},
  {name:'GLACIER OWL',hp:6,opening:3,patterns:[['ice','ice','frost'],['ice','frost','ice','frost']]},
  {name:'ECLIPSE KING',hp:8,opening:2.8,patterns:[['beam','orb','reverse','beam'],['reverse','beam','orb','beam','reverse']]}
]
function createBoss(active){
  return {x:end-72,hp:encounters[level].hp,active,flash:0,down:0,hitsTaken:0,window:0,
          timer:1.55,shots:0,attack:null,age:0}
}
function bossPattern(){
  const spec=encounters[level]
  return spec.patterns[boss.hp<=spec.hp/2?1:0]
}
function warnBoss(kind){
  const b=boss
  const warning=level===0?.85:level===1?.8:level===2?.73:.66
  const lanes=kind==='ice'?[-86,0,86]:kind==='beam'?[-108,0,108]:[0]
  const targets=lanes.map(dx=>p.x+dx).filter(x=>x>=arena&&x<=end-100)
  b.attack={kind,warning,targets}
  b.timer=warning
  beep(390,640,.15)
}
function releaseAttack(){
  const b=boss,{kind,targets}=b.attack
  const fast=b.hp<=encounters[level].hp/2
  b.attack=null
  b.shots++
  b.timer=fast?.55:.75
  if(kind==='charge'){
    b.charge=0.001
    b.timer=2.45
  }else if(kind==='ice'||kind==='beam'){
    for(const x of targets)hazards.push({kind,x,y:55,age:0})
    b.timer=kind==='ice'?.6:.5
  }else{
    const reverse=kind==='reverse'
    const speed=[184,209,235,255][level]+(fast?20:0)
    hazards.push({kind,x:reverse?arena+8:b.x-38,y:kind==='bounce'?174:206,
      vx:reverse?speed:-speed,vy:kind==='bounce'?-40:0,age:0})
    b.timer=fast?.62:.81
  }
  beep(200,58,.26)
}
function updateHazards(dt){
  for(const a of hazards){
    a.age+=dt
    if(a.kind==='beam'){
      if(abs(p.x-a.x)<19)hurt(p.x<a.x?-1:1)
      a.gone=a.age>.32
    }else if(a.kind==='ice'){
      a.y+=355*dt
      if(abs(a.x-p.x)<13&&abs(a.y-p.y+12)<24)hurt(-1)
      if(a.y>=210){burst(a.x,210,'#6cefff');a.gone=true}
    }else{
      a.x+=a.vx*dt
      if(a.kind==='bounce'){
        a.vy+=480*dt;a.y+=a.vy*dt
        if(a.y>=208){a.y=208;a.vy=-135}
      }
      if(Math.hypot(a.x-p.x,a.y-p.y+12)<19){hurt(Math.sign(a.vx));a.gone=true}
      if(a.x<arena-14||a.x>end-64)a.gone=true
    }
  }
  hazards=hazards.filter(a=>!a.gone)
}
function updateBoss(dt,old){
  const b=boss
  b.age+=dt;b.flash-=dt
  updateHazards(dt)
  if(mode!=='play')return
  if(b.down>0){
    b.down=max(0,b.down-dt)
    if(!b.down){
      p.x=min(p.x,b.x-54)
      b.timer=.5;b.shots=0;b.hitsTaken=0
    }
  }else{
    if(b.charge){
      // A low dash across the arena followed by a visible retreat through the air.
      b.charge+=dt
      const u=min(1,b.charge/1.26)
      b.x=end-72-373*u
      if(b.charge>1.26){
        const back=min(1,(b.charge-1.26)/.98)
        b.x=arena+35+373*back
        if(back>=1)b.charge=0
      }
    }
    b.timer-=dt
    if(b.timer<=0){
      const pattern=bossPattern()
      if(b.attack)releaseAttack()
      else if(b.shots<pattern.length)warnBoss(pattern[b.shots])
      else if(!hazards.length&&!b.charge){
        b.window=max(1.65,encounters[level].opening-b.hitsTaken*1.05)
        b.down=b.window
        stars=[];p.cool=0
        say(b.hitsTaken?'QUICK! THROW OR STOMP!':'ATTACK! STOMPS DO DOUBLE DAMAGE!',min(1.7,b.down))
        beep(430,890,.25)
      }
    }
  }
  if(b.charge){
    if(b.charge<=1.26&&abs(p.x-b.x)<36&&p.y>184)hurt(-1)
    return
  }
  p.x=min(p.x,b.x)
  const top=b.down?178:151
  if(abs(p.x-b.x)<34&&p.y>=top){
    if(b.down&&old<=top+5&&p.vy>0&&b.flash<=0)hitBoss(true)
    else if(!b.down||b.flash<=0){p.x=b.x-34;hurt(-1)}
  }
}
function drawCrab(){
  const fire='#ff702a',red='#bc2545'
  for(const d of [-1,1]){
    c.save();c.scale(d,1)
    for(let i=0;i<3;i++){
      const x=6+i*5
      box(x,-10-i*2,7,9+i*2,2,ink);r(x+1,-8-i*2,4,6+i*2,red)
    }
    box(6,-32,6,16,2,ink);box(7,-31,4,14,1,fire)
    oval(8,-30,5,5,ink);oval(8,-30,4,4,yellow);r(6,-32,3,5,ink)
    c.translate(0,Math.round(2*sin(t*6)))
    oval(21,-18,8,9,ink);oval(21,-18,7,8,red)
    oval(22,-21,6,5,fire)
    for(let j=0;j<7;j++){
      r(15+j,-25-j,14-2*j,2,ink)
      r(16+j,-25-j,12-2*j,1,yellow)
    }
    r(19,-31,5,9,ink);r(20,-32,3,8,'#ffb334')
    c.restore()
  }
  oval(0,-14,17,12,ink);oval(0,-14,16,11,red);oval(0,-17,14,7,fire)
  box(-10,-16,20,9,2,ink)
  for(let i=-8;i<9;i+=5){r(i,-16,3,3,cream);r(i+1,-13,1,2,cream)}
  r(-4,-23,8,2,yellow)
}
function drawOwl(){
  const ice='#82edff',blue='#3262c2'
  for(const d of [-1,1]){
    c.save();c.scale(d,1)
    box(3,-5,9,5,1,ink);r(4,-4,7,3,yellow)
    for(let i=0;i<4;i++){
      const x=8+i*4,y=-23-i*Math.round(2+sin(t*5)*3)
      box(x,y,8,19-i,3,ink);box(x+1,y+1,6,16-i,2,blue)
      r(x+2,y+2,4,9-i,ice)
    }
    for(let j=0;j<10;j++){r(7+j,-28-j,10-j,7,ink);r(8+j,-27-j,8-j,5,ice)}
    c.restore()
  }
  oval(0,-16,14,14,ink);oval(0,-16,13,13,blue)
  oval(0,-13,9,9,ice)
  for(let x=-5;x<=5;x+=5)r(x,-9,2,3,'white')
  for(const d of [-1,1]){
    oval(7*d,-22,10,10,ink);oval(7*d,-22,9,9,ice)
    oval(7*d,-22,7,7,'white');oval(7*d,-22,5,5,ink)
    oval(7*d-1,-21,3,3,'#00cbff');r(7*d-2,-23,2,2,'white')
    for(let j=0;j<14;j++)r(d*j,-25-floor(j/3),1,3,ink)
  }
  for(let j=0;j<5;j++)r(j-4,-19+j,9-2*j,1,yellow)
}
function drawKing(){
  for(let i=-3;i<=3;i++){
    for(let j=0;j<15;j++){
      const x=i*6+floor(3*sin(t*5+j*.35+i))
      box(x-4,-20+j,9,7,2,ink);r(x-2,-19+j,5,4,'#602275')
    }
  }
  oval(0,-20,20,16,ink);oval(0,-20,18,14,'#5b1d6f')
  oval(0,-20,15,12,'#230f3c')
  oval(0,-21,12,8,'#ff4589');oval(0,-21,10,6,cream)
  oval(-2,-21,5,6,'#ed286f');oval(-2,-21,2,5,ink);r(-5,-25,2,2,'white')
  for(let i=-8;i<=8;i+=4)r(i,-11,2,3,cream)
  for(let j=-13;j<=13;j++){
    const h=3+floor(abs(j%7-3*Math.sign(j))*1.6)+(abs(j)<3?5:0)
    r(j,-30-h,1,h+3,ink);r(j,-29-h,1,h,yellow)
  }
  r(-12,-31,25,2,'#ff9229');oval(0,-33,3,3,ink);oval(0,-33,2,2,pink)
}
function drawGuardian(b){
  if(level===0){beast(b.x,218,b.down?1:2,b.flash>0);return}
  c.save()
  const retreat=b.charge>1.26?108*sin((b.charge-1.26)*Math.PI/.98):0
  const hover=level===2&&!b.down?18+12*sin(b.age*4):0
  c.translate(Math.round(b.x),218-Math.round(retreat+hover))
  c.scale(2,b.down||b.charge?1:2)
  ;[null,drawCrab,drawOwl,drawKing][level]()
  c.restore()
}
function drawHazard(kind,x,y){
  if(kind==='rock'||kind==='bounce'){rock(x,y);return}
  if(kind==='ice'){
    for(let i=0;i<15;i++){
      const w=7-floor(i/2)
      r(x-w,y-8+i,2*w+1,2,ink)
      if(w>0)r(x-w+1,y-8+i,2*w-1,1,'#6cefff')
      if(w>2)r(x-w+2,y-8+i,2,1,'white')
    }
    return
  }
  if(kind==='beam'){
    r(x-13,0,26,218,'#ff278d77');r(x-9,0,18,218,'#ff408d');r(x-4,0,8,218,cream)
    shine(x,210,3)
    return
  }
  const tone=kind==='flame'?'#ff4924':kind==='frost'?'#19aef9':'#ba36ff'
  for(let j=1;j<=4;j++)oval(x+(kind==='reverse'?-1:1)*j*5,y+Math.round(2*sin(t*24+j)),8-j,8-j,tone)
  oval(x,y,10,10,ink);oval(x,y,9,9,tone);oval(x,y,6,6,kind==='flame'?yellow:cream)
  oval(x-2,y-2,3,3,'white')
}
function drawEncounter(){
  const b=boss
  if(!b.hp||b.x-cam>=550)return
  if(b.flash<=0||floor(t*14)%2)drawGuardian(b)
  if(!b.active)return
  if(b.down){
    for(let j=0;j<3;j++)shine(b.x+24*cos(t*4+j*2),165+4*sin(t*4+j*2))
  }else if(!b.charge){
    for(let j=0;j<48;j++){
      const angle=1.65+j*.064
      r(b.x+53*cos(angle),178+44*sin(angle),3,3,j%3?'#60eaff':cream)
    }
  }
  if(b.attack){
    const {kind,targets,warning}=b.attack
    const blink=floor(t*10)%2?pink:yellow
    if(kind==='ice'||kind==='beam'){
      for(const x of targets){
        const w=kind==='ice'?13:19
        r(x-w,60,2*w,158,'#ff245c40');r(x-w,214,w*2,4,blink)
        label('!',x,86,2,blink,2)
        if(kind==='ice')drawHazard(kind,x,64)
      }
    }else{
      const reverse=kind==='reverse'
      const x=reverse?arena+18:b.x-62
      if(kind!=='charge')drawHazard(kind,x,204)
      label(reverse?'>>>':kind==='charge'?'JUMP!':'<<<',x,163,2,blink,2)
      if(kind==='charge')for(let j=0;j<11;j++)label('<',arena+20+j*30,198,2,blink,1)
    }
    r(b.x-30,115,60,4,ink);r(b.x-29,116,Math.ceil(58*(1-b.timer/warning)),2,blink)
  }
  for(const a of hazards)drawHazard(a.kind,a.x,a.y)
}
function bossMeter(){
  const b=boss,spec=encounters[level]
  panel(160,9,146,22,'#382442')
  label(spec.name,204,13,1,cream)
  label(b.down?'ATTACK':'GUARD',278,13,1,b.down?yellow:'#6cefff')
  r(165,23,136,4,ink)
  for(let i=0;i<b.hp;i++)r(165+floor(136*i/spec.hp),23,floor(136/spec.hp)-1,4,pink)
  if(b.down)r(161,31,Math.ceil(144*b.down/b.window),3,yellow)
}
