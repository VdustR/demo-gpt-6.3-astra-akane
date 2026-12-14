const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('url')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:540,height:360}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  localStorage.setItem('akane.cut.mute','1')
  let cb,ms=0,pose={}
  const g=WebGL2RenderingContext.prototype,names=new Map(),get=g.getUniformLocation
  window.requestAnimationFrame=f=>(cb=f,1)
  g.getUniformLocation=function(program,name){const loc=get.call(this,program,name);names.set(loc,name);return loc}
  for(const method of ['uniform1f','uniform2f','uniform3f']){
   const set=g[method]
   g[method]=function(loc,...args){return set.call(this,loc,...(pose[names.get(loc)]||args))}
  }
  window.renderFace=(x,y,blink,smile,lean=0)=>{
   pose={yaw:[lean],pitch:[lean*.68],faceLod:[0],origin:[-1190,-375],scale:[2],look:[x,y],lean:[lean],tilt:[lean*.1],nod:[0],drift:[0],blink,smile:[smile],curious:[smile],lamp:[-100,-100,0],t:[3],breath:[0]}
   cb(ms+=40)
   return portrait.toDataURL()
  }
 })
 await p.goto(pathToFileURL(process.argv[2]||'Akane-Cinematic.html').href)
 await p.evaluate(()=>Promise.all([img.decode(),smiling.decode(),atlas.decode(),tailMap.decode()]))
 const report=await p.evaluate(async()=>{
  const sheet=document.createElement('canvas')
  sheet.width=1080;sheet.height=1080
  const ctx=sheet.getContext('2d'),stats=[]
  for(const [i,args] of [[0,0,[0,0],0],[-1,1,[0,0],1,-1],[1,-1,[0,0],.45,1],[0,0,[.5,.5],.5],[0,0,[.78,.78],.7],[0,0,[1,0],1]].entries()){
   const image=new Image()
   image.src=renderFace(...args);await image.decode()
   const x=i%2*540,y=Math.floor(i/2)*360
   ctx.drawImage(image,x,y)
   const pixels=ctx.getImageData(x+100,y+94,310,110).data
   let holes=0
   for(let j=3;j<pixels.length;j+=4)if(pixels[j]<235)holes++
   stats.push(holes)
  }
  return {stats,url:sheet.toDataURL()}
 })
 require('fs').writeFileSync(process.argv[3]||'face-check.png',Buffer.from(report.url.split(',')[1],'base64'))
 console.log('transparent pixels in central face',report.stats)
 assert(report.stats.every(n=>n===0))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
