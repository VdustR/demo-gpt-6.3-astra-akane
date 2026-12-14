const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  localStorage.setItem('akane.cut.mute','1')
  let cb,ms=0
  const values={},names=new Map()
  window.requestAnimationFrame=f=>(cb=f,1)
  const gl=WebGL2RenderingContext.prototype
  const get=gl.getUniformLocation
  gl.getUniformLocation=function(program,name){
   const loc=get.call(this,program,name);names.set(loc,name);return loc
  }
  for(const method of ['uniform1f','uniform2f']){
   const set=gl[method]
   gl[method]=function(loc,...args){values[names.get(loc)]=args.length===1?args[0]:args;return set.call(this,loc,...args)}
  }
  window.step=n=>{while(n-->0)cb(ms+=40);return values}
 })
 await p.goto(pathToFileURL('Akane-Cinematic.html').href)
 await p.waitForFunction(()=>typeof img!=='undefined'&&img.complete&&smiling.complete&&atlas.complete&&tailMap.complete,null,{polling:50})
 await p.evaluate(()=>Promise.all([img.decode(),smiling.decode(),atlas.decode(),tailMap.decode()]))
 await p.evaluate(()=>{Math.random=()=>.1})
 const step=n=>p.evaluate(n=>step(n),n)
 const cursor=()=>p.locator('#portrait').evaluate(c=>getComputedStyle(c).cursor)
 const photo=async name=>p.screenshot({path:name+'.png',clip:{x:643,y:30,width:344,height:266}})
 const land=await step(88);await photo('down')
 const close=await step(10);await photo('close')
 const meet=await step(23);await photo('meet')
 console.log(land.look,close.blink,meet.look,meet.smile)
 assert(land.look[0]<-.8&&land.look[1]>.2&&land.nod>.6&&close.blink[0]>.8)
 assert(Math.abs(meet.look[0])<.1&&meet.nod<.1&&meet.smile>.8)
 await step(80)
 await p.mouse.move(28,44);assert.equal(await cursor(),'default')
 await p.mouse.move(815,172);assert.equal(await cursor(),'pointer')
 await step(10)
 await p.mouse.move(1160,110)
 const first=await step(2)
 assert(first.look[0]>first.lean+.18)
 const track=await step(18),aside=await step(35),back=await step(34)
 console.log(track.look,aside.look,back.look,back.smile)
 assert(track.look[0]>.8&&aside.look[0]<-.4&&back.look[0]>0&&back.smile>.5)
 await p.mouse.move(815,172)
 await p.keyboard.press('p');assert.equal(await cursor(),'default')
 await p.keyboard.press('p');await step(2);assert.equal(await cursor(),'pointer')
 await p.mouse.click(815,172);assert.match(await p.locator('output').textContent(),/靠近/)
 await p.mouse.move(60,50)
 await p.locator('#portrait').evaluate(el=>el.dispatchEvent(new PointerEvent('pointerleave')))
 const gone=await step(18)
 assert(Math.abs(gone.look[0])<.25)
 const lift=await step(80)
 const listen=await step(161)
 const soft=await step(161)
 console.log('idle',lift.curious,listen.ear,soft.smile)
 assert(lift.curious>.5&&listen.ear>.25&&soft.smile>.5)
 await p.mouse.move(755,160)
 await step(15)
 assert((await step(1)).smile<.1)
 assert.deepEqual(errors,[])
 console.log('PASS gaze, blink, smile, dwell, cursor, pause, exit')
 }finally{await b.close()}
})()
