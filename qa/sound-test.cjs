const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('url')
const assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.addInitScript(()=>{
  const dest=AudioNode.prototype.connect
  const buffers=[]
  window.levels=[]
  window.clips=[]
  window.capture=false
  const play=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   clips.push([this.context.currentTime,this.buffer.duration])
   return play.apply(this,args)
  }
  AudioNode.prototype.connect=function(n,...args){
   if(n===this.context.destination&&this instanceof DynamicsCompressorNode){
    const ctx=this.context
    window.rate=ctx.sampleRate
    const meter=ctx.createScriptProcessor(2048,2,2)
    dest.call(this,meter);dest.call(meter,n)
    meter.onaudioprocess=e=>{
     let peak=0,sum=0
     const l=e.inputBuffer.getChannelData(0),r=e.inputBuffer.getChannelData(1)
     const chunk=new Int16Array(4096)
     for(let i=0;i<2048;i++){
      peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
      sum+=l[i]**2+r[i]**2
      chunk[i*2]=Math.round(l[i]*32767);chunk[i*2+1]=Math.round(r[i]*32767)
     }
     levels.push([peak,Math.sqrt(sum/4096)])
     if(capture)buffers.push(chunk)
    }
    window.save=()=>buffers.map(x=>btoa(String.fromCharCode(...new Uint8Array(x.buffer))))
   }
   return dest.call(this,n,...args)
  }
 })
 await p.goto(pathToFileURL('Akane-Cinematic.html').href)
 await p.waitForFunction(()=>document.body.dataset.ready)
 if(await p.locator('#begin').isVisible())await p.locator('#begin').click()
 await p.waitForFunction(()=>document.querySelector('#sound').dataset.audio==='playing',null,{timeout:10000})
 assert.notEqual(await p.locator('#sound').getAttribute('data-audio'),'off')
 await p.keyboard.press('m')
 const boxes=p.locator('#mixer input[type=checkbox]')
 assert.equal(await boxes.count(),4)
 assert(await boxes.last().isChecked())
 await p.waitForFunction(()=>levels.length>9)
 const check=async(label,live)=>{
  await p.waitForTimeout(540)
  const val=await p.evaluate(()=>Math.max(...levels.slice(-5).map(v=>v[0])))
  console.log(label,val)
  assert(live?val>.0001:val<.00002,label)
 }
 await check('garden',true)
 await p.screenshot({path:'mixer.png'})
 await boxes.last().check()
 await p.keyboard.press('Escape')
 await p.evaluate(()=>{window.capture=true;document.querySelector('#story').click()})
 await p.waitForTimeout(11000)
 const data=await p.evaluate(()=>{window.capture=false;return {chunks:save(),rate,peak:Math.max(...levels.map(v=>v[0])),events:clips.slice()}})
 console.log('story',data.rate,data.peak,data.events.length)
 fs.writeFileSync('listen.pcm',Buffer.concat(data.chunks.map(chunk=>Buffer.from(chunk,'base64'))))
 fs.writeFileSync('rate.txt',String(data.rate))
 assert(data.peak<.995&&data.events.length>10)
 await p.keyboard.press('p');await check('pause',false)
 await p.keyboard.press('p');await check('resume',true)
 await p.keyboard.press('m')
 for(let i=0;i<4;i++)await boxes.nth(i).uncheck()
 await p.waitForTimeout(1250);await check('all layers off',false)
 for(let i of [0,3,1,2]){
  await boxes.nth(i).check()
  if(i===1)await p.mouse.click(815,175)
  if(i===2)await p.keyboard.press('b')
  await check('layer '+i,true)
  await boxes.nth(i).uncheck()
  await p.waitForTimeout(800)
 }
 await boxes.first().check()
 for(let i=0;i<6;i++)await p.keyboard.press('r')
 await check('rapid replay',true)
 await p.keyboard.press('s');await check('muted',false)
 await p.keyboard.press('s');await check('unmuted',true)
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})
 await check('hidden simulation',false)
 await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})
 await check('return',true)
 await p.setViewportSize({width:390,height:844})
 await p.waitForTimeout(600);await p.screenshot({path:'mixer-mobile.png'})
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
})()
