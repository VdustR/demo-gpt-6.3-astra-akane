const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  localStorage.setItem('akane.cut.mix.v1','[[true,1],[true,2],[true,3],[false,120]]')
  window.ramps=[]
  const ramp=AudioParam.prototype.linearRampToValueAtTime
  AudioParam.prototype.linearRampToValueAtTime=function(v,t){
   if(v===1)ramps.push(t)
   return ramp.call(this,v,t)
  }
 })
 await p.goto(require('url').pathToFileURL('Akane-Cinematic.html').href)
 await p.waitForFunction(()=>document.body.dataset.ready)
 if(await p.locator('#begin').isVisible())await p.locator('#begin').click()
 await p.waitForFunction(()=>document.querySelector('#sound').dataset.audio==='playing')
 assert.deepEqual(await p.locator('input[type=range]').evaluateAll(a=>a.map(x=>x.valueAsNumber)),[70,72,78,45])
 assert(await p.evaluate(()=>ramps.some(t=>t>=2&&t<3)))
 const opacity=()=>p.locator('nav').evaluate(n=>Number(getComputedStyle(n).opacity))
 await p.waitForTimeout(860)
 assert(await opacity()<.3)
 await p.locator('nav').hover()
 await p.waitForTimeout(190)
 assert.equal(await opacity(),1)
 await p.mouse.move(5,5)
 await p.keyboard.press('r')
 await p.waitForTimeout(1000)
 assert(await opacity()<.3)
 await p.screenshot({path:'spotlight.png'})
 await p.keyboard.press('m')
 await p.waitForTimeout(230)
 assert.equal(await opacity(),1)
 await p.keyboard.press('Escape')
 await p.keyboard.press('p')
 await p.waitForTimeout(850)
 assert.equal(await opacity(),1)
 assert.deepEqual(errors,[])
 console.log('PASS invalid mixer data, ramp, opening, hover, replay, mixer, pause')
 }finally{await browser.close()}
})()
