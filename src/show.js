const smooth=(a,b,x)=>{const f=Math.min(1,Math.max(0,(x-a)/(b-a)));return f*f*(3-2*f)}
const opening=paused?0:1;let began=paused?-20:0,ox=0,oy=0,bx=-300,by=-300,carry=0
const rotate=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
const motes=[]
let current=0
function tip(reach,wrist){
 const [x,y]=rotate([-205,-50],wrist)
 const [u,v]=rotate([x-118,y-261],reach*.149)
 return [ox+(439+u)*scale,oy+(723+v)*scale]
}
let rare=false,cycle=0,nextFlight=32
function call(special=false){
 if(paused){paused=false;setPause()}
 if(!special&&!rare&&t-began<.65)return
 rare=special;nextFlight=t+32
 began=t;carry=0;motes.length=0;near=false;setCamera()

}
$('#wind').onclick=()=>call()
$('#story').onclick=()=>call(true)
const feather=tile(288,c=>{
 c.scale(2,2)
 c.shadowBlur=16;c.shadowColor='#ffb644'
 const g=c.createLinearGradient(0,0,49,-42)
 g.addColorStop(0,'#fff8b4');g.addColorStop(.43,'#ffb632');g.addColorStop(.84,'#f06a25');g.addColorStop(1,'#fff1b1')
 c.fillStyle=g;c.lineWidth=1.55;c.strokeStyle='#fff4be'
 const membrane=new Path2D('M0 1Q6 -30 47 -44Q57 -46 50 -28Q49 -9 26 -6Q40 -2 29 13Q21 23 22 32Q14 17 9 15Q3 11 0 1Z')
 c.fill(membrane);c.stroke(membrane)
 c.lineWidth=1;c.strokeStyle='#8a321f';c.stroke(new Path2D('M2 1Q22 -5 45 -35Q34 -31 18 -20M9 -6L26 -6M19 -12L40 -15M8 4L22 17M6 3L29 4'))
 c.fillStyle='#fffbd6'
 for(const [x,y,r] of [[43,-26,3],[39,-19,2],[33,-13,1.5],[22,7,3],[15,5,1.6],[35,-33,1.4]]){
  c.beginPath();c.arc(x,y,r,0,7);c.fill()
 }
})
const feathers=[feather,...[1,2,3,4].map(n=>tile(288,c=>{
 c.filter='blur('+n+'px)';c.drawImage(feather,-144,-144)
}))]
function wing(c,side,wave,tile){
 c.save()
 c.transform(side*(.15+.85*wave),.18*(1-wave),side*.04,1,0,0)
 c.drawImage(tile,-72,-72,144,144)
 c.restore()
}
function butterfly(c,x,y,r,a,f,alpha,depth){
 c.save();c.translate(x,y);c.scale(r,r);c.rotate(a);c.globalAlpha=alpha
 c.globalCompositeOperation='lighter'
 const glow=c.createRadialGradient(0,-4,0,0,-4,75)
 glow.addColorStop(0,'#ffe06ebb');glow.addColorStop(.4,'#ff822846');glow.addColorStop(1,'#f34b0000')
 c.fillStyle=glow;c.fillRect(-76,-80,152,152)
 c.globalCompositeOperation='source-over'
 const sprite=feathers[Math.min(4,Math.round(depth*6/r))]
 wing(c,-1,f,sprite);wing(c,1,f,sprite)
 c.fillStyle='#713912';c.strokeStyle='#ffedaa';c.lineWidth=1.2
 c.beginPath();c.ellipse(0,1,2.3,13,0,0,7);c.fill();c.stroke()
 c.stroke(new Path2D('M0 -8Q-3 -19 -9 -19M0 -8Q3 -19 9 -19'));c.restore()
}
function flowers(c,front,age,storm){
 const w=innerWidth,h=innerHeight
 const gust=smooth(0,4.9,age)
 c.save()
 for(let i=0;i<(storm>0?114:54);i++){
  if((i%4===0)!==front)continue
  const extra=i>=54
  const seed=i*2.411
  const f=(i*.618+current*(.028+.004*(i%5)))%1
  const x=extra?((i*.371+age*(.19+.017*(i%6))+3)%1)*(w+120)-60:((i*.389+.12*Math.sin(seed+f*4)-.22*f+.54*gust+2)%1)*(w+120)-60
  const y=extra?h*(.48+.38*Math.sin(seed)+.12*Math.sin(age*2.6+seed)-.08*age/3):f*(h+160)-80+Math.sin(seed+current*1.8)*11
  const k=(extra?1.42:1)*(front?1.2:.46)*(.55+.43*Math.sin(seed))*Math.min(1.5,h/820)
  c.save();c.translate(x,y);c.rotate(current*1.5+seed+gust*4)
  c.scale(k,k*(.33+.67*Math.abs(Math.cos(current*2+seed))))
  c.globalAlpha=(front?.79:.7)*(extra?storm:1)
  c.drawImage(front&&k>.65?softPetal:petal,-6,-16,32,32)
  c.restore()
 }
 c.restore()
}
let flutter=0,energy=0,visible=false
function arc(a,b,c,d,f){
 const inv=1-f
 return a*inv**3+3*b*f*inv*inv+3*c*f*f*inv+d*f**3
}
function flight(age,reach,wrist){
 const w=innerWidth,h=innerHeight
 const [endX,endY]=tip(reach,wrist)
 handX=endX;handY=endY
 const q=ctx
 const base=Math.min(1.16,Math.max(.42,scale))
 const out=smooth(5,7.22,age)
 const depth=1-smooth(.1,.77,age)+out
 const r=base*(.88+1.15*depth+.18*(1-smooth(1,2.9,age)))
 const px=ox+scale*737,py=oy+scale*(rare&&w/h<.92?481:435)
 const cross=Math.min(w*.75,px+scale*57)
 const margin=Math.min(w*.17,Math.max(35,59*r))
 const f=smooth(0,2.98,age)
 const pass=.245
 const speed=Math.min(w*.78,h*1.23)
 if(f<pass){
  const u=f/pass
  bx=arc(w*.91,w*.86,cross+speed*pass/3,cross,u)
  by=arc(h*.47,h*.39,py+h*.068*pass,py,u)
 }else{
  const u=(f-pass)/(1-pass)
  bx=arc(cross,cross-speed*(1-pass)/3,Math.max(margin,endX-w*.18),endX,u)
  by=arc(py,py-h*.068*(1-pass),Math.max(margin,endY-h*.48),endY,u)
 }
 if(out>0){
  bx=arc(endX,Math.max(margin,endX-w*.22),w*.13,w*.41,out)
  by=arc(endY,endY-h*.16,h*.12,h*.32,out)
 }
 by-=12*r
 const k=smooth(.001,.33,age)*(1-smooth(6.52,7.22,age))
 visible=k>0
 energy=k*(1-.82*depth)
 if(visible){
  if(!paused&&dt>0&&(!motes.length||t-motes[motes.length-1].t>=.024))motes.push({x:bx,y:by,t})
  const land=smooth(2.7,3.1,age)*(1-smooth(4.95,5.36,age))
  flutter=.56+.42*Math.sin(age*17)*(1-land)+.31*land*Math.sin(age*4)
  q.save()
  butterfly(q,bx,by,r,-.28+.39*Math.sin(age*3)*(1-land),flutter,k,depth)
  q.restore()
 }
 while(motes.length&&t-motes[0].t>.84)motes.shift()
 q.save();q.globalCompositeOperation='lighter'
 for(const [i,d] of motes.entries()){
  const life=(t-d.t)/.84
  q.fillStyle='#ffce69';q.globalAlpha=(1-life)*.72
  q.beginPath();q.arc(d.x+life*19*Math.sin(44*d.t),d.y+life*39*Math.cos(d.t*30),1.9*(1-life),0,7);q.fill()
 }
 q.restore()
}
function frame(now){
 requestAnimationFrame(frame)
 dt=paused||waiting?0:Math.min(.04,(now-last)/1000);last=now
 if((paused||waiting)&&!dirty)return
 dirty=false;t+=dt
 if(t>=nextFlight&&t-active>8&&!near&&!drag&&!paused){cycle++;call(cycle%3===1)}
 const elapsed=t-began
 const age=elapsed-(rare?2.6:0)
 const special=rare&&age<7.6
 const storm=special?smooth(-2.6,-1.46,age)*(1-smooth(-.4,1.74,age)):0
 const hush=special?smooth(-2.12,-1.57,age)*(1-smooth(-.98,-.43,age)):0
 const tease=special?smooth(4.14,4.69,age)*(1-smooth(5.35,6.2,age)):0
 const spotlight=!paused&&(special||t<1.8)
 if(document.body.classList.contains('spotlight')!==spotlight)document.body.classList.toggle('spotlight',spotlight)
 const story=$('#story')
 if(story.getAttribute('aria-pressed')!==String(special))story.setAttribute('aria-pressed',String(special))
 const w=innerWidth,h=innerHeight,phone=w/h<.92
 const intro=1-smooth(.18,3.1,t)
 const stage=smooth(.22,2.75,age)*(1-smooth(5,7.5,age))
 const landing=smooth(2.63,3.18,age)*(1-smooth(4.84,5.28,age))
 const still=smooth(2.5,3.17,age)*(1-smooth(4.63,5.32,age))
 const hushWind=.5+.5*Math.sin(.54*t+1.24*Math.sin(t*.31))
 const wind=storm*.91+smooth(.36,1.47,age)*(1-smooth(1.97,3.31,age))+.54*smooth(4.97,5.67,age)*(1-smooth(5.79,7.31,age))
 const motion=.18+.69*wind+.43*hushWind*(1.-still)
 current+=dt*(.57+.52*motion)
 const follow=smooth(.22,.85,age)*(1-smooth(3.72,4.07,age))
 const breeze=spring('gust',wind,6,.64),delay=spring('tailwind',breeze,4,.62)
 const reach=spring('lift',stage-.12*landing,6,.74),wrist=spring('wrist',reach*.155-.10*landing,8,.6)
 zoom=paused?Number(near):spring('zoom',Number(near),10,1)
 const camera=Math.max(zoom,rare?0:intro*.82*opening,special?.59*smooth(-2.6,-1.31,age)*(1-smooth(-.25,1.8,age))+(phone?0:.15)*smooth(3.72,4.94,age)*(1-smooth(5.3,6.87,age)):0)
 const seated=h/1303
 scale=seated-stage*(1-camera)*Math.max(0,seated-w/852)+(Math.min(h/662,w/485)-seated)*camera
 const center=phone?w*.55:w*(.636-.102*camera)
 ox=center-729*scale+(phone?stage*Math.max(0,584*scale-w*.45):0)
 oy=Math.max(45*scale,h-1253*scale)
 if(drag&&!holding&&t-heldAt>.35&&['ear','face'].includes(target(...drag))&&drag[1]<oy+246*scale){
  holding=true;react('pet');scatter(...drag)
 }
 pet=spring('pet',+holding,8,1)
 const a=t-action,pulse=Math.exp(-a*2.6)*Math.sin(a*11),warm=Math.min(1,a*7)*Math.exp(-a*1.06)
 const {gx,gy,aside,back,listen,soft,lift,blink:shyBlink}=attention(age)
 const meet=smooth(3.77,4.12,age)*(1-smooth(5.36,6.18,age))
 const x=spring('x',(gx*(1-storm)-.59*storm)*(1-meet)*(1-follow)+follow*clamp((bx-ox-729*scale)/(330*scale)),17)
 const y=spring('y',(gy*(1-meet)-.1*meet)*(1-follow)+follow*clamp((by-oy-263*scale)/(350*scale)),15)
 const lean=spring('head',x,6.2),lag=spring('lock',lean,4.7,.51)-lean
 const yaw=clamp(spring('turn',.89*x+.14*listen-.17*tease,5.8,.86))
 const pitch=clamp(spring('pitch',.65*y+.35*landing+.45*hush-.18*tease,6.3,.88))
 const weight=spring('weight',.48*yaw+.25*Math.sin(.59*t)*(1-.78*still)+.32*storm+.23*soft,3.1,.82)
 const roots=spring('roots',.67*breeze-.25*yaw,8.1,.78)
 const mid=spring('mid',roots,6.6,.63)
 const ends=spring('ends',mid,5.15,.56)
 const locks=clamp(spring('locks',yaw+.55*breeze,4.2,.52)-yaw)
 const west=spring('west',.83*breeze+.22*lag,9.5,.68)
 const east=spring('east',.74*delay+.26*west-.17*yaw,7.6,.67)
 const plumeTip=spring('plumeTip',east+.21*locks,5.3,.53)
 const flyaway=spring('flyaway',.76*east+.24*breeze+.32*(east-plumeTip),10.8,.48)
 const velvet=spring('hem',weight+.29*delay,5.3,.69)
 const seat=spring('seat',.72*weight+.28*lean,4.8,.86)
 const tuck=clamp(spring('tuck',.62*lag+.53*ends,6.41,.53))
 const ribbon=clamp(spring('ribbon',pitch+west*.71,6.1,.54)-pitch)
 const inhale=1.53*t+.19*Math.sin(.61*t)+.21*Math.sin(t*1.53)
 const breath=Math.sin(inhale)*(.89-.21*still+.07*Math.sin(t*.43))
 const cloth=spring('cloth',breath+.3*weight+.32*delay,4.3,.7)
 const nod=.35*hush+pet*.83+.55*warm+.76*smooth(2.65,3.3,age)*(1-smooth(3.95,4.65,age))+.3*aside+.23*soft-.14*lift
 const tilt=.081*lean+.017*Math.sin(t*.93)*(.9-.76*still)+nod*.086+breeze*.046+.043*listen-.035*meet
 const pendant=clamp((spring('pendant',tilt,9,.38)-tilt)*7)
 const ears=spring('ears',.64*listen-.32*aside+.34*wind-.37*lean,12,.48)
 const swish=spring('swish',.17*listen+.13*soft-.11*lean,3.4,.52)
 const blink=Math.max(0,hush,shyBlink,1-Math.abs(age-3.93)*7.4,age>6.3?1-Math.abs(t%5.83-4.44)*7.6:0,age>6.3?1-Math.abs(t%8.41-7.34)*9:0,pet,
  smooth(1.18,1.36,age)*(1-smooth(1.43,1.67,age)),paused?0:smooth(.04,.21,t)*(1-smooth(.25,.58,t)))
 const wink=special&&age>4.45&&age<5.12?smooth(4.45,4.59,age)*(1-smooth(4.81,5.12,age)):kind==='face'?Math.max(0,Math.min(1,a*8,(.97-a)*5)):0
 const smile=Math.max(.99*tease,.4*hush,pet,.85*warm,.62*back,.56*soft,.93*smooth(4.16,4.89,age)*(1-smooth(5.1,6.64,age)))
 const curious=Math.max(.7*warm,lift*.65,back*.45,smooth(.65,1.16,age)*(1-smooth(2.,2.66,age)),smooth(3.22,4.1,age)*(1-smooth(5.4,6.46,age)))
 const halo=smooth(.5,1.04,age)*(1-smooth(1.26,2.33,age))+.65*landing
 const values={west,east,plumeTip,flyaway,roots,mid,ends,velvet,seat,tuck,motion,yaw,pitch,weight,cloth,locks,ribbon,faceLod:Math.max(0,Math.log2(w/(canvas.width*scale))),pendant,curious,halo,t,scale,lean,tilt,nod,reach,wrist,breeze,delay,lag,breath,smile,drift:lean*7+3*Math.sin(.93*t)*(1-.7*still),
  bounce:spring('inertia',breath,5.8,.62)-breath+pulse*.48,light:1,blush:Math.max(smile,warm),
  ear:ears+(kind==='ear'?pulse:.14*motion*Math.sin(2.4*t)-pet*.48),tail:swish+(kind==='tail'?Math.sin(a*6)*Math.exp(-a*1.48):0)}
 tailAngle=.04+.086*Math.sin(t*.74)+values.tail*.18
 tailShift=98*values.tail+48*delay
 atmosphere(x,y)
 lake.style.transform='translate('+(-x*10)+'px,'+(-y*5)+'px) scale('+(1+.16*camera)+')'
 document.body.style.setProperty('--titles',String(1-smooth(.06,.55,camera)))
 const rack=(rare?0:opening)*smooth(.065,.29,age)*(1-smooth(.39,.78,age))
 canvas.style.filter=rack>.03?'blur('+(.04+1.15*rack).toFixed(2)+'px)':'none'
 lake.style.filter='blur('+(1.15+camera*2.85).toFixed(2)+'px) brightness(.82) saturate(.92)'
 flowers(ripple,false,age,storm);flowers(ctx,true,age,storm)
 flight(age,reach,wrist)
 if(pointer)cursor()
 values.constriction=spring('pupil',energy*Math.exp(-Math.hypot((bx-ox)/scale-730,(by-oy)/scale-262)/390),7,.83)
 values.perch=landing;values.flutter=flutter
 engine?.scene({t,age,rare,began,x:bx/w,flutter,yaw,weight,pendant,swish})
 for(const key in values)gl.uniform1f(loc[key],values[key])
 gl.uniform2f(loc.origin,ox,oy);gl.uniform2f(loc.size,w,h)
 gl.uniform2f(loc.look,x,y);gl.uniform2f(loc.blink,Math.max(wink,blink),blink)
 gl.uniform3f(loc.lamp,(bx-ox)/scale,(by-oy)/scale,energy)
 gl.clear(gl.COLOR_BUFFER_BIT)
 for(const part of [1,4,5,0,11,10,9,8,6,7,2,3]){
  const [start,count]=regions[part]
  // Cast only onto pixels already covered by the portrait.
  const shadow=part===2||part===6
  if(shadow)gl.blendFunc(gl.DST_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  gl.uniform1i(loc.part,part);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,start*4)
  if(shadow)gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 }
 if(!holding&&a>2.25)$('output').style.opacity=0
 if(!document.body.dataset.ready){note.hidden=true;document.body.dataset.ready='1'}
}
requestAnimationFrame(frame)
}
</script></html>
