const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
for(const file of process.argv.slice(2).filter(file=>!file.startsWith('--'))){
const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2})
p.on('pageerror',e=>console.error(e.message.slice(0,160)))
await p.addInitScript(()=>{
const raf=requestAnimationFrame
window.samples=[]
window.requestAnimationFrame=f=>raf(t=>{
 const begin=performance.now();f(t)
 if(document.body?.dataset.ready)samples.push([t,performance.now()-begin])
})
})
await p.goto(pathToFileURL(file).href)
await p.waitForFunction(()=>window.samples.length>0,null,{polling:100,timeout:12000})
if(await p.locator('#begin').count()){
 if(await p.locator('#begin').isVisible())await p.locator('#begin').click()
 await p.waitForFunction(()=>document.querySelector('#sound').dataset.audio==='playing',null,{timeout:10000})
}else await p.locator('#sound').click()
await p.evaluate(()=>window.samples.length=0)
if(process.argv.includes('--audio')){
 await p.keyboard.press('m')
 await p.locator('#mixer input[type=checkbox]').last().check()
 await p.waitForFunction(()=>document.querySelector('#listen').textContent==='關閉聲音',null,{timeout:8000})
 await p.keyboard.press('Escape')
}
if(process.argv.includes('--story'))await p.evaluate(()=>{document.querySelector('#story').click();window.samples.length=0})
console.log(file,await p.evaluate(()=>{const g=portrait.getContext('webgl2');return [g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),portrait.width,samples[0]]}))
await p.waitForTimeout(10900)
const report=await p.evaluate(()=>{
const start=samples[0][0]
return [[0,2800],[2800,7600],[7600,10800]].map(([lo,hi])=>{
 const a=samples.slice(1).filter(([t])=>t-start>=lo&&t-start<hi)
 const d=a.slice(1).map(([t],i)=>t-a[i][0]).sort((a,b)=>a-b)
 return {lo,fps:Math.round(1000*d.length/d.reduce((s,t)=>s+t,0)),p95:d[Math.floor(d.length*.95)]?.toFixed(1),over25:d.filter(t=>t>25).length,js:(a.reduce((s,r)=>s+r[1],0)/a.length).toFixed(2)}
})
})
console.log(report)
if(process.argv.includes('--check')&&report.some(({fps,p95,lo})=>!fps||fps<(lo?54:45)||!(Number(p95)<=(lo?25:40)))){
 console.error('Frame pacing outside the 60 Hz reference budget')
 process.exitCode=1
}
await p.close()
}
}finally{await b.close()}
})()
