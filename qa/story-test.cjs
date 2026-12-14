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
 const take=async (n,name)=>{
  const v=await step(n)
  await p.screenshot({path:name+'.png'})
  console.log(name, v.yaw,v.pitch,v.blink,v.weight,v.cloth,v.locks,v.ribbon)
  return v
 }
 const story=p.locator('#story')
 await p.keyboard.press('r')
 const wind=await take(34,'wind')
 assert(wind.blink[0]>.96&&wind.breeze>.5&&wind.yaw<-.2)
 await p.keyboard.press('p')
 const frozen=await step(9)
 assert.equal(frozen.t,wind.t)
 await p.keyboard.press('p')
 await take(61,'pass')
 const perch=await take(58,'perch')
 assert(perch.reach>.78&&perch.yaw<-.6)
 const wink=await take(29,'tease')
 assert(wink.blink[0]>.9&&wink.blink[1]<.1&&wink.smile>.8)
 await step(80)
 assert.equal(await story.getAttribute('aria-pressed'),'false')
 await p.locator('#story').click()
 await step(10)
 assert.equal(await story.getAttribute('aria-pressed'),'true')
 await p.keyboard.press('b')
 await step(1)
 assert.equal(await story.getAttribute('aria-pressed'),'false')
 await p.keyboard.press('r')
 await step(2)
 await p.keyboard.press('z')
 await step(1)
 assert.equal(await story.getAttribute('aria-pressed'),'false')
 await p.keyboard.press('z')
 await step(795)
 assert.equal(await story.getAttribute('aria-pressed'),'false')
 await step(12)
 assert.equal(await story.getAttribute('aria-pressed'),'true')
 assert.deepEqual(errors,[])
 console.log('PASS story and automatic playback')
 }finally{await b.close()}
})()
