const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1200,height:780}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Akane-Face.html').href)
 await p.waitForFunction(()=>document.body.dataset.ready,null,{timeout:5000})
 const sliders=p.locator('#studio input')
 assert.equal(await sliders.count(),10)
 for(const i of [1,2,3,0]){
  await p.locator('#studio button').nth(i).click()
  await p.waitForTimeout(160)
  if(i===2){assert.equal(await sliders.nth(2).inputValue(),'100');await p.screenshot({path:'wink.png'})}
 }
 const clip={x:0,y:0,width:790,height:740}
 const neutral=await p.screenshot({clip})
 for(let i=0;i<10;i++){
  await sliders.nth(i).fill('80');await p.waitForTimeout(120)
  assert(!neutral.equals(await p.screenshot({clip})),String(i))
  await sliders.nth(i).fill('0')
 }
 await p.waitForTimeout(200)
 assert(neutral.equals(await p.screenshot({clip})))
 await p.screenshot({path:'studio.png'})
 await p.setViewportSize({width:390,height:844})
 await p.locator('#studio button').nth(3).click()
 await p.waitForTimeout(400)
 await p.screenshot({path:'studio-mobile.png'})
 assert.deepEqual(errors,[])
 console.log('PASS 10 facial controls, 4 presets, reset, resize')
 }finally{await b.close()}
})()
