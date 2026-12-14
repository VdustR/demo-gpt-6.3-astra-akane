function tile(size,paint){
 const el=document.createElement('canvas')
 el.width=el.height=size
 const c=el.getContext('2d',{willReadFrequently:true})
 c.translate(size/2,size/2)
 paint(c)
 return el
}
const dustTiles=Array.from({length:13},(_,i)=>tile(40,c=>{
 const r=(i+4)/8
 c.shadowBlur=9;c.shadowColor='#ff9a25'
 c.fillStyle='#ffac39';c.beginPath();c.arc(0,0,r*1.8,0,7);c.fill()
 c.fillStyle='#ffefb6';c.beginPath();c.arc(0,0,r,0,7);c.fill()
}))
function mote(x,y,r,k){
 ctx.globalAlpha=Math.min(1,k)
 ctx.drawImage(dustTiles[Math.max(0,Math.min(12,Math.round(r*8)-4))],x-20,y-20)
}
const petal=tile(96,c=>{
 c.scale(3,3);c.translate(-10,0)
 const g=c.createLinearGradient(0,0,20,0);g.addColorStop(0,'#6d071c');g.addColorStop(.6,'#e22b38');g.addColorStop(1,'#ff9b76')
 c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(17,-18,24,-3,20,2);c.quadraticCurveTo(16,9,0,0);c.fill()
})
const softPetal=tile(96,c=>{c.filter='blur(6px)';c.drawImage(petal,-48,-48)})
