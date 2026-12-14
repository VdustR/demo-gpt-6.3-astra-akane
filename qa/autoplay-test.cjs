const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const route of ['file','web','switch']){
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  if(route==='switch')await p.setViewportSize({width:390,height:844})
  const errs=[]
  p.on('pageerror',e=>errs.push(e.message))
  await p.addInitScript(()=>{
   window.starts=0
   const src=AudioBufferSourceNode.prototype,play=src.start
   src.start=function(...args){window.starts++;return play.apply(this,args)}
  })
  const file=pathToFileURL('Akane-Cinematic.html').href
  const url=route==='file'?file:'https://akane.test/'
  if(route!=='file')await p.route('**/*',r=>r.fulfill({path:'Akane-Cinematic.html',contentType:'text/html'}))
  await p.goto(url)
  await p.waitForFunction(()=>document.body.dataset.ready)
  const icon=p.locator('#sound')
  const mode=()=>icon.getAttribute('data-audio')
  await p.waitForTimeout(780)
  console.log(route,await mode(),await p.evaluate(()=>starts))
  assert(['waiting','playing'].includes(await mode()))
  if(await mode()==='waiting'){
   assert.equal(await p.evaluate(()=>starts),0)
   const snapshot=await p.screenshot({path:'curtain-'+route+'.png'})
   await p.waitForTimeout(260)
   assert(snapshot.equals(await p.screenshot()))
   if(route==='switch'){
    await p.locator('#quiet').click()
    assert.equal(await mode(),'off')
    await icon.click()
   }else if(route==='web')await p.keyboard.press('Enter')
   else await p.locator('#begin').click()
  }
  await p.waitForFunction(()=>window.starts>=3)
  assert.equal(await mode(),'playing')
  assert.equal(await p.locator('#mixer input[type=checkbox]').last().isChecked(),true)
  const sliders=p.locator('#mixer input[type=range]')
  assert.equal(await sliders.last().inputValue(),'45')
  await sliders.evaluateAll(nodes=>nodes.forEach((node,i)=>{
   node.value=20+i;node.dispatchEvent(new Event('input',{bubbles:true}))
   if(i%2)node.parentNode.querySelector('input').click()
  }))
  await p.keyboard.press('s')
  assert.equal(await mode(),'off')
  await p.mouse.click(40,60)
  assert.equal(await mode(),'off')
  await p.reload();await p.waitForFunction(()=>document.body.dataset.ready)
  assert.equal(await mode(),'off')
  assert.deepEqual(await sliders.evaluateAll(nodes=>nodes.map(node=>[node.valueAsNumber,node.parentNode.querySelector('input').checked])),[[20,true],[21,false],[22,true],[23,false]])
  await p.keyboard.press('s')
  await p.waitForFunction(()=>window.starts>=3)
  assert.equal(await mode(),'playing')
  assert.deepEqual(errs,[])
  await p.close()
 }
 console.log('PASS default audio, first activation, saved mute and re-enable')
 }finally{await browser.close()}
})()
