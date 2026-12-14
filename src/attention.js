function silhouette(image,w,h){
 const mask=document.createElement('canvas')
 mask.width=w;mask.height=h
 const c=mask.getContext('2d')
 c.drawImage(image,0,0,w,h)
 const data=c.getImageData(0,0,w,h).data
 return (x,y)=>x>=0&&y>=0&&x<w&&y<h&&data[4*(Math.floor(y)*w+Math.floor(x))+3]>90
}
const bodyMask=silhouette(img,314,314),tailMask=silhouette(tailMap,256,384)
let pointer=null,restAt=-10,handX=0,handY=0,tailAngle=0,tailShift=0
function target(X,Y){
 if(paused||!scale)return ''
 const x=(X-ox)/scale,y=(Y-oy)/scale
 if((visible&&Math.hypot(X-bx,Y-by)<Math.max(18,36*scale))||
    ((x-handX-54)/152)**2+((y-handY-16)/65)**2<1)return 'flight'
 if(bodyMask(x*314/1254,y*314/1254)){
  if(x>453&&x<948&&y<169)return 'ear'
  if(x>520&&x<923&&y<397)return 'face'
  if(x>382&&y<1150)return 'pose'
 }
 if(x>950){
  const [u,v]=rotate([x-811,y-1165],-tailAngle)
  const py=1460+v/.475
  const f=1-py/1536
  if(tailMask((81+(u-f*(54*Math.sin(.92*t-2.5*f)+tailShift))/.455)/4,py/4))return 'tail'
 }
 return ''
}
function cursor(){
 const next=pointer&&target(...pointer)?'pointer':'default'
 if(canvas.style.cursor!==next)canvas.style.cursor=next
}
function aim(e){
 if(!e.isPrimary||paused)return
 const X=e.clientX,Y=e.clientY
 if(e.pointerType!=='touch'){
  if(!pointer||Math.hypot(X-pointer[0],Y-pointer[1])>0)restAt=t
  pointer=[X,Y]
  cursor()
 }
 tx=clamp(((X-ox)/scale-729)/437)
 ty=clamp(((Y-oy)/scale-263)/312)
 active=t
}
function leave(){
 pointer=null;restAt=-10;active=-10;cursor()
}
canvas.onpointerleave=()=>{if(!drag)leave()}
window.addEventListener('blur',()=>{drag=null;holding=false;leave()})
let nextIdle=9,idleStart=-20,idleKind=-1
function attention(age){
 const since=Math.min(t-restAt,age-6.7)
 const watch=pointer&&age>6.7&&!drag&&!holding
 const dwell=watch?smooth(.15,.45,since)*(1-smooth(4.6,5.25,since)):0
 const aside=dwell*smooth(1.52,1.86,since)*(1-smooth(2.65,2.88,since))
 const back=dwell*smooth(2.8,3.18,since)
 const idle=age>7.4&&t-active>5.4&&!drag&&t-action>3
 if(idle&&t>=nextIdle){
  idleStart=t;nextIdle=t+6+Math.random()*4
  idleKind=(idleKind+1+Math.floor(Math.random()*2))%3
 }
 const elapsed=t-idleStart
 const beat=idle?smooth(0,.43,elapsed)*(1-smooth(1.45,2.28,elapsed)):0
 const lift=idleKind===0?beat:0,listen=idleKind===1?beat:0,soft=idleKind===2?beat:0
 const focus=drag||t-active<.65||dwell>0
 const gx=focus?tx*(1-.83*back):.13*Math.sin(t*.83)+.55*lift-.32*listen
 const gy=focus?ty*(1-.83*back):.07*Math.sin(t*1.36)-.38*lift+.23*soft
 return {gx:gx*(1-aside)+(tx>0?-.61:.61)*aside,gy:gy*(1-aside)+.54*aside,
  aside,back,listen,soft,lift,blink:watch?1-Math.abs(since-2.77)*8:0}
}
