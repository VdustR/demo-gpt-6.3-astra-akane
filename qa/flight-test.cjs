const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(const [width,height] of [[1280,720],[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e))
 await p.addInitScript(()=>{
  localStorage.setItem('akane.cut.mute','1')
  let cb,ms=0,center,source,offset,zoom
  window.requestAnimationFrame=f=>(cb=f,1)
  const ctx=CanvasRenderingContext2D.prototype,ellipse=ctx.ellipse
  window.liveFilters=0
  for(const key of ['filter','shadowBlur']){
   const desc=Object.getOwnPropertyDescriptor(ctx,key)
   Object.defineProperty(ctx,key,{...desc,set(value){
    if(this.canvas.isConnected&&(key==='filter'?value!=='none':value>0))window.liveFilters++
    desc.set.call(this,value)
   }})
  }
  ctx.ellipse=function(...args){
   if(args[2]===2.3){
    const m=this.getTransform()
    center={x:m.e,y:m.f,id:this.canvas.id,r:Math.hypot(m.a,m.b)}
   }
   return ellipse.apply(this,args)
  }
  const gl=WebGL2RenderingContext.prototype,locations=new Map()
  const original=gl.getUniformLocation
  gl.getUniformLocation=function(program,name){
   const loc=original.call(this,program,name); locations.set(loc,name);return loc
  }
  for(const name of ['uniform1f','uniform2f','uniform3f']){
   const set=gl[name]
   gl[name]=function(loc,...args){
    if(locations.get(loc)==='lamp')source=args
    if(locations.get(loc)==='origin')offset=args
    if(locations.get(loc)==='scale')zoom=args[0]
    return set.call(this,loc,...args)
   }
  }
  window.sample=n=>Array.from({length:n},()=>{
   center=null;cb(ms+=40)
   const [u,v,intensity]=source
   const delta=center?Math.hypot(u*zoom+offset[0]-center.x,v*zoom+offset[1]-center.y):null
   return {ms,center,delta,intensity,u,v}
  })
 })
 await p.goto(pathToFileURL(process.argv[2]||'Akane-Cinematic.html').href)
 await p.waitForFunction(()=>document.body.dataset.ready||typeof window.sample==='function',{},{polling:100})
 await p.evaluate(()=>Promise.all([img.decode(),smiling.decode(),atlas.decode(),tailMap.decode()]))
 await p.addStyleTag({content:'canvas{pointer-events:auto!important}'})
 const layers=await p.evaluate(()=>document.elementsFromPoint(innerWidth/2,innerHeight/2).map(el=>el.id))
 assert(layers.includes('fireflies')&&layers.indexOf('fireflies')<layers.indexOf('portrait'),'foreground canvas is covered')
 const rare=process.argv.includes('--story')
 if(rare)await p.evaluate(()=>document.querySelector('#story').click())
 const rows=await p.evaluate(n=>sample(n),rare?255:190)
 if(rare){
  assert(rows.slice(0,65).every(r=>!r.center&&!r.intensity))
  for(const r of rows)r.ms-=2600
  rows.splice(0,65)
 }
 const visible=rows.filter(({ms})=>ms>=120&&ms<=7160)
 const missing=visible.filter(r=>r.center?.id!=='fireflies')
 const offscreen=visible.filter(({center:c})=>!c||c.x<0||c.x>width||c.y<0||c.y>height)
 console.log(width,height,'frames',rows.length,'wrong layer',missing.length,'offscreen',offscreen.length)
 assert(rows.every(r=>!r.center||r.center.id==='fireflies'),'layer changed during fade')
 assert(rows.every(({u,v,ms})=>ms>2500||u<650||u>810||v>365),'flyby enters eye or mouth area')
 assert.equal(missing.length,0,'butterfly behind portrait or missing')
 assert.equal(offscreen.length,0,'flight leaves viewport early')
 assert(rows.every(r=>!r.intensity||(r.center&&r.delta<.5)),'orphaned light')
 assert(visible.every(r=>r.intensity>0),'light missing')
 assert(visible.at(-1).center.r>visible[80].center.r*1.4,'exit depth cue missing')
 assert.equal(await p.evaluate(()=>window.liveFilters),0,'expensive per-frame canvas filters returned')
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})()
