'use strict'
const board=document.getElementById('board')
const overview=document.getElementById('overview')
const held=new Set()
const directions={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],
 ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}
let cameraX=0,cameraY=0,drag=null
function stopPan(){held.clear();drag=null}
function pan(x,y){
 cameraX=Math.max(-1,Math.min(1,x))
 cameraY=Math.max(0,Math.min(1,y))
 const extra=Math.max(0,board.offsetWidth-board.parentElement.clientWidth)
 board.style.setProperty('--left',-extra*(cameraX+1)/2+'px')
 board.style.setProperty('--up',-cameraY*Math.max(0,board.offsetHeight-board.parentElement.clientHeight*.64)+'px')

}
function setOverview(on){
 board.classList.toggle('overview',on)
 if(!on)pan(cameraX,cameraY)
 overview.setAttribute('aria-pressed',on)
 overview.setAttribute('aria-label',on?'Zoom in':'Show whole map')
}
function resetView(){stopPan();pan(-.55,.08);setOverview(false)}
overview.onclick=()=>setOverview(!board.classList.contains('overview'))
function handleCameraKey(e){
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return false
 if(e.code in directions){
  e.preventDefault()
  setOverview(false)
  if(!e.repeat){
   const [x,y]=directions[e.code]
   pan(cameraX+x*.16,cameraY+y*.07)
  }
  held.add(e.code)
  return true
 }
 if(e.code==='Home'||e.code==='KeyM'){
  e.preventDefault()
  if(!e.repeat){
   if(e.code==='Home')resetView()
   else overview.click()
  }
  return true
 }
 return false
}
function updateCamera(dt){
 if(!held.size)return
 let dx=0,dy=0
 for(const key of held){dx+=directions[key][0];dy+=directions[key][1]}
 pan(cameraX+dx*dt*1.8,cameraY+dy*dt*1.3)
}
window.addEventListener('keyup',e=>held.delete(e.code))
window.addEventListener('blur',stopPan)
board.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,started:false}
})
board.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return
 const dx=drag.x-e.clientX,dy=drag.y-e.clientY
 if(!drag.started){
  if(Math.hypot(dx,dy)<5)return
  board.setPointerCapture(e.pointerId)
  if(board.classList.contains('overview')){
   const before=board.getBoundingClientRect()
   const u=(drag.x-before.left)/before.width,v=(drag.y-before.top)/before.height
   setOverview(false)
   pan(-1,0)
   const after=board.getBoundingClientRect()
   const extraX=after.width-board.parentElement.clientWidth
   const extraY=after.height-board.parentElement.clientHeight*.64
   pan(2*(after.left+u*after.width-drag.x)/extraX-1,(after.top+v*after.height-drag.y)/Math.max(1,extraY))
  }
  drag.started=true
 }
 const horizontal=(board.offsetWidth-board.parentElement.clientWidth)/2
 const vertical=board.offsetHeight-.64*board.parentElement.clientHeight
 pan(cameraX+dx/Math.max(1,horizontal),cameraY+dy/Math.max(1,vertical))
 drag.x=e.clientX;drag.y=e.clientY
})
function release(e){if(drag?.id===e.pointerId)drag=null}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
board.addEventListener('lostpointercapture',e=>{if(e.target===board)release(e)})

window.addEventListener('resize',()=>pan(cameraX,cameraY))
